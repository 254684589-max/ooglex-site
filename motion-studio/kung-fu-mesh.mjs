// Native CPU morph reconstruction for Ooglex Fusion's dense and sparse one-hot GLB.
export function parseFusion(buffer){
  const v=new DataView(buffer);
  if(buffer.byteLength<28||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength)throw Error('GLB头无效');
  const jl=v.getUint32(12,true);
  if(jl+28>buffer.byteLength||v.getUint32(16,true)!==0x4e4f534a||v.getUint32(24+jl,true)!==0x004e4942)throw Error('GLB区块无效');
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,jl)));
  const off=28+jl,end=off+v.getUint32(20+jl,true);
  if(end>buffer.byteLength)throw Error('GLB二进制区块长度错误');
  const framing=doc.extras?.ooglexFusionPreview;
  const prim=doc.meshes?.[0]?.primitives?.[0], animation=doc.animations?.[0];
  if(!prim?.targets?.length||(!framing||typeof framing.oneHotSparseWeights!=='boolean')||animation?.channels?.length!==1||animation.channels[0].target.path!=='weights')throw Error('不是 Ooglex 原生白模动画');
  function view(i,Type,n,offset=0){
    const b=doc.bufferViews?.[i];
    if(!b||b.buffer!==0||b.byteStride)throw Error('不支持的网格布局');
    const start=off+(b.byteOffset||0)+offset, bytes=n*Type.BYTES_PER_ELEMENT;
    if(!Number.isSafeInteger(n)||n<0||offset<0||offset+bytes>b.byteLength||start<off||start+bytes>end||start%Type.BYTES_PER_ELEMENT)throw Error('网格数据越界');
    return new Type(buffer,start,n);
  }
  function arr(i,Type,dim,type){
    const a=doc.accessors?.[i];
    if(!a||a.sparse||a.componentType!==(Type===Float32Array?5126:Type===Uint16Array?5123:5125)||a.type!==type)throw Error('不支持的网格访问器');
    return view(a.bufferView,Type,a.count*dim,a.byteOffset||0);
  }
  const sampler=animation.samplers[animation.channels[0].sampler];
  const base=arr(prim.attributes.POSITION,Float32Array,3,'VEC3'),targets=prim.targets.map(x=>arr(x.POSITION,Float32Array,3,'VEC3')),times=arr(sampler.input,Float32Array,1,'SCALAR');
  const rank=targets.length,output=doc.accessors[sampler.output],sparse=output?.sparse;
  if(!base.length||rank!==times.length-1||targets.some(x=>x.length!==base.length)||output?.count!==times.length*rank||output.componentType!==5126||output.type!=='SCALAR')throw Error('动画维度错误');
  if(!times.every((t,i)=>Number.isFinite(t)&&(!i?t===0:t>times[i-1])))throw Error('动画时间轴不符合原生约定');
  if(framing.oneHotSparseWeights){
    if(output.bufferView!==undefined||sparse?.count!==rank||sparse.indices.componentType!==5125)throw Error('稀疏动画维度错误');
    const ids=view(sparse.indices.bufferView,Uint32Array,rank,sparse.indices.byteOffset||0),weights=view(sparse.values.bufferView,Float32Array,rank,sparse.values.byteOffset||0);
    if(!ids.every((n,i)=>n===(i+1)*rank+i)||!weights.every(w=>w===1))throw Error('稀疏动画权重不符合原生约定');
  }else{
    // Older/short Fusion exports store the same one-hot keys in a dense accessor.
    // Validate every value before reusing the exact existing CPU interpolation.
    const weights=arr(sampler.output,Float32Array,1,'SCALAR');
    if(!weights.every((w,i)=>w===(Math.floor(i/rank)===i%rank+1?1:0)))throw Error('普通动画权重不符合原生约定');
  }
  const indices=arr(prim.indices,doc.accessors[prim.indices].componentType===5123?Uint16Array:Uint32Array,1,'SCALAR');
  if(!indices.length||indices.length%3||indices.some(i=>i>=base.length/3))throw Error('三角面索引越界');
  const fps=Number(framing.fps),duration=Number(framing.frames)/fps;
  if(!Number.isFinite(duration)||!Number.isFinite(fps)||fps<=0||duration<times[times.length-1])throw Error('动画时长无效');
  return {base,targets,times,indices,duration,fps,observed:times.length,frames:framing.frames,frameRadius:Number(framing.frameRadius)||0};
}
export function poseAt(mesh,elapsed,out){
  const {base,targets,times}=mesh;
  let lo=0,hi=times.length-1;
  while(lo<hi){const m=Math.ceil((lo+hi)/2);if(times[m]<=elapsed)lo=m;else hi=m-1;}
  const blend=lo+1<times.length ? Math.max(0,Math.min(1,(elapsed-times[lo])/(times[lo+1]-times[lo]))) : 0;
  const a=targets[lo-1],b=targets[lo];
  for(let n=0;n<base.length;n++)out[n]=base[n]+(a?a[n]*(1-blend):0)+(b?b[n]*blend:0);
  return out;
}
