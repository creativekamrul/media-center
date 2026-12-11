import {AlbumPlay} from './AlbumPlay'
import {searchCollectionTracks} from './SearchCollectionPage'
import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowUpRight,Play} from 'lucide-react'
import type {SearchResult} from '../../shared/search-presentation'
import type {SearchCollection} from '../../shared/experience'
import type {QueueItem} from '../../shared/types'
import {api,ListenActions} from './actions'
import {Art,message} from './ui'
import {CollectionHeader} from './CollectionHeader'
import {TrackArtwork} from './Artwork'
import {JfArt} from './Jellyfin'
import {openJellyfin,libraryQuery} from './media-discovery'
type ArtistResult=Extract<SearchResult,{kind:'collection'|'jellyfin'}>
type Release={key:string;title:string;subtitle:string;source:string;art:SearchCollection|Extract<SearchResult,{kind:'jellyfin'}>;open:()=>void}
type TrackGroup={source:string;sourceId:string;items:QueueItem[];total:number;shown:number}
export function ExploreArtist({title,sources,back,open,error}:{title:string;sources:ArtistResult[];back:()=>void;open:(c:SearchCollection)=>void;error:(text:string)=>void}){
 const snapshots=useRef<Record<string,string>>({})
 const [releases,setReleases]=useState<Release[]>([]),[tracks,setTracks]=useState<TrackGroup[]>([]),[notes,setNotes]=useState<string[]>([]),[busy,setBusy]=useState(true),[revision,setRevision]=useState(0),[offset,setOffset]=useState(0),[more,setMore]=useState(false)
 useEffect(()=>{let live=true;setBusy(true);setNotes([]);if(!offset){setReleases([]);setTracks([])}
  const load=async(source:ArtistResult)=>{
   let result=await api.librarySearch({query:title.slice(0,200),type:'album',creator:title,source:source.sourceId,offset,limit:24,snapshot:offset?snapshots.current[source.sourceId]:undefined})
   snapshots.current[source.sourceId]=result.snapshot
   // Some Jellyfin albums omit artist credits. The server's ArtistIds relationship remains authoritative.
   if(source.kind==='jellyfin'&&!result.total){const page=Math.floor(offset/24),direct=await api.jfBrowse({...libraryQuery(source.library),parentId:source.item.id,page,sort:'SortName',descending:false});result={...result,items:direct.items.filter(item=>item.kind==='MusicAlbum').map(item=>({...source,item,category:'albums' as const,title:item.title,subtitle:item.subtitle,key:JSON.stringify(['jellyfin',item.serverId,item.kind,item.id])})),hasMore:(page+1)*60<direct.total}}

   const albums:Release[]=result.items.flatMap<Release>(row=>row.kind==='collection'?[{key:row.key,title:row.title,subtitle:row.subtitle,source:row.source,art:row.collection,open:()=>open(row.collection)}]:row.kind==='jellyfin'?[{key:row.key,title:row.title,subtitle:row.subtitle,source:row.source,art:row,open:()=>openJellyfin({library:row.library,item:row.item})}]:[])
   const songPage=!offset&&source.kind==='collection'?await api.librarySearch({query:title.slice(0,200),type:'tracks',creator:title,source:source.sourceId,offset:0,limit:60}):undefined
   if(!live)return
   setReleases(old=>[...old,...albums.filter(a=>!old.some(r=>r.key===a.key))]);if(result.hasMore)setMore(true)
   if(songPage?.items.length)setTracks(old=>[...old,{source:source.source,sourceId:source.sourceId,total:songPage.total,shown:20,items:songPage.items.flatMap(r=>r.kind==='track'?[r.item]:[])}])
   for(const state of result.status.sources.filter(s=>s.state==='error'))setNotes(n=>[...new Set([...n,state.name+': '+state.error])])
   if(result.status.refreshing)setNotes(n=>[...new Set([...n,'The library index is refreshing. Reopen this artist after it finishes for the latest releases.'])])
  }
  setMore(false);void Promise.allSettled(sources.map(async source=>{try{await load(source)}catch(e){if(live)setNotes(n=>[...n,source.source+': '+message(e)])}})).finally(()=>{if(live)setBusy(false)});return()=>{live=false}
 },[title,sources,revision,offset])
 const moreTracks=async(group:TrackGroup)=>{if(group.shown<group.items.length){setTracks(old=>old.map(g=>g===group?{...g,shown:g.shown+40}:g));return}setBusy(true);try{const page=await api.librarySearch({query:title.slice(0,200),type:'tracks',creator:title,source:group.sourceId,offset:group.items.length,limit:60,snapshot:snapshots.current[group.sourceId]});setTracks(old=>old.map(g=>g===group?{...g,items:[...g.items,...page.items.flatMap(r=>r.kind==='track'?[r.item]:[])],total:page.total,shown:g.shown+60}:g))}catch(e){error(message(e))}finally{setBusy(false)}}
 const first=sources[0],art=first?.kind==='collection'?<Art item={{id:first.collection.cover??first.collection.id,serverId:first.collection.sourceId,title,kind:'collection'}}/>:first?.kind==='jellyfin'?<JfArt item={first.item}/>:null
 return <section className="explore-artist-page"><button className="text-button back" onClick={back}><ArrowLeft size={16}/>Back to results</button><CollectionHeader className="artist-profile">{art}<div className="detail-heading"><p className="eyebrow">ARTIST · YOUR LIBRARIES</p><h1>{title}</h1><p>{sources.length} library {sources.length===1?'match':'matches'} · {releases.length} loaded releases</p><p className="muted">Artists with this name in your libraries. Choose a source or release to explore.</p></div></CollectionHeader><div className="explore-artist-sources">{sources.map(s=><button className="secondary" key={s.key} onClick={()=>s.kind==='collection'?open(s.collection):openJellyfin({library:s.library,item:s.item})}>{s.source}<ArrowUpRight size={14}/></button>)}</div>{busy&&<p role="status">Loading available releases…</p>}{notes.map((n,i)=><p className="muted" role="status" key={i}>{n}</p>)}{!busy&&notes.length>0&&<button className="secondary" onClick={()=>{setOffset(0);setRevision(n=>n+1)}}>Retry artist sources</button>}<h2>Discography in your libraries</h2><div className="search-result-cards">{releases.map(r=><article className="album-card-actions" key={r.key}><button className="search-cover-card" onClick={r.open}>{'item' in r.art?<JfArt item={r.art.item}/>:<Art item={{id:r.art.cover??r.art.id,serverId:r.art.sourceId,title:r.title,kind:'collection'}}/>}<strong>{r.title}</strong><span>{r.subtitle}</span><small>{r.source}</small></button><AlbumPlay title={r.title} error={error} resolve={'item' in r.art?undefined:()=>searchCollectionTracks(r.art as SearchCollection)} play={'item' in r.art?()=>{const row=r.art as Extract<SearchResult,{kind:'jellyfin'}>;return api.jfPlayCollection({...libraryQuery(row.library),serverId:row.item.serverId,parentId:row.item.id})}:undefined}/></article>)}</div>{more&&<button className="secondary" disabled={busy} onClick={()=>setOffset(n=>n+24)}>More releases</button>}{!busy&&!releases.length&&<p>No indexed releases were found in these sources. You can still open the source artist above.</p>}{tracks.map(group=><section className="explore-artist-tracks" key={group.sourceId}><header><h2>Tracks · {group.source} · {group.items.length} of {group.total} loaded</h2><ListenActions items={group.items} error={error}/></header>{group.items.slice(0,group.shown).map((item,index)=><div className="unified-result" key={index}><TrackArtwork item={item}/><div><strong>{item.title}</strong><small>{item.context}</small></div><button className="icon-button" aria-label={'Play '+item.title} onClick={()=>void api.play({queue:group.items,index}).catch(e=>error(message(e)))}><Play size={16}/></button></div>)}{(group.shown<group.items.length||group.items.length<group.total)&&<button className="text-button" disabled={busy} onClick={()=>void moreTracks(group)}>More artist tracks</button>}</section>)}</section>
}
