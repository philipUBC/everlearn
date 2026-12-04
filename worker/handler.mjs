// Public, owner-approved catalogue only. R2 itself remains private.
export function createHandler(catalogue){
 return async function handle(request,env){
  const url=new URL(request.url);const origin=request.headers.get('Origin');const allowed=(env.ALLOWED_ORIGINS||'http://localhost:4321,http://127.0.0.1:4321').split(',').map(s=>s.trim());
  const headers=new Headers({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Vary':'Origin','Cache-Control':'no-store'});
  if(origin&&!allowed.includes(origin))return new Response('Origin not allowed',{status:403,headers});
  if(origin)headers.set('Access-Control-Allow-Origin',origin);
  headers.set('Access-Control-Allow-Methods','GET, HEAD, OPTIONS');headers.set('Access-Control-Expose-Headers','Content-Length, Content-Disposition, ETag');
  const response=(body,status=200)=>new Response(request.method==='HEAD'?null:body,{status,headers});
  if(request.method==='OPTIONS')return response(null,204);
  if(!['GET','HEAD'].includes(request.method)){headers.set('Allow','GET, HEAD, OPTIONS');return response('Method not allowed',405);}
  if(!env.RATE_LIMITER)return response('Rate limiter not configured',503);
  // No accounts or cookies: an anonymous shared-network limit is intentionally generous.
  const client=request.headers.get('CF-Connecting-IP')||'local';
  try{const {success}=await env.RATE_LIMITER.limit({key:`materials:${client}`});if(!success){headers.set('Retry-After','60');return response('Please try again in a minute.',429);}}catch{return response('Rate limiter unavailable',503);}
  if(url.pathname==='/api/resources'){
   const language=url.searchParams.get('lang')||'zh-hant';if(!['zh-hant','zh-hans','en','fr'].includes(language))return response('Invalid language',400);
   headers.set('Content-Type','application/json; charset=utf-8');return response(JSON.stringify(Object.values(catalogue).filter(e=>e.published&&e.lang===language).map(({id,lang,title,subject,date,demo,original,preview})=>({id,lang,title,subject,date,demo,original:{size:original.size,type:original.type},preview:{size:preview.size,type:preview.type}}))));
  }
  const match=url.pathname.match(/^\/api\/materials\/([a-z0-9-]{1,64})$/);if(!match)return response('Not found',404);
  const language=url.searchParams.get('lang')||'zh-hant';const kind=url.searchParams.get('kind')||'original';
  if(!['zh-hant','zh-hans','en','fr'].includes(language)||!['original','preview'].includes(kind))return response('Invalid file selection',400);
  // A key is selected from the static allowlist, never constructed from a user-supplied path.
  const item=catalogue[`${match[1]}/${language}`];if(!item?.published)return response('Not found',404);
  const file=item[kind];if(!file||file.size>25*1024*1024||!env.MATERIALS)return response('Storage unavailable',503);
  try{
   const object=request.method==='HEAD'?await env.MATERIALS.head(file.key):await env.MATERIALS.get(file.key);
   if(!object)return response('Not found',404);
   headers.set('Content-Type',file.type);headers.set('Content-Length',String(object.size));headers.set('ETag',`"${file.sha256}"`);headers.set('Cache-Control','public, max-age=3600');
   headers.set('Content-Disposition',`${kind==='preview'?'inline':'attachment'}; filename="${file.key.split('/').pop()}"`);
   if(request.headers.get('If-None-Match')===`"${file.sha256}"`){headers.delete('Content-Length');return response(null,304);}
   return response(request.method==='HEAD'?null:object.body);
  }catch{return response('Storage unavailable',503);}
 };
}
