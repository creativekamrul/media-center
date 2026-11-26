import {DatabaseSync} from 'node:sqlite'
import {createHash,randomUUID} from 'node:crypto'
import type {IndexedPage,IndexQuery,IndexStatus} from '../shared/library-index'
import type {PersonResult} from '../shared/personal-library'
import type {ResultKind,SearchResult} from '../shared/search-presentation'

export interface IndexSource {id:string;name:string;fingerprint:string;scan:()=>AsyncIterable<SearchResult[]>}
const normalize=(s:string)=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().trim()
const categories=(type:IndexQuery['type']):ResultKind[]=>type==='all'?[]:type==='music'?['artists','albums','playlists','tracks']:type==='video'?['movies','tv']:type==='artist'?['artists']:type==='album'?['albums']:[type]

/** Rebuildable metadata only. Never opens the user's settings or downloaded-media database. */
export class LibraryIndex {
 private db:DatabaseSync
 private running=new Map<string,{fingerprint:string;cancelled:boolean}>()
 private failures=new Map<string,{fingerprint:string;message:string}>()
 private closed=false
 constructor(path:string,private sources:()=>IndexSource[],private maxRows=250000,private storageWarning?:string){
  this.db=new DatabaseSync(path)
  try{this.db.exec(`PRAGMA journal_mode=WAL;
   CREATE TABLE IF NOT EXISTS library_sources(id TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,generation TEXT NOT NULL,updated INTEGER NOT NULL,count INTEGER NOT NULL);
   CREATE TABLE IF NOT EXISTS library_documents(scope TEXT NOT NULL,generation TEXT NOT NULL,key TEXT NOT NULL,category TEXT NOT NULL,source TEXT NOT NULL,name TEXT NOT NULL,title TEXT NOT NULL,creator TEXT NOT NULL,text TEXT NOT NULL,payload TEXT NOT NULL,UNIQUE(scope,generation,key));
   CREATE INDEX IF NOT EXISTS library_generation ON library_documents(scope,generation);
   CREATE INDEX IF NOT EXISTS library_filter ON library_documents(source,category);
   CREATE TABLE IF NOT EXISTS library_tokens(token TEXT NOT NULL,document INTEGER NOT NULL,PRIMARY KEY(token,document)) WITHOUT ROWID;
   CREATE INDEX IF NOT EXISTS library_token_document ON library_tokens(document);
   CREATE TRIGGER IF NOT EXISTS library_delete AFTER DELETE ON library_documents BEGIN DELETE FROM library_tokens WHERE document=old.rowid; END;`)
  if(!this.db.prepare('PRAGMA table_info(library_documents)').all().some(c=>c.name==='creator')){this.db.exec("ALTER TABLE library_documents ADD COLUMN creator TEXT NOT NULL DEFAULT ''");for(const row of this.db.prepare('SELECT rowid,payload FROM library_documents').all()){const payload=JSON.parse(String(row.payload));this.db.prepare('UPDATE library_documents SET creator=? WHERE rowid=?').run(normalize(payload.subtitle??''),row.rowid)}}
  // An interrupted staging generation is never mistaken for a complete scan.
  this.db.exec('DELETE FROM library_documents WHERE NOT EXISTS (SELECT 1 FROM library_sources s WHERE s.id=scope AND s.generation=library_documents.generation)')}catch(error){this.db.close();throw error}
 }
 private active(){return this.sources()}
 status():IndexStatus{
  const sources=this.active().map(source=>{const saved=this.db.prepare('SELECT * FROM library_sources WHERE id=? AND fingerprint=?').get(source.id,source.fingerprint);const job=this.running.get(source.id),failure=this.failures.get(source.id);const error=failure?.fingerprint===source.fingerprint?failure.message:undefined;return {id:source.id,name:source.name,count:Number(saved?.count??0),updated:Number(saved?.updated??0),state:job?.fingerprint===source.fingerprint&&!job.cancelled?'refreshing' as const:error?'error' as const:saved?'ready' as const:'empty' as const,error}})
  return {warnings:this.storageWarning?[this.storageWarning]:[],sources,refreshing:sources.some(s=>s.state==='refreshing')}
 }
 refresh(force=false,scope?:string):IndexStatus{
  for(const source of this.active()){
   if(scope&&source.id!==scope)continue
   const existing=this.running.get(source.id)
   if(existing?.fingerprint===source.fingerprint&&!existing.cancelled)continue
   if(existing)existing.cancelled=true
   const saved=this.db.prepare('SELECT updated FROM library_sources WHERE id=? AND fingerprint=?').get(source.id,source.fingerprint)
   if(!force&&saved&&Date.now()-Number(saved.updated)<3600000)continue
   // Failed sources require an explicit retry, avoiding request storms on every query.
   if(!force&&this.failures.get(source.id)?.fingerprint===source.fingerprint)continue
   const job={fingerprint:source.fingerprint,cancelled:false};this.running.set(source.id,job);this.failures.delete(source.id)
   void this.scan(source,job)
  }
  return this.status()
 }
 pause(){for(const [id,job] of this.running){job.cancelled=true;this.failures.set(id,{fingerprint:job.fingerprint,message:'Index update paused. The previous snapshot is retained; refresh to continue.'})}return this.status()}
 clear(){this.pause();this.failures.clear();this.db.exec('BEGIN');try{this.db.exec('DELETE FROM library_documents; DELETE FROM library_sources');this.db.exec('COMMIT')}catch(error){this.db.exec('ROLLBACK');throw error}}
 private async scan(source:IndexSource,job:{fingerprint:string;cancelled:boolean}){
  const generation=randomUUID();let count=0
  const valid=()=>!this.closed&&!job.cancelled&&this.active().some(s=>s.id===source.id&&s.fingerprint===source.fingerprint)
  try{
   for await(const page of source.scan()){
    if(!valid())return
    this.db.exec('BEGIN')
    try{
     const insert=this.db.prepare('INSERT INTO library_documents(scope,generation,key,category,source,name,title,creator,text,payload) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(scope,generation,key) DO UPDATE SET category=excluded.category,source=excluded.source,name=excluded.name,title=excluded.title,creator=excluded.creator,text=excluded.text,payload=excluded.payload RETURNING rowid')
     const addToken=this.db.prepare('INSERT OR IGNORE INTO library_tokens VALUES(?,?)'),clearTokens=this.db.prepare('DELETE FROM library_tokens WHERE document=?')
     for(const row of page){if(++count>this.maxRows)throw Error('This source exceeds the index safety limit; its previous snapshot was kept.');const text=normalize(row.title+' '+row.subtitle+(row.kind==='track'?' '+(row.item.context??''):'')+' '+(row.traits?.genres??[]).join(' ')),id=insert.get(source.id,generation,row.key,row.category,row.sourceId,row.source,normalize(row.title),normalize(row.subtitle),text,JSON.stringify(row))!.rowid;clearTokens.run(id);for(const token of new Set(text.match(/[\p{L}\p{N}]+/gu)??[]))addToken.run(token,id)}
     this.db.exec('COMMIT')
    }catch(error){this.db.exec('ROLLBACK');throw error}
    await new Promise<void>(resolve=>setImmediate(resolve))
   }
   if(!valid())return
   this.db.exec('BEGIN')
   try{
    const total=Number(this.db.prepare('SELECT COUNT(*) n FROM library_documents WHERE scope=? AND generation=?').get(source.id,generation)!.n)
    this.db.prepare('INSERT INTO library_sources VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET fingerprint=excluded.fingerprint,generation=excluded.generation,updated=excluded.updated,count=excluded.count').run(source.id,source.fingerprint,generation,Date.now(),total)
    this.db.prepare('DELETE FROM library_documents WHERE scope=? AND generation<>?').run(source.id,generation)
    this.db.exec('COMMIT')
   }catch(error){this.db.exec('ROLLBACK');throw error}
  }catch{
   if(valid())this.failures.set(source.id,{fingerprint:source.fingerprint,message:'Refresh failed. The last complete snapshot is retained; check the connection and retry.'})
  }finally{
   if(!this.closed){const saved=this.db.prepare('SELECT generation FROM library_sources WHERE id=?').get(source.id);if(saved?.generation!==generation)this.db.prepare('DELETE FROM library_documents WHERE scope=? AND generation=?').run(source.id,generation)}
   if(this.running.get(source.id)===job)this.running.delete(source.id)
  }
 }
 search(input:IndexQuery):IndexedPage{
  const tokens=normalize(input.query).match(/[\p{L}\p{N}]+/gu)??[],active=this.active(),status=this.status()
  const snapshotSources=input.source==='all'?active:active.filter(source=>this.db.prepare('SELECT 1 FROM library_documents d JOIN library_sources s ON s.id=d.scope AND s.generation=d.generation WHERE s.id=? AND s.fingerprint=? AND d.source=? LIMIT 1').get(source.id,source.fingerprint,input.source))
  const snapshot=createHash('sha256').update(JSON.stringify(snapshotSources.map(s=>[s.id,s.fingerprint,this.db.prepare('SELECT generation FROM library_sources WHERE id=? AND fingerprint=?').get(s.id,s.fingerprint)?.generation??'']))).digest('hex')
  if(input.offset&&input.snapshot!==snapshot)throw Error('The library index changed. Restart this search before loading more results.')
  const empty={snapshot,items:[],total:0,offset:input.offset,hasMore:false,sources:[],status}
  if((!tokens.length&&input.query.trim().length>0)||!active.length)return empty
  const valid=active.map(()=>'(s.id=? AND s.fingerprint=?)').join(' OR '),params=active.flatMap(s=>[s.id,s.fingerprint])
  const from=`FROM library_documents d JOIN library_sources s ON s.id=d.scope AND s.generation=d.generation WHERE (${valid})`
  const sourceRows=this.db.prepare(`SELECT DISTINCT d.source id,d.name name ${from} ORDER BY d.name,d.source`).all(...params) as unknown as {id:string;name:string}[]
  const kinds=categories(input.type),where=`${tokens.map(()=>` AND d.rowid IN (SELECT document FROM library_tokens WHERE token>=? AND token<?)`).join('')}${kinds.length?` AND d.category IN (${kinds.map(()=>'?').join(',')})`:''}${input.source!=='all'?' AND d.source=?':''}${input.creator?' AND d.creator=?':''}`
  const filters=[...params,...tokens.flatMap(t=>[t,t+'\u{10ffff}']),...kinds,...(input.source!=='all'?[input.source]:[]),...(input.creator?[normalize(input.creator)]:[])]
  const total=Number(this.db.prepare(`SELECT COUNT(*) n ${from}${where}`).get(...filters)!.n)
  const rows=this.db.prepare(`SELECT d.payload,s.generation ${from}${where} ORDER BY CASE WHEN d.title=? THEN 0 WHEN substr(d.title,1,length(?))=? THEN 1 ELSE 2 END,CASE d.category WHEN 'artists' THEN 0 WHEN 'albums' THEN 1 ELSE 2 END,d.title,d.scope,d.key LIMIT ? OFFSET ?`).all(...filters,normalize(input.query),normalize(input.query),normalize(input.query),input.limit,input.offset)
  return {snapshot,items:rows.map(r=>{const row=JSON.parse(String(r.payload)) as SearchResult;return row.kind==='creator'?{...row,people:row.people.slice(0,24),totalBooks:row.people.length,indexRevision:String(r.generation)}:row}),total,offset:input.offset,hasMore:input.offset+rows.length<total,sources:sourceRows,status}
 }
 creatorBooks(input:{key:string;offset:number;limit:number;snapshot?:string}){
  const active=this.active();if(!active.length)return {items:[],total:0,hasMore:false}
  const params=active.flatMap(s=>[s.id,s.fingerprint]),valid=active.map(()=>'(s.id=? AND s.fingerprint=?)').join(' OR ')
  const row=this.db.prepare(`SELECT d.payload,s.generation FROM library_documents d JOIN library_sources s ON s.id=d.scope AND s.generation=d.generation WHERE (${valid}) AND d.key=? AND d.category='creators'`).get(...params,input.key)
  if(!row)return {items:[],total:0,hasMore:false}
  if(input.offset&&input.snapshot!==String(row.generation))throw Error('The creator index changed. Reopen this creator before loading more books.')
  const result=JSON.parse(String(row.payload)) as Extract<SearchResult,{kind:'creator'}>
  return {items:result.people.slice(input.offset,input.offset+input.limit) as PersonResult[],total:result.people.length,hasMore:input.offset+input.limit<result.people.length}
 }
 lookup(keys:string[]):SearchResult[]{
  const active=this.active();if(!active.length||!keys.length)return []
  const selected=[...new Set(keys)].slice(0,500),params=active.flatMap(s=>[s.id,s.fingerprint]),valid=active.map(()=>'(s.id=? AND s.fingerprint=?)').join(' OR ')
  return this.db.prepare(`SELECT d.payload FROM library_documents d JOIN library_sources s ON s.id=d.scope AND s.generation=d.generation WHERE (${valid}) AND d.key IN (${selected.map(()=>'?').join(',')})`).all(...params,...selected).map(row=>JSON.parse(String(row.payload)) as SearchResult)
 }
 close(){if(this.closed)return;this.closed=true;for(const job of this.running.values())job.cancelled=true;this.db.close()}
}
