import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function readHomeSnapshot'));
const fixture = () => ({
  schemaVersion: 1,
  assetData: {asOf:'2026-01-01',assets:[{name:'标普500',price:1234,returns:{d1:1}}]},
  fearData: {score:52,rating:'neutral'},
  macroData: {asOf:'2026-01-01',ooglexAccess:{mode:'preview',ratio:.1},regime:{score:47},signals:[{key:'credit',score:42}]},
  history: {ooglexAccess:{mode:'preview',ratio:.1,visiblePoints:20,fullPoints:200},regime:Array(20).fill(45)},
  billionaires: {count:20,asOf:'2026-01-01',ooglexAccess:{mode:'preview',topN:10,visiblePeople:1,fullPeople:20},people:[{rank:1,name:'测试',nameEn:'Fixture',worth:100}]},
});
function setup(snapshot, respond, fastTimeout=false) {
  let language = 'zh';
  const nodes = new Map(), events = new Map(), requests = [];
  const create = () => ({style:{},children:[],innerHTML:'',textContent:'',scrollWidth:1000,setAttribute(){},appendChild(e){this.children.push(e);}});
  const document = {
    getElementById(id){if(!nodes.has(id))nodes.set(id,create());return nodes.get(id);},
    createElement:create,createElementNS:create,
    addEventListener(name, fn){if(!events.has(name))events.set(name,[]);events.get(name).push(fn);},
  };
  document.getElementById('home-snapshot').textContent = JSON.stringify(snapshot);
  const context = {document,window:{OoglexI18n:{getLanguage:()=>language,t:()=>language==='en'?'Open details':'打开查看'}},requestAnimationFrame:fn=>fn(),fetch:async (url,options)=>{requests.push(url);return respond(url,options);},setTimeout:fastTimeout?(fn,ms)=>setTimeout(fn,ms===8000?5:ms):setTimeout,clearTimeout,AbortController,TextDecoder};
  vm.runInNewContext(script,context);
  return {requests,nodes,language(lang){language=lang;for(const fn of events.get('ooglex:languagechange'))fn();}};
}
const dataFor = (f,url) => ({
  'apps/asset-tracker/data.json':f.assetData,
  'apps/fear-greed/data.json':f.fearData,
  'apps/macro-radar/data.json':f.macroData,
  'apps/macro-radar/history.json':f.history,
  'apps/billionaires/data.json':f.billionaires,
})[url];
const settle = () => new Promise(resolve=>setTimeout(resolve,30));
test('embedded public data renders synchronously; language does not fetch',()=>{
  const app=setup(fixture(),()=>{throw Error('unexpected fetch')});
  assert.equal(app.requests.length,0);
  assert.match(app.nodes.get('tape-track').innerHTML,/标普500/);
  assert.match(app.nodes.get('bil-list').innerHTML,/测试/);
  assert.equal(app.nodes.get('rc-score').textContent,47);
  assert.equal(app.nodes.get('rc-spark').children.length,3);
  app.language('en');
  assert.match(app.nodes.get('tape-track').innerHTML,/S&amp;P 500/);
  assert.match(app.nodes.get('bil-list').innerHTML,/Fixture/);
  assert.equal(app.requests.length,0);
});
test('missing snapshot uses five unique bounded public requests',async()=>{
  const f=fixture();
  const app=setup(null,url=>new Response(JSON.stringify(dataFor(f,url))));
  await settle();
  assert.equal(app.requests.length,5);
  assert.equal(new Set(app.requests).size,5);
  assert.equal(app.nodes.get('rc-score').textContent,47);
  assert.match(app.nodes.get('bil-list').innerHTML,/测试/);
  app.language('en');
  assert.equal(app.requests.length,5);
});
test('oversized response and unmarked protected data fail closed',async()=>{
  const f=fixture();
  delete f.macroData.ooglexAccess;
  delete f.billionaires.ooglexAccess;
  const app=setup(null,url=>url.includes('asset-tracker')?new Response('x'.repeat(131073)):new Response(JSON.stringify(dataFor(f,url))));
  await settle();
  assert.equal(app.nodes.get('bil-count').textContent,'榜单数据读取失败');
  assert.equal(app.nodes.get('rc-label').textContent,'打开查看');
  assert.doesNotMatch(app.nodes.get('tape-track').innerHTML,/标普500/);
});

test('request timeout aborts stalled fetch and leaves a visible fallback',async()=>{
  const app=setup(null,(url,{signal})=>new Promise((resolve,reject)=>{
    signal.addEventListener('abort',()=>reject(new Error('aborted')),{once:true});
  }),true);
  await settle();
  assert.equal(app.requests.length,5);
  assert.equal(app.nodes.get('bil-count').textContent,'榜单数据读取失败');
  assert.match(app.nodes.get('tape-track').textContent,/快照暂不可用/);
});

test('homepage preserves the original standard asynchronous AdSense loader',()=>{
  const loaders=[...html.matchAll(/<script\b[^>]*\bsrc="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=[^"]+"[^>]*>/g)];
  assert.equal(loaders.length,1);
  assert.equal(loaders[0][0],'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9541418754131934" crossorigin="anonymous">');
});
