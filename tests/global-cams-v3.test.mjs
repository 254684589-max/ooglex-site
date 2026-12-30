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
