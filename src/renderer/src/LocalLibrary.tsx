import {usePageTrail} from './AppBreadcrumb'
import {AlbumPlay} from './AlbumPlay'
import {useBrowseState,hasBrowseState} from './useBrowseState'
import {TrackSortControl} from './TrackSortControl'
import {useLibrarySelection} from './useLibrarySelection'
import {BrowseTabs} from './BrowseTabs'
import {MoreOptions} from './MoreOptions'
import type {ReactNode} from 'react'
import {LibraryHeader} from './LibraryHeader'
import {openMixBuilder} from './MixBuilder'
import {ColumnControls,TrackColumns} from './ListViews'
import {PersonalActions,usePersonal} from './PersonalLibrary'
import {PageState} from './PageState'
import {CollectionHeader} from './CollectionHeader'
import {PlaylistCover} from './PlaylistDesigner'
import {LocalPlaylistEditor} from './LocalPlaylistEditor'
import {TrackArtwork} from './Artwork'
import {useEffect,useMemo,useRef,useState} from 'react'
import {FolderPlus,RefreshCw,Search,Heart,ArrowLeft,Play,Trash2} from 'lucide-react'
import type {LocalRoot,QueueItem} from '../../shared/types'
import type {LocalQuery,LocalPageData,LocalIndexedTrack} from '../../shared/local-library'
import {LocalFolders,QueueArt} from './ListeningSpace'
import {api,ListenActions,Modal} from './actions'
import {duration,message,usePageScroll} from './ui'
const tabs=[['albums','Albums'],['songs','Songs'],['artists','Artists'],['genres','Genres'],['favorites','Favorites'],['newest','Recently added'],['recent','Recently played'],['playlists','Playlists'],['folders','Folders']] as const
export function LocalPage({error,playlistOnly=false,headerActions,refreshVersion=0}:{refreshVersion?:number;error:(s:string)=>void;playlistOnly?:boolean;headerActions?:ReactNode}){
 const loadedQuery=useRef(''),landing=useRef(hasBrowseState(`local:${playlistOnly}:view`))
 const [loadError,setLoadError]=useState('')
 const [rootId,setRootId]=useLibrarySelection(playlistOnly?'localPlaylists':'local','',error)
 const [roots,setRoots]=useState<LocalRoot[]>([]),[view,setView]=useBrowseState<LocalQuery['view']>(`local:${playlistOnly}:view`,playlistOnly?'playlists':'albums'),[search,setSearch]=useBrowseState(`local:${playlistOnly}:search`,''),[sort,setSort]=useBrowseState<LocalQuery['sort']>(`local:${playlistOnly}:sort`,'original'),[group,setGroup]=useState<{id:string;title:string}>(),[page,setPage]=useBrowseState(`local:${playlistOnly}:page`,0),[data,setData]=useState<LocalPageData>(),[busy,setBusy]=useState(false),[revision,setRevision]=useState(0),[selected,setSelected]=useState<string[]>([]),[name,setName]=useState<string|null>(null)
 usePageScroll(`local:${rootId}:${view}:${search}:${sort}:${page}:${group?.id??''}`)
 const [editPlaylist,setEditPlaylist]=useState<string>()
 const personal=usePersonal(),metadataRevision=useMemo(()=>JSON.stringify(personal.metadata),[personal.metadata])
 useEffect(()=>setRevision(n=>n+1),[metadataRevision])
 useEffect(()=>api.onExperience(()=>setRevision(n=>n+1)),[])
 const root=roots.find(r=>r.id===rootId)??roots[0]
 useEffect(()=>{void api.localRoots().then(setRoots).catch(e=>error(message(e)))},[revision,view,refreshVersion])
 useEffect(()=>{if(!root||view==='folders')return;let live=true;setBusy(true);setLoadError('');setSelected([]);const key=JSON.stringify([root.id,view,page,search,sort,group?.id]);if(loadedQuery.current!==key)setData(undefined);loadedQuery.current=key;const timer=setTimeout(()=>void api.localLibrary({rootId:root.id,view,page,search,sort,group:group?.id}).then(d=>{if(live)setData(d)}).catch(e=>{if(live)setLoadError(message(e))}).finally(()=>{if(live)setBusy(false)}),200);return()=>{live=false;clearTimeout(timer)}},[root?.id,view,page,search,sort,group?.id,revision,refreshVersion])
 const run=async(fn:()=>Promise<unknown>)=>{setBusy(true);try{await fn();setRevision(n=>n+1)}catch(e){error(message(e))}finally{setBusy(false)}}
 const target=(id:string)=>({kind:'local-file' as const,serverId:'local' as const,rootId:root!.id,fileId:id})
 const queue=(f:LocalIndexedTrack):QueueItem=>({target:target(f.id),title:f.title,subtitle:f.artist||f.name,duration:f.duration,context:f.album||root?.name})
 const resolveCollection=()=>api.localQueue({rootId:root!.id,view,search,sort,group:group?.id})
 const playFrom=async(index:number)=>{try{const items=await resolveCollection();await api.play({queue:items,index:page*100+index})}catch(e){error(message(e))}}
 const reset=()=>{setPage(0);setGroup(undefined);setSearch('');setData(undefined);setSelected([])}
 usePageTrail(playlistOnly?'playlists':'local',[
  {label:playlistOnly?'Playlists':'Local music',run:reset},
  ...(root?[{label:root.name,run:reset}]:[]),
  {label:tabs.find(t=>t[0]===view)?.[1]??view,run:()=>{setGroup(undefined);setPage(0);setSelected([])}},
  ...(group?[{label:group.title}]:[]),
 ])
 return <div className="local-library customizable-table"><LibraryHeader title={playlistOnly?'Playlists':undefined} collection="local" subtitle={`${data?.trackCount??0} indexed tracks · On this computer`} actions={<>{headerActions}{!playlistOnly&&<button className="secondary" onClick={()=>openMixBuilder()}>Create mix</button>}{view!=='folders'&&<button className="primary" disabled={busy} onClick={()=>void run(async()=>{const r=await api.localAdd();if(r){setRootId(r.id);reset()}})}><FolderPlus size={16}/>Add folder</button>}</>}/>
 {!playlistOnly&&<BrowseTabs landingRef={landing} scope="local" options={tabs} value={view} label="Local music views" onChange={id=>{setView(id);reset()}}/>}
 {view==='folders'?<LocalFolders error={error}/>:<>
 {!!roots.length&&<div className="library-toolbar"><button className="secondary" disabled={busy} onClick={()=>void run(()=>api.localPlaylistFile({rootId:root!.id,action:'import'}))}>Import M3U playlist</button><select aria-label="Local music source" value={root?.id} onChange={e=>{setRootId(e.target.value);reset()}}>{roots.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select><label className="search"><Search size={16}/><input aria-label="Search local library" placeholder="Search titles, albums, artists or genres…" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/></label>{(['songs','favorites','newest','recent'].includes(view)||group)&&<TrackSortControl local value={sort} onChange={value=>{setSort(value);setPage(0)}}/>}<button className="secondary" disabled={busy} onClick={()=>void run(async()=>setData(await api.localLibrary({rootId:root!.id,view,page,search,sort,group:group?.id,refresh:true})))}><RefreshCw size={16}/>Rescan library</button><button className="text-button" disabled={busy} onClick={()=>void run(async()=>{await api.localRemove(root!.id);setRootId('');reset()})}>Remove source</button></div>}
 {group&&<><button className="text-button back" onClick={()=>{setGroup(undefined);setPage(0);setSelected([])}}><ArrowLeft size={16}/>Back to {tabs.find(t=>t[0]===view)?.[1]}</button><CollectionHeader className="local-detail-hero"><PlaylistCover source={root!.id} id={view==='playlists'?group.id:undefined}><QueueArt item={data?.tracks[0]?queue(data.tracks[0]):undefined}/></PlaylistCover><div className="detail-heading"><p className="eyebrow">{view==='playlists'?'Playlist':view==='albums'?'Album':view==='artists'?'Artist':'Genre'}</p><h2>{group.title}</h2><p>{data?.total??0} tracks · {root?.name}</p><ListenActions resolveItems={resolveCollection} items={data?.tracks.map(queue)??[]} error={error} disabled={busy} more={<><PersonalActions customize={false} refs={data?.tracks.map(f=>({kind:'playable' as const,item:queue(f)}))??[]}/>{view==='playlists'?<div className="local-playlist-management">{view==='playlists'&&<><button className="secondary" onClick={()=>setEditPlaylist(group.id)}>Customize playlist</button><button className="secondary" onClick={()=>void run(()=>api.localPlaylistFile({rootId:root!.id,action:'export',id:group.id}))}>Export M3U</button></>}{view==='playlists'&&<button className="secondary danger" disabled={busy} onClick={()=>void run(async()=>{await api.localPlaylist({action:'delete',rootId:root!.id,id:group.id});setGroup(undefined)})}><Trash2 size={16}/>Delete playlist</button>}</div>:null}</>}/></div></CollectionHeader></>}

 {busy&&!data&&<PageState kind="loading" title="Reading your local library" description="The first scan reads tags in every subfolder. Large collections can take a moment."/>}{loadError&&<PageState kind="error" title="Couldn’t read this folder" description={loadError} action={()=>setRevision(n=>n+1)} label="Retry scan"/>}
 {root&&data&&<>
 <div className="local-collection-grid">{data.groups.map(g=><article className="local-collection-card" key={g.id}><button className="local-group-open" aria-label={`Open ${g.title}`} onClick={()=>{setGroup({id:g.id,title:g.title});setPage(0)}}><PlaylistCover source={root!.id} id={view==='playlists'?g.id:undefined}>{g.fileId&&<QueueArt item={{target:target(g.fileId),title:g.title,subtitle:g.subtitle}}/>}</PlaylistCover><strong>{g.title}</strong><small>{g.subtitle} · {g.count} tracks</small></button>{view==='albums'&&<AlbumPlay title={g.title} resolve={()=>api.localQueue({rootId:root.id,view:'albums',group:g.id,search:'',sort:'original'})} error={error}/>}</article>)}</div>
 {!!data.tracks.length&&<><div className="library-action-panel"><div className="local-selection"><label className="check-field"><input type="checkbox" checked={selected.length===data.tracks.length} onChange={e=>setSelected(e.target.checked?data.tracks.map(f=>f.id):[])}/>Select this page</label><button className="secondary" disabled={!selected.length} onClick={()=>setName('')}>Create playlist ({selected.length})</button>{!group&&<><ListenActions resolveItems={resolveCollection} items={data.tracks.map(queue)} error={error}/></>}</div>
 <div className="library-view-actions"><ColumnControls/>{selected.length>0&&<MoreOptions label="Selection options"><PersonalActions refs={data.tracks.filter(f=>selected.includes(f.id)).map(f=>({kind:'playable' as const,item:queue(f)}))}/></MoreOptions>}</div></div>{data.tracks.map((f,i)=><div className="local-library-track" key={`${i}:${f.id}`}><input type="checkbox" aria-label={`Select ${f.title}`} checked={selected.includes(f.id)} onChange={e=>setSelected(ids=>e.target.checked?[...ids,f.id]:ids.filter(id=>id!==f.id))}/><button className="song-title" onClick={()=>void playFrom(i)}><TrackArtwork item={queue(f)}/><span><strong>{f.title}</strong><small>{f.artist||'Unknown artist'} · {f.album||f.name}</small></span></button><TrackColumns values={{artist:f.artist,album:f.album,year:f.year??'—',genre:f.genre??'—',format:(<span className="format">{f.codec??f.name.split('.').at(-1)}{f.sampleRate?` · ${f.sampleRate/1000} kHz`:''}</span>),duration:(<span>{duration(f.duration)}</span>),favorite:(<button className="icon-button" aria-label={`${f.favorite?'Unfavorite':'Favorite'} ${f.title}`} aria-pressed={f.favorite} onClick={()=>void run(()=>api.localFavorite({rootId:root.id,fileId:f.id,favorite:!f.favorite}))}><Heart size={17} fill={f.favorite?'currentColor':'none'}/></button>)}}/><ListenActions items={[queue(f)]} error={error} compact/></div>)}</>}
 {!data.total&&<PageState kind="empty" title={view==='playlists'?'No playlists yet':'No matching local music'} description={view==='playlists'?'Select songs in the Songs tab to create a playlist.':'Clear your search or rescan this folder.'} action={()=>{setSearch('');setPage(0);if(view==='playlists')setView('songs');else setRevision(n=>n+1)}} label={view==='playlists'?'Browse songs':'Clear search and refresh'}/>}
 {data.total>100&&<div className="pagination"><button className="secondary" disabled={!page} onClick={()=>setPage(n=>n-1)}>Previous</button><span>{data.total} results · Page {page+1}</span><button className="secondary" disabled={(page+1)*100>=data.total} onClick={()=>setPage(n=>n+1)}>Next</button></div>}
 {data.warnings.map((w,i)=><p key={i} role="status" className="muted">{w}</p>)}<p className="muted local-index-note">Indexed {new Date(data.updatedAt).toLocaleString()}. Folder watching updates changes automatically when enabled in Settings. Recently added uses the date each track was first indexed.</p>
 </>}{!root&&<PageState kind="empty" title="Your local library starts here" description="Add a music folder. Your files stay in their original location." action={()=>void run(async()=>{const r=await api.localAdd();if(r){setRootId(r.id);reset()}})} label="Choose music folder"/>}
 </>}
 {editPlaylist&&root&&<LocalPlaylistEditor rootId={root.id} id={editPlaylist} error={error} close={()=>{setEditPlaylist(undefined);setRevision(n=>n+1)}}/>}
 {name!==null&&<Modal title="Create local playlist" close={()=>setName(null)}><label className="field">Playlist name<input aria-label="Local playlist name" value={name} maxLength={200} onChange={e=>setName(e.target.value)}/></label><p>{selected.length} selected songs from this page</p><button className="primary" disabled={!name.trim()||busy} onClick={()=>void run(async()=>{await api.localPlaylist({action:'create',rootId:root!.id,name,files:selected});setName(null)})}>Save local playlist</button></Modal>}
 </div>
}
