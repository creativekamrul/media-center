import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import type { Progress, SpokenTarget } from '../shared/types'
import type { OfflineProgressPreview } from '../shared/daily'
import { progressKey } from '../shared/timeline'
import type { Store } from './store'

const checkpointSchema = z.object({
  position: z.number().finite().nonnegative(), duration: z.number().finite().nonnegative(),
  updatedAt: z.number().finite().nonnegative(), syncPending: z.boolean().optional(),
}).passthrough()
const progressSchema = z.object({
  position:z.number().finite().nonnegative(),duration:z.number().finite().nonnegative(),
  status:z.enum(['unplayed','in-progress','finished']),fraction:z.number().finite().min(0).max(1),
  updatedAt:z.number().finite().nonnegative().optional(),finishedAt:z.number().finite().nonnegative().optional(),
})
type Checkpoint = z.infer<typeof checkpointSchema>
interface Review {
  target: SpokenTarget; revision: string; local: Checkpoint; remote?: Progress; expires: number
}
interface Dependencies {
  revision(serverId: string): string
  remote(target: SpokenTarget): Promise<Progress | undefined>
  write(target: SpokenTarget, position: number, duration: number): Promise<void>
  stop(target: SpokenTarget): Promise<void>
  active(target: SpokenTarget): boolean
  acknowledged(target: SpokenTarget): void
}

// Read-only previews never replay listening-time deltas. Every decision uses fresh
// progress and the same account revision; uncertain writes consume their token.
export class OfflineProgress {
  private reviews = new Map<string, Review>()
  private busy = new Set<string>()
  constructor(private store: Pick<Store, 'get' | 'set' | 'atomic'>, private deps: Dependencies) {}
  private local(target: SpokenTarget) {
    const value=checkpointSchema.safeParse(this.store.get(`offlineResume:${progressKey(target)}`))
    if(!value.success)throw Error('No valid offline listening position is available. The stored checkpoint has been retained for recovery.')
    return value.data
  }
  private async remote(target:SpokenTarget){
    const value=await this.deps.remote(target)
    if(value===undefined)return undefined
    const result=progressSchema.safeParse(value)
    if(!result.success)throw Error('The server returned invalid progress. The local checkpoint has been kept.')
    return result.data
  }
  private assertCurrent(review: Review) {
    if(review.expires<Date.now())throw Error('This review expired. Preview progress again before choosing a position.')
    if (this.deps.revision(review.target.serverId) !== review.revision)
      throw Error('This account changed. Preview progress again before choosing a position.')
    if (JSON.stringify(this.local(review.target)) !== JSON.stringify(review.local))
      throw Error('Offline progress changed. Preview progress again before choosing a position.')
    if (this.deps.active(review.target))
      throw Error('Playback restarted. Stop playback and preview progress again.')
  }
  async preview(target: SpokenTarget): Promise<OfflineProgressPreview> {
    const revision = this.deps.revision(target.serverId)
    await this.deps.stop(target)
    const local = this.local(target), remote = await this.remote(target)
    const review: Review = { target, revision, local, remote, expires: Date.now() + 120000 }
    this.assertCurrent(review)
    for (const [token, old] of this.reviews) if (old.expires < Date.now() || progressKey(old.target) === progressKey(target)) this.reviews.delete(token)
    while (this.reviews.size >= 32) this.reviews.delete(this.reviews.keys().next().value!)
    const token = randomUUID()
    this.reviews.set(token, review)
    return { token, localPosition: local.position, localUpdatedAt: local.updatedAt,
      serverPosition: remote?.position ?? 0, serverUpdatedAt: remote?.updatedAt,
      serverFinished: remote?.status === 'finished' }
  }
  async choose(token: string, choice: 'device' | 'server') {
    const review = this.reviews.get(token)
    this.reviews.delete(token)
    if (!review || review.expires < Date.now()) throw Error('Preview progress again before choosing a position.')
    const key = progressKey(review.target)
    if (this.busy.has(key)) throw Error('A progress decision is already running. Preview again when it finishes.')
    this.busy.add(key)
    try {
      this.assertCurrent(review)
      const remote = await this.remote(review.target)
      this.assertCurrent(review)
      if (JSON.stringify(remote) !== JSON.stringify(review.remote))
        throw Error('Server progress changed. Preview progress again before choosing a position.')
      if (choice === 'device') {
        await this.deps.write(review.target, review.local.position, review.local.duration)
        // Playback/account changes during the write must not erase newer local work.
        this.assertCurrent(review)
      }
      const value = { position: choice === 'device' ? review.local.position : remote?.position ?? 0,
        duration: choice === 'device' ? review.local.duration : remote?.duration || review.local.duration,
        updatedAt: Date.now(), syncPending: false }
      this.store.atomic(() => {
        const archiveKey = `offlineProgressArchive:${key}`
        const archive = this.store.get<Checkpoint[]>(archiveKey) ?? []
        this.store.set(archiveKey, [review.local, ...archive].slice(0, 10))
        this.store.set(`offlineResume:${key}`, value)
        this.store.set(`resume:${key}`, value)
      })
      this.deps.acknowledged(review.target)
    } finally { this.busy.delete(key) }
  }
}
