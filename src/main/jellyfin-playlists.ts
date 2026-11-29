import { createHash, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { jfId, type JfRef, type JfItem } from '../shared/jellyfin'
import type { JfPlaylistReview } from '../shared/jellyfin-playlists'
import { Jellyfin, mapJfItem } from './providers/jellyfin'
import { json } from './providers/http'

const infoSchema=z.object({Id:jfId,Name:z.string(),Type:z.literal('Playlist'),MediaType:z.literal('Audio'),DateModified:z.string().optional()}).passthrough()
const playlistSchema=z.object({ItemIds:z.array(jfId).max(1000),Shares:z.array(z.unknown()),OpenAccess:z.boolean()})
interface Snapshot { ref:JfRef; revision:string; account:string; name:string; ids:string[]; canEdit:boolean; expires:number }

// Source contract: Jellyfin 10.11.11 PlaylistsController and UpdatePlaylistDto.
// Omitting Users/IsPublic preserves sharing. The server's Ids replacement removes
// duplicate IDs, so never silently rewrite a repeated-occurrence playlist.
export class JellyfinPlaylists {
  private reviews=new Map<string,Snapshot>()
  private writing=new Set<string>()
  constructor(private provider:(id:string)=>Jellyfin,private revision:(id:string)=>string){}
  private compatible(p:Jellyfin){
    const [major,minor]=p.config.version.split('.').map(Number)
    if(!Number.isFinite(major)||!Number.isFinite(minor)||major<10||(major===10&&minor<11))throw Error('Playlist editing requires Jellyfin 10.11 or newer.')
  }
  private async snapshot(ref:JfRef){
    const account=this.revision(ref.serverId),p=this.provider(ref.serverId);this.compatible(p)
    const [info,data,permission]=await Promise.all([
      p.get(`Users/${p.config.userId}/Items/${ref.itemId}`),p.get(`Playlists/${ref.itemId}`),
      p.get(`Playlists/${ref.itemId}/Users/${p.config.userId}`),
    ])
    const meta=infoSchema.parse(info),list=playlistSchema.parse(data)
    if(meta.Id!==ref.itemId)throw Error('Jellyfin returned a different playlist. Reload before editing.')
    const access=z.object({UserId:jfId,CanEdit:z.boolean()}).parse(permission)
    if(this.revision(ref.serverId)!==account)throw Error('The Jellyfin account changed. Reload the playlist.')
    return {ref,account,name:meta.Name,ids:list.ItemIds,canEdit:access.UserId===p.config.userId&&access.CanEdit,
      revision:createHash('sha256').update(JSON.stringify([account,meta,list,access])).digest('hex'),expires:Date.now()+5*60000}
  }
  private async tracks(p:Jellyfin,ids:string[]){
    const found=new Map<string,JfItem>()
    for(let offset=0;offset<ids.length;offset+=100){
      const chunk=[...new Set(ids.slice(offset,offset+100))]
      const data=z.object({Items:z.array(z.unknown())}).parse(await p.get('Items',{UserId:p.config.userId,Ids:chunk.join(','),Fields:'Overview,Genres',Limit:100}))
      for(const raw of data.Items){const item=mapJfItem(raw,p.config.id);if(chunk.includes(item.id)&&item.kind==='Audio')found.set(item.id,item)}
    }
    return ids.map(id=>{const item=found.get(id);if(!item)throw Error('A playlist item is unavailable or is not music. Reload before editing.');return item})
  }
  async review(ref:JfRef):Promise<JfPlaylistReview>{
    const snapshot=await this.snapshot(ref),items=await this.tracks(this.provider(ref.serverId),snapshot.ids)
    const fresh=await this.snapshot(ref)
    if(fresh.revision!==snapshot.revision)throw Error('The playlist changed while loading. Reload it.')
    for(const [token,entry]of this.reviews)if(entry.expires<Date.now())this.reviews.delete(token)
    while(this.reviews.size>=16)this.reviews.delete(this.reviews.keys().next().value!)
    const token=randomUUID();this.reviews.set(token,snapshot)
    return {token,name:snapshot.name,items,canEdit:snapshot.canEdit}
  }
  async save(input:{token:string;name:string;ids:string[]}){
    const before=this.reviews.get(input.token);this.reviews.delete(input.token)
    if(!before||before.expires<Date.now())throw Error('Reload the playlist before saving.')
    const key=JSON.stringify(before.ref)
    if(this.writing.has(key))throw Error('This playlist is already saving. Reload when it finishes.')
    this.writing.add(key)
    try{
      if(!before.canEdit)throw Error('This playlist is read-only.')
      const changed=JSON.stringify(input.ids)!==JSON.stringify(before.ids)
      if(changed&&new Set(input.ids).size!==input.ids.length)throw Error('Jellyfin removes repeated songs during replacement. Keep the existing order or remove repeats explicitly before saving.')
      const p=this.provider(before.ref.serverId)
      if(changed)await this.tracks(p,input.ids)
      const fresh=await this.snapshot(before.ref)
      if(fresh.revision!==before.revision||fresh.account!==before.account)throw Error('The playlist, permissions or account changed. Reload before saving.')
      if(!fresh.canEdit)throw Error('This playlist is read-only.')
      // Single request, no blind retries: the server may apply it before a timeout.
      await p.send(`Playlists/${before.ref.itemId}`,{Name:input.name,...(changed?{Ids:input.ids}:{})})
      const confirmed=await this.snapshot(before.ref)
      if(confirmed.account!==before.account||confirmed.name!==input.name||JSON.stringify(confirmed.ids)!==JSON.stringify(input.ids))
        throw Error('Jellyfin did not confirm the requested playlist. Reload to check the actual server state.')
    }finally{this.writing.delete(key)}
  }
  async create(input:{serverId:string;name:string;ids:string[]}){
    const p=this.provider(input.serverId),account=this.revision(input.serverId);this.compatible(p)
    if(new Set(input.ids).size!==input.ids.length)throw Error('Remove repeated songs before creating this Jellyfin playlist.')
    await this.tracks(p,input.ids)
    if(this.revision(input.serverId)!==account)throw Error('The account changed. Try again after reloading.')
    const result=await json(p.url('Playlists'),{method:'POST',headers:{...p.headers(),'Content-Type':'application/json'},body:JSON.stringify({Name:input.name,Ids:input.ids,UserId:p.config.userId,MediaType:'Audio',IsPublic:false})})
    const id=z.object({Id:jfId}).parse(result).Id,confirmed=await this.snapshot({serverId:input.serverId,itemId:id})
    if(confirmed.account!==account||confirmed.name!==input.name||JSON.stringify(confirmed.ids)!==JSON.stringify(input.ids))
      throw Error('Jellyfin did not confirm the new playlist. Reload the library before creating another.')
    return id
  }
}
