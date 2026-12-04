import fs from 'node:fs';
import path from 'node:path';
let catalogue={lessons:[],files:[],fileCount:0,lessonCount:0};
const enabled=import.meta.env?.LOCAL_LIBRARY_PREVIEW==='1'||process.env.LOCAL_LIBRARY_PREVIEW==='1';
if(enabled){try{catalogue=JSON.parse(fs.readFileSync(path.join(process.cwd(),'storage/library/catalogue.json'),'utf8'));}catch{}}
export const localLessons=enabled?catalogue.lessons:[];
export const localLibraryStats={files:enabled?catalogue.fileCount:0,lessons:localLessons.length};
export function localFileUrl(fileId,kind='original'){
 const base=import.meta.env?.BASE_URL||'/';return `${base}local-materials/${fileId}/${kind}`;
}
