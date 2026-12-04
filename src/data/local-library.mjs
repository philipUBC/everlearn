import fs from 'node:fs';
import path from 'node:path';
let catalogue={lessons:[],files:[],fileCount:0,lessonCount:0};
const local=import.meta.env?.LOCAL_LIBRARY_PREVIEW==='1'||process.env.LOCAL_LIBRARY_PREVIEW==='1';
const filename=local?'storage/library/catalogue.json':'src/data/published-library.json';
try{catalogue=JSON.parse(fs.readFileSync(path.join(process.cwd(),filename),'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
export const localLessons=catalogue.lessons.map(lesson=>({...lesson,sourceMaterial:true}));
export const localLibraryStats={files:catalogue.fileCount,lessons:localLessons.length};
const files=new Map(catalogue.files.map(file=>[file.id,file]));
export function localFileUrl(fileId,kind='original'){
 const base=import.meta.env?.BASE_URL||'/';
 if(local)return `${base}local-materials/${fileId}/${kind}`;
 const url=files.get(fileId)?.urls?.[kind];
 if(!url)throw new Error(`Published material URL missing: ${fileId}/${kind}`);
 return url.startsWith('https://')?url:`${base}${url}`;
}
