// Read-only front-end regression harness. Mock DOM/WebGL/network; no live cloud writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash,webcrypto} from 'node:crypto';
const source=readFileSync(new URL('../motion-studio/chinese-kung-fu.mjs',import.meta.url),'utf8');
const html=readFileSync(new URL('../motion-studio/chinese-kung-fu.html',import.meta.url),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const mib=1024**2;
const makeFile=(id,kind,size,hash='a'.repeat(64))=>({kind,size_bytes:size,sha256:hash,url:'/v1/assets/'+id+'/'+kind});
const row=(id,files)=>({id,name:'功夫'+id,category:'功夫套路',duration:6,fps:30,frames:180,observed_frames:180,license:'测试许可',metadata:null,files});
const legacy=row('old',[makeFile('old','white_mesh',167_247_872)]);
const bytes=new Uint8Array([1,2,3,4,5,6,7,8]);
const sk=makeFile('new','skeleton',bytes.length,digest(bytes));
const modern=row('new',[makeFile('new','white_mesh',22*mib),sk,makeFile('new','bvh',3),makeFile('new','fbx',4)]);
const small=makeFile('small','white_mesh',bytes.length,digest(bytes));
const smallRow=row('small',[small]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(predicate,message='condition',limit=300){
  for(let i=0;i<limit;i++){if(predicate())return;await sleep(2);}
  throw Error('Timed out: '+message);
}
class Element{
  constructor(tag='div'){this.tag=tag;this.children=[];this.textContent='';this.value='';this.style={};this.disabled=false;this.hidden=false;this.checked=false;this.clientWidth=800;this.clientHeight=450;this.attrs={};const set=new Set();this.classList={contains:x=>set.has(x),toggle:(x,v)=>v?set.add(x):set.delete(x)};}
  append(...children){for(const e of children){this.children.push(e);if(e&&typeof e==='object')e.parent=this;}}
  replaceChildren(...children){this.children=[];this.append(...children);}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
  querySelector(tag){for(const child of this.children){if(child.tag===tag)return child;if(child.querySelector){const match=child.querySelector(tag);if(match)return match;}}return null;}
  setAttribute(k,v){this.attrs[k]=v;}
}
class Vec{
  constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
  clone(){return new Vec(this.x,this.y,this.z);}
  copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;}
  add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;}
  sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this;}
  multiplyScalar(n){this.x*=n;this.y*=n;this.z*=n;return this;}
  length(){return Math.hypot(this.x,this.y,this.z);}
  set(x,y,z){return this.copy(new Vec(x,y,z));}
}
const disposable=()=>({dispose(){}});
function harness(initialRows, options={}){
  const el=Object.fromEntries(ids.map(id=>[id,new Element()]));
  el.loop.checked=true;el.speed.value='1';el.sort.value='new';
  const calls=[],frames=new Map(),listeners={},windowListeners={};
  let rows=initialRows,clock=100,rafID=0,lastCamera,lastControls,renderCount=0,ended=false,revoked=false,etag='"real-object"',bytesToGet=bytes,getOverride=null,parseOverride=null;
  function response(body,headers={},status=200){return new Response(body,{status,headers});}
  async function fetch(url,opts={}){
    calls.push({url,method:opts.method||'GET',cache:opts.cache});
    if(url.includes('/collections/'))return response(JSON.stringify({records:rows,total:rows.length}));
    if(opts.signal?.aborted)throw new DOMException('Aborted','AbortError');
    if(revoked)return response(null,{},404);
    if(opts.method==='HEAD')return response(null,{'ETag':etag,'Content-Length':String(bytesToGet.length)});
    if(getOverride)return getOverride(url,opts);
    return response(bytesToGet,{'ETag':etag,'Content-Length':String(bytesToGet.length)});
  }
  class Geometry{
    constructor(){this.attributes={};this.boundingBox=new Box();}
    setAttribute(k,v){this.attributes[k]=v;}
    setIndex(){}
    computeVertexNormals(){}
    computeBoundingBox(){}
    dispose(){}
  }
  class Box{
    constructor(){this.min=new Vec(0,0,0);}
    setFromObject(){return this;}
    getCenter(v){return v.set(0,1,0);}
    getSize(v){return v.set(1,2,1);}
  }
  class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.position=new Vec();}updateMatrixWorld(){}}
  class Camera{constructor(){this.position=new Vec();lastCamera=this;}updateProjectionMatrix(){}}
  class Controls{constructor(){this.target=new Vec();lastControls=this;}update(){}dispose(){}}
  class Loader{
    async parseAsync(buffer){if(parseOverride)await parseOverride(buffer);
      return {scene:{traverse(){},updateMatrixWorld(){},getObjectByName(){return null;}},animations:[{duration:6,tracks:Array(56)}],parser:{json:{extras:{motion_duration_seconds:6},skins:[{joints:Array(55)}]}}};
    }
  }
  const THREE={
    Vector3:Vec,Box3:Box,Mesh,BufferGeometry:Geometry,BufferAttribute:class{setUsage(){return this;}},
    MeshStandardMaterial:class{dispose(){}},DoubleSide:2,DynamicDrawUsage:1,
    LoadingManager:class{setURLModifier(){}},AnimationMixer:class{clipAction(){return {play(){}}}setTime(){}stopAllAction(){}uncacheRoot(){}},
    WebGLRenderer:class{constructor(){this.domElement=new Element('canvas');}setPixelRatio(){}setClearColor(){}setSize(){}render(){renderCount++;}dispose(){}},
    Scene:class{add(){}},PerspectiveCamera:Camera,HemisphereLight:class{},DirectionalLight:class{constructor(){this.position=new Vec();}},
    GridHelper:class{constructor(){this.position=new Vec();this.geometry=disposable();this.material=disposable();}}
  };
  const document={getElementById:id=>el[id]||null,createElement:t=>new Element(t),addEventListener:(type,fn)=>listeners[type]=fn,fullscreenElement:null};
  const timers=new Map();let tid=0;
  const context={document,window:{addEventListener:(type,fn)=>windowListeners[type]=fn},THREE,OrbitControls:Controls,GLTFLoader:Loader,
    parseFusion:()=>({base:new Float32Array(9),indices:new Uint16Array([0,1,2]),duration:6,frames:180,observed:180}),poseAt(){},
    AbortController,DOMException,TextDecoder,Uint8Array,Float32Array,DataView,crypto:webcrypto,fetch,console,
    performance:{now:()=>clock},devicePixelRatio:1,ResizeObserver:class{observe(){}disconnect(){}},
    requestAnimationFrame:fn=>{const id=++rafID;frames.set(id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id),
    setTimeout:(fn,ms)=>{const id=++tid;if(options.fastTimeout&&ms===45000)timers.set(id,setTimeout(fn,3));return id;},
    clearTimeout:id=>{clearTimeout(timers.get(id));timers.delete(id);}
  };
  vm.runInNewContext(source.replace(/^import .*;\n/gm,'')+'\nglobalThis.qa={list,select,previewFile,cacheKey,loadBuffer,remember,forget,clearCache,get state(){return {records,selected,selectedKind,viewer,abort,loadGeneration,cacheBytes,buffers}}};',context);
  return {el,calls,qa:context.qa,listeners,windowListeners,document,setRows:r=>{rows=r;},setRevoked:v=>{revoked=v;},setETag:v=>etag=v,setBytes:v=>bytesToGet=v,setGetOverride:f=>getOverride=f,setParseOverride:f=>parseOverride=f,
    tick(ms=100){clock+=ms;const pending=[...frames.entries()];for(const [id,fn] of pending){frames.delete(id);fn(clock);}},
    ready:()=>until(()=>context.qa.state.viewer&&!context.qa.state.abort,'viewer ready'),
    get cameraDistance(){return lastCamera.position.clone().sub(lastControls.target).length();},get renderCount(){return renderCount;},
    stop(){if(!ended){ended=true;windowListeners.pagehide();for(const t of timers.values())clearTimeout(t);}}
  };
}
const assets=h=>h.calls.filter(c=>c.url.includes('/assets/'));
const getURLs=h=>assets(h).filter(c=>c.method==='GET').map(c=>c.url);
const pick=(h,id)=>h.qa.state.records.find(r=>r.id===id);
test('latest usable action automatically selected; skeletal fast preview avoids 159.5 MiB legacy and original white requests',async()=>{
  const h=harness([legacy,modern]);try{
    await h.ready();assert.equal(h.qa.state.selected,'new');assert.equal(h.qa.state.selectedKind,'skeleton');assert.equal(h.el.play.textContent,'暂停');assert.deepEqual(getURLs(h),['https://motion-api.ooglex.com'+sk.url]);
    h.tick();assert(Number(h.el.timeline.value)>0);assert(h.renderCount>0);
    assert.equal(h.el.downloads.children.length,4);assert(h.el.downloads.children.every(a=>a.href.endsWith('?download=1')));
    assert(assets(h).every(c=>c.cache==='no-store'));
  }finally{h.stop();}
});
test('legacy white-only remains visible with explicit loading, no background full download',async()=>{
  const h=harness([legacy]);try{
    await until(()=>h.qa.state.selected==='old');assert.equal(assets(h).length,0);assert.equal(h.el.screen.querySelector('button').textContent,'加载完整白模');assert.equal(h.el.downloads.children.length,1);
    // Avoid allocating the real large asset: verify explicit click invokes its original authorized URL.
    await h.el.screen.querySelector('button').onclick();assert.deepEqual(getURLs(h),['https://motion-api.ooglex.com'+legacy.files[0].url]);
    assert.match(h.el.error.textContent,/文件大小/);assert(h.el.screen.querySelector('button'));
  }finally{h.stop();}
});
test('small native white model automatically plays; zoom bounds, pause, seek, restart, loop, reset and fullscreen fallback',async()=>{
  const h=harness([smallRow]);try{
    await h.ready();assert.equal(h.qa.state.selectedKind,'white_mesh');assert.equal(h.el.viewhint.hidden,false);
    const initial=h.cameraDistance;h.el['zoom-in'].onclick();assert(h.cameraDistance<initial);h.el['zoom-out'].onclick();assert(Math.abs(h.cameraDistance-initial)<1e-8);
    for(let i=0;i<40;i++)h.el['zoom-in'].onclick();assert(h.cameraDistance>0&&h.cameraDistance<initial);h.el.resetview.onclick();assert(Math.abs(h.cameraDistance-initial)<1e-8);
    h.tick();h.el.play.onclick();const paused=Number(h.el.timeline.value);h.tick();assert.equal(Number(h.el.timeline.value),paused);assert.equal(h.el.play.textContent,'播放');
    h.el.timeline.value='5.95';h.el.timeline.oninput();h.el.play.onclick();h.tick();assert(Number(h.el.timeline.value)<.2);
    h.el.loop.checked=false;h.el.timeline.value='5.95';h.el.timeline.oninput();h.el.play.onclick();h.tick();assert.equal(Number(h.el.timeline.value),6);assert.equal(h.el.play.textContent,'播放');
    h.el.reset.onclick();assert.equal(h.el.play.textContent,'暂停');assert.equal(Number(h.el.timeline.value),0);
    await h.el['expand-view'].onclick();assert(h.el['preview-panel'].classList.contains('expanded'));h.listeners.keydown({key:'Escape'});assert(!h.el['preview-panel'].classList.contains('expanded'));
  }finally{h.stop();}
});
test('representation switch leaves original download metadata and explicit consent intact; no large automatic fallback',async()=>{
  const h=harness([modern]);try{
    await h.ready();const original=h.el.downloads.children.map(a=>a.href);h.el.representation.value='white_mesh';await h.el.representation.onchange();assert.equal(h.qa.state.selectedKind,'white_mesh');assert(getURLs(h).includes('https://motion-api.ooglex.com'+modern.files[0].url));assert.deepEqual(h.el.downloads.children.map(a=>a.href),original);
    assert.match(h.el.error.textContent,/文件大小/);
  }finally{h.stop();}
});
test('same-page cache requires a fresh HEAD and identical ETag; refresh does not re-download',async()=>{
  const h=harness([modern,smallRow]);try{
    await h.ready();await h.qa.select(pick(h,'small'));await h.qa.select(pick(h,'new'));assert.equal(assets(h).filter(c=>c.method==='HEAD'&&c.url.endsWith('/new/skeleton')).length,1);
    assert.equal(getURLs(h).filter(x=>x.endsWith('/new/skeleton')).length,1);
    await h.qa.list();await h.ready();assert.equal(getURLs(h).filter(x=>x.endsWith('/new/skeleton')).length,1);
    h.setETag('"changed"');await h.qa.select(pick(h,'small'));await h.qa.select(pick(h,'new'));assert.equal(getURLs(h).filter(x=>x.endsWith('/new/skeleton')).length,2);assert(h.qa.state.cacheBytes>0);
  }finally{h.stop();}
});
test('revoked cached file fails closed and removed catalog records cannot be launched',async()=>{
  const h=harness([modern,smallRow]);try{
    await h.ready();await h.qa.select(pick(h,'small'));const stale=pick(h,'new');h.setRevoked(true);await h.qa.select(stale);assert.equal(h.qa.state.viewer,null);assert.match(h.el.error.textContent,/已撤销授权/);assert.equal(getURLs(h).filter(x=>x.endsWith('/new/skeleton')).length,1);
    h.setRevoked(false);h.setRows([smallRow]);await h.qa.list();await h.ready();const before=h.calls.length;await h.qa.select(stale);assert.equal(h.calls.length,before);assert.equal(h.qa.state.selected,'small');
  }finally{h.stop();}
});
test('changed large-file cache cannot trigger an automatic full GET',async()=>{
  const h=harness([legacy]);try{
    await until(()=>h.qa.state.selected==='old');const f=legacy.files[0];h.qa.remember(h.qa.cacheKey(f),new ArrayBuffer(1),'"old"');
    await h.qa.select(pick(h,'old'));assert.equal(assets(h).filter(c=>c.method==='HEAD').length,1);assert.equal(getURLs(h).length,0);assert.match(h.el.error.textContent,/缓存已失效/);
  }finally{h.stop();}
});
test('SHA mismatch never starts a viewer or inserts cache',async()=>{
  const bad=row('bad',[{...sk,url:'/v1/assets/bad/skeleton',sha256:'0'.repeat(64)}]);
  const h=harness([bad]);try{
    await until(()=>h.el.error.textContent.includes('哈希不符'));assert.equal(h.qa.state.viewer,null);assert.equal(h.qa.state.cacheBytes,0);
  }finally{h.stop();}
});
test('rapid switching aborts old request; delayed GLTF parse cannot append stale facts or viewer',async()=>{
  const h=harness([modern,smallRow]);try{
    await h.ready();h.qa.clearCache();let releaseParse;h.setParseOverride(()=>new Promise(r=>releaseParse=r));
    await h.qa.select(pick(h,'small'));const pending=h.qa.select(pick(h,'new'));await until(()=>releaseParse);
    await h.qa.select(pick(h,'small'));releaseParse();await pending;
    assert.equal(h.qa.state.selected,'small');assert.equal(h.qa.state.selectedKind,'white_mesh');
    assert(!h.el.facts.children.some(x=>x.textContent==='预览骨骼数量'));
    assert.equal(h.el.play.textContent,'暂停');
    h.setParseOverride(null);h.qa.clearCache();
    let abortSeen=false;h.setGetOverride((url,opts)=>new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>{abortSeen=true;reject(new DOMException('Aborted','AbortError'));},{once:true})));
    const pending2=h.qa.select(pick(h,'new'));await until(()=>h.qa.state.abort);h.el.stop.onclick();await pending2;
    assert(abortSeen);assert.equal(h.el.progress.textContent,'已取消加载');assert.equal(h.qa.state.viewer,null);assert(h.el.screen.querySelector('button'));
  }finally{h.stop();}
});
test('idle transfer stops with a meaningful retry rather than permanent percentage',async()=>{
  const h=harness([modern],{fastTimeout:true});try{
    await h.ready();h.qa.clearCache();h.setGetOverride((url,opts)=>new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true})));
    await h.qa.select(pick(h,'new'),'skeleton',true);assert.match(h.el.error.textContent,/45 秒/);assert.equal(h.qa.state.viewer,null);assert(h.el.screen.querySelector('button'));
  }finally{h.stop();}
});
test('browser back/forward re-reads authorization; no disk cache',async()=>{
  const h=harness([modern]);try{
    await h.ready();h.stop();assert.equal(h.qa.state.cacheBytes,0);
    h.setRows([]);h.windowListeners.pageshow({persisted:true});await until(()=>h.el.count.textContent===0);
    assert.equal(h.qa.state.records.length,0);assert.equal(h.qa.state.viewer,null);
    assert(!/localStorage|indexedDB|caches\.open|serviceWorker/.test(source));
  }finally{h.stop();}
});
