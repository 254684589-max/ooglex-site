/* Deterministic China Kung Fu browser smoke on the actual public Pages artifact.
   No user assets, tokens or network access; small original synthetic morph GLB.
   Run from repo root: node scripts/smoke_chinese_kung_fu.mjs .site */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {pathToFileURL} from 'node:url';
import crypto from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
const root=path.resolve(process.argv[2]||'.site');
const pages=['index','kaykit','accad','kinemiq','mesh2motion','100style'];
for(const name of pages)assert.match(fs.readFileSync(path.join(root,'motion-studio',name+'.html'),'utf8'),/href=["'][^"']*chinese-kung-fu\.html["']/,'Missing seventh library navigation: '+name);
const html=fs.readFileSync(path.join(root,'motion-studio/chinese-kung-fu.html'),'utf8');
const client=fs.readFileSync(path.join(root,'motion-studio/chinese-kung-fu.mjs'),'utf8');
assert.match(client,/const api='https:\/\/motion-api\.ooglex\.com'/);
for(const name of ['motion-studio/kung-fu-mesh.mjs','motion-studio/vendor/build/three.module.js','motion-studio/vendor/examples/jsm/controls/OrbitControls.js','motion-studio/vendor/examples/jsm/loaders/GLTFLoader.js'])assert.ok(fs.existsSync(path.join(root,name)),name);
function fixture(dense=false){
  const parts=[],views=[];
  let offset=0;
  function add(typed){const b=Buffer.from(typed.buffer,typed.byteOffset,typed.byteLength);const id=views.length;views.push({buffer:0,byteOffset:offset,byteLength:b.length});parts.push(b);offset+=b.length;return id;}
  const base=add(new Float32Array([-0.5,0,0,0.5,0,0,0,1,0])),delta=add(new Float32Array([0,0,0,0,0,0,0.4,0.1,0])),time=add(new Float32Array([0,1])),ids=add(new Uint32Array([1])),values=add(new Float32Array([1])),indices=add(new Uint32Array([0,1,2]));
  const denseView=dense?add(new Float32Array([0,1])):undefined;
  const doc={asset:{version:'2.0'},extras:{ooglexFusionPreview:{oneHotSparseWeights:!dense,fps:30,frames:60}},buffers:[{byteLength:offset}],bufferViews:views,accessors:[
    {bufferView:base,componentType:5126,count:3,type:'VEC3'},
    {bufferView:delta,componentType:5126,count:3,type:'VEC3'},
    {bufferView:time,componentType:5126,count:2,type:'SCALAR'},
    dense?{bufferView:denseView,componentType:5126,count:2,type:'SCALAR'}:{componentType:5126,count:2,type:'SCALAR',sparse:{count:1,indices:{bufferView:ids,componentType:5125},values:{bufferView:values}}},
    {bufferView:indices,componentType:5125,count:3,type:'SCALAR'}
  ],meshes:[{primitives:[{attributes:{POSITION:0},targets:[{POSITION:1}],indices:4}]}],animations:[{channels:[{sampler:0,target:{node:0,path:'weights'}}],samplers:[{input:2,output:3}]}]};
  let json=Buffer.from(JSON.stringify(doc));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
  const binary=Buffer.concat(parts),header=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);
  header.writeUInt32LE(0x46546c67);header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+binary.length,8);jh.writeUInt32LE(json.length);jh.writeUInt32LE(0x4e4f534a,4);bh.writeUInt32LE(binary.length);bh.writeUInt32LE(0x004e4942,4);
  return Buffer.concat([header,jh,json,bh,binary]);
}
const fixtures=[false,true].map(dense=>{
  const id=dense?'dense-motion':'test-motion',glb=fixture(dense),sha256=crypto.createHash('sha256').update(glb).digest('hex');
  const exports=dense?[]:['bvh','fbx'].map(kind=>({kind,size_bytes:1024,sha256:'0'.repeat(64),license:'独立格式测试授权',url:'/v1/assets/'+id+'/'+kind}));
  return {glb,record:{id,name:dense?'普通权重验收动作':'稀疏权重验收动作',category:'测试',duration:2,fps:30,frames:60,observed_frames:2,license:'仅测试夹具',files:[{kind:'white_mesh',size_bytes:glb.length,sha256,url:'/v1/assets/'+id+'/white_mesh'},...exports]}};
});
// Validate both representations numerically, even in CI without a browser.
const {parseFusion,poseAt}=await import(pathToFileURL(path.join(root,'motion-studio/kung-fu-mesh.mjs')).href);
const asArrayBuffer=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
const sparseMesh=parseFusion(asArrayBuffer(fixtures[0].glb)),denseMesh=parseFusion(asArrayBuffer(fixtures[1].glb));
const sparsePose=new Float32Array(sparseMesh.base.length),densePose=new Float32Array(denseMesh.base.length);
for(const t of [0,.25,.5,.75,1,2]){
  poseAt(sparseMesh,t,sparsePose);poseAt(denseMesh,t,densePose);
  assert.deepEqual(densePose,sparsePose,'dense and sparse pose mismatch');
  assert.ok(Math.abs(densePose[6]-.4*Math.min(t,1))<1e-6,'wrong animated position');
}
// A dense-weight file must not be silently interpreted as one-hot if its weights differ.
const malformed=Buffer.from(fixtures[1].glb),jsonLength=malformed.readUInt32LE(12);
const json=JSON.parse(malformed.subarray(20,20+jsonLength).toString());
const output=json.accessors[json.animations[0].samplers[0].output];
malformed.writeFloatLE(.5,28+jsonLength+json.bufferViews[output.bufferView].byteOffset+4);
assert.throws(()=>parseFusion(asArrayBuffer(malformed)),/普通动画权重/);
console.log('China Kung Fu parser PASS: sparse/dense interpolation and malformed dense-weight rejection');
if(process.argv.includes('--parser-only'))process.exit(0);
let origin;const assetRequests=new Map();
const server=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://127.0.0.1').pathname;
  const send=(type,body)=>{res.writeHead(200,{'content-type':type,'cache-control':'no-store'});res.end(body);};
  if(p==='/v1/collections/chinese-kung-fu')return send('application/json',JSON.stringify({collection:{id:'chinese-kung-fu',name:'中国功夫'},total:fixtures.length,offset:0,limit:60,records:fixtures.map(f=>f.record)}));
  if(/\/(bvh|fbx)$/.test(p)){assetRequests.set(p,(assetRequests.get(p)||0)+1);res.writeHead(404);return res.end();}
  const asset=fixtures.find(f=>p===f.record.files[0].url);if(asset){assetRequests.set(p,(assetRequests.get(p)||0)+1);return send('model/gltf-binary',asset.glb);}
  if(p==='/motion-studio/chinese-kung-fu.mjs')return send('text/javascript',client.replace("const api='https://motion-api.ooglex.com'","const api="+JSON.stringify(origin)));
  if(p==='/motion-studio/chinese-kung-fu.html')return send('text/html; charset=utf-8',html.replace('<head>', '<head><script>window.smokeErrors=[];window.addEventListener("error",e=>window.smokeErrors.push(String(e.message||e.error)));window.addEventListener("unhandledrejection",e=>window.smokeErrors.push(String(e.reason)));</script>'));
  const file=path.resolve(root,'.'+p);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
  const type=/\.m?js$/.test(file)?'text/javascript':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream';
  res.writeHead(200,{'content-type':type,'cache-control':'no-store'});fs.createReadStream(file).pipe(res);
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let chrome;
for(const name of ['/opt/google/chrome/chrome','google-chrome','chromium','chromium-browser'])try{chrome=name.startsWith('/')?(fs.existsSync(name)?name:undefined):execFileSync('which',[name],{encoding:'utf8'}).trim();if(chrome)break;}catch{}
assert.ok(chrome,'Chrome required for Kung Fu acceptance');
await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
function cdp(url,expression){
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(url),timer=setTimeout(()=>{ws.close();reject(Error('CDP timeout'));},5000);
    const finish=(err,v)=>{clearTimeout(timer);ws.close();err?reject(err):resolve(v);};
    ws.addEventListener('open',()=>ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression,returnByValue:true}})));
    ws.addEventListener('message',e=>{let m;try{m=JSON.parse(String(e.data));}catch{return;}if(m.id!==1)return;finish(m.error||m.result?.exceptionDetails?Error(JSON.stringify(m.error||m.result.exceptionDetails)):null,m.result?.result?.value);});
    ws.addEventListener('error',()=>finish(Error('CDP connection failed')));
  });
}
async function until(fn,description,ms=45000){let last;const start=Date.now();while(Date.now()-start<ms){try{const value=await fn();if(value)return value;}catch(e){last=e;}await sleep(200);}throw Error(description+' timed out'+(last?': '+last.message:''));}
try{
  for(const width of [500,768,1280]){
    const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kung-fu-smoke-'));
    const child=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,'--window-size='+width+',900',origin+'/motion-studio/chinese-kung-fu.html'],{stdio:['ignore','ignore','pipe']});
    let stderr='';child.stderr.on('data',d=>stderr=(stderr+d).slice(-2000));let ws;
    const read=async expression=>cdp(ws,expression);
    try{
      ws=await until(async()=>{const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];const list=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();return list.find(p=>p.type==='page'&&p.url.includes('/motion-studio/chinese-kung-fu.html'))?.webSocketDebuggerUrl;},'browser startup');
      await until(()=>read("document.querySelector('#count')?.textContent==='2' && !!document.querySelector('#cards button')"),'catalog');
      assert.equal(await read("document.querySelectorAll('.librarynav a').length"),7);
      for(let i=0;i<fixtures.length;i++){
        await read("document.querySelectorAll('#cards button')["+i+"].click()");
        await until(()=>read("!!document.querySelector('#screen canvas') && !document.querySelector('#play').disabled"),'hashed GLB preview');
        assert.match(await read("document.querySelector('#facts').textContent"),/网格形变.*60.*2/);
        assert.ok((await read("document.querySelector('#downloads a').href")).endsWith(fixtures[i].record.files[0].url+'?download=1'));
        const links=await read("Array.from(document.querySelectorAll('#downloads a'),a=>({label:a.textContent,href:a.href,title:a.title}))");
        assert.equal(links.length,i===0?3:1);
        if(i===0){for(const [n,kind,label] of [[1,'bvh','骨骼 BVH'],[2,'fbx','骨骼 FBX']]){assert.ok(links[n].label.startsWith(label));assert.ok(links[n].href.endsWith('/'+kind+'?download=1'));assert.equal(links[n].title,'独立格式测试授权');}}
        assert.ok(![...assetRequests.keys()].some(p=>/\/(bvh|fbx)$/.test(p)),'derived downloads must not be fetched during preview');
        await read("document.querySelector('#play').click()");
        await until(()=>read("Number(document.querySelector('#timeline').value)>.1"),'playback progress',10000);
        await read("(()=>{document.querySelector('#play').click(); const t=document.querySelector('#timeline');t.value='1';t.dispatchEvent(new Event('input',{bubbles:true}));})()");
        assert.equal(await read("Number(document.querySelector('#timeline').value)"),1);
        assert.match(await read("document.querySelector('#time').textContent"),/1\.00 \/ 2\.00/);
        assert.equal(await read("document.querySelector('#error').textContent"),'');
        assert.deepEqual(await read("window.smokeErrors"),[]);
      }
      const before=assetRequests.get(fixtures[0].record.files[0].url);
      await read("document.querySelectorAll('#cards button')[0].click()");
      await until(()=>read("!!document.querySelector('#screen canvas') && !document.querySelector('#play').disabled"),'session cache preview');
      assert.equal(assetRequests.get(fixtures[0].record.files[0].url),before,'verified GLB should not download twice in the same page');
      assert.equal(await read("document.querySelectorAll('#facts dt').length>=8"),true,'structured metadata');
      assert.equal(await read("document.querySelector('#resetview').disabled"),false,'reset view available');
      assert.equal(await read("document.documentElement.scrollWidth <= innerWidth + 1"),true,'horizontal overflow');
      console.log('China Kung Fu browser PASS',width,'7 tabs, dense + sparse morph, catalog, checksum, playback, seek, download link');
    }catch(e){let state;try{if(ws)state=await read("({status:document.querySelector('#status')?.textContent,progress:document.querySelector('#progress')?.textContent,error:document.querySelector('#error')?.textContent,errors:window.smokeErrors})");}catch{}throw Error(e.message+' page='+JSON.stringify(state)+' chrome='+stderr.slice(-600));}
    finally{child.kill('SIGKILL');await sleep(250);fs.rmSync(profile,{recursive:true,force:true,maxRetries:3});}
  }
}finally{server.close();}
