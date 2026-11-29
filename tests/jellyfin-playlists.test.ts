import {describe,it,expect,vi} from 'vitest'
import {JellyfinPlaylists} from '../src/main/jellyfin-playlists'
import {Jellyfin} from '../src/main/providers/jellyfin'

function fixture(){
  const config={id:'server',name:'Fixture',url:'https://fixture.invalid',username:'u',userId:'user',version:'10.11.11'}
  const p=new Jellyfin(config,'fake-token','device')
  let ids=['one','two'],name='Playlist',revision='account',canEdit=true
  const get=vi.spyOn(p,'get').mockImplementation(async(path,q)=>{
    if(path.endsWith('/Users/user'))return {UserId:'user',CanEdit:canEdit}
    if(path==='Playlists/list')return {ItemIds:ids,Shares:[{UserId:'friend',CanEdit:false}],OpenAccess:true}
    if(path==='Users/user/Items/list')return {Id:'list',Name:name,Type:'Playlist',MediaType:'Audio',DateModified:'v1'}
    if(path==='Items')return {Items:String(q?.Ids).split(',').filter(id=>id!=='missing').map(id=>({Id:id,Type:id==='movie'?'Movie':'Audio',Name:id}))}
    throw Error('Unexpected path '+path)
  })
  const send=vi.spyOn(p,'send').mockImplementation(async(_path,body)=>{const data=body as {Name:string;Ids?:string[]};name=data.Name;if(data.Ids)ids=data.Ids})
  return {service:new JellyfinPlaylists(()=>p,()=>revision),get,send,p,
    change:()=>{name='Remote change'},account:()=>{revision='account2'},deny:()=>{canEdit=false},
    repeats:()=>{ids=['one','one','two']},ref:{serverId:'server',itemId:'list'}}
}
describe('Jellyfin music playlist editor',()=>{
  it('reorders through one write, preserving sharing by omission',async()=>{
    const f=fixture(),review=await f.service.review(f.ref)
    await f.service.save({token:review.token,name:'Renamed',ids:['two','one']})
    expect(f.send).toHaveBeenCalledExactlyOnceWith('Playlists/list',{Name:'Renamed',Ids:['two','one']})
    await expect(f.service.save({token:review.token,name:'Again',ids:[]})).rejects.toThrow('Reload')
  })
  it.each(['state','account','permission'] as const)('refuses a changed %s before any mutation',async change=>{
    const f=fixture(),review=await f.service.review(f.ref)
    if(change==='state')f.change();if(change==='account')f.account();if(change==='permission')f.deny()
    await expect(f.service.save({token:review.token,name:'Rename',ids:['one','two']})).rejects.toThrow()
    expect(f.send).not.toHaveBeenCalled()
  })
  it('allows a read-only review but prevents saving',async()=>{
    const f=fixture();f.deny();const review=await f.service.review(f.ref)
    expect(review.canEdit).toBe(false)
    await expect(f.service.save({token:review.token,name:'Rename',ids:[]})).rejects.toThrow('read-only')
    expect(f.send).not.toHaveBeenCalled()
  })
  it('retains repeated occurrences on rename and refuses implicit deduplication',async()=>{
    const f=fixture();f.repeats();const review=await f.service.review(f.ref)
    expect(review.items.map(i=>i.id)).toEqual(['one','one','two'])
    await f.service.save({token:review.token,name:'Rename',ids:['one','one','two']})
    expect(f.send).toHaveBeenCalledExactlyOnceWith('Playlists/list',{Name:'Rename'})
    const next=await f.service.review(f.ref)
    await expect(f.service.save({token:next.token,name:'Rename',ids:['two','one','one']})).rejects.toThrow('repeated')
    expect(f.send).toHaveBeenCalledTimes(1)
  })
  it.each(['movie','missing'])('rejects %s additions before a write',async id=>{
    const f=fixture(),review=await f.service.review(f.ref)
    await expect(f.service.save({token:review.token,name:'Rename',ids:[id]})).rejects.toThrow('not music')
    expect(f.send).not.toHaveBeenCalled()
  })
  it('does not replay an uncertain mutation',async()=>{
    const f=fixture(),review=await f.service.review(f.ref)
    f.send.mockRejectedValue(Error('Connection lost'))
    await expect(f.service.save({token:review.token,name:'Rename',ids:[]})).rejects.toThrow('Connection lost')
    await expect(f.service.save({token:review.token,name:'Rename',ids:[]})).rejects.toThrow('Reload')
    expect(f.send).toHaveBeenCalledTimes(1)
  })
  it('does not claim success when the server accepts but fails to apply the edit',async()=>{
    const f=fixture(),review=await f.service.review(f.ref)
    f.send.mockResolvedValueOnce()
    await expect(f.service.save({token:review.token,name:'Not applied',ids:[]})).rejects.toThrow('did not confirm')
    expect(f.send).toHaveBeenCalledTimes(1)
  })
  it('rejects mixed-media playlist metadata and older contracts',async()=>{
    const f=fixture();f.get.mockResolvedValueOnce({Type:'Playlist',MediaType:'Video',Name:'Videos'})
    await expect(f.service.review(f.ref)).rejects.toThrow()
    f.p.config.version='10.10.7'
    await expect(f.service.review(f.ref)).rejects.toThrow('10.11')
  })
})
