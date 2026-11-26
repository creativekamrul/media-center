import {z} from 'zod'
import type {MusicArtist} from './types'
const serverId=z.string().min(1).max(2048)
export const radioChange=z.discriminatedUnion('action',[
 z.object({action:z.literal('save'),serverId,id:serverId.optional(),revision:z.string().max(64).optional(),name:z.string().trim().min(1).max(200),stream:z.string().trim().max(4000),homepage:z.string().trim().max(2000)}).strict(),
 z.object({action:z.literal('delete'),serverId,id:serverId,revision:z.string().length(64)}).strict()
])
export interface EditableRadio{id:string;name:string;homepage:string;revision:string}
export interface NavidromeToolsAPI{
 musicArtistInfo(input:{serverId:string;id:string}):Promise<{biography:string;similar:MusicArtist[]}>
 musicRadios(serverId:string):Promise<EditableRadio[]>
 musicRadioChange(input:z.infer<typeof radioChange>):Promise<boolean>
}
