// Source-derived from Downtify 3.15.0 streamResolve.js and stream.py; fictional media only.
const {createFixture:base}=require('../downtify-desktop-313/fixture.cjs');
function createFixture(){
 const server=base(),handler=server.listeners('request')[0];server.removeAllListeners('request');
 const requests=[];let delay=22000;
 const song={song_id:'deezer:42',name:'QA Discovery (Album version)',artists:['QA Artist','QA Guest'],album_name:'QA Discovery Album',duration:30};
 server.on('request',(req,res)=>{
  const u=new URL(req.url,'http://qa');const path=u.pathname.replace(/^\/downtify\//,'/');
  requests.push({at:performance.now(),path,query:Object.fromEntries(u.searchParams),method:req.method});
  const json=v=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(v))};
  if(path==='/__stream_state')return json({requests});
  if(path==='/__stream_control'){delay=Number(u.searchParams.get('delay'));return json({ok:true})}
  if(path==='/api/version')return json('3.15.0');
  if(path==='/api/server/info')return json({product:'Downtify',server_id:'qa-downtify-315',api_version:1,version:'3.15.0',capabilities:{library_sync:true,playlist_editing:true,podcasts:true,lyrics:true,password_sign_in:true,pairing:true}});
  if(path==='/api/finder/search'||path==='/api/discover/chart')return json({tracks:[song],albums:[{album_id:'42',name:song.album_name,artist:'QA Artist'}],artists:[{artist_id:'24',name:'QA Artist'}]});
  if(path==='/api/finder/artist')return json({artist_id:'24',name:'QA Artist',top_songs:[song]});
  if(path==='/api/finder/artist/albums')return json([{album_id:'42',name:song.album_name,artist:'QA Artist'}]);
  if(path==='/api/finder/album')return json({tracks:[song]});
  if(path==='/api/songs/search'&&u.searchParams.get('query')?.includes('QA Discovery'))return json([{song_id:'lmnopqrstuv',name:'Unrelated long mix',artists:['QA Artist'],duration:500},{song_id:'abcdefghijk',name:'QA Discovery',artists:['QA Artist feat. QA Guest'],duration:32}]);
  if(path==='/api/stream/file'){
   const timer=setTimeout(()=>{requests.push({at:performance.now(),path:'stream-ready',delay});if(!res.destroyed)handler(req,res)},delay);
   res.once('close',()=>clearTimeout(timer));return;
  }
  return handler(req,res);
 });return server;
}
module.exports={createFixture};
