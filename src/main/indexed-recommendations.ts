import type {LibraryIndex} from './library-index'
import type {Store} from './store'
import type {IndexQuery} from '../shared/library-index'
import type {Recommendation} from '../shared/recommendations'
import type {SearchResult} from '../shared/search-presentation'
import {contentFamily,rankContent,type ContentListen} from '../shared/content-recommendations'
import {progressKey} from '../shared/timeline'
import type {PlayTarget} from '../shared/types'

function listenKey(target:Record<string,string>){if(target.kind.startsWith('jellyfin-'))return JSON.stringify(['jellyfin',target.serverId,target.kind==='jellyfin-music'?'Audio':target.kind==='jellyfin-movie'?'Movie':'Episode',target.itemId]);return progressKey(target as unknown as PlayTarget)}
const inScope=(source:string,scope?:string)=>!scope||source===scope||(scope==='podcasts'&&source.startsWith('podcasts:'))||(scope.startsWith('server:')&&(source==='music:'+scope.slice(7)||source.startsWith('books:'+scope.slice(7)+':')))
const rotation=(value:string)=>{let h=0;for(const c of value)h=Math.imul(h,31)+c.charCodeAt(0)|0;return h>>>0}
export function indexedRecommendations(index:LibraryIndex,store:Store,scope?:string):{items:Recommendation[];warnings:string[]}|null{
 index.refresh();const status=index.status()
 const sourceRows=index.search({query:'',type:'all',source:'all',offset:0,limit:1}).sources.filter(s=>inScope(s.id,scope)&&!s.id.startsWith('jellyfin:'))
 const relevant=status.sources.filter(s=>!scope||s.id===scope||(scope==='podcasts'&&s.id.startsWith('server:')))
 if(!relevant.some(s=>s.updated))return null
 const warnings=relevant.filter(s=>s.error).map(s=>s.name+': '+s.error);if(relevant.some(s=>s.state==='refreshing'))warnings.push('Library metadata is refreshing. Recommendations use the last complete snapshot.')
 const listens=indexedSignals(index,store)
 const candidates:SearchResult[]=[]
 for(const source of sourceRows){
  const type:IndexQuery['type']=source.id.startsWith('books:')?'books':source.id.startsWith('podcasts:')?'podcasts':'tracks'
  const base={query:'',type,source:source.id,offset:0,limit:100} satisfies IndexQuery,first=index.search(base);candidates.push(...first.items)
  if(first.total>100){const page=rotation(new Date().toISOString().slice(0,10)+source.id)%Math.ceil(first.total/100);if(page)candidates.push(...index.search({...base,offset:page*100,snapshot:first.snapshot}).items)}
  const family=type==='tracks'?'music':type
  const creators=new Map<string,number>();for(const r of listens)if(contentFamily(r.kind)===family&&r.subtitle.trim())creators.set(r.subtitle,(creators.get(r.subtitle)??0)+r.seconds)
  for(const [creator]of [...creators].sort((a,b)=>b[1]-a[1]).slice(0,6))candidates.push(...index.search({...base,creator}).items)
  const genres=[...new Set(listens.filter(r=>contentFamily(r.kind)===family).flatMap(r=>r.genres??[]))].slice(0,4)
  for(const genre of genres)candidates.push(...index.search({...base,query:genre.slice(0,200)}).items)
 }
 const items:Recommendation[]=rankContent(candidates,listens).flatMap(({row,reason,score,heard})=>{
  if(row.kind!=='track')return []
  const album=row.item.context?index.search({query:row.item.context.slice(0,200),type:'album',source:row.sourceId,offset:0,limit:20}).items.find(r=>r.kind==='collection'&&r.collection.title===row.item.context&&r.collection.subtitle===row.item.subtitle):undefined
  return [{item:row.item,reason,score,heard,source:row.source,album:album?.kind==='collection'?album.collection:undefined}]
 })
 return {items,warnings}
}

function indexedSignals(index:LibraryIndex,store:Store):ContentListen[]{
 const raw=store.listeningRows().slice(-2000) as unknown as {target:Record<string,string>;kind:string;subtitle:string;seconds:number;day:string}[]
 const metadata=new Map(index.lookup(raw.slice(-500).map(r=>listenKey(r.target))).map(row=>[row.key,row]))
 return raw.map(r=>({key:listenKey(r.target),kind:r.kind,subtitle:r.subtitle,seconds:r.seconds,day:r.day,genres:metadata.get(listenKey(r.target))?.traits?.genres}))
}

export function indexedVideoRecommendations(index:LibraryIndex,store:Store,serverId:string){
 index.refresh();const status=index.status(),first=index.search({query:'',type:'video',source:'all',offset:0,limit:1}),sources=first.sources.filter(s=>s.id.startsWith('jellyfin:'+serverId+':')),listens=indexedSignals(index,store),candidates:SearchResult[]=[]
 for(const source of sources){const base={query:'',type:'video' as const,source:source.id,offset:0,limit:100},page=index.search(base);candidates.push(...page.items);if(page.total>100){const offset=rotation(new Date().toISOString().slice(0,10)+source.id)%Math.ceil(page.total/100)*100;if(offset)candidates.push(...index.search({...base,offset,snapshot:page.snapshot}).items)}for(const genre of [...new Set(listens.filter(l=>contentFamily(l.kind)==='video').flatMap(l=>l.genres??[]))].slice(0,6))candidates.push(...index.search({...base,query:genre.slice(0,200)}).items)}
 return {items:rankContent(candidates,listens).flatMap(p=>p.row.kind==='jellyfin'?[{item:p.row.item,library:p.row.library,reason:p.reason}]:[]).slice(0,18),warnings:status.sources.filter(s=>s.id==='jellyfin:'+serverId&&s.error).map(s=>s.name+': '+s.error)}
}
