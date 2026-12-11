// Local preview of exactly dist/: correct Office MIME types, no cloud dependency.
import http from 'node:http';import path from 'node:path';import fs from 'node:fs/promises';import {createReadStream} from 'node:fs';
import {serveLocalMaterial} from './local-materials.mjs';
const root=path.resolve(import.meta.dirname,'../dist');const args=process.argv.slice(2);const port=Number(args[args.indexOf('--port')+1]||4321);const base=(process.env.BASE_PATH||'/').replace(/\/?$/,'/');
const types={webmanifest:'application/manifest+json',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',txt:'text/plain; charset=utf-8',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'});return res.end();}
  const url=new URL(req.url,'http://localhost');const pathname=decodeURIComponent(url.pathname);
  if(!pathname.startsWith(base)||pathname.includes('\0')){res.writeHead(404);return res.end();}
  if(await serveLocalMaterial(req,res,'/'+pathname.slice(base.length)))return;
  let file=path.resolve(root,pathname.slice(base.length));if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  let status=200;try{const stat=await fs.stat(file);if(stat.isDirectory()){if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});return res.end();}file=path.join(file,'index.html');}await fs.access(file);}catch{file=path.join(root,'404.html');status=404;}
  const real=await fs.realpath(file);if(!real.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  const stat=await fs.stat(file);const ext=path.extname(file).slice(1);res.writeHead(status,{'Content-Type':types[ext]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')return res.end();const stream=createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res);
 }catch{if(!res.headersSent)res.writeHead(400);res.end();}
}).listen(port,'127.0.0.1',()=>console.log(`Everlearn production preview: http://127.0.0.1:${port}${base}`));
