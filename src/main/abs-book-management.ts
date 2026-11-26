import {createHash} from 'node:crypto'
import {z} from 'zod'
import {bookChapter,bookMetadata,validateBookChapters,type BookEditSnapshot} from '../shared/abs-management'
import type {Audiobookshelf} from './providers/audiobookshelf'
import {request,serverUrl} from './providers/http'

export async function bookSnapshot(provider:Audiobookshelf,bookId:string):Promise<BookEditSnapshot>{
 const raw=z.object({mediaType:z.literal('book'),updatedAt:z.number().optional(),media:z.object({duration:z.number().finite().nonnegative(),metadata:z.record(z.unknown()),chapters:z.array(bookChapter).default([])}).passthrough()}).parse(await provider.get(`api/items/${encodeURIComponent(bookId)}?expanded=1`))
 const m=raw.media.metadata
 const metadata=bookMetadata.parse({title:m.title,subtitle:m.subtitle??'',description:m.description??'',authors:z.array(z.object({name:z.string()})).parse(m.authors??[]),narrators:m.narrators??[],series:z.array(z.object({id:z.string().optional(),name:z.string(),sequence:z.union([z.string(),z.number()]).nullish()})).parse(m.series??[]).map(s=>({...s,sequence:s.sequence==null?'':String(s.sequence)})),genres:m.genres??[],publishedYear:m.publishedYear==null?'':String(m.publishedYear),publisher:m.publisher??'',language:m.language??'',isbn:m.isbn??'',asin:m.asin??''})
 return {revision:createHash('sha256').update(JSON.stringify([raw.updatedAt,raw.media])).digest('hex'),metadata,chapters:raw.media.chapters,duration:raw.media.duration}
}
export async function applyBookEdit(provider:Audiobookshelf,bookId:string,revision:string,edit:{metadata?:BookEditSnapshot['metadata'];chapters?:BookEditSnapshot['chapters']}){
 const current=await bookSnapshot(provider,bookId)
 if(current.revision!==revision)throw Error('This book changed on the server. Reload the editor before saving.')
 if(edit.chapters)validateBookChapters(edit.chapters,current.duration)
 const path=`api/items/${encodeURIComponent(bookId)}/${edit.metadata?'media':'chapters'}`
 await request(serverUrl(provider.connection.url,path),{method:edit.metadata?'PATCH':'POST',headers:{...provider.headers,'Content-Type':'application/json'},body:JSON.stringify(edit.metadata?{metadata:edit.metadata}:{chapters:edit.chapters})})
 return bookSnapshot(provider,bookId)
}
