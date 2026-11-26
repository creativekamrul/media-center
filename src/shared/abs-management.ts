import {z} from 'zod'
const id=z.string().min(1).max(2048),text=z.string().max(2000)
export const bookRef=z.object({serverId:id,bookId:id}).strict()
export const bookMetadata=z.object({title:z.string().trim().min(1).max(2000),subtitle:text.default(''),description:z.string().max(100000).default(''),authors:z.array(z.object({name:z.string().trim().min(1).max(1000)}).strict()).max(100),narrators:z.array(z.string().trim().min(1).max(1000)).max(100),series:z.array(z.object({id:id.optional(),name:z.string().trim().min(1).max(1000),sequence:z.string().max(100).optional()}).strict()).max(100),genres:z.array(text).max(200),publishedYear:z.string().max(100).default(''),publisher:text.default(''),language:text.default(''),isbn:text.default(''),asin:text.default('')}).strict()
export const bookChapter=z.object({id:z.number().int().nonnegative(),title:z.string().trim().min(1).max(2000),start:z.number().finite().nonnegative(),end:z.number().finite().nonnegative()}).strict()
export const bookEdit=bookRef.extend({revision:z.string().length(64),metadata:bookMetadata.optional(),chapters:z.array(bookChapter).max(10000).optional()}).strict().refine(i=>i.metadata!==undefined||i.chapters!==undefined,'Choose metadata or chapter changes.').refine(i=>!(i.metadata&&i.chapters),'Save metadata and chapters separately; each operation has its own fresh revision.')
export interface BookEditSnapshot{revision:string;metadata:z.infer<typeof bookMetadata>;chapters:z.infer<typeof bookChapter>[];duration:number}
export function validateBookChapters(chapters:BookEditSnapshot['chapters'],duration:number){let end=0;for(const chapter of chapters){if(chapter.end<=chapter.start||chapter.start<end||chapter.end>duration+.01)throw Error('Chapters must be ordered, non-overlapping and within the whole-book duration.');end=chapter.end}}
export interface AbsManagementAPI{
 bookEditSnapshot(input:z.infer<typeof bookRef>):Promise<BookEditSnapshot>
 bookApplyEdit(input:z.infer<typeof bookEdit>):Promise<BookEditSnapshot|null>
 bookUploadCover(input:z.infer<typeof bookRef>&{revision:string}):Promise<BookEditSnapshot|null>
}
