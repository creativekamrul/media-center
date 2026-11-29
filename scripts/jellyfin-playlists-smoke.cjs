const {_electron:electron}=require('playwright');const assert=require('node:assert/strict');const {resolve}=require('node:path');const {writeFileSync}=require('node:fs');
;(async()=>{
 const base=process.env.JF_PLAYLIST_FIXTURE||'http://127.0.0.1:18649/jf',profile=resolve('artifacts','jf-playlist-desktop-'+Date.now()),errors=[];
 const desktop=await electron.launch({executablePath:process.env.MEDIA_CENTER_EXECUTABLE||undefined,args:process.env.MEDIA_CENTER_EXECUTABLE?['--user-data-dir='+profile]:[resolve('out/main/index.js'),'--user-data-dir='+profile],env:{...process.env,MEDIA_CENTER_SMOKE:'1'}})
 const control=async input=>{const r=await fetch(base+'/__control',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});assert.equal(r.status,200)}
 try{
  const page=await desktop.firstWindow();page.on('pageerror',e=>errors.push(e.message));await page.waitForFunction(()=>!!window.mediaCenter)
  const news=page.getByRole('button',{name:'Keep listening',exact:true});if(await news.waitFor({timeout:3000}).then(()=>true).catch(()=>false))await news.click()
  const c=await page.evaluate(url=>window.mediaCenter.jfConnect({name:'Fictional playlist server',url,username:'fixture-user',password:'fixture-password'}),base)
  const ref={serverId:c.id,itemId:'2'.repeat(32)},one='3'.repeat(32),two='4'.repeat(32)
  const review=()=>page.evaluate(ref=>window.mediaCenter.jfPlaylistReview(ref),ref)
  const save=input=>page.evaluate(i=>window.mediaCenter.jfPlaylistSave(i),input)
  let r=await review();assert.equal(r.canEdit,true);assert.equal(r.items.length,2)
  await save({token:r.token,name:'Desktop edited playlist',ids:[two,one]})
  let state=await(await fetch(base+'/__state')).json();assert.deepEqual(state.lists[ref.itemId].ids,[two,one])
  const writes=()=>state.events.filter(e=>e.path===`/Playlists/${ref.itemId}`&&e.method==='POST').length
  const before=writes();r=await review();await control({change:true});await assert.rejects(save({token:r.token,name:'Stale edit',ids:[one]}),/changed/)
  state=await(await fetch(base+'/__state')).json();assert.equal(writes(),before)
  r=await review();await control({canEdit:false});await assert.rejects(save({token:r.token,name:'Denied edit',ids:[]}),/changed|read-only/);await control({canEdit:true})
  r=await review();await control({mode:'after'});await assert.rejects(save({token:r.token,name:'Uncertain edit',ids:[one,two]}),/503/)
  await assert.rejects(save({token:r.token,name:'Do not replay',ids:[one,two]}),/Reload/)
  state=await(await fetch(base+'/__state')).json();assert.equal(state.lists[ref.itemId].name,'Uncertain edit');assert.equal(writes(),before+1);await control({mode:''})
  const created=await page.evaluate(serverId=>window.mediaCenter.jfPlaylistCreate({serverId,name:'Desktop private playlist',ids:[]}),c.id);assert.equal(created,'8'.repeat(32))
  await page.evaluate(()=>{window.dispatchEvent(new Event('jellyfin-connections'));window.dispatchEvent(new CustomEvent('app-navigate',{detail:'jellyfin'}))})
  await page.getByRole('button',{name:'MC Playlist Music',exact:true}).click()
  await page.getByRole('tab',{name:'Playlists',exact:true}).click()
  await page.locator('.jf-card-open').filter({hasText:'Uncertain edit'}).click()
  await page.getByRole('button',{name:'Edit playlist',exact:true}).click()
  const dialog=page.getByRole('dialog',{name:'Edit Jellyfin playlist',exact:true});await dialog.getByLabel('Playlist name',{exact:true}).waitFor()
  await page.waitForFunction(()=>document.querySelector('[role="dialog"] input')?.value==='Uncertain edit')
  await dialog.getByLabel('Playlist name',{exact:true}).fill('Desktop UI verified')
  for(const width of [1024,1600]){await page.setViewportSize({width,height:950});assert.equal(await dialog.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);const box=await dialog.boundingBox();assert.ok(box.y>=39&&box.y+box.height<=911,'Dialog remains above dock and inside viewport')}
  await dialog.getByRole('button',{name:'Cancel',exact:true}).focus();await page.keyboard.press('Tab');assert.equal(await dialog.getByRole('button',{name:'Close dialog',exact:true}).evaluate(el=>el===document.activeElement),true)
  await page.screenshot({path:resolve('artifacts','desktop-jellyfin-playlist-editor.png'),animations:'disabled'})
  await dialog.getByRole('button',{name:'Save playlist on server',exact:true}).click();await dialog.waitFor({state:'hidden'})
  state=await(await fetch(base+'/__state')).json();assert.equal(state.lists[ref.itemId].name,'Desktop UI verified')
  assert.ok(state.events.filter(e=>e.path===`/Playlists/${ref.itemId}`&&e.method==='POST').every(e=>Object.keys(e.body).every(k=>['Name','Ids'].includes(k))))
  assert.deepEqual(errors,[])
  writeFileSync(resolve('artifacts','desktop-jellyfin-playlists.json'),JSON.stringify({passed:true,checks:['real Electron bridge and HTTP','create private playlist','reorder preserves sharing','stale/account permission review','uncertain write not replayed','native editor save','1024 and 1600 layouts'],rendererErrors:errors},null,2))
  console.log('Desktop Jellyfin playlist checks passed: native editor, create/reorder/rename, sharing preservation, stale/permission rejection and uncertain-write non-retry.')
 }finally{await desktop.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
