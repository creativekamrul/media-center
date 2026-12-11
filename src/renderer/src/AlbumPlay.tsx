import {useRef,useState} from 'react'
import {LoaderCircle,Play} from 'lucide-react'
import type {QueueItem} from '../../shared/types'
import {api} from './actions'
import {message} from './ui'
export function AlbumPlay({title,resolve,play,error}:{title:string;resolve?:()=>Promise<QueueItem[]>;play?:()=>Promise<unknown>;error:(s:string)=>void}){
 const locked=useRef(false),[busy,setBusy]=useState(false)
 return <button className="album-quick-play" type="button" aria-label={`Play album ${title}`} title={`Play ${title}`} disabled={busy} onClick={e=>{e.stopPropagation();if(locked.current)return;locked.current=true;setBusy(true);void (play?play():resolve!().then(queue=>{if(!queue.length)throw Error('No playable tracks are available in this album.');return api.play({queue,index:0})})).catch(e=>error(message(e))).finally(()=>{locked.current=false;setBusy(false)})}}>{busy?<LoaderCircle className="spin" size={20}/>:<Play size={20} fill="currentColor"/>}</button>
}
