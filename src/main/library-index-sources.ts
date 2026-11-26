import {localAlbumKey} from '../shared/local-library'
import {basename,dirname} from 'node:path'
import {progressKey} from '../shared/timeline'
import {createHash} from 'node:crypto'
import type {IndexSource} from './library-index'
import type {Store} from './store'
import type {LocalFiles} from './local'
import type {LocalLibrary} from './local-library'
import type {InboxEpisode} from '../shared/daily'
import type {PersonResult} from '../shared/personal-library'
import type {SearchResult} from '../shared/search-presentation'
import type {SearchCollection,SearchGroup} from '../shared/experience'
import type {DtConnection} from '../shared/downtify'
import type {JfConnection,JfBrowse} from '../shared/jellyfin'
import {searchResults} from '../shared/search-presentation'
import {Navidrome} from './providers/navidrome'
import {Audiobookshelf} from './providers/audiobookshelf'
import {Jellyfin} from './providers/jellyfin'
import type {Downtify} from './providers/downtify'
import {savedShelves} from './downtify-workspace'
import {trackQueue} from './daily'

const fingerprint=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
async function* pages<T>(load:(page:number)=>Promise<{items:T[];hasMore:boolean}>){
 let previous=''
 for(let page=0;page<10000;page++){
  const result=await load(page),signature=JSON.stringify(result.items)
  if(result.hasMore&&(!result.items.length||signature===previous))throw Error('The server repeated a catalog page; the old index was retained.')
  yield result.items
  if(!result.hasMore)return
  previous=signature
 }
 throw Error('The server catalog exceeded the page safety limit.')
}
export function libraryIndexSources(store:Store,local:LocalFiles,index:LocalLibrary,provider:(id:string)=>Navidrome|Audiobookshelf,dtProvider:(id:string)=>Downtify,inbox:()=>Promise<InboxEpisode[]>):IndexSource[]{
 const sources:IndexSource[]=[]
 for(const c of store.connections())sources.push({id:'server:'+c.id,name:c.name,fingerprint:store.connectionRevision(c.id),scan:async function*(){
  const p=provider(c.id)
  if(p instanceof Navidrome){
   for(const view of ['songs','albums'] as const)for await(const items of pages(page=>p.catalog({serverId:c.id,libraryId:'all',view,page,search:''}))){
    const collections:SearchCollection[]=items.flatMap(t=>t.kind==='album'||t.kind==='artist'?[{provider:'navidrome',kind:t.kind,sourceId:c.id,id:t.id,title:t.title,subtitle:t.kind==='artist'?'Artist':t.subtitle,cover:t.cover}]:[])
    yield searchResults([{id:'music:'+c.id,name:c.name+' · Music',collections,items:items.filter(t=>t.kind==='music-track').map(trackQueue)}],[],[]).map(row=>{const metadata=items.find(t=>t.id===(row.kind==='track'&&row.item.target.kind==='music-track'?row.item.target.trackId:row.kind==='collection'?row.collection.id:''));return metadata?.kind==='music-track'?{...row,traits:{genres:metadata.genre?[metadata.genre]:[],favorite:!!metadata.starred,addedAt:metadata.addedAt}}:row})
   }
   const artists=await p.allArtists();for(let n=0;n<artists.length;n+=100)yield searchResults([{id:'music:'+c.id,name:c.name+' · Music',items:[],collections:artists.slice(n,n+100).map(a=>({provider:'navidrome',kind:'artist',sourceId:c.id,id:a.id,title:a.title,subtitle:'Artist',cover:a.cover}))}],[],[])
  }else{
   const creators=new Map<string,PersonResult[]>()
   for(const library of (await p.libraries()).filter(l=>l.kind==='audiobooks'))for await(const items of pages(page=>p.browse(library,page,''))){
    const group:SearchGroup={id:`books:${c.id}:${library.id}`,name:c.name+' · '+library.name,items:[]}
    for(const book of items){if(book.kind!=='audiobook')throw Error('A book library returned a different media type.');const item={target:{kind:'audiobook' as const,serverId:c.id,bookId:book.id},title:book.title,subtitle:book.subtitle,cover:book.cover??book.id,duration:book.duration};group.items.push(item)
     for(const role of ['author','narrator'] as const)for(const name of role==='author'?book.authors:book.narrators){const key=JSON.stringify([library.id,role,name]);const people=creators.get(key)??[];people.push({role,name,libraryId:library.id,sourceName:group.name,ref:{kind:'playable',item}});creators.set(key,people)}
    }
    yield searchResults([group],[],[])
   }
   for(const people of creators.values())yield searchResults([],[],people).map(row=>({...row,key:row.key+':'+c.id+':'+people[0].libraryId,sourceId:`books:${c.id}:${people[0].libraryId}`,source:people[0].sourceName!}))
   const episodes=(await inbox()).filter(e=>e.item.target.serverId===c.id)
   yield searchResults([{id:'podcasts:'+c.id,name:c.name+' · Podcasts',items:episodes.map(e=>e.item),unavailable:episodes.filter(e=>!e.episode.downloaded).map(e=>progressKey(e.item.target))}],[],[])
  }
 }})
 for(const c of store.get<DtConnection[]>('downtify:connections')??[])sources.push({id:'downtify:'+c.id,name:c.name,fingerprint:fingerprint([c,store.get<string>('secret:downtify:'+c.id)]),scan:async function*(){
  const rows=await dtProvider(c.id).browse({serverId:c.id,view:'library'})
  for(const r of rows)store.set(`downtify:track:${c.id}:${r.track.id}`,r)
  const saved=savedShelves(rows,[]),group={id:'downtify:'+c.id,name:c.name+' · Saved music'}
  for(let n=0;n<rows.length;n+=100)yield searchResults([{...group,items:rows.slice(n,n+100).map(({track:t})=>({target:{kind:'downtify-track',serverId:c.id,trackId:t.id},title:t.title,subtitle:t.artist,cover:t.id,duration:t.duration,context:t.album}))}],[],[])
  yield searchResults([{...group,items:[],collections:[...saved.artists,...saved.albums].filter(t=>t.kind!=='playlist').map(t=>({provider:'downtify',kind:t.kind==='artist'?'artist':'album',sourceId:c.id,id:t.id,title:t.title,subtitle:t.artist,cover:t.coverId}))}],[],[])
 }})
 for(const root of local.roots())sources.push({id:'local:'+root.id,name:root.name,fingerprint:fingerprint(root),scan:async function*(){
  const snapshot=await index.metadataSnapshot(root.id)
  if(snapshot.warnings.some(w=>w.includes('Index limit reached')))throw Error('The local source exceeds its file-index safety bound. Choose smaller local source roots.')
  const artists=new Map<string,SearchCollection>(),albums=new Map<string,SearchCollection>(),group={id:'local:'+root.id,name:root.name+' · Local music'}
  for(let n=0;n<snapshot.files.length;n+=100){const files=snapshot.files.slice(n,n+100);for(const file of files){const artist=file.albumArtist||file.artist||'Unknown artist';artists.set(artist,{provider:'local',kind:'artist',sourceId:root.id,id:artist,title:artist,subtitle:'Local collection',cover:file.id});const album=localAlbumKey(file);albums.set(album,{provider:'local',kind:'album',sourceId:root.id,id:album,title:file.album||(dirname(file.id)==='.'?'Unsorted audio':basename(dirname(file.id))),subtitle:artist,cover:file.id})}yield searchResults([{...group,items:files.map(t=>({target:{kind:'local-file',serverId:'local',rootId:root.id,fileId:t.id},title:t.title,subtitle:t.artist,duration:t.duration,context:t.album}))}],[],[])}
  const collections=[...artists.values(),...albums.values()];for(let n=0;n<collections.length;n+=100)yield searchResults([{...group,items:[],collections:collections.slice(n,n+100)}],[],[])
 }})
 for(const c of store.get<JfConnection[]>('jellyfin:connections')??[])sources.push({id:'jellyfin:'+c.id,name:c.name,fingerprint:fingerprint([c,store.get<string>('secret:jellyfin:'+c.id)]),scan:async function*(){
  const p=new Jellyfin(c,store.secret('jellyfin:'+c.id)??'',store.get<string>('deviceId')!)
  for(const l of await p.libraries()){
   const library={...l,serverId:c.id,serverName:c.name},views:JfBrowse['view'][]=l.kind==='music'?['all','songs','artists','playlists']:l.kind==='tvshows'?['all','episodes']:['all']
   for(const view of views)for await(const items of pages(async page=>{const r=await p.browse({serverId:c.id,libraryId:l.id,kind:l.kind,view,search:'',page,sort:'SortName',descending:false});return {...r,hasMore:(page+1)*60<r.total}}))yield searchResults([],[{library,items}],[]).map(row=>row.kind==='jellyfin'?{...row,traits:{genres:row.item.genres,favorite:row.item.favorite}}:row)
  }
 }})
 return sources
}
