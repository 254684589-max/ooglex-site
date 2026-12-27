import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{parseRange} from './worker.mjs';
const id='a'.repeat(32), key='chinese-kung-fu/'+id+'/white_mesh-fixture.glb';
const url='https://motion-api.ooglex.com';
function fake(published,allowed=true){
  let bucketReads=0;const rows=published&&allowed?[{id,name:'测试',category:'功夫',duration:1,fps:30,frames:30,license:'测试许可'}]:[];
  return {env:{
    DB:{prepare(sql){const q={bind(){return q;},async first(){
      if(sql.startsWith('SELECT count'))return {total:rows.length};
      if(sql.includes('SELECT f.object_key'))return rows.length?{object_key:key,size_bytes:10}:null;
      if(sql.startsWith('SELECT 1'))return {ok:1};throw Error(sql);
    },async all(){return {results:sql.includes('SELECT motion_id')?rows.map(()=>({motion_id:id,kind:'white_mesh',size_bytes:10,sha256:'0'.repeat(64)})):rows};}};return q;}},
    ASSETS:{async head(){bucketReads++;return {size:10,httpEtag:'"abc"',etag:'abc'};},async get(k,opts){bucketReads++;const b=new Uint8Array(10);return {body:new Response(opts.range?b.slice(opts.range.offset,opts.range.offset+opts.range.length):b).body};},async list(){return {objects:[]};}}
  }, get reads(){return bucketReads;}};
}
const req=(path,headers={},method='GET')=>new Request(url+path,{headers,method});
test('range parsing',()=>{assert.deepEqual(parseRange('bytes=3-6',10),{offset:3,length:4});assert.deepEqual(parseRange('bytes=-3',10),{offset:7,length:3});assert.deepEqual(parseRange('bytes=5-',10),{offset:5,length:5});assert.throws(()=>parseRange('bytes=10-',10));assert.throws(()=>parseRange('bytes=1-2,4-5',10));});
test('private rows never call R2',async()=>{for(const state of [[false,true],[true,false]]){const f=fake(...state);const list=await worker.fetch(req('/v1/collections/chinese-kung-fu'),f.env);assert.equal((await list.json()).total,0);const get=await worker.fetch(req('/v1/assets/'+id+'/white_mesh'),f.env);assert.equal(get.status,404);assert.equal(f.reads,0);}});
test('published file list, content range, head, CORS and PUT denied',async()=>{const f=fake(true);let r=await worker.fetch(req('/v1/collections/chinese-kung-fu'),f.env);const d=await r.json();assert.equal(d.total,1);assert.equal(d.records[0].files[0].url,'/v1/assets/'+id+'/white_mesh');assert(!JSON.stringify(d).includes(key));
r=await worker.fetch(req('/v1/assets/'+id+'/white_mesh',{'Range':'bytes=2-5','Origin':'https://ooglex.com'}),f.env);assert.equal(r.status,206);assert.equal(r.headers.get('Content-Range'),'bytes 2-5/10');assert.equal(r.headers.get('Access-Control-Allow-Origin'),'https://ooglex.com');assert.equal((await r.arrayBuffer()).byteLength,4);
r=await worker.fetch(req('/v1/assets/'+id+'/white_mesh',{},'HEAD'),f.env);assert.equal(r.headers.get('Content-Length'),'10');assert.equal((await r.arrayBuffer()).byteLength,0);
r=await worker.fetch(req('/v1/assets/'+id+'/white_mesh',{'Range':'bytes=10-'}),f.env);assert.equal(r.status,416);
r=await worker.fetch(req('/v1/assets/'+id+'/white_mesh',{},'PUT'),f.env);assert.equal(r.status,405);
r=await worker.fetch(req('/health',{'Origin':'https://evil.example'}),f.env);assert.equal(r.headers.get('Access-Control-Allow-Origin'),null);});
