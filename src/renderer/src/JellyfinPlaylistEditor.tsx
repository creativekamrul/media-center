import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import type { JfItem } from '../../shared/jellyfin'
import type { JfPlaylistReview } from '../../shared/jellyfin-playlists'
import { api, Modal } from './actions'
import { duration, IconButton, message } from './ui'

export function JellyfinPlaylistEditor({serverId,libraryId,playlist,close,changed}:{serverId:string;libraryId:string;playlist?:JfItem;close:()=>void;changed:()=>void}){
  const [review,setReview]=useState<JfPlaylistReview>(),[name,setName]=useState(''),[items,setItems]=useState<JfItem[]>([])
  const [busy,setBusy]=useState(!!playlist),[failure,setFailure]=useState(''),[reload,setReload]=useState(0)
  const [query,setQuery]=useState(''),[results,setResults]=useState<JfItem[]>([]),[total,setTotal]=useState(0),[searching,setSearching]=useState(false)
  const [shown,setShown]=useState(60)
  useEffect(()=>{
    if(!playlist)return
    let live=true;setBusy(true);setReview(undefined);setFailure('');setShown(60)
    void api.jfPlaylistReview({serverId,itemId:playlist.id}).then(r=>{if(live){setReview(r);setName(r.name);setItems(r.items)}}).catch(e=>{if(live)setFailure(message(e))}).finally(()=>{if(live)setBusy(false)})
    return()=>{live=false}
  },[serverId,playlist?.id,reload])
  useEffect(()=>{
    let live=true;setResults([]);setTotal(0);setSearching(!!query.trim())
    const timer=setTimeout(()=>{
      if(!query.trim()){setSearching(false);return}
      void api.jfBrowse({serverId,libraryId,kind:'music',view:'songs',search:query,page:0,sort:'SortName',descending:false}).then(r=>{if(live){setResults(r.items.filter(i=>i.kind==='Audio'));setTotal(r.total)}}).catch(e=>{if(live)setFailure(message(e))}).finally(()=>{if(live)setSearching(false)})
    },300)
    return()=>{live=false;clearTimeout(timer)}
  },[serverId,libraryId,query])
  const editable=!playlist||!!review?.canEdit
  const move=(index:number,delta:number)=>setItems(old=>{const next=[...old];[next[index],next[index+delta]]=[next[index+delta],next[index]];return next})
  const save=async()=>{
    if(busy||!editable||!name.trim()||(playlist&&!review))return
    setBusy(true);setFailure('')
    try{
      const ids=items.map(i=>i.id)
      if(playlist&&review){const token=review.token;setReview(undefined);await api.jfPlaylistSave({token,name:name.trim(),ids})}
      else await api.jfPlaylistCreate({serverId,name:name.trim(),ids})
      changed();close()
    }catch(e){setFailure(message(e)+' Reload the playlist to check the actual server state before retrying. No automatic retry was made.')}
    finally{setBusy(false)}
  }
  return createPortal(<div className="jf-playlist-modal"><Modal title={playlist?'Edit Jellyfin playlist':'New Jellyfin playlist'} close={()=>{if(!busy)close()}}>
    <p className="muted">Changes are saved to Jellyfin. Existing sharing stays unchanged; new playlists are private. This editor supports up to 1,000 music tracks.</p>
    {failure&&<p role="alert">{failure}</p>}
    {playlist&&<button className="secondary" disabled={busy} onClick={()=>setReload(n=>n+1)}>Reload playlist and discard draft</button>}
    {busy&&<p role="status">Checking playlist…</p>}
    {review&&!review.canEdit&&<p role="status">Your account can view this playlist but cannot edit it.</p>}
    <label className="field">Playlist name<input maxLength={200} value={name} disabled={busy||!editable} onChange={e=>setName(e.target.value)}/></label>
    {editable&&<><label className="field">Find music to add<input value={query} maxLength={200} placeholder="Search this music library…" onChange={e=>setQuery(e.target.value)}/></label>
      {searching&&<p role="status">Searching music…</p>}
      {total>60&&<p className="muted">Showing the first 60 of {total.toLocaleString()} matches. Refine your search to find another song.</p>}
      <div className="jf-playlist-results">{results.map(item=><div className="unified-result" key={item.id}><div><strong>{item.title}</strong><small>{item.subtitle}</small></div><IconButton label={`Add ${item.title}`} disabled={busy||items.length>=1000||items.some(i=>i.id===item.id)} onClick={()=>setItems(old=>[...old,item])}><Plus size={17}/></IconButton></div>)}</div></>}
    <h3>{items.length.toLocaleString()} tracks</h3>
    {new Set(items.map(i=>i.id)).size<items.length&&<p className="muted">This playlist has repeated songs. You can rename it while keeping every occurrence. Jellyfin requires removing repeats before saving a changed order.</p>}
    <div className="jf-playlist-items">{items.slice(0,shown).map((item,index)=><div className="unified-result" key={`${item.id}:${index}`}><span>{index+1}</span><div><strong>{item.title}</strong><small>{item.subtitle} · {duration(item.duration)}</small></div>{editable&&<><IconButton label={`Move track ${index+1} up`} disabled={busy||index===0} onClick={()=>move(index,-1)}><ArrowUp size={16}/></IconButton><IconButton label={`Move track ${index+1} down`} disabled={busy||index+1===items.length} onClick={()=>move(index,1)}><ArrowDown size={16}/></IconButton><IconButton label={`Remove track ${index+1}`} disabled={busy} onClick={()=>setItems(old=>old.filter((_,n)=>n!==index))}><Trash2 size={16}/></IconButton></>}</div>)}{shown<items.length&&<button className="secondary" onClick={()=>setShown(n=>n+60)}>Show more tracks ({shown} of {items.length})</button>}</div>
    <div className="control-actions"><button className="primary" disabled={busy||!editable||!name.trim()||!!playlist&&!review} onClick={()=>void save()}>{playlist?'Save playlist on server':'Create private playlist'}</button><button className="secondary" disabled={busy} onClick={close}>Cancel</button></div>
  </Modal></div>,document.body)
}
