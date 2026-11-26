import type {SearchResult} from './search-presentation'
export interface ContentListen {key:string;kind:string;subtitle:string;seconds:number;day:string;genres?:string[]}
export interface ContentSuggestion {row:SearchResult;reason:string;score:number;heard:boolean}
const name=(s:string)=>s.normalize('NFKC').trim().toLocaleLowerCase()
export function contentFamily(kind:string){return ['music-track','downtify-track','local-file','jellyfin-music','Audio'].includes(kind)?'music':kind==='audiobook'?'books':['podcast-episode','downtify-episode'].includes(kind)?'podcasts':['jellyfin-movie','jellyfin-episode','Movie','Series','Episode'].includes(kind)?'video':undefined}
const family=(row:SearchResult)=>row.kind==='track'?contentFamily(row.item.target.kind):row.kind==='jellyfin'?contentFamily(row.item.kind):undefined
const daily=(key:string,day:number)=>{let hash=2166136261^day;for(const c of key)hash=Math.imul(hash^c.charCodeAt(0),16777619);return (hash>>>0)/4294967295}
/** Explainable device-local signals. Never transfers identities, requests external media or trains on private data. */
export function rankContent(pool:SearchResult[],listens:ContentListen[],now=Date.now(),hidden:string[]=[],lessCreators:string[]=[]):ContentSuggestion[]{
 const creators=new Map<string,number>(),genres=new Map<string,number>(),heard=new Set<string>()
 for(const listen of listens){const type=contentFamily(listen.kind);if(!type||!Number.isFinite(listen.seconds)||listen.seconds<=0)continue;const date=Date.parse(listen.day+'T12:00:00');if(!Number.isFinite(date))continue;const age=Math.max(0,(now-date)/86400000),weight=Math.log1p(Math.min(listen.seconds,86400)/60)*Math.pow(.5,age/30);heard.add(listen.key);if(listen.kind!=='jellyfin-movie'&&name(listen.subtitle)){const key=type+':'+name(listen.subtitle);creators.set(key,(creators.get(key)??0)+weight)}for(const genre of new Set(listen.genres??[])){const key=type+':'+name(genre);genres.set(key,(genres.get(key)??0)+weight)}}
 const seen=new Set<string>(),blocked=new Set(hidden)
 const candidates:ContentSuggestion[]=pool.flatMap(row=>{
  const type=family(row);if(!type||seen.has(row.key)||blocked.has(row.key)||(row.kind==='track'&&row.unavailable))return [];seen.add(row.key)
  const creator=row.kind==='jellyfin'&&row.item.kind!=='Episode'?0:creators.get(type+':'+name(row.subtitle))??0,matched=(row.traits?.genres??[]).map(genre=>({genre,weight:genres.get(type+':'+name(genre))??0})).sort((a,b)=>b.weight-a.weight)[0],isHeard=heard.has(row.key)
  const fresh=row.traits?.addedAt!==undefined&&Number.isFinite(row.traits.addedAt)&&now>=row.traits.addedAt&&now-row.traits.addedAt<14*86400000
  const less=lessCreators.includes(type+':'+name(row.subtitle))
  const score=Math.min(12,creator)+Math.min(6,matched?.weight??0)+(row.traits?.favorite?4:0)+(fresh?2:0)+(isHeard?0:1)+daily(row.key,Math.floor(now/86400000))*.3-(less?20:0)
  const reason=row.traits?.favorite?'One of your favorites':creator>0?`Because you ${type==='video'?'watch':'listen to'} ${row.subtitle}`:matched?.weight?`More ${matched.genre} from your libraries`:fresh?'Recently added to your library':!isHeard?'Unplayed in your recorded history':`From ${row.source}`
  return [{row,score,reason,heard:isHeard}]
 }).sort((a,b)=>b.score-a.score||a.row.key.localeCompare(b.row.key))
 const selected:ContentSuggestion[]=[],creatorCounts=new Map<string,number>(),sourceCounts=new Map<string,number>(),familyCounts=new Map<string,number>()
 while(candidates.length&&selected.length<48){let best=0,value=-Infinity;for(let n=0;n<candidates.length;n++){const {row,score}=candidates[n],type=family(row)!,adjusted=score-(creatorCounts.get(type+':'+name(row.subtitle))??0)*4-(sourceCounts.get(row.sourceId)??0)*.6-(familyCounts.get(type)??0)*.7;if(adjusted>value){value=adjusted;best=n}}const [pick]=candidates.splice(best,1),type=family(pick.row)!;selected.push(pick);const creator=type+':'+name(pick.row.subtitle);creatorCounts.set(creator,(creatorCounts.get(creator)??0)+1);sourceCounts.set(pick.row.sourceId,(sourceCounts.get(pick.row.sourceId)??0)+1);familyCounts.set(type,(familyCounts.get(type)??0)+1)}
 return selected
}
