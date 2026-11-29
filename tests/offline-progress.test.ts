import { describe, it, expect, vi } from 'vitest'
import { OfflineProgress } from '../src/main/offline-progress'
import { progressKey } from '../src/shared/timeline'
import type { Progress, SpokenTarget } from '../src/shared/types'

const targets: SpokenTarget[] = [
  {kind:'audiobook',serverId:'s',bookId:'book'},
  {kind:'podcast-episode',serverId:'s',showId:'show',episodeId:'ep'},
]
function fixture(target: SpokenTarget) {
  const values = new Map<string, unknown>(), key = `offlineResume:${progressKey(target)}`
  const local = {position:75,duration:120,updatedAt:100,syncPending:true}
  values.set(key, local)
  let revision = 'account1', active = false
  let remote: Progress = {position:30,duration:120,status:'in-progress',fraction:.25,updatedAt:90}
  const deps = {
    revision: () => revision,
    remote: vi.fn(async () => structuredClone(remote)),
    write: vi.fn(async () => {}),
    stop: vi.fn(async () => {active=false}),
    active: () => active,
    acknowledged: vi.fn(),
  }
  const store = {get:<T>(key:string)=>values.get(key) as T|undefined,set:(key:string,value:unknown)=>{values.set(key,value)},atomic:<T>(work:()=>T)=>work()}
  return {review:new OfflineProgress(store,deps),deps,values,key,local,
    account:()=>{revision='account2'},play:()=>{active=true},
    changeRemote:()=>{remote={...remote,status:'finished',fraction:1}},
  }
}
describe.each(targets)('offline $kind progress recovery', target => {
  it('uses server position without a server write and archives the previous checkpoint', async()=>{
    const f=fixture(target), preview=await f.review.preview(target)
    expect(preview).toMatchObject({localPosition:75,serverPosition:30,serverFinished:false})
    await f.review.choose(preview.token,'server')
    expect(f.deps.write).not.toHaveBeenCalled()
    expect(f.values.get(f.key)).toMatchObject({position:30,syncPending:false})
    expect(f.values.get(`resume:${progressKey(target)}`)).toEqual(f.values.get(f.key))
    expect(f.values.get(`offlineProgressArchive:${progressKey(target)}`)).toEqual([f.local])
  })
  it('writes only the reviewed exact target and never reuses a token',async()=>{
    const f=fixture(target), preview=await f.review.preview(target)
    await f.review.choose(preview.token,'device')
    expect(f.deps.write).toHaveBeenCalledExactlyOnceWith(target,75,120)
    await expect(f.review.choose(preview.token,'device')).rejects.toThrow('Preview progress again')
    expect(f.values.get(f.key)).toMatchObject({position:75,syncPending:false})
  })
  it.each(['account','play','local','server','expiry'] as const)('rejects %s changes and retains the checkpoint',async change=>{
    const f=fixture(target), preview=await f.review.preview(target)
    if(change==='account')f.account()
    if(change==='play')f.play()
    if(change==='local')f.values.set(f.key,{...f.local,position:80})
    if(change==='server')f.changeRemote()
    if(change==='expiry')vi.spyOn(Date,'now').mockReturnValue(Date.now()+120001)
    try {
      await expect(f.review.choose(preview.token,'device')).rejects.toThrow()
      expect(f.deps.write).not.toHaveBeenCalled()
      expect(f.values.get(f.key)).toMatchObject({syncPending:true})
    } finally { vi.restoreAllMocks() }
  })
  it('retains progress and consumes the token on an uncertain write',async()=>{
    const f=fixture(target), preview=await f.review.preview(target)
    f.deps.write.mockRejectedValueOnce(Error('Connection lost after send'))
    await expect(f.review.choose(preview.token,'device')).rejects.toThrow('Connection lost')
    await expect(f.review.choose(preview.token,'device')).rejects.toThrow('Preview progress again')
    expect(f.values.get(f.key)).toEqual(f.local)
    expect(f.deps.write).toHaveBeenCalledTimes(1)
  })
  it('does not erase newer local listening that arrives during the write',async()=>{
    const f=fixture(target), preview=await f.review.preview(target)
    f.deps.write.mockImplementationOnce(async()=>{f.values.set(f.key,{...f.local,position:90})})
    await expect(f.review.choose(preview.token,'device')).rejects.toThrow('Offline progress changed')
    expect(f.values.get(f.key)).toMatchObject({position:90,syncPending:true})
  })
  it('retains the checkpoint when a server reports an invalid position',async()=>{
    const f=fixture(target)
    f.deps.remote.mockResolvedValueOnce({position:-5,duration:120,status:'in-progress',fraction:0})
    await expect(f.review.preview(target)).rejects.toThrow('invalid progress')
    expect(f.values.get(f.key)).toEqual(f.local)
    expect(f.deps.write).not.toHaveBeenCalled()
  })
  it('allows only one concurrent decision for a target',async()=>{
    const f=fixture(target), preview=await f.review.preview(target)
    let finish!:()=>void
    f.deps.write.mockImplementationOnce(()=>new Promise<void>(resolve=>{finish=resolve}))
    const first=f.review.choose(preview.token,'device')
    await vi.waitFor(()=>expect(f.deps.write).toHaveBeenCalledTimes(1))
    const other=await f.review.preview(target)
    await expect(f.review.choose(other.token,'server')).rejects.toThrow('already running')
    finish();await first
    expect(f.values.get(f.key)).toMatchObject({position:75,syncPending:false})
  })
})
it('never touches another server or episode with the same show ID',async()=>{
  const target=targets[1], f=fixture(target)
  const other={...target,serverId:'other'}, sibling={...target,episodeId:'other'}
  const otherKey=`offlineResume:${progressKey(other)}`, siblingKey=`offlineResume:${progressKey(sibling)}`
  f.values.set(otherKey,{position:9});f.values.set(siblingKey,{position:10})
  await f.review.choose((await f.review.preview(target)).token,'server')
  expect(f.values.get(otherKey)).toEqual({position:9});expect(f.values.get(siblingKey)).toEqual({position:10})
})
