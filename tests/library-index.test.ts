import {afterEach,describe,expect,it} from 'vitest'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {LibraryIndex,type IndexSource} from '../src/main/library-index'
import {indexQuery} from '../src/shared/library-index'
import {searchResults} from '../src/shared/search-presentation'
import type {QueueItem} from '../src/shared/types'

const cleanup:(()=>void)[]=[]
afterEach(()=>{for(const close of cleanup.splice(0).reverse())close()})
const track=(id:string,title='Test track'):QueueItem=>({target:{kind:'music-track',serverId:'nav',trackId:id},title,subtitle:'Artist'})
const rows=(items:QueueItem[])=>searchResults([{id:'music:nav',name:'Navidrome',items}],[],[])
const source=(scan:IndexSource['scan']):IndexSource=>({id:'server:nav',name:'Navidrome',fingerprint:'account-a',scan})
function fixture(sources:()=>IndexSource[],limit?:number){const folder=mkdtempSync(join(tmpdir(),'media-library-index-'));cleanup.push(()=>rmSync(folder,{recursive:true,force:true}));const path=join(folder,'index.sqlite');let db=new LibraryIndex(path,sources,limit);cleanup.push(()=>db.close());return {get db(){return db},restart(){db.close();db=new LibraryIndex(path,sources,limit)}}}
async function done(db:LibraryIndex){for(let n=0;n<200;n++){if(!db.status().refreshing)return;await new Promise(r=>setTimeout(r,5))}throw Error('Index refresh timed out')}
const query=(query='Test',rest:Partial<Parameters<LibraryIndex['search']>[0]>={})=>indexQuery.parse({query,...rest})

describe('Persistent library metadata index',()=>{
 it('paginates beyond the old first page, with stable source identities and restart persistence',async()=>{
  let reads=0;const f=fixture(()=>[source(async function*(){for(let page=0;page<4;page++){reads++;yield rows(Array.from({length:60},(_,i)=>track(String(page*60+i),'Test '+String(page*60+i).padStart(3,'0'))))}})])
  f.db.refresh();await done(f.db);const first=f.db.search(query()),second=f.db.search(query('Test',{offset:60,snapshot:first.snapshot}));expect(first.total).toBe(240);expect(first.items).toHaveLength(60);expect(new Set([...first.items,...second.items].map(r=>r.key)).size).toBe(120)
  f.restart();expect(f.db.search(query('Test',{offset:180,snapshot:first.snapshot})).items).toHaveLength(60);f.db.refresh();await done(f.db);expect(reads).toBe(4)
 })
 it('keeps the complete snapshot when a refresh fails after writing a new page',async()=>{
  let fail=false;const f=fixture(()=>[source(async function*(){yield rows([track(fail?'new':'old')]);if(fail)throw Error('secret transport details')})]);f.db.refresh();await done(f.db);fail=true;f.db.refresh(true);await done(f.db)
  expect(f.db.search(query()).items.map(r=>r.key)).toEqual(rows([track('old')]).map(r=>r.key));expect(f.db.status().sources[0].state).toBe('error');expect(JSON.stringify(f.db.status())).not.toContain('secret transport')
 })
 it('commits a successful empty scan, removing stale rows without touching other sources',async()=>{
  let empty=false;const a=source(async function*(){yield empty?[]:rows([track('a')])}),b={...source(async function*(){yield rows([track('b')])}),id:'server:b'};const f=fixture(()=>[a,b]);f.db.refresh();await done(f.db);empty=true;f.db.refresh(true);await done(f.db);expect(f.db.search(query()).total).toBe(1)
 })
 it('hides removed sources and changed accounts immediately, before any new scan succeeds',async()=>{
  let active=true,account='account-a';const f=fixture(()=>active?[{...source(async function*(){yield rows([track('a')])}),fingerprint:account}]:[]);f.db.refresh();await done(f.db);account='account-b';expect(f.db.search(query()).total).toBe(0);active=false;expect(f.db.search(query()).items).toEqual([])
 })
 it('prevents a stale in-flight account scan from replacing the current account',async()=>{
  let account='a',release=()=>{};const gate=new Promise<void>(r=>release=r);const f=fixture(()=>[{...source(async function*(){const captured=account;if(captured==='a')await gate;yield rows([track(captured)])}),fingerprint:account}]);f.db.refresh();account='b';f.db.refresh();await done(f.db);release();await new Promise(r=>setTimeout(r,20));expect(f.db.search(query()).items.map(r=>r.key)).toEqual(rows([track('b')]).map(r=>r.key))
 })
 it('searches Unicode token prefixes and treats punctuation as text rather than FTS syntax',async()=>{
  const f=fixture(()=>[source(async function*(){yield rows([track('a','Beyoncé live'),track('b','Beyonce studio')])})]);f.db.refresh();await done(f.db);expect(f.db.search(query('beyon')).total).toBe(2);expect(f.db.search(query('"beyoncé" OR *')).total).toBe(0);expect(f.db.search(query('""')).total).toBe(0)
 })
 it('retains distinct books and show episodes and supports database-level category/source filtering',async()=>{
  const items:QueueItem[]=[track('a'),{...track('b'),target:{kind:'audiobook',serverId:'abs',bookId:'one'}},{...track('c'),target:{kind:'podcast-episode',serverId:'abs',showId:'one',episodeId:'same'}},{...track('d'),target:{kind:'podcast-episode',serverId:'abs',showId:'two',episodeId:'same'}}];const f=fixture(()=>[source(async function*(){yield rows(items)})]);f.db.refresh();await done(f.db);expect(f.db.search(query('Test',{type:'books'})).total).toBe(1);expect(f.db.search(query('Test',{type:'podcasts'})).total).toBe(2);expect(f.db.search(query('Test',{source:'missing'})).total).toBe(0)
 })
 it('rejects a changed snapshot between pages rather than skipping or duplicating rows',async()=>{
  const f=fixture(()=>[source(async function*(){yield rows([track('a'),track('b')])})]);f.db.refresh();await done(f.db);const page=f.db.search(query('Test',{limit:1}));f.db.refresh(true);await done(f.db);expect(()=>f.db.search(query('Test',{offset:1,limit:1,snapshot:page.snapshot}))).toThrow(/changed/)
 })
 it('limits creator books sent in search results and pages the remaining book identities',async()=>{
  const people=Array.from({length:85},(_,i)=>({role:'author' as const,name:'Test Author',libraryId:'books',ref:{kind:'playable' as const,item:{...track(String(i)),target:{kind:'audiobook' as const,serverId:'abs',bookId:String(i)}}}}));const f=fixture(()=>[source(async function*(){yield searchResults([],[],people)})]);f.db.refresh();await done(f.db);const entry=f.db.search(query('Test')).items[0];expect(entry.kind).toBe('creator');if(entry.kind!=='creator')throw Error('Wrong kind');expect(entry.people).toHaveLength(24);expect(entry.totalBooks).toBe(85);expect(f.db.creatorBooks({key:entry.key,snapshot:entry.indexRevision,offset:24,limit:24}).items).toHaveLength(24);expect(f.db.creatorBooks({key:entry.key,snapshot:entry.indexRevision,offset:72,limit:24}).items).toHaveLength(13)
 })
 it('pauses a staged refresh and keeps the previously committed snapshot',async()=>{
  let hold=false,release=()=>{};const gate=new Promise<void>(r=>release=r);const f=fixture(()=>[source(async function*(){if(hold)await gate;yield rows([track(hold?'new':'old')])})]);f.db.refresh();await done(f.db);hold=true;f.db.refresh(true);f.db.pause();release();await new Promise(r=>setTimeout(r,20));expect(f.db.search(query()).items.map(r=>r.key)).toEqual(rows([track('old')]).map(r=>r.key));expect(f.db.status().refreshing).toBe(false)
 })
 it('retries a newly configured account even when the previous account failed',async()=>{
  let account='old';const f=fixture(()=>[{...source(async function*(){if(account==='old')throw Error('old credentials');yield rows([track('new')])}),fingerprint:account}]);f.db.refresh();await done(f.db);expect(f.db.status().sources[0].state).toBe('error');account='new';f.db.refresh();await done(f.db);expect(f.db.search(query()).total).toBe(1)
 })
 it('keeps search pages bounded with a twenty-thousand-track metadata catalog',async()=>{
  const f=fixture(()=>[source(async function*(){for(let n=0;n<20000;n+=100)yield rows(Array.from({length:100},(_,i)=>track(String(n+i),'Catalog '+String(n+i).padStart(5,'0'))))})]);f.db.refresh();for(let n=0;n<3000&&f.db.status().refreshing;n++)await new Promise(r=>setTimeout(r,5));const first=f.db.search(query('Catalog'));expect(first.total).toBe(20000);expect(first.items).toHaveLength(60);expect(f.db.search(query('Catalog',{offset:19980,snapshot:first.snapshot})).items).toHaveLength(20)
 },30000)
 it('preserves the previous snapshot if the safety bound is exceeded',async()=>{
  let big=false;const f=fixture(()=>[source(async function*(){yield rows(big?[track('a'),track('b'),track('c')]:[track('old')])})],2);f.db.refresh();await done(f.db);big=true;f.db.refresh(true);await done(f.db);expect(f.db.search(query()).items.map(r=>r.key)).toEqual(rows([track('old')]).map(r=>r.key))
 })
})
