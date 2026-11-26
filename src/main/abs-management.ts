import {dialog,type BrowserWindow} from 'electron'
import {readFile,stat} from 'node:fs/promises'
import {basename,extname} from 'node:path'
import type {Handle} from './features'
import {bookRef,bookEdit} from '../shared/abs-management'
import {z} from 'zod'
import {bookSnapshot,applyBookEdit} from './abs-book-management'
import type {Audiobookshelf} from './providers/audiobookshelf'
import {validateArtwork} from './artwork-image'
import {request,serverUrl} from './providers/http'

export function registerAbsManagement(handle:Handle,provider:(serverId:string)=>Audiobookshelf,window:()=>BrowserWindow,changed:(serverId:string,bookId:string)=>void){
 handle('book-management:snapshot',bookRef,i=>bookSnapshot(provider(i.serverId),i.bookId))
 handle('book-management:apply',bookEdit,async input=>{
  const p=provider(input.serverId),before=await bookSnapshot(p,input.bookId)
  if(before.revision!==input.revision)throw Error('This book changed on the server. Reload the editor before saving.')
  const answer=await dialog.showMessageBox(window(),{type:'warning',title:'Save Audiobookshelf changes',message:`Save ${input.metadata?'metadata':'chapter markers'} for “${before.metadata.title}” on Audiobookshelf?`,detail:input.metadata?'These changes affect other clients. Changing author or series names can create or combine server records. Audio files and listening progress are not edited.':'Chapter positions are whole-book seconds. The audio files and listening progress are not edited.',buttons:['Cancel','Save on server'],defaultId:0,cancelId:0,noLink:true})
  if(answer.response!==1)return null
  const saved=await applyBookEdit(p,input.bookId,input.revision,input);changed(input.serverId,input.bookId);return saved
 })
 handle('book-management:cover',bookRef.extend({revision:z.string().length(64)}).strict(),async input=>{
  const p=provider(input.serverId),before=await bookSnapshot(p,input.bookId)
  if(before.revision!==input.revision)throw Error('This book changed on the server. Reload the editor before uploading artwork.')
  const chosen=await dialog.showOpenDialog(window(),{title:'Choose an Audiobookshelf cover',filters:[{name:'Artwork',extensions:['png','jpg','jpeg']}],properties:['openFile']})
  if(chosen.canceled||!chosen.filePaths[0])return null
  const file=chosen.filePaths[0],extension=extname(file).toLowerCase();if(!['.png','.jpg','.jpeg'].includes(extension)||(await stat(file)).size>5*1024*1024)throw Error('Choose a PNG or JPEG up to 5 MB.')
  const bytes=await readFile(file);if(bytes.length>5*1024*1024)throw Error('Choose an image up to 5 MB.');validateArtwork(bytes)
  const answer=await dialog.showMessageBox(window(),{type:'warning',title:'Replace server cover',message:`Replace the cover of “${before.metadata.title}” with ${basename(file)}?`,detail:'The cover changes on Audiobookshelf for all clients. The original audio and your downloaded copies are kept.',buttons:['Cancel','Upload cover'],defaultId:0,cancelId:0,noLink:true});if(answer.response!==1)return null
  if((await bookSnapshot(p,input.bookId)).revision!==input.revision)throw Error('This book changed while choosing artwork. Reload the editor before uploading.')
  const form=new FormData();form.set('cover',new Blob([new Uint8Array(bytes)],{type:extension==='.png'?'image/png':'image/jpeg'}),basename(file))
  await request(serverUrl(p.connection.url,`api/items/${encodeURIComponent(input.bookId)}/cover`),{method:'POST',headers:p.headers,body:form});changed(input.serverId,input.bookId);return bookSnapshot(p,input.bookId)
 })
}
