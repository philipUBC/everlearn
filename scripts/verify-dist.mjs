import fs from 'node:fs/promises';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'../dist');const base=(process.env.BASE_PATH||'/').replace(/\/?$/,'/');const origin=new URL(process.env.SITE_URL||'http://localhost:4321').origin;
const local=process.argv.includes('--local');let library={files:[]};
if(local)library=JSON.parse(await fs.readFile(path.resolve(import.meta.dirname,'../storage/library/catalogue.json'),'utf8'));
async function walk(dir){return (await Promise.all((await fs.readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]))).flat();}
const files=await walk(root);let refs=0;const errors=[];
for(const file of files.filter(f=>f.endsWith('.html'))){const relative=path.relative(root,file).replaceAll(path.sep,'/');const page=new URL(base+relative,origin);const html=await fs.readFile(file,'utf8');
 for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){const raw=match[1].replaceAll('&amp;','&');if(/^(mailto:|tel:|data:|javascript:)/.test(raw))continue;const url=new URL(raw,page);if(url.origin!==origin)continue;refs++;if(!url.pathname.startsWith(base)){errors.push(`${relative}: outside configured base ${raw}`);continue;}
 const part=decodeURIComponent(url.pathname.slice(base.length));
 if(part.startsWith('local-materials/')){const selected=part.match(/^local-materials\/(file-[a-f0-9]{16})\/(original|preview|thumbnail)$/);const file=selected&&library.files.find(f=>f.id===selected[1]);if(!local||!file){errors.push(`${relative}: local-only reference in public build or unknown file ${raw}`);continue;}const key=selected[2]==='original'?file.originalPath:selected[2]==='thumbnail'?file.thumbnailPath:file.isImage?file.originalPath:file.pdfPath;try{await fs.access(path.resolve(import.meta.dirname,'..',key));}catch{errors.push(`${relative}: missing local original or preview ${raw}`);}continue;}
 let target=path.join(root,part);if(url.pathname.endsWith('/'))target=path.join(target,'index.html');try{await fs.access(target);}catch{errors.push(`${relative}: missing ${raw}`);}}
}
console.log(JSON.stringify({htmlPages:files.filter(f=>f.endsWith('.html')).length,checkedInternalReferences:refs,base,errors},null,2));if(errors.length)process.exitCode=1;
