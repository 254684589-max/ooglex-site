import * as THREE from 'three';
import {OrbitControls} from './vendor/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js';
import {parseFusion,poseAt} from './kung-fu-mesh.mjs';
const api='https://motion-api.ooglex.com', $=id=>document.getElementById(id);
const kinds={white_mesh:'白模 GLB',skeleton:'骨骼 GLB',bvh:'BVH',npz:'原始参数 NPZ',report:'验收记录',thumbnail:'封面'};
let records=[],offset=0,total=0,queryGeneration=0,loadGeneration=0,abort=null,viewer=null,selected=null;
const format=n=>(n/1024/1024).toFixed(1)+' MiB';
function setStatus(s){$('status').textContent=s;}
function setError(s){$('error').textContent=s;}
function dispose(){
  if(viewer){viewer.dispose();viewer=null;}
  $('play').disabled=$('reset').disabled=$('timeline').disabled=true;$('play').textContent='播放';$('timeline').value=0;$('time').textContent='0.00 秒';
}
function cancel(){loadGeneration++;abort?.abort();abort=null;$('stop').disabled=true;}
function makeCard(r){
  const btn=document.createElement('button');btn.className='motion'+(selected===r.id?' selected':'');btn.type='button';
  const cover=document.createElement('div');cover.className='cover';
  const thumb=r.files.find(f=>f.kind==='thumbnail');
  if(thumb){const image=document.createElement('img');image.loading='lazy';image.alt=r.name;image.src=api+thumb.url;cover.append(image);image.onerror=()=>{cover.textContent='无封面';};} else cover.textContent=r.files.some(f=>f.kind==='white_mesh')?'白模动画':'动作资产';
  const details=document.createElement('div');details.className='details';
  const h=document.createElement('h3');h.textContent=r.name;const p=document.createElement('div');p.className='muted';p.textContent=r.category+' · '+Number(r.duration).toFixed(2)+' 秒';details.append(h,p);btn.append(cover,details);btn.onclick=()=>select(r);return btn;
}
function renderList(){
  const q=$('search').value.trim().toLowerCase();const visible=records.filter(r=>(r.name+' '+r.category).toLowerCase().includes(q));$('cards').replaceChildren(...visible.map(makeCard));
  $('more').hidden=offset>=total;
  if(!total)setStatus('暂未发布动作。私有资产不会在公开库显示。');
  else setStatus(visible.length+' 项（已加载 '+records.length+' / '+total+'）');
}
async function list(reset=true){
  const gen=++queryGeneration;if(reset){records=[];offset=0;total=0;}$('retry').disabled=$('more').disabled=true;setStatus('正在加载动作清单…');
  try {const res=await fetch(api+'/v1/collections/chinese-kung-fu?offset='+offset,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();if(gen!==queryGeneration)return;records.push(...data.records);offset=records.length;total=data.total;$('count').textContent=total;renderList();}
  catch(e){if(gen===queryGeneration){setStatus('动作库尚未连接或暂时不可用，请稍后刷新。');$('count').textContent='—';}}
  finally{if(gen===queryGeneration)$('retry').disabled=$('more').disabled=false;}
}
async function loadBuffer(file,signal){
  const res=await fetch(api+file.url,{signal,cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);
  if(!Number.isSafeInteger(file.size_bytes)||file.size_bytes<=0||file.size_bytes>500_000_000)throw Error('此文件过大，建议直接下载');
  const out=new Uint8Array(file.size_bytes),reader=res.body.getReader();let pos=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;if(pos+value.byteLength>out.length)throw Error('文件大小异常');out.set(value,pos);pos+=value.byteLength;$('progress').textContent='正在载入 '+Math.floor(100*pos/out.length)+'%';}}catch(e){await reader.cancel().catch(()=>{});throw e;}
  if(pos!==out.length)throw Error('下载不完整');
  if(file.sha256){$('progress').textContent='校验动作文件…';const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',out)),v=>v.toString(16).padStart(2,'0')).join('');if(hash!==file.sha256)throw Error('文件哈希不符');}
  return out.buffer;
}
async function select(r){
  if(selected===r.id&&(viewer||abort))return;
  cancel();dispose();selected=r.id;renderList();setError('');$('title').textContent=r.name;$('facts').textContent=r.category+' · '+Number(r.duration).toFixed(2)+' 秒 · '+(r.license||'许可待确认');$('downloads').replaceChildren();
  for(const f of r.files.filter(f=>f.kind!=='thumbnail')){const a=document.createElement('a');a.className='download';a.href=api+f.url+'?download=1';a.textContent=(kinds[f.kind]||f.kind)+' · '+format(f.size_bytes);$('downloads').append(a);}
  const file=r.files.find(f=>f.kind==='white_mesh')||r.files.find(f=>f.kind==='skeleton');
  if(!file){$('screen').textContent='此动作没有可播放的 GLB，仍可下载已授权文件。';return;}
  const controller=new AbortController();abort=controller;const gen=++loadGeneration;$('stop').disabled=false;$('screen').textContent='正在载入动画…';
  try {const buffer=await loadBuffer(file,controller.signal);if(gen!==loadGeneration)return;await startViewer(buffer,file.kind,gen);}
  catch(e){if(gen===loadGeneration)setError('加载失败：'+e.message);}
  finally{if(gen===loadGeneration){abort=null;$('stop').disabled=true;}}
}
async function startViewer(buffer,kind,gen){
  $('progress').textContent='正在构建三维预览…';
  let obj,duration,draw,release,follow=false,animationMixer;
  if(kind==='white_mesh'){
    const data=parseFusion(buffer),pos=new Float32Array(data.base.length),geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setIndex(new THREE.BufferAttribute(data.indices,1));
    const mat=new THREE.MeshStandardMaterial({color:0xf8f8f8,roughness:.85,side:THREE.DoubleSide});
    obj=new THREE.Mesh(geo,mat);obj.frustumCulled=false;duration=data.duration;follow=true;
    draw=t=>{poseAt(data,t,pos);geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();};
    release=()=>{geo.dispose();mat.dispose();};
    $('facts').textContent=($('facts').textContent?$('facts').textContent+' · ':'')+'网格形变 · '+data.frames+' 输出帧 · '+data.observed+' 实际关键帧';
  }else{
    const manager=new THREE.LoadingManager();manager.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('外部模型资源未获授权');return url;});const gltf=await new GLTFLoader(manager).parseAsync(buffer,'');obj=gltf.scene;if(!gltf.animations.length)throw Error('没有可播放的动画');const clip=gltf.animations[0];duration=clip.duration;animationMixer=new THREE.AnimationMixer(obj);animationMixer.clipAction(clip).play();draw=t=>animationMixer.setTime(t);
    release=()=>{animationMixer.stopAllAction();animationMixer.uncacheRoot(obj);obj.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});};
  }
  if(gen!==loadGeneration){release();return;}
  draw(0);
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(e){release();throw e;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x0d141e);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,1,.01,1000);scene.add(obj,new THREE.HemisphereLight(0xffffff,0x596779,2));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(3,5,4);scene.add(light);
  const grid=new THREE.GridHelper(8,16,0x627d81,0x354654);scene.add(grid);const bb=new THREE.Box3().setFromObject(obj,true),center=bb.getCenter(new THREE.Vector3());const radius=Math.max(.5,bb.getSize(new THREE.Vector3()).length()/2);camera.position.copy(center).add(new THREE.Vector3(radius,radius*.6,radius*3.6));grid.position.y=Math.min(0,bb.min.y-.02);
  const controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(center);controls.enableDamping=true;controls.update();$('screen').replaceChildren(renderer.domElement);
  const ro=new ResizeObserver(()=>{const w=$('screen').clientWidth,h=$('screen').clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}});ro.observe($('screen'));
  let time=0,last=performance.now(),playing=false,raf,previous=-1;
  function sync(){ $('timeline').value=time;$('time').textContent=time.toFixed(2)+' / '+duration.toFixed(2)+' 秒';$('play').textContent=playing?'暂停':'播放';}
  function tick(now){ if(playing){time+=Math.min(.1,(now-last)/1000);if(time>=duration){if($('loop').checked)time%=duration;else{time=duration;playing=false;}}}last=now;
    if(time!==previous){draw(time);previous=time;if(follow){const next=obj.geometry.boundingBox.getCenter(new THREE.Vector3());const delta=next.clone().sub(center);camera.position.add(delta);controls.target.add(delta);center.copy(next);}sync();}controls.update();renderer.render(scene,camera);raf=requestAnimationFrame(tick);}
  viewer={toggle(){if(time>=duration)time=0;playing=!playing;sync();},reset(){time=0;playing=true;sync();},seek(t){playing=false;time=t;sync();},dispose(){cancelAnimationFrame(raf);ro.disconnect();controls.dispose();release();grid.geometry.dispose();grid.material.dispose();renderer.dispose();renderer.domElement.remove();}};
  $('play').disabled=$('reset').disabled=$('timeline').disabled=false;$('timeline').max=duration;$('progress').textContent='已加载，点击播放。';sync();raf=requestAnimationFrame(tick);
}
$('play').onclick=()=>viewer?.toggle();$('reset').onclick=()=>viewer?.reset();$('timeline').oninput=()=>viewer?.seek(Number($('timeline').value));
$('retry').onclick=()=>list();$('more').onclick=()=>list(false);$('search').oninput=renderList;
$('stop').onclick=()=>{cancel();$('progress').textContent='已取消加载';};
$('local').onchange=async()=>{const file=$('local').files[0];if(!file)return;cancel();dispose();selected=null;setError('');$('downloads').replaceChildren();$('title').textContent=file.name;$('facts').textContent='本地预览 · 未上传';$('screen').textContent='正在读取本地文件…';const gen=++loadGeneration;try{const buffer=await file.arrayBuffer();if(gen!==loadGeneration)return;const dv=new DataView(buffer);if(buffer.byteLength<20||dv.getUint32(0,true)!==0x46546c67||dv.getUint32(12,true)>buffer.byteLength-20)throw Error('GLB 文件头无效');const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,dv.getUint32(12,true))));const kind=doc.extras?.ooglexFusionPreview?'white_mesh':'skeleton';await startViewer(buffer,kind,gen);}catch(e){if(gen===loadGeneration)setError('本地预览失败：'+e.message);}};
window.addEventListener('pagehide',()=>{cancel();dispose();});
list();
