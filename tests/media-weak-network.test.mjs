import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createPackLoader,fetchPack} from '../motion-studio/lazy-pack.mjs';

const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));

test('lazy loader deduplicates in-flight/ready packs and limits concurrency',async()=>{
  let active=0,max=0;
  const calls=[];
  const ensure=createPackLoader(async id=>{
    calls.push(id); max=Math.max(max,++active);
    await sleep(20); active--; return {id};
  });
  const first=ensure(1);
  assert.strictEqual(first,ensure(1));
  assert.deepEqual(await Promise.all([first,ensure(2),ensure(3)]),[{id:1},{id:2},{id:3}]);
  assert.strictEqual(await ensure(1),await first);
  assert.equal(max,2);assert.deepEqual(calls,[1,2,3]);
});
test('failed pack is retryable without losing other ready packs',async()=>{
  let count=0;
  const ensure=createPackLoader(async id=>{
    if(id===2&&++count===1)throw Error('offline');
    return id;
  });
  assert.equal(await ensure(1),1);
  await assert.rejects(ensure(2),/offline/);
  assert.equal(await ensure(2),2);
  assert.equal(await ensure(1),1);
});
test('stream download retains exact bytes and times out only on idle',async()=>{
  const fetcher=async(_url,{signal,cache})=>{
    assert.equal(cache,'default'); assert.equal(signal.aborted,false);
    return new Response(new Uint8Array([1,2,3,4]));
  };
  assert.deepEqual([...new Uint8Array(await fetchPack('test',{idleMs:100,fetcher}))],[1,2,3,4]);
  const stalled=(_url,{signal})=>new Promise((_resolve,reject)=>{
    signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
  });
  await assert.rejects(fetchPack('test',{idleMs:10,fetcher:stalled}),/没有收到资源/);
  await assert.rejects(fetchPack('test',{idleMs:100,fetcher:async()=>new Response(null,{status:503})}),/HTTP 503/);
});
test('both pages construct all catalog cards before requesting the default pack',()=>{
  for(const [path,count,defaultPack] of [
    ['motion-studio/index.html',86,"r.pack===1&&r.source==='Idle_Loop'"],
    ['motion-studio/kaykit.html',161,"r.rig==='Medium'&&r.source==='Idle_A'"]
  ]){
    const html=fs.readFileSync(path,'utf8');
    const mapping=JSON.parse(html.match(/const mapping=(\[.+?\]);/)[1]);
    assert.equal(mapping.length,count);
    const boot=html.split('async function boot(){')[1].split("boot().catch")[0];
    assert.ok(boot.indexOf('makeCards();')<boot.indexOf('void select('));
    assert.ok(boot.includes(defaultPack));
    assert.ok(!/for\s*\(const pack of/.test(boot));
    assert.match(html,/r\.clip\?r\.clip\.duration\.toFixed\(2\)/);
    assert.match(html,/if\(gen!==selectionGeneration\)return/);
  }
});
const cam=fs.readFileSync('apps/global-cams/app.js','utf8');
const catalogCode=cam.slice(cam.indexOf('async function fetchJSONWithin'),cam.indexOf('\nfunction applySearch()'));
const row=id=>({id,lat:1,lng:2,video_url:'https://example.invalid/'+id});
async function catalog(scenarios){
  const calls=[], publications=[], errors=[];
  const context={
    WINDOW_CDN_BASE:'https://cdn.example.invalid',
    AbortController, setTimeout:(fn,ms)=>setTimeout(fn,Math.max(1,ms/100)), clearTimeout,
    windows:[],filtered:[],catalogSource:'fallback',activeSort:'featured',
    resolveWindowVideoUrl:d=>d.video_url, safeHttpUrl:v=>v,
    applySearch(){publications.push({source:context.catalogSource,ids:context.windows.map(x=>x.id)});},
    render(){}, loadPopularity(){throw Error('popularity must not preload');},
    safeMessage:e=>String(e),setStatus:(msg,kind)=>{if(kind==='error')errors.push(msg);},
    fetch:(url,{signal})=>new Promise((resolve,reject)=>{
      const kind=url.endsWith('/manifest.json')?'cdn':'fallback';calls.push(kind);
      const entry=scenarios[kind];
      const timer=setTimeout(()=>{
        if(entry.error)reject(Error(entry.error));
        else resolve({ok:true,json:async()=>entry.rows});
      },entry.delay);
      signal.addEventListener('abort',()=>{clearTimeout(timer);reject(Error('timeout'));},{once:true});
    })
  };
  vm.createContext(context);
  vm.runInContext(catalogCode+'\nglobalThis.run=loadWindows;',context);
  await context.run();
  return {calls,publications:JSON.parse(JSON.stringify(publications)),errors};
}
test('fast CDN wins without downloading fallback',async()=>{
  const r=await catalog({cdn:{delay:1,rows:[row('primary')]},fallback:{delay:1,rows:[row('seed')]}});
  assert.deepEqual(r.calls,['cdn']);
  assert.deepEqual(r.publications,[{source:'cdn',ids:['primary']}]);
});
test('slow CDN shows fallback, then upgrades to real CDN catalog',async()=>{
  const r=await catalog({cdn:{delay:35,rows:[row('primary')]},fallback:{delay:1,rows:[row('seed')]}});
  assert.deepEqual(r.calls,['cdn','fallback']);
  assert.deepEqual(r.publications,[{source:'fallback',ids:['seed']},{source:'cdn',ids:['primary']}]);
});
test('timeout keeps fallback and simultaneous failure is explicit',async()=>{
  const r=await catalog({cdn:{delay:150,rows:[row('primary')]},fallback:{delay:1,rows:[row('seed')]}});
  assert.deepEqual(r.publications,[{source:'fallback',ids:['seed']}]);assert.equal(r.errors.length,0);
  const bad=await catalog({cdn:{delay:1,error:'failed'},fallback:{delay:1,rows:[]}});
  assert.equal(bad.publications.length,0);assert.equal(bad.errors.length,1);
});
