import {registerAbsManagement} from './abs-management'
import {indexedRecommendations,indexedVideoRecommendations} from './indexed-recommendations'
import {LibraryIndex} from './library-index'
import {libraryIndexSources} from './library-index-sources'
import {indexQuery,creatorQuery} from '../shared/library-index'
import {registerDowntify} from './downtify'
import {VideoHost} from './video-host'
import {registerJellyfin} from './jellyfin'
import type {JellyfinPlayer} from './jellyfin-player'
import {appearanceRecovery} from './appearance-recovery'
import {installedFonts} from './installed-fonts'
import {registerMixes} from './mixes'
import {decoratePersonal} from './personal-display'
import {registerPersonal} from './personal-library'
import {registerPodcastDiscovery} from './podcast-discovery'
import {registerStudio} from './studio'
import {outputSchema} from './studio-preferences'
import {UndoJournal} from './undo'
import {WindowsMedia} from './windows-media'
import {PodcastAutomation} from './podcast-automation'
import {registerExperience} from './experience'
import {LocalWatcher} from './local-watch'
import {experienceSchema} from '../shared/experience'
import {writeFile} from 'node:fs/promises'
import {customCssSchema} from '../shared/custom-css'
import { readThemeCss } from './custom-css'
import { LyricsClient } from './lyrics'
import { automaticLyrics } from './lyric-sources'
import { progressKey } from '../shared/timeline'
import type { LyricsResult } from '../shared/lyrics'
import { app, BrowserWindow, dialog, globalShortcut, powerMonitor, ipcMain, session, Tray, Menu, nativeImage, shell } from 'electron'
import { join, extname } from 'node:path'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { Store } from './store'
import { Mpv } from './mpv'
import { Player } from './player'
import { Audiobookshelf } from './providers/audiobookshelf'
import { Navidrome } from './providers/navidrome'
import { serverUrl } from './providers/http'
import { LocalFiles } from './local'
import { registerFeatures, queueItemSchema, preferenceSchema } from './features'
import { autoUpdater } from 'electron-updater'
import { Updates } from './updates'
import { APP_VERSION } from '../shared/version'
import { Downloads } from './downloads'
import { registerDaily } from './daily'
import { DiscordPresence, registerDiscord } from './discord'

let window: BrowserWindow | undefined
let miniWindow: BrowserWindow | undefined
let downloads: Downloads
let discord: DiscordPresence
let libraryIndex: LibraryIndex | undefined
let store: Store
let jellyfin: JellyfinPlayer | undefined
let player: Player
let windowsMedia:WindowsMedia|undefined,podcastAutomation:PodcastAutomation|undefined
let localWatcher:LocalWatcher|undefined
function recoverAppearance(action:'get'|'start'|'restore') {
  const active=appearanceRecovery(store,action)
  if(action!=='get')for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('theme:state',store.preferences())
  return active
}
async function appearanceRecoveryDialog(){
  const active=recoverAppearance('get')
  const answer=await dialog.showMessageBox({type:'question',title:'Appearance recovery',message:'Start with default appearance',detail:'Use this if imported CSS or custom colors make the app difficult to use. Your saved appearance is kept for restoration in Settings.',buttons:active?['Keep defaults','Restore saved appearance']:['Cancel','Use defaults'],defaultId:0,cancelId:0,noLink:true})
  if(answer.response===1)recoverAppearance(active?'restore':'start')
}
let resetting=false
let quitting = false
let tray: Tray | undefined
const id = z.string().min(1).max(512)
const connectionSchema = z.object({ provider: z.enum(['navidrome', 'audiobookshelf']), name: z.string().trim().min(1).max(100), url: z.string().trim().url().max(2048), username: z.string().max(256), secret: z.string().min(1).max(8192) }).strict()
const librarySchema = z.object({ id, serverId: id, name: z.string(), kind: z.enum(['music', 'audiobooks', 'podcasts']) }).strict()
const commandSchema = z.union([
  z.object({ action: z.enum(['toggle', 'next', 'previous', 'stop', 'shuffle']) }).strict(),
  z.object({ action: z.literal('seek'), value: z.number().finite().min(0) }).strict(),
  z.object({ action: z.literal('speed'), value: z.number().finite().min(0.5).max(3) }).strict(),
  z.object({ action: z.literal('volume'), value: z.number().finite().min(0).max(100) }).strict(),
  z.object({ action: z.literal('sleep'), value: z.number().finite().min(0).max(240) }).strict(),
  z.object({ action: z.literal('repeat'), value: z.enum(['off', 'all', 'one']) }).strict()
])
function jellyfinActive(){return jellyfin&&jellyfin.state.foreground&&jellyfin.state.status!=='idle'?jellyfin:undefined}
async function mediaCommand(input:import('../shared/types').PlayerCommand){const jf=jellyfinActive();if(jf&&['toggle','next','previous','stop','volume','seek'].includes(input.action)){await jf.command(input as import('../shared/jellyfin').JfCommand);return}await player.command(input)}
function provider(id: string) { const { config, secret } = store.connection(id); return config.provider === 'navidrome' ? new Navidrome(config, secret) : new Audiobookshelf(config, secret) }
function handle<T extends z.ZodTypeAny>(channel: string, schema: T, action: (input: z.infer<T>) => unknown) {
  ipcMain.handle(channel, async (event, raw) => {
    const owner = [window, miniWindow].find(w => w && !w.isDestroyed() && event.sender === w.webContents && event.senderFrame === w.webContents.mainFrame)
    if (!owner || (owner === miniWindow && !['personal:cover','player:get','player:command','player:seek','item:cover','local:cover','preferences:get','experience:get','mini:command','mini:get'].includes(channel))) throw new Error('Untrusted desktop request.')
    if(resetting)throw Error('The application is resetting.')
    const parsed = schema.safeParse(raw)
    if (!parsed.success) throw new Error('Invalid desktop request. Please check the entered values.')
    try { if(channel==='data:reset'&&parsed.data==='all')await jellyfin?.command({action:'stop'}); const result=await action(parsed.data);if(channel==='data:reset'&&result){for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('personal:changed');player.refreshPersonal()}if(channel==='backup:restore'){for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('personal:changed');localWatcher?.refresh();for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('experience:state',experienceSchema.parse(store.get('experience')??{}))}if(channel==='preferences:save'||channel==='backup:restore')for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('theme:state',store.preferences());return ['music:browse','music:browse-all','music:detail','spoken:browse','spoken:continue','item:detail','local:browse','local:library','daily:home','home:get','history:list','library:browse','home:pins','personal:resolve'].includes(channel)?decoratePersonal(result,store,parsed.data):result }
    catch (error) {
      if (error instanceof z.ZodError) throw new Error('The server response does not match the supported API format. Check the server version and selected library.')
      throw error instanceof Error ? error : new Error('The operation failed.')
    }
  })
}
function createWindow() {
  window = new BrowserWindow({ width: 1440, height: 940, minWidth: 1024, minHeight: 720, frame: false, backgroundColor: '#121416', title: 'Media Center', show: process.env.MEDIA_CENTER_SMOKE !== '1', autoHideMenuBar: true, webPreferences: { preload: join(__dirname, '../preload/index.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true } })
  window.on('leave-full-screen',()=>jellyfin?.setFullscreen(false));window.on('enter-full-screen',()=>{if(jellyfin?.state.status!=='idle')jellyfin?.setFullscreen(true)})
  window.removeMenu()
  // On Windows, fullscreen events fire before Electron updates isFullScreen().
  const publishWindowState=()=>setImmediate(()=>{if(window&&!window.isDestroyed())window.webContents.send('window:state',windowState())})
  window.on('maximize',publishWindowState).on('unmaximize',publishWindowState).on('enter-full-screen',publishWindowState).on('leave-full-screen',publishWindowState).on('focus',publishWindowState).on('blur',publishWindowState)
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.isAutoRepeat) return
    if(input.control&&input.shift&&input.key==='F9'){event.preventDefault();void appearanceRecoveryDialog()}
    if (input.key === 'F11') { event.preventDefault(); window?.setFullScreen(!window.isFullScreen()) }
    if (input.key === 'Escape' && window?.isFullScreen()) { event.preventDefault(); window.setFullScreen(false) }
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', event => event.preventDefault())
  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) void window.loadURL(process.env.ELECTRON_RENDERER_URL)
  else void window.loadFile(join(__dirname, '../renderer/index.html'))
  window.on('closed', () => { window = undefined })
  window.on('close', event => { if (!quitting && store.preferences().closeToTray && tray) { event.preventDefault(); window?.hide() } })
}
function windowState() {
  return {maximized:window?.isMaximized()??false,fullscreen:window?.isFullScreen()??false,focused:window?.isFocused()??false}
}
function createMini() {
  if (miniWindow && !miniWindow.isDestroyed()) { miniWindow.show();return }
  miniWindow = new BrowserWindow({width:440,height:248,minWidth:360,minHeight:232,maxHeight:320,frame:false,alwaysOnTop:true,backgroundColor:'#121416',title:'Media Center mini player',autoHideMenuBar:true,webPreferences:{preload:join(__dirname,'../preload/index.js'),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true}})
  // Explicit Windows level avoids the floating level's taskbar repositioning clearing topmost.
  miniWindow.setAlwaysOnTop(store.get<boolean>('miniPinned')??true,process.platform==='win32'?'normal':'floating')
  miniWindow.on('always-on-top-changed',()=>{if(miniWindow&&!miniWindow.isDestroyed())miniWindow.webContents.send('mini:state',{pinned:miniWindow.isAlwaysOnTop()})})
  miniWindow.on('show',()=>miniWindow?.setAlwaysOnTop(store.get<boolean>('miniPinned')??true,process.platform==='win32'?'normal':'floating'))
  miniWindow.webContents.setWindowOpenHandler(()=>({action:'deny'}));miniWindow.webContents.on('will-navigate',e=>e.preventDefault());miniWindow.on('closed',()=>{miniWindow=undefined})
  if(!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {const url=new URL(process.env.ELECTRON_RENDERER_URL);url.searchParams.set('mini','1');void miniWindow.loadURL(url.href)} else void miniWindow.loadFile(join(__dirname,'../renderer/index.html'),{query:{mini:'1'}})
}
if (!app.requestSingleInstanceLock()) app.quit()
else if(process.argv.includes('--quit-for-install')) app.quit()
else {
  app.on('second-instance', (_event,args) => { if(args.includes('--quit-for-install')){app.quit();return}if(args.includes('--safe-appearance')&&store)recoverAppearance('start');void app.whenReady().then(()=>{if(!window)createWindow();if (window?.isMinimized()) window.restore(); window?.show(); window?.focus()}) })
  void app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false))
    session.defaultSession.setPermissionCheckHandler(() => false)
    store = new Store(join(app.getPath('userData'), 'media-center.sqlite'))
    if(process.argv.includes('--safe-appearance'))recoverAppearance('start')
    handle('theme:recovery',z.enum(['get','start','restore']),recoverAppearance)
    powerMonitor.on('suspend',()=>{void player.suspend().catch(()=>{});void jellyfin?.pause().catch(()=>{})})
    powerMonitor.on('resume',()=>{store.cacheClear('music:');for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('system:resume')})
    const mpv = new Mpv(), local = new LocalFiles(store); downloads = new Downloads(join(app.getPath('userData'),'downloads'),store,provider); player = new Player(mpv, store, provider, local, downloads)
    const downtify=registerDowntify(handle,store,player,()=>{for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('downtify:changed')})
    app.on('before-quit',()=>{void downtify.close()})
    jellyfin=registerJellyfin(handle,store,async()=>{if(player.state.status==='playing')await player.suspend()},new VideoHost(()=>window),()=>!!player.state.privateListening)
    jellyfin.on('state',state=>{if(window&&!window.isDestroyed())window.webContents.send('jellyfin:state',state)})
    player.on('state', state => { if(state.status==='playing'){jellyfin?.background();void jellyfin?.pause().catch(()=>{})} for(const w of [window,miniWindow]) if(w && !w.isDestroyed()) w.webContents.send('player:state',state) })
    downloads.on('state',state=>{if(window && !window.isDestroyed()) window.webContents.send('downloads:state',state)})
    const lyrics=new LyricsClient(store)
    const lyricTarget=(key:string)=>{
      const target=player.state.queue[player.state.queueIndex]?.target
      if(!target||!['music-track','downtify-track','local-file'].includes(target.kind)||progressKey(target)!==key)throw new Error('The playing track changed. Open lyrics for the current song.')
    }
    const lyricKey=z.string().min(1).max(10000)
    handle('lyrics:search',z.object({key:lyricKey,query:z.string().trim().min(2).max(300)}).strict(),async i=>{lyricTarget(i.key);const results=await lyrics.search(i.query);lyricTarget(i.key);return results})
    handle('lyrics:bind',z.object({key:lyricKey,id:z.number().int().positive().safe()}).strict(),async i=>{lyricTarget(i.key);const record=await lyrics.get(i.id);lyricTarget(i.key);if(record.status==='missing')throw new Error('This result contains no lyrics. Choose another result.');lyrics.save(i.key,record)})
    handle('lyrics:clear',z.object({key:lyricKey}).strict(),i=>{lyricTarget(i.key);lyrics.clear(i.key)})
    handle('lyrics:get',z.object({refresh:z.boolean().optional()}).strict(),async i=>{
      const item=player.state.queue[player.state.queueIndex],target=item?.target
      const key=target?progressKey(target):'',base={key,title:item?.title??'',artist:item?.subtitle??'',plain:'',lines:[]}
      if(!target||!['music-track','downtify-track','local-file'].includes(target.kind))return {...base,status:'unsupported'} satisfies LyricsResult
      const binding=lyrics.saved(key)
      if(binding)return {...binding,key,saved:true,recordId:binding.id} satisfies LyricsResult
      let signature: import('../shared/lyrics').LyricsSignature | undefined
      const content=await automaticLyrics({
        source:target.kind==='local-file'?'embedded':target.kind==='downtify-track'?'downtify':'navidrome',
        assertCurrent:()=>lyricTarget(key),
        preferred:async()=>{
          if(target.kind==='local-file')return local.lyrics(target.rootId,target.fileId)
          if(target.kind==='downtify-track')return downtify.lyrics(target.serverId,target.trackId)
          if(target.kind==='music-track'){
            const p=provider(target.serverId);if(!(p instanceof Navidrome))throw new Error('Choose a music source.')
            return p.lyrics(target.trackId)
          }
        },
        fallback:async()=>{
          if(target.kind==='music-track'){
            const p=provider(target.serverId);if(!(p instanceof Navidrome))throw new Error('Choose a music source.')
            const metadataKey='lyrics-metadata:'+key
            try{const track=await p.track(target.trackId);signature={title:track.title,artist:track.artist,album:track.album,duration:track.duration};store.cacheSet(metadataKey,signature)}catch(e){const saved=store.cache<import('../shared/lyrics').LyricsSignature>(metadataKey);if(!saved)throw e;signature=saved.value}
          }else if(target.kind==='downtify-track'){
            signature={title:item.title,artist:item.subtitle,album:item.context??'',duration:player.state.duration}
          }else if(target.kind==='local-file'){
            const file=await local.metadata(target.rootId,target.fileId);signature={title:file.title,artist:file.artist,album:file.album,duration:file.duration}
          }
          lyricTarget(key)
          if(!signature?.title.trim()||!signature.artist.trim())throw new Error('Track title and artist tags are needed to find lyrics on LRCLIB.')
          return lyrics.lookup(signature,!!i.refresh)
        },
      })
      const saved=lyrics.saved(key)
      return saved?{...saved,key,saved:true,recordId:saved.id}:{...base,title:signature?.title??base.title,artist:signature?.artist??base.artist,...content} satisfies LyricsResult
    })
    handle('lyrics:seek',z.object({key:z.string().max(10000),time:z.number().finite().nonnegative()}).strict(),async i=>{
      const target=player.state.queue[player.state.queueIndex]?.target
      if(!target||!['music-track','downtify-track','local-file'].includes(target.kind)||progressKey(target)!==i.key)throw new Error('The playing track changed.')
      if(i.time>player.state.duration||!['playing','paused'].includes(player.state.status))throw new Error('This lyric position is not available for playback.')
      await player.command({action:'seek',value:i.time})
    })
    const undo=new UndoJournal(state=>{if(window&&!window.isDestroyed())window.webContents.send('undo:state',state)})
    handle('undo:get',z.undefined(),()=>undo.snapshot());handle('undo:apply',z.undefined(),()=>undo.undo())
    const localIndex=registerFeatures(handle, store, player, local, provider, () => window!,undo)
    const daily=registerDaily(handle,store,player,downloads,provider,()=>window!,undo)
    const indexSources=()=>libraryIndexSources(store,local,localIndex,provider,downtify.provider,()=>daily.inbox())
    try{libraryIndex=new LibraryIndex(join(app.getPath('userData'),'library-index.sqlite'),indexSources)}catch{libraryIndex=new LibraryIndex(':memory:',indexSources,250000,'The persistent metadata index could not open. Search is using a temporary index; check disk space and restart. Your settings and downloaded media are unchanged.')}
    registerAbsManagement(handle,id=>{const p=provider(id);if(!(p instanceof Audiobookshelf))throw Error('Choose an Audiobookshelf server.');return p},()=>window!,serverId=>{libraryIndex!.refresh(true,'server:'+serverId);for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('personal:changed')})
    handle('library-index:video-recommendations',z.string().min(1).max(2048),id=>indexedVideoRecommendations(libraryIndex!,store,id))
    handle('library-index:search',indexQuery,i=>{libraryIndex!.refresh();return libraryIndex!.search(i)})
    handle('library-index:creator',creatorQuery,i=>libraryIndex!.creatorBooks(i))
    handle('library-index:status',z.undefined(),()=>libraryIndex!.status())
    handle('library-index:pause',z.undefined(),()=>libraryIndex!.pause())
    handle('library-index:refresh',z.undefined(),()=>libraryIndex!.refresh(true))
    const experienceChanged=()=>{localWatcher?.refresh();for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('experience:state',experienceSchema.parse(store.get('experience')??{}))}
    registerExperience(handle,store,player,downloads,local,localIndex,provider,()=>window!,()=>daily.inbox(),experienceChanged,async()=>{
      undo.clear();resetting=true;try{podcastAutomation?.stop();await player.command({action:'stop'});await player.edit({action:'clear'});const result=await downloads.batch(downloads.snapshot().entries.map(e=>e.id),'remove');if(result.failed.length)throw Error('Some downloads are in use. Close other players and try again.');localWatcher?.stop();windowsMedia?.stop();discord.stop();await downloads.stop();await player.shutdown();await session.defaultSession.clearCache();await session.defaultSession.clearStorageData();store.resetData('all');setTimeout(()=>{app.relaunch();app.exit(0)},150)}catch(e){resetting=false;throw e}
    },undo,downtify.provider,()=>libraryIndex?.clear(),scope=>indexedRecommendations(libraryIndex!,store,scope))
    registerPodcastDiscovery(handle,store,provider,()=>window!)
    registerMixes(handle,store,local,localIndex,provider)
    registerPersonal(handle,store,player,local,downloads,provider,()=>window!,()=>{for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('personal:changed')})
    registerStudio(handle,store,player,local,localIndex,lyrics,provider,()=>window!,()=>{for(const w of [window,miniWindow])if(w&&!w.isDestroyed()){w.webContents.send('theme:state',store.preferences());w.webContents.send('studio:changed')}},()=>downloads.snapshot().entries.length,()=>jellyfin?.state)
    localWatcher=new LocalWatcher(local,localIndex,store,experienceChanged)
    podcastAutomation=new PodcastAutomation(store,downloads,player,()=>daily.inbox(true))
    discord=new DiscordPresence(store,player,provider,local,jellyfin);registerDiscord(handle,discord)
    handle('mini:get',z.undefined(),()=>({pinned:miniWindow?.isAlwaysOnTop()??false}))
    handle('mini:command',z.object({action:z.enum(['open','close','main','pin']),pinned:z.boolean().optional()}).strict(),i=>{
      if(i.action==='open')createMini()
      else if(i.action==='close')miniWindow?.close()
      else if(i.action==='pin'){
        if(!miniWindow||miniWindow.isDestroyed())throw new Error('Open the mini player first.')
        const pinned=i.pinned??true
        miniWindow.setAlwaysOnTop(pinned,process.platform==='win32'?'normal':'floating')
        if(miniWindow.isAlwaysOnTop()!==pinned)throw new Error('Windows could not change the pin state. Try again.')
        store.set('miniPinned',pinned)
      }else {if(!window)createWindow();window?.show();window?.focus()}
      return {pinned:miniWindow?.isAlwaysOnTop()??false}
    })
    const updates = new Updates(autoUpdater, app.isPackaged ? app.getVersion() : APP_VERSION, app.isPackaged && process.platform === 'win32', async () => { await player.command({ action: 'stop' }) })
    updates.on('state', state => { if (window && !window.isDestroyed()) window.webContents.send('updates:state', state) })
    handle('release:news',z.enum(['get','seen','changelog']),async action=>{if(action==='seen')store.set('release-seen',app.getVersion());if(action==='changelog')await shell.openExternal('https://github.com/creativekamrul/media-center/blob/main/CHANGELOG.md');return {version:app.getVersion(),unread:store.get('release-seen')!==app.getVersion()}})
    handle('updates:get', z.undefined(), () => updates.state)
    handle('updates:check', z.undefined(), () => updates.check())
    handle('updates:download', z.undefined(), () => updates.download())
    handle('updates:install', z.undefined(), () => updates.install())
    handle('window:fullscreen', z.enum(['toggle','exit']), action => { if(window && !window.isDestroyed()) window.setFullScreen(action === 'toggle' ? !window.isFullScreen() : false) })
    handle('window:controls',z.enum(['get','minimize','maximize','close']),action=>{
      if(window&&!window.isDestroyed()){
        if(action==='minimize')window.minimize()
        if(action==='maximize'&&!window.isFullScreen()){if(window.isMaximized())window.unmaximize();else window.maximize()}
        if(action==='close')window.close()
      }
      return windowState()
    })
    handle('appearance:fonts',z.undefined(),()=>installedFonts())
    handle('theme:preview', preferenceSchema.nullable(), prefs => { if(miniWindow && !miniWindow.isDestroyed()) miniWindow.webContents.send('theme:state', prefs ?? store.preferences()) })
    handle('theme:export-css', customCssSchema, async css => {
      const result=await dialog.showSaveDialog(window!,{title:'Export current theme CSS',defaultPath:'Media-Center-theme.css',filters:[{name:'CSS theme',extensions:['css']}]})
      if(result.canceled||!result.filePath)return false
      await writeFile(result.filePath,css,'utf8');return true
    })
    handle('theme:import-css', z.undefined(), async () => {
      const result = await dialog.showOpenDialog(window!, {title:'Import custom theme CSS', filters:[{name:'CSS theme', extensions:['css']}], properties:['openFile']})
      return result.canceled || !result.filePaths[0] ? null : readThemeCss(result.filePaths[0])
    })
    handle('settings:get', z.undefined(), () => store.settings())
    handle('connections:save', connectionSchema, async input => {
      serverUrl(input.url, '')
      if (input.provider === 'navidrome' && !input.username.trim()) throw new Error('Enter your Navidrome username.')
      const config = { ...input, id: randomUUID() }
      const p = input.provider === 'navidrome' ? new Navidrome(config, input.secret) : new Audiobookshelf(config, input.secret)
      await p.test()
      return store.saveConnection(input, config.id)
    })
    handle('connections:test', id, async id => { await provider(id).test(); return 'Connection successful.' })
    handle('connections:update', connectionSchema.extend({id,secret:z.string().max(8192)}), async input => {
      const previous=store.connection(input.id)
      if(input.provider!==previous.config.provider)throw Error('A saved server cannot change provider.')
      const url=serverUrl(input.url,'').href,oldUrl=serverUrl(previous.config.url,'').href
      if(!input.secret&&(url!==oldUrl||input.username!==previous.config.username))throw Error('Enter credentials again when changing the address or username.')
      const {id:serverId,...fields}=input;const next={...fields,secret:input.secret||previous.secret}
      const p=input.provider==='navidrome'?new Navidrome({...fields,id:serverId},next.secret):new Audiobookshelf({...fields,id:serverId},next.secret)
      await p.test()
      if(player.state.queue.some(q=>q.target.serverId===serverId))await player.command({action:'stop'})
      const saved=store.saveConnection(next,serverId);store.cacheClear('libraries:'+serverId);store.cacheClear('music:');store.cacheClear('podcast-inbox');return saved
    })
    handle('connections:remove', id, async id => { if (player.state.queue.some(q => q.target.serverId === id)) await player.command({ action: 'stop' }); store.removeConnection(id) })
    handle('settings:mpv', z.undefined(), async () => {
      const result = await dialog.showOpenDialog(window!, { title: 'Choose your MPV executable', properties: ['openFile'], filters: process.platform === 'win32' ? [{ name: 'MPV executable', extensions: ['exe'] }] : [] })
      if (result.canceled || !result.filePaths[0]) return null
      const path = result.filePaths[0]
      if (process.platform === 'win32' && extname(path).toLowerCase() !== '.exe') throw new Error('Choose an .exe file.')
      await player.command({ action: 'stop' }); await mpv.start(path); store.set('mpvPath', path); return path
    })
    handle('settings:audio', z.object({ exclusive: z.boolean(), audioDevice: z.string().min(1).max(1024) }).strict(), async input => {const oldDevice=store.settings().audioDevice;if(store.get('output-profile:'+oldDevice))store.set('output-profile:'+oldDevice,{volume:player.state.volume,equalizer:store.preferences().equalizer});store.set('exclusive', input.exclusive); store.set('audioDevice', input.audioDevice);const saved=outputSchema.nullish().parse(store.get('output-profile:'+input.audioDevice));if(saved){store.set('preferences',{...store.preferences(),equalizer:saved.equalizer});await player.command({action:'volume',value:saved.volume});for(const w of [window,miniWindow])if(w&&!w.isDestroyed())w.webContents.send('theme:state',store.preferences())} })
    handle('audio:devices', z.undefined(), async () => { await mpv.start(store.settings().mpvPath); return z.array(z.object({ name: z.string(), description: z.string() })).parse(await mpv.command(['get_property', 'audio-device-list'])) })
    handle('libraries:list', z.undefined(), async () => {
      store.cacheClear('music:')
      const connections = store.connections()
      const results = await Promise.allSettled(connections.map(async c => {const libraries=await provider(c.id).libraries();store.cacheSet('libraries:'+c.id,libraries);return libraries}))
      return { libraries: results.flatMap((r,i) => r.status === 'fulfilled' ? r.value : store.cache<import('../shared/types').Library[]>('libraries:'+connections[i].id)?.value??[]), errors: results.flatMap((r, i) => r.status === 'rejected' ? [`${connections[i].name}: Could not load libraries. Check the server connection and permissions.`] : []) }
    })
    handle('library:browse', z.object({ library: librarySchema, page: z.number().int().min(0).max(100000), search: z.string().max(500) }).strict(), input => provider(input.library.serverId).browse(input.library, input.page, input.search))
    handle('item:detail', z.object({ serverId: id, itemId: id }).strict(), async input => {
      const p = provider(input.serverId)
      if (p instanceof Navidrome) return p.detail(input.itemId)
      const item = await p.detail(input.itemId); return item.kind === 'audiobook' ? { kind: 'audiobook', item } : { kind: 'podcast-show', item }
    })
    handle('item:cover', z.object({ serverId: id, itemId: id }).strict(), input => downtify.has(input.serverId)?downtify.cover(input.serverId,input.itemId):downloads.cover(input.serverId,input.itemId) ?? provider(input.serverId).cover(input.itemId))
    handle('player:play', z.object({ queue: z.array(queueItemSchema).min(1).max(5000), index: z.number().int().min(0), position: z.number().finite().min(0).optional() }).strict(), async input => { if (input.index >= input.queue.length) throw new Error('Queue position is out of bounds.'); await player.play(input.queue, input.index, input.position) })
    handle('player:command', commandSchema, input => mediaCommand(input))
    handle('player:seek',z.object({key:z.string().max(10000),queueIndex:z.number().int().min(0).max(4999),time:z.number().finite().nonnegative()}).strict(), i=>player.seekTo(i))
    handle('player:get', z.undefined(), () => player.snapshot())
    const mediaKeys=[['MediaPlayPause','toggle'],['MediaNextTrack','next'],['MediaPreviousTrack','previous'],['MediaStop','stop']] as const
    const mediaAvailable=(ready:boolean)=>{for(const [key,action]of mediaKeys){globalShortcut.unregister(key);if(!ready)globalShortcut.register(key,()=>{void mediaCommand({action}).catch(()=>{})})}}
    mediaAvailable(false)
    windowsMedia=new WindowsMedia(player,async item=>{const t=item.target;if(t.kind==='downtify-track')return downtify.cover(t.serverId,t.trackId);if(t.kind==='downtify-episode')return downtify.cover(t.serverId,'podcast-'+t.showId);if(t.kind==='local-file')return local.cover(t.rootId,t.fileId);const id=item.cover??(t.kind==='music-track'?t.trackId:t.kind==='audiobook'?t.bookId:t.kind==='podcast-episode'?t.showId:'');return id?downloads.cover(t.serverId,id)??await provider(t.serverId).cover(id):null},mediaAvailable,{
      snapshot:()=>{const jf=jellyfinActive();if(!jf)return;const s=jf.state,i=s.queue[s.index];return {title:i?.title??'Jellyfin',subtitle:i?.subtitle??'',status:s.status,position:s.position,duration:s.duration}},
      command:async(action,value)=>{const jf=jellyfinActive();if(!jf)return;if(action==='play'&&jf.state.status==='paused'||action==='pause'&&jf.state.status==='playing')await jf.command({action:'toggle'});else if(action==='seek'&&Number.isFinite(value)&&value!>=0)await jf.command({action:'seek',value:value!});else if(['next','previous','stop'].includes(action))await jf.command({action:action as 'next'|'previous'|'stop'})},
      subscribe:fn=>{jellyfin!.on('state',fn);return()=>jellyfin!.off('state',fn)}
    })
    createWindow()
    // One check per launch; development and fixture runs never contact the release service.
    if(process.env.MEDIA_CENTER_SMOKE!=='1')void updates.start()
    const icon = nativeImage.createFromPath(app.isPackaged ? join(process.resourcesPath, 'icon.ico') : join(__dirname, '../../build/icon.ico'))
    if (!icon.isEmpty()) {
      tray = new Tray(icon); tray.setToolTip('Media Center')
      const show = () => { if (!window) createWindow(); window?.show(); window?.focus() }
      tray.on('double-click', show)
      tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Open Media Center', click: show }, { label: 'Play / pause', click: () => { void mediaCommand({ action: 'toggle' }).catch(() => {}) } }, { label: 'Next', click: () => { void mediaCommand({ action: 'next' }).catch(() => {}) } }, { type: 'separator' }, {label:'Appearance recovery...',click:()=>{void appearanceRecoveryDialog()}}, { label: 'Quit', click: () => app.quit() }]))
    }
    app.on('activate', () => { if (!window) createWindow() })
  })
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
  app.on('before-quit', event => {
    if (quitting || !player) return
    event.preventDefault(); quitting = true; windowsMedia?.stop();podcastAutomation?.stop();localWatcher?.stop(); discord?.stop(); globalShortcut.unregisterAll(); tray?.destroy(); tray = undefined
    void Promise.allSettled([player.shutdown(),downloads.stop(),jellyfin?.shutdown()]).finally(() => { libraryIndex?.close(); store.close(); app.quit() })
  })
}
