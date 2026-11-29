import { z } from 'zod'
import { jfId, jfRef, type JfItem } from './jellyfin'

export interface JfPlaylistReview { token: string; name: string; items: JfItem[]; canEdit: boolean }
export const jfPlaylistSave = z.object({ token:z.string().uuid(), name:z.string().trim().min(1).max(200), ids:z.array(jfId).max(1000) }).strict()
export const jfPlaylistCreate = z.object({serverId:jfId,name:z.string().trim().min(1).max(200),ids:z.array(jfId).max(1000)}).strict()
export interface JfPlaylistAPI {
  jfPlaylistReview(input:z.infer<typeof jfRef>):Promise<JfPlaylistReview>
  jfPlaylistSave(input:z.infer<typeof jfPlaylistSave>):Promise<void>
  jfPlaylistCreate(input:z.infer<typeof jfPlaylistCreate>):Promise<string>
}
