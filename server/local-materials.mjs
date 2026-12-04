import fs from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const storage=path.join(root,'storage/library');
const types={PDF:'application/pdf',PPTX:'application/vnd.openxmlformats-officedocument.presentationml.presentation',DOCX:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',PNG:'image/png',JPG:'image/jpeg',JPEG:'image/jpeg'};
export async function serveLocalMaterial(req,res,pathname){
 if(!pathname.startsWith('/local-materials/'))return false;
 const reject=(status,message)=>{res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:message);return true;};
 if(!['GET','HEAD'].includes(req.method))return reject(405,'Read-only local collection');
 const match=pathname.match(/^\/local-materials\/(file-[a-f0-9]{16})\/(original|preview|thumbnail)$/);
 if(!match)return reject(404,'Not found');
 const origin=req.headers.origin;
 if(origin){try{if(!['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname))return reject(403,'Local preview only');}catch{return reject(403,'Local preview only');}}
 try{
  const catalogue=JSON.parse(await fs.readFile(path.join(storage,'catalogue.json'),'utf8'));
  const file=catalogue.files.find(file=>file.id===match[1]);if(!file)return reject(404,'Not found');
  const kind=match[2];const relative=kind==='original'?file.originalPath:kind==='thumbnail'?file.thumbnailPath:file.isImage?file.originalPath:file.pdfPath;
  if(!relative)return reject(404,'Preview unavailable');
  const target=await fs.realpath(path.resolve(root,relative));if(!target.startsWith(storage+path.sep))return reject(403,'Invalid file');
  const {size}=await fs.stat(target);
  const headers={'Content-Type':kind==='thumbnail'?'image/webp':kind==='preview'&&!file.isImage?'application/pdf':types[file.format]||'application/octet-stream','Content-Length':size,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Accept-Ranges':'bytes'};
  if(kind==='original')headers['Content-Disposition']=`attachment; filename="${file.id}.${file.format.toLowerCase()}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`;
  let start=0,end=size-1,status=200;
  if(req.headers.range){
   const range=req.headers.range.match(/^bytes=(\d*)-(\d*)$/);if(!range||(!range[1]&&!range[2]))return reject(416,'Invalid range');
   if(range[1]){start=Number(range[1]);end=range[2]?Number(range[2]):end;}else start=Math.max(0,size-Number(range[2]));
   end=Math.min(end,size-1);
   if(start>end||start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});res.end();return true;}
   status=206;headers['Content-Range']=`bytes ${start}-${end}/${size}`;headers['Content-Length']=end-start+1;
  }
  res.writeHead(status,headers);if(req.method==='HEAD'){res.end();return true;}
  const stream=createReadStream(target,{start,end});stream.on('error',()=>res.destroy());stream.pipe(res);return true;
 }catch{return reject(404,'Local material not found');}
}
