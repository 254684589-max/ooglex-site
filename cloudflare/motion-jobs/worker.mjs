// Private V3 pilot: user-authenticated video storage only, never a GPU queue.
const ORIGINS = new Set(['https://www.ooglex.com','https://ooglex.com']);
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_ACTIVE = 5;
const MAX_DAILY = 10;
const DAY = 86400000;
const PILOT_MAX_WINDOW_MS = 30 * 60 * 1000;
const PILOT_MAX_ACCOUNTS = 2;
const MIME = new Set(['video/mp4','video/quicktime','video/webm']);
const CONSENT = 'private-upload-v1';
class ApiError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}
const fail = (status, code) => { throw new ApiError(status, code); };
function headers(req) {
  const h = new Headers({'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'});
  const origin = req.headers.get('Origin');
  if (ORIGINS.has(origin)) {
    h.set('Access-Control-Allow-Origin', origin);
    h.set('Access-Control-Allow-Methods','GET, POST, DELETE, OPTIONS');
    h.set('Access-Control-Allow-Headers','Authorization, Content-Type, X-Motion-Metadata');
    h.set('Access-Control-Max-Age','300');
  }
  return h;
}
function json(req, body, status = 200) {
  const h = headers(req); h.set('Content-Type','application/json; charset=utf-8');
  return new Response(JSON.stringify(body), {status, headers:h});
}
const query = (env, sql, ...args) => env.DB.prepare(sql).bind(...args);
const get = (env, owner, id) => query(env,'SELECT * FROM motion_jobs_v1 WHERE owner_id=? AND id=?',owner,id).first();
const byRequest = (env, owner, id) => query(env,'SELECT * FROM motion_jobs_v1 WHERE owner_id=? AND request_id=?',owner,id).first();
function publicRow(row) {
  return {id:row.id, name:row.name, mode:row.mode, startSeconds:row.start_seconds,
    durationSeconds:row.duration_seconds, sizeBytes:row.size_bytes, mime:row.mime,
    status:row.status, createdAt:new Date(row.created_ms).toISOString(),
    updatedAt:new Date(row.updated_ms).toISOString()};
}
// Pilot-only: configuration errors, missing bounds and expired windows fail closed.
function activePilot(env, now) {
  const start = String(env.MOTION_PILOT_WINDOW_START_MS || '');
  const end = String(env.MOTION_PILOT_WINDOW_END_MS || '');
  if (!/^\d{13}$/.test(start) || !/^\d{13}$/.test(end)) return false;
  const from = Number(start), until = Number(end);
  return from <= now && now < until && until - from <= PILOT_MAX_WINDOW_MS;
}
function pilotAllowlist(env) {
  const ids = String(env.MOTION_PILOT_ALLOWLIST || '').split(',').map(v=>v.trim().toLowerCase());
  const allow = new Set(ids);
  if (ids.length > PILOT_MAX_ACCOUNTS || ids.some(v=>!UUID.test(v)) || ids.length!==allow.size)
    fail(503,'pilot_disabled');
  return allow;
}
async function authorize(req, env) {
  const match = /^Bearer ([^\s]{1,8192})$/i.exec(req.headers.get('Authorization') || '');
  if (!match) fail(401,'login_required');
  if (env.MOTION_JOBS_ENABLED !== 'true' || !env.DB || !env.VIDEOS || !activePilot(env,Date.now())) fail(503,'pilot_disabled');
  const allow = pilotAllowlist(env);
  const base = String(env.SUPABASE_URL || '').replace(/\/$/,'');
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) || !env.SUPABASE_PUBLISHABLE_KEY) fail(503,'auth_unavailable');
  let res;
  try {
    res = await fetch(base+'/auth/v1/user',{headers:{
      apikey:env.SUPABASE_PUBLISHABLE_KEY, Authorization:'Bearer '+match[1]
    }, signal:AbortSignal.timeout(6000),redirect:'error',cache:'no-store'});
  } catch { fail(503,'auth_unavailable'); }
  if (res.status===401 || res.status===403) fail(401,'login_expired');
  if (!res.ok) fail(503,'auth_unavailable');
  let user;
  try { user=await res.json(); } catch { fail(503,'auth_unavailable'); }
  const id = String(user?.id || '').toLowerCase();
  if (!UUID.test(id)) fail(401,'login_expired');
  if (!allow.has(id) || user.is_anonymous===true) fail(403,'pilot_not_allowed');
  const now = Date.now();
  if (!activePilot(env,now)) fail(503,'pilot_disabled');
  const windowMs = Math.floor(now/60000)*60000;
  const hit = await query(env,`INSERT INTO motion_jobs_rate_v1(owner_id,window_ms,hits) VALUES(?,?,1)
    ON CONFLICT(owner_id) DO UPDATE SET window_ms=excluded.window_ms,
    hits=CASE WHEN motion_jobs_rate_v1.window_ms=excluded.window_ms THEN motion_jobs_rate_v1.hits+1 ELSE 1 END
    WHERE motion_jobs_rate_v1.window_ms<>excluded.window_ms OR motion_jobs_rate_v1.hits<30`,id,windowMs).run();
  if (hit.meta?.changes!==1) fail(429,'request_limit');
  return id;
}
function metadata(req) {
  const raw = req.headers.get('X-Motion-Metadata') || '';
  if (!raw || raw.length>2400) fail(400,'invalid_metadata');
  let m;
  try { m=JSON.parse(decodeURIComponent(raw)); } catch { fail(400,'invalid_metadata'); }
  if (!m || typeof m !== 'object' || Array.isArray(m)) fail(400,'invalid_metadata');
  const names = ['requestId','name','mode','startSeconds','durationSeconds','sizeBytes','consent'];
  if (Object.keys(m).some(k=>!names.includes(k))) fail(400,'invalid_metadata');
  if (typeof m.requestId !== 'string' || !UUID.test(m.requestId) ||
      typeof m.name!=='string' || !m.name.trim() || m.name.trim().length>60 || /[\x00-\x1f\x7f]/.test(m.name) ||
      !['standard','advanced'].includes(m.mode) ||
      !Number.isInteger(m.startSeconds) || m.startSeconds<0 || m.startSeconds>600 ||
      !Number.isInteger(m.durationSeconds) || m.durationSeconds<1 || m.durationSeconds>600 ||
      m.startSeconds+m.durationSeconds>600 ||
      !Number.isInteger(m.sizeBytes) || m.sizeBytes<16 || m.sizeBytes>MAX_BYTES ||
      m.consent!==CONSENT) fail(400,'invalid_metadata');
  const mime = req.headers.get('Content-Type') || '';
  if (!MIME.has(mime)) fail(415,'unsupported_video');
  const len = req.headers.get('Content-Length');
  if (len!==null && (!/^\d+$/.test(len)||Number(len)!==m.sizeBytes)) fail(400,'size_mismatch');
  return {...m,requestId:m.requestId.toLowerCase(),name:m.name.trim(),mime};
}
function same(row,m) {
  return row.name===m.name && row.mode===m.mode && row.start_seconds===m.startSeconds &&
    row.duration_seconds===m.durationSeconds && row.size_bytes===m.sizeBytes && row.mime===m.mime;
}
async function readVideo(req, size) {
  if (!req.body) fail(400,'size_mismatch');
  const reader=req.body.getReader(), output=new Uint8Array(size);
  let used=0, timer;
  try {
    const read = (async()=>{
      while (true) {
        const {value,done}=await reader.read();
        if (done) break;
        if (used + value.byteLength>size) fail(413,'size_mismatch');
        output.set(value,used); used+=value.byteLength;
      }
      if (used!==size) fail(400,'size_mismatch');
      return output;
    })();
    const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new ApiError(408,'upload_timeout')),45000);});
    return await Promise.race([read,deadline]);
  } catch(e) {
    void reader.cancel().catch(()=>{});
    throw e instanceof ApiError?e:new ApiError(400,'upload_interrupted');
  } finally { clearTimeout(timer); }
}
function signature(bytes,mime) {
  if (mime==='video/webm') return bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3;
  const size=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);
  return size>=16 && size<=bytes.length && bytes[4]===102&&bytes[5]===116&&bytes[6]===121&&bytes[7]===112;
}
async function insert(req, env, owner) {
  const m=metadata(req), now=Date.now(), id=crypto.randomUUID(), key='private-motion-jobs/v1/'+id+'/source';
  const existing=await byRequest(env,owner,m.requestId);
  if (existing) {
    if (existing.status==='deleted'||!same(existing,m)) fail(409,'idempotency_conflict');
    return json(req,{job:publicRow(existing),duplicate:true});
  }
  // Atomic quota reservation in one SQLite statement; failed or deleted attempts still consume daily quota.
  const reserved=await query(env,`INSERT OR IGNORE INTO motion_jobs_v1
    (id,owner_id,request_id,name,mode,start_seconds,duration_seconds,mime,size_bytes,status,object_key,created_ms,updated_ms,consent_version)
    SELECT ?,?,?,?,?,?,?,?,?,'uploading',?,?,?,?
    WHERE (SELECT COUNT(*) FROM motion_jobs_v1 WHERE owner_id=? AND created_ms>=?)<?
      AND (SELECT COUNT(*) FROM motion_jobs_v1 WHERE owner_id=? AND status<>'deleted')<?`,
    id,owner,m.requestId,m.name,m.mode,m.startSeconds,m.durationSeconds,m.mime,m.sizeBytes,
    key,now,now,CONSENT,owner,now-DAY,MAX_DAILY,owner,MAX_ACTIVE).run();
  if (reserved.meta?.changes!==1) {
    const dupe=await byRequest(env,owner,m.requestId);
    if (dupe) {
      if (dupe.status==='deleted'||!same(dupe,m)) fail(409,'idempotency_conflict');
      return json(req,{job:publicRow(dupe),duplicate:true});
    }
    fail(429,'job_limit');
  }
  let putAttempted=false;
  try {
    const bytes=await readVideo(req,m.sizeBytes);
    if (!signature(bytes,m.mime)) fail(415,'invalid_video_signature');
    const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
    putAttempted=true;
    const object=await env.VIDEOS.put(key,bytes,{sha256,httpMetadata:{contentType:'application/octet-stream'}});
    if (!object || object.size!==m.sizeBytes) fail(503,'storage_unavailable');
    const result=await query(env,"UPDATE motion_jobs_v1 SET status='stored',sha256=?,updated_ms=? WHERE owner_id=? AND id=? AND status='uploading'",
      sha256,Date.now(),owner,id).run();
    if (result.meta?.changes!==1) fail(503,'storage_unavailable');
    const row=await get(env,owner,id);
    return json(req,{job:publicRow(row)},201);
  } catch(e) {
    // Do not delete a confirmed stored object because a response/readback failed.
    const row=await get(env,owner,id).catch(()=>null);
    if (row?.status==='stored') return json(req,{job:publicRow(row)},201);
    if (row?.status==='uploading') {
      if (putAttempted) await env.VIDEOS.delete(key).catch(()=>{});
      await query(env,"UPDATE motion_jobs_v1 SET status='failed',updated_ms=? WHERE owner_id=? AND id=? AND status='uploading'",Date.now(),owner,id).run().catch(()=>{});
    }
    if (e instanceof ApiError) throw e;
    fail(503,'upload_failed');
  }
}
async function remove(req,env,owner,id) {
  const row=await get(env,owner,id);
  if (!row) fail(404,'not_found');
  if (row.status==='deleted') return json(req,{deleted:true,id});
  if (row.status==='uploading') fail(409,'upload_in_progress');
  // No uploader can write again after this state transition. Repeated deletion is idempotent.
  await query(env,"UPDATE motion_jobs_v1 SET status='deleting',updated_ms=? WHERE owner_id=? AND id=? AND status IN ('stored','failed','deleting')",
    Date.now(),owner,id).run();
  try { await env.VIDEOS.delete(row.object_key); } catch { fail(503,'delete_retry'); }
  await query(env,"UPDATE motion_jobs_v1 SET status='deleted',name='',size_bytes=0,sha256=NULL,start_seconds=0,duration_seconds=1,mime='',mode='standard',updated_ms=? WHERE owner_id=? AND id=? AND status='deleting'",
    Date.now(),owner,id).run();
  return json(req,{deleted:true,id});
}
export default {async fetch(req,env) {
  try {
    const path=new URL(req.url).pathname;
    const match=/^\/v1\/jobs\/([a-f0-9-]{36})$/i.exec(path);
    if (path!=='/v1/jobs'&&!match) fail(404,'not_found');
    if (!ORIGINS.has(req.headers.get('Origin'))) fail(403,'origin_denied');
    if(req.method==='OPTIONS') return new Response(null,{status:204,headers:headers(req)});
    if (path==='/v1/jobs'?!['GET','POST'].includes(req.method):req.method!=='DELETE') fail(405,'method_denied');
    const owner=await authorize(req,env);
    if (path==='/v1/jobs'&&req.method==='GET') {
      const {results}=await query(env,"SELECT * FROM motion_jobs_v1 WHERE owner_id=? AND status<>'deleted' ORDER BY created_ms DESC,id LIMIT 30",owner).all();
      return json(req,{jobs:results.map(publicRow),limits:{maxBytes:MAX_BYTES,maxActive:MAX_ACTIVE,maxDaily:MAX_DAILY}});
    }
    if (path==='/v1/jobs') return await insert(req,env,owner);
    if (!UUID.test(match[1])) fail(404,'not_found');
    return await remove(req,env,owner,match[1].toLowerCase());
  } catch (e) { return json(req,{error:e instanceof ApiError?e.code:'service_unavailable'},e instanceof ApiError?e.status:503); }
}};
