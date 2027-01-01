import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
const ORIGIN='https://www.ooglex.com', API='https://pilot.example.invalid';
const A='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', B='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const bytes=Uint8Array.from([0,0,0,16,102,116,121,112,105,115,111,109,0,0,0,0]);
function fixture() {
  const sqlite=new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('./migrations/0001_private_jobs.sql',import.meta.url),'utf8'));
  sqlite.exec(readFileSync(new URL('./migrations/0001_private_jobs.sql',import.meta.url),'utf8'));
  const DB={prepare(sql){return {bind(...args){const stmt=sqlite.prepare(sql);return {
    async first(){return stmt.get(...args)||null;},
    async all(){return {results:stmt.all(...args)};},
    async run(){return {meta:{changes:Number(stmt.run(...args).changes)}};}
  };}};}};
  const objects=new Map(), flags={puts:0,deletes:0,failPut:false,failDelete:false};
  const VIDEOS={
    async put(key,body,options){flags.puts++;if(flags.failPut)throw Error('R2 fixture');assert.equal(options.sha256.length,64);assert.equal(options.httpMetadata.contentType,'application/octet-stream');objects.set(key,body.slice());return {size:body.length};},
    async delete(key){flags.deletes++;if(flags.failDelete)throw Error('R2 fixture');objects.delete(key);}
  };
  const env={DB,VIDEOS,MOTION_JOBS_ENABLED:'true',MOTION_PILOT_WINDOW_START_MS:String(Date.now()-1000),MOTION_PILOT_WINDOW_END_MS:String(Date.now()+600000),MOTION_PILOT_ALLOWLIST:A+','+B,SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_PUBLISHABLE_KEY:'fixture'};
  return {env,objects,flags,sqlite};
}
const meta=(over={})=>({requestId:crypto.randomUUID(),name:'动作测试',mode:'standard',startSeconds:0,durationSeconds:10,sizeBytes:bytes.length,consent:'private-upload-v1',...over});
const req=(path='/v1/jobs',method='GET',who='a',extra={},body)=>new Request(API+path,{method,headers:{Origin:ORIGIN,Authorization:'Bearer '+who,...extra},body});
const upload=(m=meta(),who='a',body=bytes,extra={})=>req('/v1/jobs','POST',who,{'Content-Type':'video/mp4','X-Motion-Metadata':encodeURIComponent(JSON.stringify(m)),...extra},body);
const call=async(f,r)=>{const res=await worker.fetch(r,f.env);return {status:res.status,data:res.status===204?null:await res.json(),headers:res.headers};};
const authFetch=globalThis.fetch;
test.before(()=>{globalThis.fetch=async (url,options)=>{
  assert.equal(url,'https://fixture.supabase.co/auth/v1/user');assert.equal(options.redirect,'error');
  const token=options.headers.Authorization;
  if(token==='Bearer offline')throw Error('network unavailable');
  if(token==='Bearer a')return Response.json({id:A});
  if(token==='Bearer b')return Response.json({id:B});
  if(token==='Bearer anonymous')return Response.json({id:A,is_anonymous:true});
  if(token==='Bearer other')return Response.json({id:'cccccccc-cccc-4ccc-8ccc-cccccccccccc'});
  return Response.json({}, {status:401});
};});
test.after(()=>{globalThis.fetch=authFetch;});
test('fail closed: disabled, forbidden origin, invalid auth, non-pilot, auth outage',async()=>{
  const f=fixture();f.env.MOTION_JOBS_ENABLED='false';
  assert.equal((await call(f,upload())).data.error,'pilot_disabled');f.env.MOTION_JOBS_ENABLED='true';
  let r=await call(f,upload(meta(),'a',bytes,{Origin:'https://evil.example'}));
  assert.equal(r.status,403);assert.equal(r.headers.get('Access-Control-Allow-Origin'),null);
  assert.equal((await call(f,req('/v1/jobs','GET','a',{Authorization:''}))).status,401);
  assert.equal((await call(f,req('/v1/jobs','GET','bad'))).status,401);
  assert.equal((await call(f,req('/v1/jobs','GET','other'))).status,403);
  assert.equal((await call(f,req('/v1/jobs','GET','offline'))).status,503);
  assert.equal(f.flags.puts,0);
});
test('V3.1 invalid/expired/future/overlong pilot windows and invalid allowlists fail before auth or writes',async()=>{
  const now=Date.now();
  const cases=[
    {MOTION_PILOT_WINDOW_START_MS:''},
    {MOTION_PILOT_WINDOW_END_MS:''},
    {MOTION_PILOT_WINDOW_END_MS:'invalid'},
    {MOTION_PILOT_WINDOW_START_MS:String(now-2000),MOTION_PILOT_WINDOW_END_MS:String(now-1000)},
    {MOTION_PILOT_WINDOW_START_MS:String(now+60000),MOTION_PILOT_WINDOW_END_MS:String(now+120000)},
    {MOTION_PILOT_WINDOW_START_MS:String(now-1000),MOTION_PILOT_WINDOW_END_MS:String(now+1800001)},
    {MOTION_PILOT_WINDOW_START_MS:String(now),MOTION_PILOT_WINDOW_END_MS:String(now)},
    {MOTION_PILOT_ALLOWLIST:''},
    {MOTION_PILOT_ALLOWLIST:A+',bad'},
    {MOTION_PILOT_ALLOWLIST:A+','+A},
    {MOTION_PILOT_ALLOWLIST:A+','+B+',cccccccc-cccc-4ccc-8ccc-cccccccccccc'}
  ];
  const saved=globalThis.fetch;
  let authCalls=0;
  globalThis.fetch=(...args)=>{authCalls++;return saved(...args);};
  try {
    for(const overrides of cases){
      const f=fixture();Object.assign(f.env,overrides);
      const r=await call(f,upload());
      assert.equal(r.status,503);assert.equal(r.data.error,'pilot_disabled');
      assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS n FROM motion_jobs_v1').get().n,0);
      assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS n FROM motion_jobs_rate_v1').get().n,0);
      assert.equal(f.flags.puts,0);
    }
    assert.equal(authCalls,0);
  } finally {globalThis.fetch=saved;}
});
test('V3.1 allowlisted accounts only; anonymous identity and second account denied without writes',async()=>{
  const f=fixture();f.env.MOTION_PILOT_ALLOWLIST=A;
  assert.equal((await call(f,upload(meta(),'anonymous'))).status,403);
  assert.equal((await call(f,upload(meta(),'b'))).status,403);
  assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS n FROM motion_jobs_rate_v1').get().n,0);
  assert.equal((await call(f,req())).status,200);
  assert.equal(f.flags.puts,0);
});
test('V3.1 window closes during Supabase verification before quota/writes',async()=>{
  const f=fixture(),saved=globalThis.fetch;
  globalThis.fetch=async(...args)=>{
    f.env.MOTION_PILOT_WINDOW_END_MS=String(Date.now()-1);
    return saved(...args);
  };
  try {
    assert.equal((await call(f,upload())).data.error,'pilot_disabled');
    assert.equal(f.flags.puts,0);
    assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS n FROM motion_jobs_rate_v1').get().n,0);
  } finally {globalThis.fetch=saved;}
});
test('CORS exact origin and closed methods/paths; every response is no-store',async()=>{
  const f=fixture();const r=await call(f,req('/v1/jobs','OPTIONS'));
  assert.equal(r.status,204);assert.equal(r.headers.get('Access-Control-Allow-Origin'),ORIGIN);
  assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal((await call(f,req('/v1/jobs','PUT'))).status,405);
  assert.equal((await call(f,req('/v1/assets/file'))).status,404);
});
test('actual SQLite reservation, checksum and private bucket, persisted jobs isolated by verified user',async()=>{
  const f=fixture(),m=meta();const first=await call(f,upload(m));
  assert.equal(first.status,201);assert.equal(first.data.job.status,'stored');assert.equal(f.objects.size,1);
  const id=first.data.job.id;
  assert.equal(f.sqlite.prepare('SELECT status,sha256 FROM motion_jobs_v1 WHERE id=?').get(id).sha256.length,64);
  const a=await call(f,req()),b=await call(f,req('/v1/jobs','GET','b'));
  assert.equal(a.data.jobs.length,1);assert.equal(b.data.jobs.length,0);
  assert(!JSON.stringify(a.data).includes('object_key'));assert(!JSON.stringify(a.data).includes('owner_id'));assert(!JSON.stringify(a.data).includes('sha256'));
  assert.equal((await call(f,req('/v1/jobs/'+id,'DELETE','b'))).status,404);assert.equal(f.objects.size,1);
});
test('idempotent concurrent duplicate cannot overwrite or upload twice',async()=>{
  const f=fixture(),m=meta();
  const results=await Promise.all([call(f,upload(m)),call(f,upload(m))]);
  assert.equal(f.flags.puts,1);assert.equal(results[0].data.job.id,results[1].data.job.id);
  assert.equal((await call(f,upload({...m,name:'不同名称'}))).status,409);
});
test('invalid metadata, over-limit size, type, consent, wrong bytes and signature never store',async()=>{
  const f=fixture();
  for(const bad of [{sizeBytes:20971521},{name:''},{durationSeconds:0},{startSeconds:599,durationSeconds:2},{consent:'no'},{ownerId:B}]){
    assert.equal((await call(f,upload(meta(bad)))).status,400);
  }
  assert.equal((await call(f,upload(meta(),'a',bytes,{'Content-Type':'application/octet-stream'}))).status,415);
  assert.equal((await call(f,upload(meta(),'a',new Uint8Array(16)))).status,415);
  assert.equal((await call(f,upload(meta({sizeBytes:17})))).status,400);
  assert.equal(f.flags.puts,0);
  const list=await call(f,req());assert.equal(list.data.jobs.length,2);assert(list.data.jobs.every(x=>x.status==='failed'));
});
test('private MIME signature accepts MOV/MP4 ftyp and minimal WebM marker (not decoder verification)',async()=>{
  const f=fixture();assert.equal((await call(f,upload(meta(),'a',bytes,{'Content-Type':'video/quicktime'}))).status,201);
  const webm=Uint8Array.from([0x1a,0x45,0xdf,0xa3,...Array(12).fill(0)]);
  assert.equal((await call(f,upload(meta(),'a',webm,{'Content-Type':'video/webm'}))).status,201);
});
test('R2 failure is recorded as failed, deletion failure is retryable, only owner deletes',async()=>{
  const f=fixture();f.flags.failPut=true;
  const failed=await call(f,upload());assert.equal(failed.status,503);
  assert.equal((await call(f,req())).data.jobs[0].status,'failed');
  f.flags.failPut=false;
  const stored=await call(f,upload());assert.equal(stored.status,201);
  const path='/v1/jobs/'+stored.data.job.id;f.flags.failDelete=true;
  assert.equal((await call(f,req(path,'DELETE'))).data.error,'delete_retry');
  assert.equal((await call(f,req())).data.jobs.find(x=>x.id===stored.data.job.id).status,'deleting');
  f.flags.failDelete=false;assert.equal((await call(f,req(path,'DELETE'))).data.deleted,true);
  assert.equal((await call(f,req(path,'DELETE'))).data.deleted,true);
  assert.equal(f.objects.size,0);assert.equal((await call(f,req())).data.jobs.length,1);
});
test('active jobs cap is atomic and deleted attempts still count toward rolling daily cap',async()=>{
  const f=fixture();const first=await Promise.all(Array.from({length:6},()=>call(f,upload())));
  assert.equal(first.filter(x=>x.status===201).length,5);
  assert.equal(first.filter(x=>x.status===429).length,1);
  for(const r of first.filter(x=>x.status===201))assert.equal((await call(f,req('/v1/jobs/'+r.data.job.id,'DELETE'))).status,200);
  for(let i=0;i<5;i++){const r=await call(f,upload());assert.equal(r.status,201);await call(f,req('/v1/jobs/'+r.data.job.id,'DELETE'));}
  assert.equal((await call(f,upload())).data.error,'job_limit');
  assert.equal((await call(f,upload(meta(),'b'))).status,201);
});
test('per-user request rate limit uses actual SQLite and does not consume other user limit',async()=>{
  const f=fixture();for(let i=0;i<30;i++)assert.equal((await call(f,req())).status,200);
  assert.equal((await call(f,req())).data.error,'request_limit');
  assert.equal((await call(f,req('/v1/jobs','GET','b'))).status,200);
});
test('V3.1 loopback bridge rejects nonlocal host and unsupported paths before forwarding',async()=>{
  const {default:bridge}=await import('./v31/service-bridge.mjs');
  let calls=0;
  const env={PILOT:{fetch:async r=>{calls++;assert.equal(r.headers.get('Authorization'),'Bearer a');return new Response('ok');}}};
  assert.equal((await bridge.fetch(new Request('https://public.example/v1/jobs'),env)).status,403);
  assert.equal((await bridge.fetch(new Request('http://127.0.0.1:8787/unrelated'),env)).status,404);
  assert.equal((await bridge.fetch(new Request('http://127.0.0.1:8787/v1/jobs'),{})).status,503);
  assert.equal(calls,0);
  assert.equal((await bridge.fetch(new Request('http://127.0.0.1:8787/v1/jobs',{headers:{Authorization:'Bearer a'}}),env)).status,200);
  assert.equal(calls,1);
});
