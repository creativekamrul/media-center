const {_electron:electron}=require('playwright');
const {resolve}=require('node:path');const {writeFileSync}=require('node:fs');const assert=require('node:assert/strict');
const {createFixture}=require('../postman/mocks/downtify-stream-315/fixture.cjs');
async function main(){
 const server=createFixture();await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/`;let app;const errors=[];
 try{
 const profile='--user-data-dir='+resolve('artifacts','downtify-315-profile-'+Date.now());app=await electron.launch({executablePath:process.env.MEDIA_CENTER_EXECUTABLE||undefined,args:process.env.MEDIA_CENTER_EXECUTABLE?[profile]:[resolve('out/main/index.js'),profile],env:{...process.env,MEDIA_CENTER_SMOKE:'1'},timeout:30000});const page=await app.firstWindow();page.on('pageerror',e=>errors.push(e.message));await page.waitForLoadState('domcontentloaded');await app.evaluate(({BrowserWindow})=>{for(const w of BrowserWindow.getAllWindows()){w.webContents.setBackgroundThrottling(false);w.showInactive()}});await page.setViewportSize({width:1440,height:940});
 const waitPlayback=async predicate=>{const deadline=performance.now()+65000;while(performance.now()<deadline){const state=await page.evaluate(()=>window.mediaCenter.playback());if(state.status==='error')throw Error(state.error);if(predicate(state))return state;await new Promise(r=>setTimeout(r,100))}throw Error('Native playback deadline')};
 const conn=await page.evaluate(url=>window.mediaCenter.dtConnect({url,name:'QA Latest',username:'qa',password:'qa',authMode:'session'}),url);assert.equal(conn.version,'3.15.0');
 await app.evaluate(({dialog},path)=>{dialog.showOpenDialog=async()=>({canceled:false,filePaths:[path]})},resolve(process.env.MPV_TEST_PATH||'artifacts/mpv-qa/mpv.exe'));
 await page.evaluate(async()=>{await window.mediaCenter.chooseMpv();await window.mediaCenter.command({action:'volume',value:0})});
 await page.getByRole('button',{name:'Open Downtify',exact:true}).click();await page.locator('.sidebar').getByRole('button',{name:'Downtify',exact:true}).click();const nav=require('./downtify-navigation.cjs')(page);await nav('Charts');
 assert.equal(await page.getByRole('navigation',{name:'Downtify views'}).count(),0);const trail=page.getByRole('navigation',{name:'Breadcrumb'});await trail.getByText('Charts',{exact:true}).waitFor();
 // Cover action plays the full album without opening its detail page; >20s simulates cold server preparation.
 const before=performance.now();const play=page.getByRole('button',{name:'Play album QA Discovery Album',exact:true});await play.locator('..').hover();await play.click();
 await waitPlayback(s=>s.status==='loading');
 await waitPlayback(s=>s.status==='playing'&&s.position>0);assert.ok(performance.now()-before>20000,'Must survive the old readiness deadline: '+(performance.now()-before));
 assert.equal(await trail.locator('[aria-current=page]').innerText(),'Charts');await page.screenshot({path:resolve('artifacts/downtify-315-charts.png'),animations:'disabled'});await page.evaluate(()=>window.mediaCenter.command({action:'stop'}));
 const coldLoadMs=performance.now()-before;
 // Artist and album hierarchy live entirely in the global top bar.
 await page.locator('.dt-collection.artist-card').filter({hasText:'QA Artist'}).click();await trail.getByText('QA Artist',{exact:true}).waitFor();
 // Use the discography's real collection button, independently of quick-play.
 const release=page.locator('.artist-discography button').filter({hasText:'QA Discovery Album'}).first();await release.waitFor();await release.click();await trail.getByText('QA Discovery Album',{exact:true}).waitFor();await trail.getByRole('button',{name:'Go to QA Artist',exact:true}).click();
 await trail.getByRole('button',{name:'Go to Charts',exact:true}).click();
 await fetch(new URL('__stream_control?delay=60000',url));await page.getByRole('button',{name:'Play QA Discovery (Album version)',exact:true}).click();
 await waitPlayback(s=>s.status==='loading');await new Promise(r=>setTimeout(r,1000));
 const stop=performance.now();await page.evaluate(()=>window.mediaCenter.command({action:'stop'}));const cancelMs=performance.now()-stop;assert.ok(cancelMs<5000,'Stop must cancel a pending cold stream');const state=await page.evaluate(()=>window.mediaCenter.playback());assert.equal(state.status,'idle');
 await nav('Home');await page.getByRole('button',{name:'Listen now',exact:true}).waitFor();
 const noOverflow=async()=>assert.ok(await page.locator('.dt-page').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await page.locator('.workspace').evaluate(e=>e.scrollTop=0);await noOverflow();await page.screenshot({path:resolve('artifacts/downtify-315-room.png'),animations:'disabled'});
 await page.setViewportSize({width:1024,height:800});await noOverflow();await page.screenshot({path:resolve('artifacts/downtify-315-room-compact.png'),animations:'disabled'});
 const requestState=await(await fetch(new URL('__stream_state',url))).json();assert.ok(requestState.requests.some(r=>r.path==='stream-ready'));assert.equal(await page.locator('.dt-page button button').count(),0);assert.ok(requestState.requests.some(r=>r.path==='/api/songs/search'&&r.query.query==='QA Artist QA Discovery (Album version)'));assert.ok(requestState.requests.some(r=>r.path==='/api/stream/file'&&r.query.video_id==='abcdefghijk'));assert.ok(!requestState.requests.some(r=>/download/.test(r.path)&&r.method==='POST'));assert.deepEqual(errors,[]);
 writeFileSync(resolve('artifacts/downtify-315-result.json'),JSON.stringify({passed:true,version:conn.version,coldLoadMs,cancelMs,requests:requestState.requests,errors},null,2));console.log('Downtify 3.15 cold-load, metadata matching, album Play and top breadcrumbs passed');
 }catch(e){console.log(JSON.stringify(await(await fetch(new URL('__stream_state',url))).json()));if(app){const page=await app.firstWindow();await page.screenshot({path:resolve('artifacts/downtify-315-failure.png')});console.log((await page.locator('body').innerText()).slice(-4500))}throw e}finally{if(app)await app.close();server.closeAllConnections();await new Promise(r=>server.close(r))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
