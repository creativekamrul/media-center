import type {JfItem,JfLibrary} from './jellyfin'
import {z} from 'zod'
import type {SearchResult} from './search-presentation'
import type {PersonResult} from './personal-library'

export const indexQuery=z.object({query:z.string().trim().max(200),type:z.enum(['all','music','artist','album','playlists','tracks','creators','books','podcasts','video','movies','tv']).default('all'),source:z.string().max(1000).default('all'),creator:z.string().trim().min(1).max(1000).optional(),snapshot:z.string().max(64).optional(),offset:z.number().int().min(0).max(1000000).default(0),limit:z.number().int().min(1).max(100).default(60)}).strict()
export type IndexQuery=z.infer<typeof indexQuery>
export const creatorQuery=z.object({key:z.string().min(1).max(3000),snapshot:z.string().max(64).optional(),offset:z.number().int().min(0).max(1000000).default(0),limit:z.number().int().min(1).max(100).default(24)}).strict()
export interface IndexSourceStatus {id:string;name:string;count:number;updated:number;state:'empty'|'refreshing'|'ready'|'error';error?:string}
export interface IndexStatus {warnings?:string[];sources:IndexSourceStatus[];refreshing:boolean}
export interface IndexedPage {snapshot:string;items:SearchResult[];total:number;offset:number;hasMore:boolean;sources:{id:string;name:string}[];status:IndexStatus}
export interface LibraryIndexAPI {
 libraryVideoRecommendations(serverId:string):Promise<{items:{item:JfItem;library:JfLibrary&{serverId:string;serverName:string};reason:string}[];warnings:string[]}>
 libraryCreatorBooks(input:z.infer<typeof creatorQuery>):Promise<{items:PersonResult[];total:number;hasMore:boolean}>
 librarySearch(input:IndexQuery):Promise<IndexedPage>
 libraryIndexStatus():Promise<IndexStatus>
 pauseLibraryIndex():Promise<IndexStatus>
 refreshLibraryIndex():Promise<IndexStatus>
}
