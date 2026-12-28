import {publicMetadata} from './public-quality.mjs';
const allowedOrigins = new Set(['https://ooglex.com','https://www.ooglex.com']);
const mime = {white_mesh:'model/gltf-binary',skeleton:'model/gltf-binary',bvh:'text/plain; charset=utf-8',fbx:'application/octet-stream',npz:'application/octet-stream',report:'application/json',thumbnail:'image/webp'};
const filename = {white_mesh:'white_mesh.glb',skeleton:'character.glb',bvh:'motion.bvh',fbx:'motion.fbx',npz:'motion.npz',report:'motion_report.json',thumbnail:'thumbnail.webp'};
const slug = 'chinese-kung-fu';
function headers(req) {
  const h = new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'});
  const origin = req.headers.get('Origin');
  if (allowedOrigins.has(origin)) {
    h.set('Access-Control-Allow-Origin',origin);
    h.set('Access-Control-Allow-Methods','GET, HEAD, OPTIONS');
    h.set('Access-Control-Allow-Headers','Range');
    h.set('Access-Control-Expose-Headers','Content-Length, Content-Range, Accept-Ranges, ETag');
  }
  return h;
}
function json(req,data,status=200){
  const h=headers(req); h.set('Content-Type','application/json; charset=utf-8');
  return new Response(req.method==='HEAD'?null:JSON.stringify(data),{status,headers:h});
}
export function parseRange(value,size) {
  if (!value) return null;
  const m=/^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if(!m || (!m[1]&&!m[2]) || size===0) throw Error('range');
  const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
  const end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start||(!m[1]&&Number(m[2])<=0)) throw Error('range');
  return {offset:start,length:end-start+1};
}
// The Worker may be deployed before the additive migration. Legacy formats keep working.
async function hasExports(env){
  return Boolean(await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='motion_authorized_exports_v1'").first());
}
const exportKinds=new Set(['bvh','fbx']);
const exportQuery="SELECT e.motion_id,e.kind,e.size_bytes,e.sha256,e.object_key,e.license FROM motion_authorized_exports_v1 e JOIN motions m ON m.id=e.motion_id JOIN motion_files s ON s.motion_id=e.motion_id AND s.kind='skeleton' AND s.public_allowed=1 AND s.sha256=e.source_skeleton_sha256 WHERE m.collection_id=? AND m.status='published' AND e.public_allowed=1 AND length(trim(e.license))>0 AND length(trim(e.publication_note))>0 AND s.object_key LIKE 'chinese-kung-fu/'||m.id||'/%'";
function validExport(e){
  return e&&exportKinds.has(e.kind)&&/^[a-f0-9]{32}$/.test(e.motion_id)&&/^[a-f0-9]{64}$/.test(e.sha256)&&e.object_key===slug+'/'+e.motion_id+'/exports/'+e.kind+'-'+e.sha256+'.'+e.kind&&Number.isSafeInteger(e.size_bytes)&&e.size_bytes>0;
}
async function catalog(req,env,url){
  const offset=Math.min(1000000,Math.max(0,Number.parseInt(url.searchParams.get('offset')||'0',10)||0));
  const limit=60;
  const count=await env.DB.prepare("SELECT count(*) AS total FROM motions m WHERE m.collection_id=? AND m.status='published' AND EXISTS (SELECT 1 FROM motion_files f WHERE f.motion_id=m.id AND f.public_allowed=1)").bind(slug).first();
  const {results}=await env.DB.prepare("SELECT m.id,m.name,m.category,m.duration,m.fps,m.frames,m.observed_frames,m.license,m.created_at FROM motions m WHERE m.collection_id=? AND m.status='published' AND EXISTS (SELECT 1 FROM motion_files f WHERE f.motion_id=m.id AND f.public_allowed=1) ORDER BY m.created_at DESC,m.id LIMIT ? OFFSET ?").bind(slug,limit,offset).all();
  const ids=results.map(x=>x.id);
  let files=[];
  if(ids.length) {
    const f=await env.DB.prepare("SELECT motion_id,kind,size_bytes,sha256 FROM motion_files WHERE public_allowed=1 AND motion_id IN ("+ids.map(()=>'?').join(',')+")").bind(...ids).all();
    files=f.results;
    if(await hasExports(env)){
      const {results:exports}=await env.DB.prepare(exportQuery+" AND e.motion_id IN ("+ids.map(()=>'?').join(',')+")").bind(slug,...ids).all();
      for(const e of exports)if(validExport(e)&&!files.some(f=>f.motion_id===e.motion_id&&f.kind===e.kind)) files.push(e);
    }
  }
  const metadata=await publicMetadata(env,ids);
  return json(req,{collection:{id:slug,name:'中国功夫'},total:count.total,offset,limit,records:results.map(x=>({...x,metadata:metadata.get(x.id)||null,files:files.filter(f=>f.motion_id===x.id).map(({kind,size_bytes,sha256,license})=>({kind,size_bytes,sha256,...(license?{license}:{}),url:'/v1/assets/'+x.id+'/'+kind}))}))});
}
async function asset(req,env,url,id,kind){
  let row=kind==='fbx'?null:await env.DB.prepare("SELECT f.object_key,f.size_bytes FROM motion_files f JOIN motions m ON m.id=f.motion_id WHERE m.id=? AND f.kind=? AND m.collection_id=? AND m.status='published' AND f.public_allowed=1").bind(id,kind,slug).first();
  if(!row&&exportKinds.has(kind)&&await hasExports(env)){
    const derived=await env.DB.prepare(exportQuery+" AND e.motion_id=? AND e.kind=?").bind(slug,id,kind).first();
    if(validExport(derived))row=derived;
  }
  if(!row || !row.object_key.startsWith(slug+'/'+id+'/')) return json(req,{error:'not_found'},404);
  const meta=await env.ASSETS.head(row.object_key);
  if(!meta||meta.size!==row.size_bytes) return json(req,{error:'asset_unavailable'},503);
  const h=headers(req);h.set('Accept-Ranges','bytes');h.set('Content-Type',mime[kind]);h.set('ETag',meta.httpEtag);h.set('Content-Disposition',((kind==='fbx'||url.searchParams.get('download')==='1')?'attachment':'inline')+'; filename="'+filename[kind]+'"');
  let range;
  try {range=parseRange(req.headers.get('Range'),meta.size);} catch {
    h.set('Content-Range','bytes */'+meta.size);return new Response(null,{status:416,headers:h});
  }
  h.set('Content-Length',String(range?range.length:meta.size));
  if(range)h.set('Content-Range','bytes '+range.offset+'-'+(range.offset+range.length-1)+'/'+meta.size);
  if(req.method==='HEAD') return new Response(null,{status:range?206:200,headers:h});
  const obj=await env.ASSETS.get(row.object_key,{...(range?{range}:{}),onlyIf:{etagMatches:meta.etag}});
  if(!obj||!('body' in obj))return json(req,{error:'asset_changed'},503);
  return new Response(obj.body,{status:range?206:200,headers:h});
}
export default {async fetch(req,env){
  const url=new URL(req.url);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:headers(req)});
  if(!['GET','HEAD'].includes(req.method))return json(req,{error:'method_not_allowed'},405);
  try{
    if(url.pathname==='/health') {
      await env.DB.prepare('SELECT 1 AS ok').first();
      await env.ASSETS.list({limit:1,prefix:'__health_probe__/'});
      return json(req,{ok:true,service:'ooglex-motion-assets'});
    }
    if(url.pathname==='/v1/collections/chinese-kung-fu')return await catalog(req,env,url);
    const q=/^\/v1\/assets\/([a-f0-9]{32})\/metadata$/.exec(url.pathname);
    if(q){const data=(await publicMetadata(env,[q[1]])).get(q[1]);return data?json(req,data):json(req,{error:'not_found'},404);}
    const m=/^\/v1\/assets\/([a-f0-9]{32})\/(white_mesh|skeleton|bvh|fbx|npz|report|thumbnail)$/.exec(url.pathname);
    if(m)return await asset(req,env,url,m[1],m[2]);
    return json(req,{error:'not_found'},404);
  }catch{return json(req,{error:'service_unavailable'},503);}
}};

