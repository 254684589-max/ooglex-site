// Real Chrome smoke against the protected PUBLIC artifact; no external APIs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';

const root = path.resolve(process.argv[2] || '.site');
const basePath = '/apps/billionaires/';
const profiles = basePath + 'profiles/';
const origin = 'https://www.ooglex.com';
const widths = [360, 768, 1280];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function findChrome() {
  for (const name of ['/opt/google/chrome/chrome', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try { const p = name.startsWith('/') ? name : execFileSync('which', [name], {encoding:'utf8', stdio:['ignore','pipe','ignore']}).trim();
      fs.accessSync(p, fs.constants.X_OK); return p;
    } catch {}
  }
  throw new Error('Chrome/Chromium required for SEO browser acceptance (not skipped)');
}

const slug = name => String(name || '').normalize('NFKD').replace(/[^\x00-\x7F]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g,'');
const data = JSON.parse(fs.readFileSync(path.join(root, basePath, 'data.json'), 'utf8'));
assert.equal(data.ooglexAccess?.mode, 'preview');
assert.equal(data.ooglexAccess?.topN, 10);
assert.equal(data.ooglexAccess?.visiblePeople, data.people.length);
assert(data.people.length > 0 && data.people.length <= 10);
const candidates = data.people.filter(p => slug(p.nameEn) && slug(p.nameEn).length <= 120 && Number.isInteger(p.rank) && p.rank > 0 && typeof p.worth === 'number' && Number.isFinite(p.worth) && p.worth >= 1);
const allowed = new Set(candidates.map(p=>slug(p.nameEn)).filter(s=>candidates.filter(p=>slug(p.nameEn)===s).length===1));
const folder = path.join(root, profiles);
const keys = fs.readdirSync(folder, {withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name).sort();
assert(keys.length > 0, 'no generated profiles to test');
assert.deepEqual(keys, [...allowed].sort(), 'profile identities must exactly match validated public rows');
const urls = keys.flatMap(key=>[profiles+key+'/',profiles+key+'/en/']);
const expected = new Set(urls);
const index = fs.readFileSync(path.join(root, basePath, 'index.html'), 'utf8');
const indexLinks = [...index.matchAll(/href="(\/apps\/billionaires\/profiles\/[^"]+)"/g)].map(m=>m[1]);
assert.deepEqual([...new Set(indexLinks)].sort(), [...expected].sort(), 'static ranking links must match all generated pages');
const sitemap = fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const mappedUrls = [...sitemap.matchAll(/<loc>(https:\/\/www\.ooglex\.com\/apps\/billionaires\/profiles\/[^<]+)<\/loc>/g)].map(m=>m[1].slice(origin.length));
assert.equal(new Set(mappedUrls).size, mappedUrls.length, 'duplicate sitemap profile URL');
assert(mappedUrls.every(u=>expected.has(u)), 'sitemap contains non-public profile');
const mapped = new Set(mappedUrls);

let server, proc, profile, ws;
const pending = new Map();
let sequence = 0;
function send(method, params={}) {
  return new Promise((resolve,reject)=>{
    const id = ++sequence;
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error(method+' timed out'));},10000);
    pending.set(id,{resolve,reject,timer});
    ws.send(JSON.stringify({id,method,params}));
  });
}
function evaluate(expression) {
  return send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}).then(result=>{
    if(result.exceptionDetails) throw new Error('browser evaluation failed: '+JSON.stringify(result.exceptionDetails));
    return result.result.value;
  });
}

async function main() {
  const chrome = findChrome();
  // Serve only the public artifact from loopback; no external request for rich page, ads or entitlement API.
  server = http.createServer((req,res)=>{
    const url = new URL(req.url,'http://127.0.0.1');
    let target=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if (!(target===root || target.startsWith(root+path.sep))) {res.writeHead(403).end();return;}
    if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
    if(!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404).end();return;}
    const mime=target.endsWith('.html')?'text/html; charset=utf-8':target.endsWith('.svg')?'image/svg+xml':'application/octet-stream';
    res.writeHead(200,{'Content-Type':mime});fs.createReadStream(target).pipe(res);
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const base='http://127.0.0.1:'+server.address().port;
  profile=fs.mkdtempSync(path.join(os.tmpdir(),'ooglex-seo-chrome-'));
  proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
  let stderr='', failure;
  proc.stderr.on('data',d=>{stderr=(stderr+d).slice(-1200);});
  proc.on('error',e=>failure=e);
  let port;
  for(let i=0;i<80;i++){
    if(failure||proc.exitCode!==null)throw new Error('Chrome failed to launch: '+(failure||stderr));
    try {port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);if(port)break;}catch{}
    await sleep(100);
  }
  assert(port,'Chrome DevTools port not available');
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const target=tabs.find(t=>t.type==='page');
  assert(target?.webSocketDebuggerUrl,'Chrome page not available');
  ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('CDP connection timeout')),5000);
    ws.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});
    ws.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('CDP connection error'));},{once:true});
  });
  ws.addEventListener('message',e=>{
    const m=JSON.parse(String(e.data)), wait=pending.get(m.id);
    if(!wait)return;
    pending.delete(m.id);clearTimeout(wait.timer);
    m.error?wait.reject(new Error(JSON.stringify(m.error))):wait.resolve(m.result);
  });
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setBlockedURLs',{urls:['https://*','http://www.ooglex.com/*']});
  let checks=0;
  async function waitPage(u) {
    for(let i=0;i<60;i++){
      if(await evaluate('location.href === '+JSON.stringify(base+u)+' && document.readyState === "complete"'))return;
      await sleep(50);
    }
    throw new Error('Navigation timeout: '+u);
  }
  for(const width of widths){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    for(const u of urls){
      const result=await send('Page.navigate',{url:base+u});
      assert(!result.errorText,result.errorText);
      await waitPage(u);
      const info=await evaluate(`(() => ({
        width: innerWidth, scroll:document.documentElement.scrollWidth,
        heading:document.querySelector('h1')?.textContent,
        hasMain:!!document.querySelector('main'),
        bodyText:document.body.innerText,
        lang:document.documentElement.lang,
        robots:document.querySelector('meta[name="robots"]')?.content,
        canonical:document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
        alts:[...document.querySelectorAll('link[rel="alternate"]')].map(a=>[a.hreflang,a.getAttribute('href')]),
        json:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent),
        langHref:document.querySelector('nav a[lang]')?.getAttribute('href'),
        links:[...document.querySelectorAll('a[href^="/apps/billionaires/profiles/"]')].map(a=>a.getAttribute('href')),
        back:document.querySelector('nav a')?.getAttribute('href'),
        clipped:[...document.querySelectorAll('main,section,table,h1,nav')].map(el=>({tag:el.tagName,l:el.getBoundingClientRect().left,r:el.getBoundingClientRect().right})).filter(r=>r.l < -1 || r.r > innerWidth+1)
      }))()`);
      assert.equal(info.width,width,'viewport mismatch');
      assert(info.hasMain && info.heading && info.bodyText.includes(data.asOf),'missing actual content/date '+u);
      assert(info.scroll<=width+1 && info.clipped.length===0,'horizontal overflow '+u+' '+width+' '+JSON.stringify(info.clipped));
      const en=u.endsWith('/en/'); const zh=en?u.slice(0,-3):u; const other=en?zh:zh+'en/';
      assert.equal(info.lang,en?'en':'zh-CN');
      assert.equal(info.langHref,other);
      assert.equal(info.canonical,origin+u);
      assert.deepEqual(Object.fromEntries(info.alts),{'zh-CN':origin+zh,'en':origin+zh+'en/','x-default':origin+zh});
      assert.equal(info.json.url,origin+u);
      assert.equal(info.json.inLanguage,info.lang);
      assert.equal(info.robots,mapped.has(u)?'index,follow':'noindex,follow');
      assert.equal(info.back,basePath);
      assert(info.links.every(l=>expected.has(l)),'non-public or missing profile link');
      checks++;
    }
    // Genuine click/keyboard navigation between two language versions on this viewport.
    const u=urls[0], alternate=u+'en/';
    await send('Page.navigate',{url:base+u});
    await waitPage(u);
    await evaluate("document.querySelector('nav a[lang]').focus(); true");
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
    await waitPage(alternate);
    console.log('PASS Chrome '+width+'px: '+urls.length+' pages; keyboard language navigation; SEO metadata; no horizontal overflow');
  }
  console.log('Billionaire SEO browser PASS: '+checks+' page/viewport combinations; '+urls.length+' public URLs; sitemap '+mapped.size);
}

try {await main();}
catch(e){console.error(e);process.exitCode=1;}
finally{
  if(ws)ws.close();
  if(proc){proc.kill('SIGKILL');await sleep(150);}
  if(server)await new Promise(resolve=>server.close(resolve));
  if(profile)fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
