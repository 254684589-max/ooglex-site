import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{parseRange} from './worker.mjs';
const id='a'.repeat(32), key='chinese-kung-fu/'+id+'/white_mesh-fixture.glb';
const url='https://motion-api.ooglex.com';
function fake(published,allowed=true){
  let bucketReads=0;const rows=published&&allowed?[{id,name:'测试',category:'功夫',duration:1,fps:30,frames:30,license:'测试许可'}]:[];
  return {env:{
    DB:{prepare(sql){const q={bind(){return q;},async first(){
      if(sql.includes('sqlite_master'))return null;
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


// Exercise the actual Worker SQL against SQLite (same query semantics as D1).

import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
function sqliteFixture(migration=true){
  const db=new DatabaseSync(':memory:');
  const base=readFileSync(new URL('./migrations/0001_catalog.sql',import.meta.url),'utf8');
  const add=readFileSync(new URL('./migrations/0002_authorized_exports.sql',import.meta.url),'utf8');
  db.exec(base);
  const source='1'.repeat(64), hash='2'.repeat(64), qa='3'.repeat(64);
  db.prepare("INSERT INTO motions(id,collection_id,name,category,duration,fps,frames,status,license,publication_note) VALUES(?,?,?,?,?,?,?,'published','original license','original note')").run(id,'chinese-kung-fu','test','test',4,30,120);
  db.prepare("INSERT INTO motion_files VALUES(?,?,?,?,?,1)").run(id,'skeleton','chinese-kung-fu/'+id+'/skeleton-'+source+'.glb',10,source);
  const prefix='chinese-kung-fu/'+id+'/exports/';
  const original=()=>db.prepare('SELECT * FROM motion_files').all();
  const before=original();
  if(migration){db.exec(add);db.exec(add);assert.deepEqual(original(),before);}
  const addExport=(kind,allowed=0,license='',note='',origin=source)=>db.prepare('INSERT INTO motion_authorized_exports_v1(motion_id,kind,source_skeleton_sha256,object_key,size_bytes,sha256,qa_sha256,public_allowed,license,publication_note) VALUES(?,?,?,?,?,?,?,?,?,?)').run(id,kind,origin,prefix+kind+'-'+hash+'.'+kind,10,hash,qa,allowed,license,note);
  let reads=0;
  const env={DB:{prepare(sql){let args=[];return {bind(...a){args=a;return this;},async first(){return db.prepare(sql).get(...args)||null;},async all(){return {results:db.prepare(sql).all(...args)};}};}},ASSETS:{async head(k){reads++;return {size:10,httpEtag:'"abc"',etag:'abc'};},async get(k,opts){reads++;return {body:new Response(new Uint8Array(opts.range?opts.range.length:10)).body};}}};
  return {db,env,addExport,source,hash,qa,original,before,get reads(){return reads;}};
}
const listFiles=async f=>(await (await worker.fetch(req('/v1/collections/chinese-kung-fu'),f.env)).json()).records?.[0]?.files||[];
const fetchExport=(f,kind,method='GET',headers={})=>worker.fetch(req('/v1/assets/'+id+'/'+kind,headers,method),f.env);
test('pre-migration compatibility: original skeleton works, FBX missing',async()=>{
  const f=sqliteFixture(false);
  assert.deepEqual((await listFiles(f)).map(x=>x.kind),['skeleton']);
  assert.equal((await fetchExport(f,'skeleton')).status,200);
  assert.equal((await fetchExport(f,'fbx')).status,404);
  f.db.close();
});
test('derived formats private by default; independent license required; source access revocation',async()=>{
  const f=sqliteFixture();
  f.addExport('bvh');f.addExport('fbx');
  assert.throws(()=>f.db.exec("UPDATE motion_authorized_exports_v1 SET public_allowed=1 WHERE kind='fbx'"),/CHECK constraint/);
  assert.deepEqual((await listFiles(f)).map(x=>x.kind),['skeleton']);
  for(const kind of ['bvh','fbx'])assert.equal((await fetchExport(f,kind)).status,404);
  assert.equal(f.reads,0);
  f.db.exec("UPDATE motion_authorized_exports_v1 SET public_allowed=1,license='format token',publication_note='private note' WHERE kind='fbx'");
  const files=await listFiles(f);
  assert.deepEqual(files.map(x=>x.kind),['skeleton','fbx']);
  assert.equal(files[1].license,'format token');assert(!JSON.stringify(files).includes('private note'));assert(!JSON.stringify(files).includes('/exports/'));
  let r=await fetchExport(f,'fbx','HEAD');assert.equal(r.status,200);assert.match(r.headers.get('Content-Disposition'),/attachment; filename="motion.fbx"/);assert.equal(r.headers.get('Content-Length'),'10');assert.equal((await r.arrayBuffer()).byteLength,0);
  r=await fetchExport(f,'fbx','GET',{Range:'bytes=3-5'});assert.equal(r.status,206);assert.equal(r.headers.get('Content-Range'),'bytes 3-5/10');assert.equal((await r.arrayBuffer()).byteLength,3);
  assert.equal((await fetchExport(f,'bvh')).status,404);
  assert.deepEqual(f.original(),f.before);
  f.db.exec("UPDATE motion_files SET public_allowed=0 WHERE kind='skeleton'");
  const reads=f.reads;
  assert.equal((await fetchExport(f,'fbx')).status,404);assert.equal(f.reads,reads);assert.deepEqual(await listFiles(f),[]);
  f.db.close();
});
test('mismatched source hash, private motion, legacy BVH precedence and invalid paths',async()=>{
  const f=sqliteFixture();
  f.addExport('fbx',1,'license','note','9'.repeat(64));
  f.addExport('bvh',1,'license','note');
  assert.deepEqual((await listFiles(f)).map(x=>x.kind),['skeleton','bvh']);
  assert.equal((await fetchExport(f,'fbx')).status,404);
  assert.equal((await fetchExport(f,'bvh')).status,200);
  const legacyKey='chinese-kung-fu/'+id+'/bvh-legacy.bvh';
  f.db.prepare('INSERT INTO motion_files VALUES(?,?,?,?,?,1)').run(id,'bvh',legacyKey,10,'a'.repeat(64));
  const files=await listFiles(f);assert.equal(files.filter(x=>x.kind==='bvh').length,1);assert.equal(files.find(x=>x.kind==='bvh').sha256,'a'.repeat(64));assert.equal((await fetchExport(f,'bvh')).status,200);
  assert.throws(()=>f.db.exec("UPDATE motion_authorized_exports_v1 SET object_key='private/secret' WHERE kind='fbx'"),/CHECK constraint/);
  f.db.exec("UPDATE motions SET status='private'");
  const reads=f.reads;assert.equal((await fetchExport(f,'bvh')).status,404);assert.equal(f.reads,reads);
  f.db.close();
});

import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('CPU export registration validation fixtures',()=>{
  execFileSync('python3',[fileURLToPath(new URL('./test_register_exports.py',import.meta.url))],{stdio:'pipe'});
});
