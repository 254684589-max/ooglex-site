import * as THREE from 'three';
import {OrbitControls} from './vendor/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js';
import {parseFusion,poseAt} from './kung-fu-mesh.mjs';
const api='https://motion-api.ooglex.com', $=id=>document.getElementById(id);
const kinds={white_mesh:'白模 GLB',skeleton:'骨骼 GLB',bvh:'骨骼 BVH',fbx:'骨骼 FBX',npz:'原始参数 NPZ',report:'验收记录',thumbnail:'封面'};
const archiveKinds={capture_video:'采集片段（视频）',raw_pt:'身体原始 PT',motion_npz:'融合动作 NPZ',hands_npz:'双手 NPZ',bvh:'骨骼 BVH',fbx:'骨骼 FBX',fbx_qa:'FBX 回读记录',skeleton:'骨骼 GLB',white_mesh:'白模 GLB',comparison_video:'对照视频',report:'帧标记与验收记录',capture_receipt:'视频预处理记录',hands_receipt:'双手裁剪清单',thumbnail:'封面',source_video:'原始视频'};
const scoreLabels={frame_integrity:'帧完整性',hierarchy:'骨骼层级',fbx_readback:'FBX 回读',mesh_numeric:'白模数值',blender_mesh_readback:'Blender 白模回读',continuity:'连续性',hand_stage:'手部融合',hand_crop:'手部裁剪',coordinate_validation:'坐标一致',root_motion:'根节点数值诊断',foot_ground:'物理地面'};
let records=[],offset=0,total=0,queryGeneration=0,loadGeneration=0,abort=null,viewer=null,selected=null,activeRecord=null,category='全部动作';
const buffers=new Map(), MAX_CACHE=200*1024**2;
let cacheBytes=0;
function clearCache(){buffers.clear();cacheBytes=0;}
function cached(key){const b=buffers.get(key);if(b){buffers.delete(key);buffers.set(key,b);}return b;}
function remember(key,b){if(!key||b.byteLength>MAX_CACHE)return;while(cacheBytes+b.byteLength>MAX_CACHE&&buffers.size){const [k,v]=buffers.entries().next().value;buffers.delete(k);cacheBytes-=v.byteLength;}buffers.set(key,b);cacheBytes+=b.byteLength;}
const staticCovers={"d738c15a393d2b201b7af65e2aa3662be546afd075a86aa64a96811db730dc36": "./kung-fu-covers/d738c15a393d2b201b7af65e2aa3662be546afd075a86aa64a96811db730dc36.webp", "97882f323ba3d3714ccf3a91387b91207207b64afe801d67da82d11829b93e85": "./kung-fu-covers/97882f323ba3d3714ccf3a91387b91207207b64afe801d67da82d11829b93e85.webp"};
function coverURL(r){const thumb=r.files.find(f=>f.kind==='thumbnail');if(thumb)return api+thumb.url;const mesh=r.files.find(f=>f.kind==='white_mesh');return staticCovers[mesh?.sha256]||'';}
function loading(r,message){const screen=$('screen'),p=document.createElement('p');p.textContent=message;screen.replaceChildren();const src=r&&coverURL(r);if(src){const img=document.createElement('img');img.src=src;img.alt='';img.onerror=()=>img.remove();screen.append(img);}screen.append(p);}
function progress(message,percent=null){$('progress').textContent=message;$('bar').style.width=percent==null?'0%':percent+'%';const p=$('screen').querySelector('p');if(p&&abort)p.textContent=message;}
function fact(label,value){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value==null||value===''?'未提供':String(value);$('facts').append(dt,dd);}
function facts(r){
  $('facts').replaceChildren();if(!r)return;
  const t=r.metadata?.technical||{},q=r.metadata?.quality||{},m=r.metadata||{};
  const state=x=>({PASS:'通过',FAIL:'未通过',REVIEW:'待复核',NOT_TESTED:'未检测',NOT_RATED:'未评级'})[x]||'未检测';
  fact('资产编号',r.id);fact('目录登记时间',r.created_at);fact('动作分类',r.category);fact('动画时长',Number(r.duration).toFixed(2)+' 秒');fact('采集帧率',r.fps?Number(r.fps)+' FPS':null);fact('输出帧数',r.frames);fact('实际观测帧',r.observed_frames);fact('实际关键帧时间点',t.keyframe_time_points);
  fact('骨骼数量',t.bone_count);fact('动画轨道',t.animation_tracks);fact('坐标系',t.coordinate_system);fact('动画类型',t.animation_type==='skeletal'?'骨骼动画':null);
  fact('采集引擎',m.engine==='advanced'?'高精度 · GVHMR + RTMW-X + HaMeR':m.engine==='standard'?'标准 · GVHMR':null);fact('归档验收版本',m.production_version);
  fact('Blender 实际版本',q.blender_version);fact('4.5.13 基准匹配',q.blender_target_matched===true?'是':q.blender_target_matched===false?'否（历史版本）':'未检测');fact('FBX 回读',state(q.fbx_readback));fact('回读关节帧',q.checked_joint_frames);fact('最大位置误差',q.max_joint_position_error_m==null?null:(q.max_joint_position_error_m*1000).toPrecision(4)+' mm');fact('最大旋转误差',q.max_rotation_error_deg==null?null:q.max_rotation_error_deg.toPrecision(4)+'°');
  fact('输出帧完整性',state(q.frame_integrity));fact('骨骼层级',state(q.hierarchy));fact('身体与手部同步',state(q.body_hand_sync));fact('连续性',state(q.continuity));fact('相邻关节帧复核次数',q.continuity_review_count);fact('左/右手复核次数',q.left_hand_review_count==null?null:q.left_hand_review_count+' / '+q.right_hand_review_count);fact('手部裁剪框',state(q.hand_crop));fact('有效裁剪记录覆盖率',q.hand_crop_coverage_percent==null?null:q.hand_crop_coverage_percent.toFixed(2)+'%');fact('裁剪面积待复核记录',q.hand_crop_area_review_count);fact('最大复核面积相对中位数',q.hand_crop_max_area_ratio==null?null:q.hand_crop_max_area_ratio.toFixed(2)+' 倍');fact('同侧旋转复核与异常裁剪的时间重叠',q.hand_crop_rotation_overlap_count);fact('足部与穿地',state(q.foot_ground));fact('根节点',state(q.root_motion));fact('视频还原度',state(q.video_accuracy));const rating=m.technical_rating;
  fact('技术评级',rating?.rating==='PARTIAL'?'部分评级':rating?.rating==='RATED'?'已评级':'未评级');
  if(rating&&rating.schema==='ooglex.motion.technical-score.v1'){
    fact('检测覆盖权重',rating.evaluated_weight+' / 100');fact('已定分权重',rating.assessed_weight+' / 100');
    fact('技术得分',rating.score_out_of_100!=null?rating.score_out_of_100+' / 100':rating.earned_points!=null?rating.earned_points+' / '+rating.assessed_weight+'（仅已定分项）':'未评级');
    for(const item of rating.criteria||[]){if(!Object.hasOwn(scoreLabels,item.criterion))continue;fact(scoreLabels[item.criterion]+'（'+item.weight+'分）',state(item.status)+(item.points==null?' · 未定分':' · '+item.points+'分'))}
    const note=document.createElement('p');note.className='summary';note.textContent='评分仅反映技术一致性；待复核和未检测项不计分，不代表动作准确率、真实地面或视频还原度。';$('facts').append(note);
  }
  if(q.continuity_review_count!=null){const e=document.createElement('p');e.className='summary';e.textContent='复核次数是旋转诊断标记，并不等于错误动作或损坏帧数。裁剪框覆盖率不代表手指姿态准确率，时间重叠不代表因果关系。';$('facts').append(e);}
  fact('授权',r.license);for(const f of r.files)if(f.license&&(f.kind==='bvh'||f.kind==='fbx'))fact(kinds[f.kind]+' 授权',f.license);fact('资源来源','Ooglex Motion Studio');fact('已公开格式',r.files.filter(f=>f.kind!=='thumbnail').map(f=>kinds[f.kind]||f.kind).join('、')||'无');
  const inventory=m.archive_inventory;
  if(inventory?.schema==='ooglex.motion.archive-kind-summary.v1'&&Array.isArray(inventory.kinds)){
    fact('已核验归档文件',inventory.file_count+' 项（非格式数量）');
    const allowed=new Set(r.files.map(f=>f.kind));
    for(const k of inventory.kinds){if(Object.hasOwn(archiveKinds,k))fact(archiveKinds[k],allowed.has(k)?(k==='thumbnail'?'授权展示':'授权下载'):'已归档 · 未公开下载');}
  }else{fact('完整归档清单','未提供公开核验摘要');}
  if(r.metadata){const a=document.createElement('a');a.className='summary';a.href=api+'/v1/assets/'+r.id+'/metadata';a.textContent='公开技术元数据 JSON';a.target='_blank';a.rel='noopener';$('facts').append(a);}
}

const format=n=>(n/1024/1024).toFixed(1)+' MiB';
function setStatus(s){$('status').textContent=s;}
function setError(s){$('error').textContent=s;}
function dispose(){
  if(viewer){viewer.dispose();viewer=null;}
  $('play').disabled=$('reset').disabled=$('timeline').disabled=$('resetview').disabled=true;$('play').textContent='播放';$('timeline').value=0;$('time').textContent='0.00 秒';
}
function cancel(){loadGeneration++;abort?.abort();abort=null;$('stop').disabled=true;}
function makeCard(r){
  const btn=document.createElement('button');btn.className='motion'+(selected===r.id?' selected':'');btn.type='button';
  const cover=document.createElement('div');cover.className='cover';
  const src=coverURL(r);
  if(src){const image=document.createElement('img');image.loading='lazy';image.alt=r.name;image.src=src;cover.append(image);image.onerror=()=>{image.remove();cover.append('暂无封面');};}else cover.textContent='暂无封面';
  const tag=document.createElement('span');tag.className='tag';tag.textContent='授权公开';cover.append(tag);
  const details=document.createElement('div');details.className='details';
  const h=document.createElement('h3');h.textContent=r.name;const p=document.createElement('div');p.className='muted';p.textContent=r.category+' · '+Number(r.duration).toFixed(2)+' 秒';details.append(h,p);btn.append(cover,details);btn.onclick=()=>select(r);return btn;
}
function renderList(){
  const q=$('search').value.trim().toLowerCase();const cats=['全部动作',...new Set(records.map(r=>r.category))];if(!cats.includes(category))category='全部动作';
  $('categories').replaceChildren(...cats.map(c=>{const b=document.createElement('button');b.className='category'+(c===category?' active':'');const t=document.createElement('span'),n=document.createElement('span');t.textContent=c;n.textContent=c==='全部动作'?total:records.filter(r=>r.category===c).length;b.append(t,n);b.onclick=()=>{category=c;renderList();};return b;}));
  const visible=records.filter(r=>(category==='全部动作'||r.category===category)&&(r.name+' '+r.category).toLowerCase().includes(q));
  if($('sort').value==='category')visible.sort((a,b)=>a.category.localeCompare(b.category,'zh')||a.name.localeCompare(b.name,'zh'));if($('sort').value==='duration')visible.sort((a,b)=>Number(a.duration)-Number(b.duration));
  $('cards').replaceChildren(...visible.map(makeCard));$('total').textContent=total+' 项';
  $('more').hidden=offset>=total;
  if(!total)setStatus('暂未发布动作。私有资产不会在公开库显示。');
  else setStatus(visible.length+' 项（已加载 '+records.length+' / '+total+'）');
}
async function list(reset=true){
  const gen=++queryGeneration;if(reset){cancel();dispose();clearCache();selected=null;activeRecord=null;records=[];offset=0;total=0;facts(null);$('downloads').replaceChildren();$('title').textContent='动作预览';$('representation').disabled=true;loading(null,'请选择动作');progress('');setError('');}$('retry').disabled=$('more').disabled=true;setStatus('正在加载动作清单…');
  try {const res=await fetch(api+'/v1/collections/chinese-kung-fu?offset='+offset,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();if(gen!==queryGeneration)return;records.push(...data.records);offset=records.length;total=data.total;$('count').textContent=total;renderList();}
  catch(e){if(gen===queryGeneration){setStatus('动作库尚未连接或暂时不可用，请稍后刷新。');$('count').textContent='—';}}
  finally{if(gen===queryGeneration)$('retry').disabled=$('more').disabled=false;}
}
async function loadBuffer(file,signal,gen){
  const key=/^[a-f0-9]{64}$/.test(file.sha256||'')?file.url+'#'+file.sha256:null;
  const hit=key&&cached(key);if(hit){progress('已复用本次会话中校验的文件',100);return hit;}
  const check=()=>{if(signal.aborted||gen!==loadGeneration)throw new DOMException('已取消','AbortError');};
  const res=await fetch(api+file.url,{signal,cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);
  if(!Number.isSafeInteger(file.size_bytes)||file.size_bytes<=0||file.size_bytes>500_000_000)throw Error('此文件过大，建议直接下载');
  const out=new Uint8Array(file.size_bytes),reader=res.body.getReader();let pos=0;const started=performance.now();
  try{while(true){const {done,value}=await reader.read();if(done)break;if(pos+value.byteLength>out.length)throw Error('文件大小异常');out.set(value,pos);pos+=value.byteLength;check();const percent=Math.floor(100*pos/out.length),rate=pos/Math.max(1,(performance.now()-started)/1000);progress('正在下载 '+percent+'% · '+format(pos)+' / '+format(out.length)+' · '+(rate/1024**2).toFixed(1)+' MiB/s',percent);}}catch(e){await reader.cancel().catch(()=>{});throw e;}
  if(pos!==out.length)throw Error('下载不完整');
  if(file.sha256){check();progress('下载完成，正在校验 SHA-256…',100);const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',out)),v=>v.toString(16).padStart(2,'0')).join('');if(hash!==file.sha256)throw Error('文件哈希不符');}
  check();if(key)remember(key,out.buffer);return out.buffer;
}
async function select(r,preferred=null){
  if(selected===r.id&&!preferred&&(viewer||abort))return;
  cancel();dispose();selected=r.id;activeRecord=r;renderList();setError('');$('title').textContent=r.name;facts(r);$('downloads').replaceChildren();
  for(const f of r.files.filter(f=>f.kind!=='thumbnail')){const a=document.createElement('a');a.className='download';a.href=api+f.url+'?download=1';a.textContent=(kinds[f.kind]||f.kind)+' · '+format(f.size_bytes);if(f.license)a.title=f.license;$('downloads').append(a);}
  const formats=['white_mesh','skeleton'].map(k=>r.files.find(f=>f.kind===k)).filter(Boolean);
  const file=formats.find(f=>f.kind===preferred)||formats[0];const selectBox=$('representation');selectBox.replaceChildren(...formats.map(f=>{const opt=document.createElement('option');opt.value=f.kind;opt.textContent=f.kind==='skeleton'?'骨骼（快速预览）':'人体白模';return opt;}));selectBox.disabled=formats.length<2;if(file)selectBox.value=file.kind;
  if(!file){loading(r,'此动作没有可播放的 GLB，仍可下载已授权文件。');progress('');return;}
  const controller=new AbortController();abort=controller;const gen=++loadGeneration;$('stop').disabled=false;loading(r,'正在准备 '+format(file.size_bytes)+' 动画…');progress('准备下载 · '+format(file.size_bytes),0);
  try {const buffer=await loadBuffer(file,controller.signal,gen);if(gen!==loadGeneration)return;await startViewer(buffer,file.kind,gen);}
  catch(e){if(gen===loadGeneration){setError('加载失败：'+e.message);loading(r,'加载失败，请重试或切换预览格式');progress('');}}
  finally{if(gen===loadGeneration){abort=null;$('stop').disabled=true;}}
}
async function startViewer(buffer,kind,gen){
  progress('正在构建三维预览…',100);
  let obj,duration,draw,release,follow=false,animationMixer;
  if(kind==='white_mesh'){
    const data=parseFusion(buffer),pos=new Float32Array(data.base.length),geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setIndex(new THREE.BufferAttribute(data.indices,1));
    const mat=new THREE.MeshStandardMaterial({color:0xf8f8f8,roughness:.85,side:THREE.DoubleSide});
    obj=new THREE.Mesh(geo,mat);obj.frustumCulled=false;duration=data.duration;follow=true;
    draw=t=>{poseAt(data,t,pos);geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();};
    release=()=>{geo.dispose();mat.dispose();};
    fact('预览动画类型','网格形变');fact('网格时间轴',data.frames+' 输出帧 · '+data.observed+' 实际关键帧');
  }else{
    const manager=new THREE.LoadingManager();manager.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('外部模型资源未获授权');return url;});const gltf=await new GLTFLoader(manager).parseAsync(buffer,'');obj=gltf.scene;if(!gltf.animations.length)throw Error('没有可播放的动画');const clip=gltf.animations[0];duration=clip.duration;const declared=Number(gltf.parser.json.extras?.motion_duration_seconds);if(Number.isFinite(declared)&&declared>=duration&&declared-duration<.1)duration=declared;fact('预览动画类型','骨骼动画');fact('骨骼数量',gltf.parser.json.skins?.[0]?.joints?.length);fact('动画轨道',clip.tracks.length);animationMixer=new THREE.AnimationMixer(obj);animationMixer.clipAction(clip).play();draw=t=>animationMixer.setTime(Math.min(t,Math.max(0,clip.duration-1e-7)));
    release=()=>{animationMixer.stopAllAction();animationMixer.uncacheRoot(obj);obj.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});};
  }
  if(gen!==loadGeneration){release();return;}
  draw(0);
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(e){release();throw e;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x0d141e);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,1,.01,1000);scene.add(obj,new THREE.HemisphereLight(0xffffff,0x596779,2));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(3,5,4);scene.add(light);
  const grid=new THREE.GridHelper(8,16,0x627d81,0x354654);scene.add(grid);const bb=new THREE.Box3().setFromObject(obj,true),center=bb.getCenter(new THREE.Vector3());const radius=Math.max(.5,bb.getSize(new THREE.Vector3()).length()/2);camera.position.copy(center).add(new THREE.Vector3(radius,radius*.6,radius*3.6));grid.position.y=Math.min(0,bb.min.y-.02);
  const initialOffset=camera.position.clone().sub(center);const controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(center);controls.enableDamping=true;controls.update();$('screen').replaceChildren(renderer.domElement);
  const ro=new ResizeObserver(()=>{const w=$('screen').clientWidth,h=$('screen').clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}});ro.observe($('screen'));
  let time=0,last=performance.now(),playing=false,raf,previous=-1;
  function sync(){ $('timeline').value=time;$('time').textContent=time.toFixed(2)+' / '+duration.toFixed(2)+' 秒';$('play').textContent=playing?'暂停':'播放';$('progress').textContent=playing?'播放中':'已就绪';}
  function tick(now){ if(playing){time+=Math.min(.1,(now-last)/1000)*Number($('speed').value);if(time>=duration){if($('loop').checked)time%=duration;else{time=duration;playing=false;}}}last=now;
    if(time!==previous){draw(time);previous=time;if(follow){const next=obj.geometry.boundingBox.getCenter(new THREE.Vector3());const delta=next.clone().sub(center);camera.position.add(delta);controls.target.add(delta);center.copy(next);}sync();}controls.update();renderer.render(scene,camera);raf=requestAnimationFrame(tick);}
  viewer={resetView(){camera.position.copy(center).add(initialOffset);controls.target.copy(center);controls.update();},toggle(){if(time>=duration)time=0;playing=!playing;sync();},reset(){time=0;playing=true;sync();},seek(t){playing=false;time=t;sync();},dispose(){cancelAnimationFrame(raf);ro.disconnect();controls.dispose();release();grid.geometry.dispose();grid.material.dispose();renderer.dispose();renderer.domElement.remove();}};
  $('play').disabled=$('reset').disabled=$('timeline').disabled=$('resetview').disabled=false;$('timeline').max=duration;progress('已就绪',100);sync();raf=requestAnimationFrame(tick);
}
$('play').onclick=()=>viewer?.toggle();$('reset').onclick=()=>viewer?.reset();$('timeline').oninput=()=>viewer?.seek(Number($('timeline').value));
$('retry').onclick=()=>list();$('more').onclick=()=>list(false);$('search').oninput=renderList;$('sort').onchange=renderList;$('representation').onchange=()=>activeRecord&&select(activeRecord,$('representation').value);$('resetview').onclick=()=>viewer?.resetView();
$('stop').onclick=()=>{cancel();loading(activeRecord,'已取消加载，点击动作重新尝试');progress('已取消加载');};
$('local').onchange=async()=>{const file=$('local').files[0];if(!file)return;cancel();dispose();selected=null;activeRecord=null;$('representation').disabled=true;renderList();setError('');$('downloads').replaceChildren();$('title').textContent=file.name;facts(null);fact('资源来源','本地预览 · 未上传');$('screen').textContent='正在读取本地文件…';const gen=++loadGeneration;try{const buffer=await file.arrayBuffer();if(gen!==loadGeneration)return;const dv=new DataView(buffer);if(buffer.byteLength<20||dv.getUint32(0,true)!==0x46546c67||dv.getUint32(12,true)>buffer.byteLength-20)throw Error('GLB 文件头无效');const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,dv.getUint32(12,true))));const kind=doc.extras?.ooglexFusionPreview?'white_mesh':'skeleton';await startViewer(buffer,kind,gen);}catch(e){if(gen===loadGeneration){setError('本地预览失败：'+e.message);loading(null,'本地预览失败');progress('');}}};
window.addEventListener('pagehide',()=>{cancel();dispose();clearCache();});
list();



