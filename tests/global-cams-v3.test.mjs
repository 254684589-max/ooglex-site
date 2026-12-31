import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import worker,{buildLiteCatalog} from '../workers/global-windows-cdn/worker.js';

const sha='a'.repeat(64), digest='b'.repeat(64), prefix='media/v3-'+sha.slice(0,24)+'-'+digest.slice(0,16);
const base={id:'r2-fixture',kind:'window',name:'Fixture',lat:1,lng:2,width:1280,height:720,bytes:1000000,r2_key:'media/source.webm',author:'Author',license:'Public domain',source_url:'https://example.invalid/source',quality_score:70,quality_reasons:Array(400).fill('existing-r2'),internal_debug:'not-public'};
const v=height=>({height,width:height===360?640:854,bytes:height*100,r2_key:prefix+'-'+height+'p.mp4',sha256:digest,mime:'video/mp4'});
const sidecar={schemaVersion:1,items:[{id:base.id,base_key:base.r2_key,base_bytes:base.bytes,source_sha256:sha,variants:[v(360),v(480)],poster:{r2_key:prefix+'-poster.jpg',bytes:1200,sha256:digest}}]};
test('lite catalog preserves lookup, original dimensions, license and original key, drops audit repetition',()=>{
 const [r]=buildLiteCatalog([base],null);
 for(const k of ['id','r2_key','name','lat','lng','width','height','bytes','author','license','source_url','quality_score']) assert.equal(r[k],base[k]);
 assert.equal(r.quality_reasons,undefined);assert.equal(r.internal_debug,undefined);
 assert.ok(JSON.stringify(r).length<JSON.stringify(base).length/5);
});
test('only correctly matched, hash-keyed smaller pilot derivatives are exposed',()=>{
 let [r]=buildLiteCatalog([base],sidecar); assert.equal(r.variants.length,2); assert.equal(r.poster.bytes,1200);
 [r]=buildLiteCatalog([{...base,r2_key:'media/rotated.webm'}],sidecar);assert.equal(r.variants,undefined);
 [r]=buildLiteCatalog([base],{...sidecar,items:[{...sidecar.items[0],variants:[{...v(360),r2_key:'media/fake.mp4'},{...v(480),bytes:base.bytes}]}]});assert.equal(r.variants,undefined);
});
test('lite endpoint tolerates missing/failed optional sidecar and uses short TTL',async()=>{
 const env={WINDOW_MEDIA:{get:async key=>{if(key.includes('variants'))throw Error('sidecar unavailable');return {json:async()=>[base]};}}};
 const r=await worker.fetch(new Request('https://windows-cdn.ooglex.com/manifest-lite.json'),env,{});
 assert.equal(r.status,200);assert.match(r.headers.get('cache-control'),/max-age=60/);
 assert.equal((await r.json())[0].r2_key,base.r2_key);
});
test('lite failure is bounded HTTP failure, permitting previous catalog fallback',async()=>{
 const env={WINDOW_MEDIA:{get:async()=>null}};
 const r=await worker.fetch(new Request('https://windows-cdn.ooglex.com/manifest-lite.json'),env,{});
 assert.equal(r.status,503);
});
const app=fs.readFileSync('apps/global-cams/app.js','utf8');
const helpers=app.slice(app.indexOf('function mediaVariants('),app.indexOf('function prepareQualitySelect('));
function getHelpers(){const c={WINDOW_CDN_BASE:'https://windows-cdn.ooglex.com'};vm.createContext(c);vm.runInContext(helpers+'\nglobalThis.api={mediaVariants,initialVariant,lowerVariant};',c);return c.api;}
test('automatic quality respects Save-Data and measured connection hints; missing variants uses original',()=>{
 const h=getHelpers();const d={...base,video_url:'https://windows-cdn.ooglex.com/'+base.r2_key,variants:[v(480),v(360),{...v(360),r2_key:'media/fake.mp4'}]};
 const variants=h.mediaVariants(d);
 assert.equal(variants.length,3);
 assert.equal(h.initialVariant(variants,{saveData:true}).id,'360');
 assert.equal(h.initialVariant(variants,{effectiveType:'3g'}).id,'360');
 assert.equal(h.initialVariant(variants,undefined).id,'480');
 assert.equal(h.initialVariant(variants,{effectiveType:'4g',downlink:8}).id,'original');
 assert.equal(h.initialVariant(h.mediaVariants({...d,variants:[]}),{saveData:true}).id,'original');
 assert.equal(h.lowerVariant(variants,variants[2],new Set()).id,'480');
 assert.equal(h.lowerVariant(variants,variants[1],new Set()).id,'360');
 assert.equal(h.lowerVariant(variants,variants[0],new Set()),null);
});
test('old Worker 404 falls back to full catalog and publishes valid rows',async()=>{
 const code=app.slice(app.indexOf('async function fetchJSONWithin'),app.indexOf('\nfunction applySearch()'));
 const calls=[],c={WINDOW_CDN_BASE:'https://cdn.test',AbortController,setTimeout,clearTimeout,windows:[],filtered:[],catalogSource:'fallback',activeSort:'featured',
 resolveWindowVideoUrl:()=> 'https://cdn.test/media/x.webm',safeHttpUrl:x=>x,applySearch(){},render(){},setStatus(){},safeMessage:String,
 fetch:async url=>{calls.push(url);if(url.endsWith('manifest-lite.json'))return new Response(null,{status:404});return new Response(JSON.stringify([{lat:1,lng:2,id:'r2-old'}]));}};
 vm.createContext(c);vm.runInContext(code+'\nglobalThis.go=loadWindows;',c);await c.go();
 assert.equal(c.windows.length,1);assert.equal(c.catalogSource,'cdn');
 assert.deepEqual(calls,['https://cdn.test/manifest-lite.json','https://cdn.test/manifest.json']);
});
test('select and poster are conditional; original autoplay and source cancellation remain',()=>{
 assert.match(app,/select.hidden = variants.length<2/);
 assert.match(app,/video.addEventListener\('loadeddata',\(\)=>poster.remove\(\),\{once:true\}\)/);
 assert.match(app,/old.removeAttribute\('src'\)/);
 assert.match(app,/video.autoplay = true/);
});
test('stalled automatic playback downgrades one file at a time and cleanup cancels future switching',()=>{
 const code=app.slice(app.indexOf('function watchVideo('),app.indexOf('\n\nfunction activateAudio'));
 const h=getHelpers(), vs=h.mediaVariants({...base,video_url:'https://windows-cdn.ooglex.com/'+base.r2_key,variants:[v(360),v(480)]});
 let seq=0,loadCount=0,plays=0;
 const timers=new Map();
 class Node extends EventTarget{constructor(){super();this.hidden=false;this.textContent='';this.value='auto';}append(){}setAttribute(){}}
 const video=new Node();video.src=vs[2].url;video.currentTime=5;video.duration=34;video.paused=false;
 video.pause=()=>{video.paused=true;video.dispatchEvent(new Event('pause'));};
 video.load=()=>{loadCount++;};const select=new Node(), badge=new Node();
 const context={document:{createElement:()=>new Node()},viewer:{append(){}},currentVideo:()=>video,
 navigator:{connection:{effectiveType:'4g',downlink:8}},lowerVariant:h.lowerVariant,initialVariant:h.initialVariant,
 startWindowPlayback:()=>{video.paused=false;plays++;},setTimeout:fn=>{timers.set(++seq,fn);return seq;},clearTimeout:id=>timers.delete(id)};
 vm.createContext(context);vm.runInContext(code+'\nglobalThis.watch=watchVideo;',context);
 const stop=context.watch(video,vs,vs[2],select,badge);
 const fire=()=>{const [id,fn]=timers.entries().next().value;timers.delete(id);fn();};
 fire();assert.equal(video.src,vs[1].url);assert.equal(loadCount,1);
 fire();assert.equal(video.src,vs[0].url);assert.equal(loadCount,2);assert.equal(plays,2);
 stop();assert.equal(timers.size,0);
 video.dispatchEvent(new Event('waiting'));assert.equal(timers.size,0);
});

test('V4 sidecar exposes each matching record, rejects duplicate identities and leaves stale originals untouched',()=>{
 const second={...base,id:'r2-second',r2_key:'media/source2.webm'};
 const secondEntry={...sidecar.items[0],id:second.id,base_key:second.r2_key};
 const entries=[sidecar.items[0],secondEntry];
 let rows=buildLiteCatalog([base,second],{schemaVersion:1,items:entries});
 assert.equal(rows.filter(r=>r.variants).length,2);
 rows=buildLiteCatalog([base,{...second,r2_key:'media/rotated.webm'}],{schemaVersion:1,items:entries});
 assert.equal(rows.filter(r=>r.variants).length,1);
 rows=buildLiteCatalog([base,second],{schemaVersion:1,items:[...entries,entries[0]]});
 assert.equal(rows[0].variants,undefined);assert.equal(rows[1].variants.length,2);
});
test('V4 full original response returns 200; byte range still returns 206',async()=>{
 const env={WINDOW_MEDIA:{get:async (_key,opts)=>({size:1024,body:new Uint8Array(opts.range?10:1024),range:{offset:0,length:opts.range?10:1024},writeHttpMetadata(h){h.set('Content-Type','video/webm');}})}};
 const res=await worker.fetch(new Request('https://windows-cdn.ooglex.com/media/source.webm'),env,{});
 assert.equal(res.status,200);assert.equal(res.headers.get('content-range'),null);assert.equal((await res.arrayBuffer()).byteLength,1024);
 const range=await worker.fetch(new Request('https://windows-cdn.ooglex.com/media/source.webm',{headers:{Range:'bytes=0-9'}}),env,{});
 assert.equal(range.status,206);assert.equal(range.headers.get('content-range'),'bytes 0-9/1024');assert.equal((await range.arrayBuffer()).byteLength,10);
});

// A deterministic Cache API/R2 fixture. This tests our edge contract, not real colo latency.
function cacheFixture({rewriteLiteBrowserTTL=false}={}) {
 const objects=new Map(),puts=[],pending=[];
 let now=0, broken=false;
 const cache={
  async match(key) {
   if(broken)throw Error('cache unavailable');
   const entry=objects.get(key.url);
   if(!entry || entry.until<=now)return undefined;
   const headers=new Headers(entry.headers);
   if(rewriteLiteBrowserTTL && new URL(key.url).pathname==='/manifest-lite.json')
    headers.set('Cache-Control','public, max-age=14400, s-maxage=60');
   const range=key.headers.get('Range');
   if(!range)return new Response(entry.body.slice(),{headers});
   const m=/^bytes=(\d+)-(\d*)$/.exec(range);
   if(!m)return undefined;
   const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),entry.body.length-1):entry.body.length-1;
   if(start>end)return undefined;
   headers.set('Content-Range',`bytes ${start}-${end}/${entry.body.length}`);
   headers.set('Content-Length',String(end-start+1));
   return new Response(entry.body.slice(start,end+1),{status:206,headers});
  },
  async put(key,res) {
   if(broken)throw Error('cache unavailable');
   assert.equal(res.status,200);
   assert.equal(res.headers.get('Content-Range'),null);
   assert.equal(res.headers.get('Access-Control-Allow-Origin'),null);
   assert.equal(res.headers.get('Vary'),null);
   const body=new Uint8Array(await res.arrayBuffer());
   assert.equal(body.length,Number(res.headers.get('Content-Length')));
   const ttl=Number(/s-maxage=(\d+)/.exec(res.headers.get('Cache-Control'))[1]);
   puts.push({url:key.url,body,ttl});
   objects.set(key.url,{body,headers:res.headers,until:now+ttl});
  }
 };
 const restore=Object.getOwnPropertyDescriptor(globalThis,'caches');
 Object.defineProperty(globalThis,'caches',{value:{default:cache},configurable:true});
 return {puts,ctx:{waitUntil:p=>pending.push(p)},tick:seconds=>{now+=seconds;},
  fail:()=>{broken=true;},flush:()=>Promise.all(pending.splice(0)),close:()=>{
   if(restore)Object.defineProperty(globalThis,'caches',restore);else delete globalThis.caches;
  }};
}
const origin='https://windows-cdn.ooglex.com',litePath='/manifest-lite.json',derivedPath='/'+v(360).r2_key;
const date=new Date('2026-12-30T08:00:00Z');
function request(path,headers={},method='GET'){return new Request(origin+path,{headers,method});}
function storageFixture(options={}) {
 let reads=0,heads=0, row=base, error=false;
 const bytes=Uint8Array.from({length:options.size || 32},(_,i)=>i%251);
 const metadata=()=>({size:bytes.length,httpEtag:'"r2-etag"',uploaded:date,
  writeHttpMetadata(h){h.set('Content-Type',options.mime||'video/mp4');h.set('Cache-Control',options.control||'public, max-age=31536000, immutable');}});
 const env={WINDOW_MEDIA:{
  async head(){heads++;return metadata();},
  async get(key,opts={}) {
   reads++;
   if(key==='manifest/windows.json' && options.lite)return {json:async()=>[row]};
   if(key==='manifest/variants-v1.json' && options.lite){if(error)throw Error('sidecar failed');return {size:1000,json:async()=>sidecar};}
   const object=metadata(),range=opts.range?.get('Range');
   if(range){
    const m=/^bytes=(\d+)-(\d*)$/.exec(range);
    const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),bytes.length-1):bytes.length-1;
    return {...object,body:bytes.slice(start,end+1),range:{offset:start,length:end-start+1}};
   }
   return {...object,body:bytes.slice()};
  }
 }};
 return {env,bytes,counts:()=>({reads,heads}),change:()=>{row={...row,name:'Changed'};},failSidecar:()=>{error=true;}};
}
test('stage2 lite: one R2 catalog/sidecar read per warm colo, neutral CORS, exact ETag and TTL',async()=>{
 const c=cacheFixture(),s=storageFixture({lite:true});
 try {
  const first=await worker.fetch(request(litePath,{Origin:'https://www.ooglex.com'}),s.env,c.ctx);
  const etag=first.headers.get('ETag'),raw=await first.text();
  assert.equal(first.headers.get('X-Ooglex-Cache'),'MISS');assert.match(etag,/^W\/"lite-[a-f0-9]{64}"$/);
  await c.flush();assert.equal(c.puts.length,1);assert.equal(c.puts[0].ttl,60);
  s.change();
  const second=await worker.fetch(request(litePath,{Origin:'https://ooglex.com'}),s.env,c.ctx);
  assert.equal(second.headers.get('X-Ooglex-Cache'),'HIT');assert.equal(await second.text(),raw);
  assert.equal(second.headers.get('Access-Control-Allow-Origin'),'https://ooglex.com');
  const cond=await worker.fetch(request(litePath,{'If-None-Match':etag.replace('W/','')}),s.env,c.ctx);
  assert.equal(cond.status,304);assert.equal(cond.headers.get('ETag'),etag);assert.equal(await cond.text(),'');
  const head=await worker.fetch(request(litePath,{},'HEAD'),s.env,c.ctx);
  assert.equal(head.status,200);assert.equal(head.headers.get('Content-Length'),String(new TextEncoder().encode(raw).length));assert.equal(await head.text(),'');
  assert.deepEqual(s.counts(),{reads:2,heads:0});
  c.tick(61);const fresh=await worker.fetch(request(litePath),s.env,c.ctx);
  assert.equal(fresh.headers.get('X-Ooglex-Cache'),'MISS');assert.notEqual(fresh.headers.get('ETag'),etag);
  assert.equal((await fresh.json())[0].name,'Changed');await c.flush();assert.equal(s.counts().reads,4);
 }finally{c.close();}
});
test('stage2 lite refresh, query, cookie and auth bypass existing cache without alternate entries',async()=>{
 const c=cacheFixture(),s=storageFixture({lite:true});
 try{
  await (await worker.fetch(request(litePath),s.env,c.ctx)).text();await c.flush();s.change();
  for(const q of [request(litePath,{'Cache-Control':'no-cache'}),request(litePath,{'Cache-Control':'max-age=0'}),request(litePath+'?fresh=1'),request(litePath,{Cookie:'session=x'}),request(litePath,{Authorization:'Bearer testcase'})]){
   const r=await worker.fetch(q,s.env,c.ctx);assert.equal(r.headers.get('X-Ooglex-Cache'),'BYPASS');assert.equal((await r.json())[0].name,'Changed');
  }
  await c.flush();assert.equal(c.puts.length,1);
 }finally{c.close();}
});
test('stage2 lite transient sidecar failures never populate cache; cache failure falls back to R2',async()=>{
 const c=cacheFixture(),s=storageFixture({lite:true});s.failSidecar();
 try{
  const r=await worker.fetch(request(litePath),s.env,c.ctx);
  assert.equal(r.status,200);assert.equal((await r.json())[0].variants,undefined);
  await c.flush();assert.equal(c.puts.length,0);
  c.fail();
  const next=await worker.fetch(request(litePath),s.env,c.ctx);assert.equal(next.status,200);
  await next.text();await c.flush();assert.equal(s.counts().reads,4);
 }finally{c.close();}
});
test('stage2 derivative cold partial Range reads only that range and never caches it',async()=>{
 const c=cacheFixture(),s=storageFixture();
 try{
  const partial=await worker.fetch(request(derivedPath,{Range:'bytes=2-8'}),s.env,c.ctx);
  assert.equal(partial.status,206);assert.equal(partial.headers.get('Content-Range'),'bytes 2-8/32');
  assert.deepEqual(new Uint8Array(await partial.arrayBuffer()),s.bytes.slice(2,9));
  await c.flush();assert.equal(c.puts.length,0);assert.equal(s.counts().reads,1);
 }finally{c.close();}
});
test('stage2 complete bytes=0- response seeds safe 200; warm range, full GET and HEAD match exact bytes',async()=>{
 const c=cacheFixture(),s=storageFixture();
 try{
  const cold=await worker.fetch(request(derivedPath,{Range:'bytes=0-'}),s.env,c.ctx);
  assert.equal(cold.status,206);assert.equal(cold.headers.get('X-Ooglex-Cache'),'MISS');
  assert.deepEqual(new Uint8Array(await cold.arrayBuffer()),s.bytes);
  await c.flush();assert.equal(c.puts.length,1);assert.equal(c.puts[0].ttl,3600);
  const warm=await worker.fetch(request(derivedPath,{Range:'bytes=7-11',Origin:'https://ooglex.com'}),s.env,c.ctx);
  assert.equal(warm.status,206);assert.equal(warm.headers.get('X-Ooglex-Cache'),'HIT');assert.equal(warm.headers.get('Content-Range'),'bytes 7-11/32');
  assert.equal(warm.headers.get('Access-Control-Allow-Origin'),'https://ooglex.com');
  assert.deepEqual(new Uint8Array(await warm.arrayBuffer()),s.bytes.slice(7,12));
  const full=await worker.fetch(request(derivedPath),s.env,c.ctx);assert.equal(full.status,200);assert.equal(full.headers.get('Content-Range'),null);
  assert.deepEqual(new Uint8Array(await full.arrayBuffer()),s.bytes);
  const head=await worker.fetch(request(derivedPath,{},'HEAD'),s.env,c.ctx);assert.equal(head.headers.get('Content-Length'),'32');assert.equal(await head.text(),'');
  assert.deepEqual(s.counts(),{reads:1,heads:0});
 }finally{c.close();}
});
test('stage2 originals, full manifest, oversized and private derivatives never enter edge cache',async()=>{
 const c=cacheFixture();
 try{
  for(const [path,options] of [['/media/source.webm',{}],['/manifest.json',{}],[derivedPath,{size:4*1024*1024+1}],[derivedPath,{control:'private, max-age=3600'}],[derivedPath,{mime:'application/octet-stream'}]]){
   const s=storageFixture(options);
   const r=await worker.fetch(request(path),s.env,c.ctx);assert.equal(r.status,200);
   await r.arrayBuffer();await c.flush();
   if(path==='/manifest.json')assert.match(r.headers.get('Cache-Control'),/no-cache/);
   assert.equal(c.puts.length,0);
  }
 }finally{c.close();}
});
test('stage2 HTTP validators fix previous 412 for matching ETag: GET/HEAD 304, true failed precondition 412',async()=>{
 const s=storageFixture();
 for(const path of ['/manifest.json',derivedPath,'/media/source.webm']){
  for(const method of ['GET','HEAD']){
   const r=await worker.fetch(request(path,{'If-None-Match':'"other", W/"r2-etag"'},method),s.env,{});
   assert.equal(r.status,304);assert.equal(r.headers.get('ETag'),'"r2-etag"');assert.equal(r.headers.get('Content-Length'),null);assert.equal(await r.text(),'');
  }
  const wrong=await worker.fetch(request(path,{'If-Match':'"wrong"'}),s.env,{});
  assert.equal(wrong.status,412);assert.equal(wrong.headers.get('ETag'),'"r2-etag"');
 }
 assert.deepEqual(s.counts(),{reads:0,heads:9});
});
test('stage2 date/ETag precedence and If-Range preserve conditional and playback semantics',async()=>{
 const s=storageFixture();
 const get=async headers=>worker.fetch(request(derivedPath,headers),s.env,{});
 assert.equal((await get({'If-Modified-Since':date.toUTCString()})).status,304);
 assert.equal((await get({'If-Unmodified-Since':'Mon, 28 Dec 2026 08:00:00 GMT'})).status,412);
 assert.equal((await get({'If-Match':'W/"r2-etag"'})).status,412);
 let r=await get({'If-None-Match':'"other"','If-Modified-Since':date.toUTCString()});
 assert.equal(r.status,200);await r.arrayBuffer();
 for(const value of ['"r2-etag"',date.toUTCString()]){
  r=await get({Range:'bytes=3-5','If-Range':value});assert.equal(r.status,206);assert.deepEqual(new Uint8Array(await r.arrayBuffer()),s.bytes.slice(3,6));
 }
 for(const value of ['"old"','W/"r2-etag"','invalid']){
  r=await get({Range:'bytes=3-5','If-Range':value});assert.equal(r.status,200);assert.equal(r.headers.get('Content-Range'),null);assert.deepEqual(new Uint8Array(await r.arrayBuffer()),s.bytes);
 }
});
test('stage2 edge failure does not prevent playback, CORS write restrictions and method checks unchanged',async()=>{
 const c=cacheFixture(),s=storageFixture();c.fail();
 try{
  const r=await worker.fetch(request(derivedPath),s.env,c.ctx);assert.equal(r.status,200);assert.deepEqual(new Uint8Array(await r.arrayBuffer()),s.bytes);
  await c.flush();
  const denied=await worker.fetch(new Request(origin+'/stats/play',{method:'POST',headers:{Origin:'https://bad.invalid'},body:'{}'}),s.env,c.ctx);
  assert.equal(denied.status,403);
  const bad=await worker.fetch(request(derivedPath,{},'DELETE'),s.env,c.ctx);assert.equal(bad.status,405);
  const preflight=await worker.fetch(request(derivedPath,{Origin:'https://ooglex.com'},'OPTIONS'),s.env,c.ctx);assert.equal(preflight.status,204);assert.match(preflight.headers.get('Access-Control-Allow-Headers'),/If-Range/);
 }finally{c.close();}
});
test('stage2 normal 200 derivative and poster entries work; query and conditional requests bypass',async()=>{
 const c=cacheFixture();
 try{
  for(const [path,mime] of [[derivedPath,'video/mp4'],['/'+sidecar.items[0].poster.r2_key,'image/jpeg']]){
   const s=storageFixture({mime});
   const first=await worker.fetch(request(path),s.env,c.ctx);assert.equal(first.headers.get('X-Ooglex-Cache'),'MISS');await first.arrayBuffer();await c.flush();
   const warm=await worker.fetch(request(path),s.env,c.ctx);assert.equal(warm.headers.get('X-Ooglex-Cache'),'HIT');await warm.arrayBuffer();
   const conditional=await worker.fetch(request(path,{'If-None-Match':'"r2-etag"'}),s.env,c.ctx);
   assert.equal(conditional.status,304);assert.equal(conditional.headers.get('X-Ooglex-Cache'),'BYPASS');
   const refresh=await worker.fetch(request(path+'?fresh=1'),s.env,c.ctx);assert.equal(refresh.headers.get('X-Ooglex-Cache'),'BYPASS');await refresh.arrayBuffer();
   assert.deepEqual(s.counts(),{reads:2,heads:1});
  }
  assert.equal(c.puts.length,2);
 }finally{c.close();}
});
test('stage2 rechecks actual R2 object if it changes after conditional HEAD',async()=>{
 const s=storageFixture(),getOld=s.env.WINDOW_MEDIA.get;
 s.env.WINDOW_MEDIA.get=async(...args)=>({...await getOld(...args),httpEtag:'"new-revision"'});
 const r=await worker.fetch(request(derivedPath,{Range:'bytes=4-7','If-Range':'"r2-etag"'}),s.env,{});
 assert.equal(r.status,200);assert.equal(r.headers.get('ETag'),'"new-revision"');assert.equal(r.headers.get('Content-Range'),null);
 assert.deepEqual(new Uint8Array(await r.arrayBuffer()),s.bytes);
 assert.deepEqual(s.counts(),{reads:2,heads:1});
});

test('stage2 live TTL regression: a zone-rewritten cache hit must preserve the 60s browser freshness contract',async()=>{
 const c=cacheFixture({rewriteLiteBrowserTTL:true}),s=storageFixture({lite:true});
 try{
  const first=await worker.fetch(request(litePath),s.env,c.ctx);
  const etag=first.headers.get('ETag');
  assert.equal(first.headers.get('Cache-Control'),'public, max-age=60, s-maxage=60');
  await first.text();await c.flush();
  for(const [headers,method,status,control] of [
   [{},'GET',200,'public, max-age=60, s-maxage=60'],
   [{},'HEAD',200,'public, max-age=60, s-maxage=60'],
   [{'If-None-Match':etag},'GET',304,'public, max-age=60, s-maxage=60'],
   [{'If-Match':'"wrong"'},'GET',412,'no-store']
  ]){
   const r=await worker.fetch(request(litePath,headers,method),s.env,c.ctx);
   assert.equal(r.status,status);assert.equal(r.headers.get('X-Ooglex-Cache'),'HIT');
   assert.equal(r.headers.get('Cache-Control'),control);await r.text();
  }
  assert.deepEqual(s.counts(),{reads:2,heads:0});
 }finally{c.close();}
});
