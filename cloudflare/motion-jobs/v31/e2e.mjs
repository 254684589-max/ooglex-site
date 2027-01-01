// Manual real-cloud test. Uses only two explicitly authorized authenticated test sessions.
import {readFileSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
const ORIGIN='https://www.ooglex.com';
const BASE='http://127.0.0.1:8787';
const PROJECT='https://nwthqkpkvbtilafqpjlf.supabase.co';
const BUCKET='ooglex-motion-jobs-pilot-video';
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const FIXTURE_SHA='0d627b2be52b90a48831437d9d59980fc2b4ac977dd4c706e42201a50047f8bc';
const bytes=Buffer.from(readFileSync(new URL('./synthetic-mp4.b64',import.meta.url),'utf8').trim(),'base64');
const digest=b=>createHash('sha256').update(b).digest('hex');
const phase=process.argv[2];
const env=process.env;
function need(ok,label){if(!ok)throw new Error(label);}
function pass(label){console.log('PASS '+label);}
function required(name){const v=env[name];need(v && !/\s/.test(v),'missing secure environment: '+name);return v;}
async function http(url,options={},status=200,label='request'){
  let res;
  try{res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000),...options});}
  catch{throw new Error(label+': transport failed');}
  need(res.status===status,label+': unexpected HTTP '+res.status+' (expected '+status+')');
  return res;
}
async function json(res,label){
  try{return await res.json();}catch{throw new Error(label+': invalid JSON');}
}
async function identity(token,key,label){
  const r=await http(PROJECT+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+token}},200,label);
  const u=await json(r,label);
  need(UUID.test(u.id)&&u.is_anonymous!==true,label+': not a verified non-anonymous identity');
  return u.id.toLowerCase();
}
async function api(token,path='/v1/jobs',method='GET',status=200,extra={},body){
  const r=await http(BASE+path,{method,headers:{Origin:ORIGIN,...(token?{Authorization:'Bearer '+token}:{}),...extra},body},status,'pilot '+method);
  need(r.headers.get('cache-control')==='no-store','missing no-store');
  const data=await json(r,'pilot response');
  need(!JSON.stringify(data).match(/"(owner_id|object_key|sha256)"\s*:/),'private schema exposed');
  return data;
}
async function cloud(account,token,path,status=200,label='Cloudflare'){
  return http('https://api.cloudflare.com/client/v4/accounts/'+account+path,{headers:{Authorization:'Bearer '+token}},status,label);
}
async function run(){
  need(['closed','deny','isolated'].includes(phase),'phase must be closed, deny or isolated');
  need(bytes.length===1606&&digest(bytes)===FIXTURE_SHA,'synthetic fixture mismatch');
  const a=required('MOTION_TEST_TOKEN_A'),b=required('MOTION_TEST_TOKEN_B'),key=required('SUPABASE_PUBLISHABLE_KEY');
  const [idA,idB]=await Promise.all([identity(a,key,'account A'),identity(b,key,'account B')]);
  need(idA!==idB,'test accounts must be distinct');
  pass('two distinct actual Supabase identities verified');
  const unauth=await api(null,'/v1/jobs','GET',401);
  need(unauth.error==='login_required','anonymous denial mismatch');
  pass('unauthenticated request denied');
  if(phase==='closed'){
    for(const token of [a,b])need((await api(token,'/v1/jobs','GET',503)).error==='pilot_disabled','pilot not closed');
    pass('both verified accounts denied while closed/expired');return;
  }
  if(phase==='deny'){
    need(Array.isArray((await api(a)).jobs),'account A not admitted');
    need((await api(b,'/v1/jobs','GET',403)).error==='pilot_not_allowed','account B not denied');
    pass('A allowed, B excluded from whitelist');return;
  }
  const account=required('CLOUDFLARE_ACCOUNT_ID'),cfToken=required('CLOUDFLARE_API_TOKEN');
  need(/^[a-f0-9]{32}$/i.test(account),'invalid Cloudflare account identifier');
  const root='/r2/buckets/'+BUCKET;
  const info=await json(await cloud(account,cfToken,root),'bucket');
  need(info.success&&info.result?.name===BUCKET,'pilot bucket mismatch');
  const managed=await json(await cloud(account,cfToken,root+'/domains/managed'),'managed domain');
  const custom=await json(await cloud(account,cfToken,root+'/domains/custom'),'custom domains');
  need(managed.success&&managed.result?.enabled===false&&custom.success&&custom.result?.domains?.length===0,'R2 not private');
  pass('dedicated R2 has no public domains');
  const requestId=randomUUID(),name='V31 synthetic '+requestId;
  const m={requestId,name,mode:'standard',startSeconds:0,durationSeconds:1,sizeBytes:bytes.length,consent:'private-upload-v1'};
  const h={'Content-Type':'video/mp4','X-Motion-Metadata':encodeURIComponent(JSON.stringify(m))};
  let id=null,cleanupRequired=false;
  try{
    need(Array.isArray((await api(b)).jobs),'account B not admitted');
    cleanupRequired=true;
    const created=(await api(a,'/v1/jobs','POST',201,h,bytes)).job;
    need(UUID.test(created?.id),'invalid created job');id=created.id;
    need(created.status==='stored'&&created.sizeBytes===bytes.length&&created.name===name,'stored metadata mismatch');
    pass('A real Worker upload and D1 stored state');
    const path='/v1/jobs/'+id,object=root+'/objects/private-motion-jobs/v1/'+id+'/source';
    const content=Buffer.from(await (await cloud(account,cfToken,object,200,'R2 readback')).arrayBuffer());
    need(content.equals(bytes)&&digest(content)===FIXTURE_SHA,'R2 readback hash mismatch');
    pass('actual R2 readback SHA-256 and length match');
    need((await api(a)).jobs.some(x=>x.id===id),'A missing own task');
    need(!(await api(b)).jobs.some(x=>x.id===id),'cross-account task exposed');
    need((await api(b,path,'DELETE',404)).error==='not_found','cross-account deletion not denied');
    pass('B cannot see or delete A task');
    const dupe=await api(a,'/v1/jobs','POST',200,h,bytes);
    need(dupe.duplicate===true&&dupe.job?.id===id,'duplicate not idempotent');
    pass('same request ID does not create another task');
  }finally{
    if(cleanupRequired){
      // On lost response, search only the test's random name AND known fixture size.
      if(!id){
        const matches=(await api(a)).jobs.filter(x=>x.name===name&&x.sizeBytes===bytes.length);
        need(matches.length<=1,'ambiguous fixture cleanup; stop for operator');
        id=matches[0]?.id??null;
        if(!id) throw new Error('upload result uncertain: operator must audit pilot D1/R2');
      }
      need(UUID.test(id),'invalid cleanup ID');
      const path='/v1/jobs/'+id,object=root+'/objects/private-motion-jobs/v1/'+id+'/source';
      need((await api(a,path,'DELETE')).deleted===true,'owner cleanup not confirmed');
      need(!(await api(a)).jobs.some(x=>x.id===id),'task still visible after cleanup');
      await cloud(account,cfToken,object,404,'R2 deletion readback');
      pass('A deletion: task hidden and actual R2 GET 404');
    }
  }
  pass('real private API E2E completed; close access and audit tombstone/rate rows');
}
run().catch(e=>{const label=e instanceof Error?e.message:'unknown error';console.error('BLOCK '+label);process.exitCode=1;});
