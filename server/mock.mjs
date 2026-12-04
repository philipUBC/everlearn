import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';
import {createHandler} from '../worker/handler.mjs';
const catalogue=JSON.parse(await fs.readFile(new URL('./catalogue.json',import.meta.url),'utf8'));
const root=path.resolve(import.meta.dirname,'../public/materials');
const windows=new Map();
const env={ALLOWED_ORIGINS:process.env.ALLOWED_ORIGINS||'http://localhost:4321,http://127.0.0.1:4321',
 RATE_LIMITER:{async limit({key}){const now=Date.now();if(windows.size>10000)windows.clear();let value=windows.get(key);if(!value||now>value.until){value={count:0,until:now+60000};windows.set(key,value);}value.count++;return {success:value.count<=120};}},
 MATERIALS:{async get(key){const file=path.resolve(root,key);if(!file.startsWith(root+path.sep))return null;try{const bytes=await fs.readFile(file);return {body:bytes,size:bytes.length};}catch{return null;}},async head(key){const object=await this.get(key);return object?{size:object.size}:null;}}
};
const handle=createHandler(catalogue);
const server=http.createServer(async(req,res)=>{try{const headers=new Headers();Object.entries(req.headers).forEach(([key,value])=>{if(value)headers.set(key,Array.isArray(value)?value.join(','):value);});headers.set('CF-Connecting-IP',req.socket.remoteAddress||'local');const request=new Request(`http://127.0.0.1:${process.env.MOCK_PORT||8787}${req.url}`,{method:req.method,headers});const response=await handle(request,env);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch{res.writeHead(500);res.end('Local mock error');}});
server.listen(Number(process.env.MOCK_PORT||8787),'127.0.0.1',()=>console.log(`Free local mock API: http://127.0.0.1:${process.env.MOCK_PORT||8787}/api/resources`));
