/* Standalone local browser acceptance; uses installed Chrome and Node's native WebSocket. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {spawn,execFileSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import worker from '../cloudflare/motion-jobs/worker.mjs';
const root=path.resolve(process.argv[2]||'.');
// Synthetic auth fixture is served ONLY by this disposable localhost test server.
// No account credentials, actual Supabase connection, or production fixture paths.
const authFixture = `
  (() => {
    const scenario = new URLSearchParams(location.search).get('fixture') || 'guest';
    const session = id => ({access_token: 'fixture-' + id, user: {id, email: 'unverified@example.invalid'}});
    let current = scenario === 'guest' ? null : session('a');
    let listener;
    let failure = scenario === 'network' ? 'network' : scenario === 'expired' ? 'expired' : '';
    let slow = false;
    window.__fixtureAuth = {
      switchTo(id) { current = session(id); listener('SIGNED_IN', current); },
      signOut() { current = null; listener('SIGNED_OUT', null); },
      recover() { failure = ''; },
      slowNext() { slow = true; }
    };
    const auth = { getSession: async () => ({data:{session:current}}),
      onAuthStateChange(fn) { listener = fn; return {data:{subscription:{unsubscribe(){}}}}; },
      async getUser(value) {
        if (slow) { slow = false; await new Promise(r => setTimeout(r, 350)); }
        if (failure === 'network') throw new Error('fixture network');
        if (failure === 'expired') return {error:{status:401}};
        const id = value.replace('fixture-','');
        return {data:{user:{id,email:id+'@example.invalid'}}};
      }
    };
    window.OoglexSupabaseResource = { load:async()=>()=>({auth}), timedFetch:()=>{throw Error('unexpected network');}, withDeadline:p=>p };
  })();
`;
// V3: exercise the actual Worker and actual SQLite schema via a disposable
// localhost adapter. Only the external auth and R2 bindings are synthetic.
let pilotEnabled=false;
const pilotDb=new DatabaseSync(':memory:');
pilotDb.exec(fs.readFileSync(path.join(root,'cloudflare/motion-jobs/migrations/0001_private_jobs.sql'),'utf8'));
const pilotObjects=new Map();
const pilotA='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',pilotB='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const pilotEnv={MOTION_JOBS_ENABLED:'true',MOTION_PILOT_WINDOW_START_MS:String(Date.now()-1000),MOTION_PILOT_WINDOW_END_MS:String(Date.now()+180000),MOTION_PILOT_ALLOWLIST:pilotA+','+pilotB,
  SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_PUBLISHABLE_KEY:'fixture',
  DB:{prepare(sql){return {bind(...args){const stmt=pilotDb.prepare(sql);return {
    async first(){return stmt.get(...args)||null;},async all(){return {results:stmt.all(...args)};},
    async run(){return {meta:{changes:Number(stmt.run(...args).changes)}};}
  };}};}},
  VIDEOS:{async put(key,bytes){pilotObjects.set(key,bytes.slice());return {size:bytes.length};},async delete(key){pilotObjects.delete(key);}}
};
const nativeFetch=globalThis.fetch;
globalThis.fetch=async (url,opts)=>{
  if(url==='https://fixture.supabase.co/auth/v1/user'){
    const token=opts.headers.Authorization;
    if(token==='Bearer fixture-a')return Response.json({id:pilotA});
    if(token==='Bearer fixture-b')return Response.json({id:pilotB});
    return Response.json({}, {status:401});
  }
  return nativeFetch(url,opts);
};
const server=http.createServer(async(req,res)=>{
  const p=new URL(req.url,'http://127.0.0.1').pathname;
  if(p==='/assets/supabase-resource.js'){
    res.writeHead(200,{'content-type':'text/javascript; charset=utf-8','cache-control':'no-store'});
    return res.end(authFixture);
  }
  if(p==='/motion-capture/workspace/jobs-config.js' && pilotEnabled){
    res.writeHead(200,{'content-type':'text/javascript; charset=utf-8','cache-control':'no-store'});
    return res.end("export default Object.freeze({enabled:true,apiBase:location.origin});");
  }
  if(p==='/v1/jobs'||p.startsWith('/v1/jobs/')){
    if(!pilotEnabled){res.writeHead(404);return res.end();}
    try{
      const body=[];for await(const chunk of req)body.push(chunk);
      const h=new Headers(req.headers);h.set('Origin','https://www.ooglex.com');
      const input=new Request('https://pilot.example.invalid'+p,{method:req.method,headers:h,...(req.method==='POST'?{body:Buffer.concat(body)}:{})});
      const response=await worker.fetch(input,pilotEnv);
      res.writeHead(response.status,Object.fromEntries(response.headers));return res.end(Buffer.from(await response.arrayBuffer()));
    }catch{res.writeHead(500);return res.end('fixture error');}
  }
  const file=path.resolve(root,'.'+p+(p.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
  const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.js':'text/javascript; charset=utf-8'};
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(file).pipe(res);
});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,msg,ms=12000){const start=Date.now();let last;while(Date.now()-start<ms){try{const v=await fn();if(v)return v;}catch(e){last=e;}await delay(100);}throw Error(msg+': '+(last?.message||'timeout'));}
async function connect(url){
  const ws=new WebSocket(url),pending=new Map();let next=0;
  await new Promise((resolve,reject)=>{
    ws.addEventListener('open',resolve,{once:true});
    ws.addEventListener('error',()=>reject(Error('CDP connection failed')),{once:true});
  });
  ws.addEventListener('message',e=>{
    const m=JSON.parse(String(e.data)),p=pending.get(m.id);if(!p)return;
    clearTimeout(p.timer);pending.delete(m.id);
    if(m.error||m.result?.exceptionDetails)p.reject(Error(JSON.stringify(m.error||m.result.exceptionDetails)));
    else p.resolve(m.result);
  });
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++next,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},6000);
    pending.set(id,{timer,resolve,reject});ws.send(JSON.stringify({id,method,params}));
  });
  return {call,close:()=>ws.close()};
}
let chrome=process.env.CHROME_BIN;
for(const name of ['/opt/google/chrome/chrome','google-chrome','chromium','chromium-browser']){if(chrome)break;try{chrome=name.startsWith('/')?(fs.existsSync(name)?name:undefined):execFileSync('which',[name],{encoding:'utf8'}).trim();}catch{}}
assert.ok(chrome,'Chrome required for browser acceptance');
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'motion-product-'));
const child=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,origin+'/motion-capture/'],{stdio:['ignore','ignore','pipe']});
let client;let stderr='';child.stderr.on('data',data=>stderr=(stderr+data).slice(-1500));
try {
  const ws=await until(async()=>{if(child.exitCode!==null)throw Error('Chrome exited: '+stderr);const port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();return pages.find(p=>p.type==='page'&&p.url.includes('/motion-capture/'))?.webSocketDebuggerUrl;},'browser startup');
  client=await connect(ws);const {call}=client;
  const evaluate=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true,userGesture:true})).result.value;
  for(const width of [360,768,1280]){
    await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===360});
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await call('Page.navigate',{url:origin+'/motion-capture/'});
    await until(()=>evaluate("document.readyState==='complete' && !!document.querySelector('#showcase') && innerWidth==="+width),'page load and viewport');
    await evaluate("document.querySelector('#showcase').scrollIntoView()");
    await until(()=>evaluate("[...document.images].every(i=>i.complete&&i.naturalWidth>0)"),'real case images');
    const report=await evaluate("({width:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,head:!!document.querySelector('h1'),nav:[...document.querySelectorAll('nav a')].every(a=>a.getBoundingClientRect().height>=35),external:performance.getEntriesByType('resource').filter(r=>!r.name.startsWith(location.origin)).length})");
    assert.equal(report.width,width);assert.ok(report.scroll<=report.client+1,JSON.stringify(report));assert.ok(report.head&&report.nav);assert.equal(report.external,0,'no external dependency on product page');
    await evaluate("document.querySelector('nav a[href=\"#plans\"]').click()");
    await until(()=>evaluate("location.hash==='#plans'"),'plans anchor');
    await evaluate("(()=>{const d=document.querySelector('details');d.open=false;d.querySelector('summary').click()})()");
    assert.equal(await evaluate("document.querySelector('details').open"),true);
    await evaluate("window.scrollTo(0,0)");
    const screenshot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.mkdirSync('motion-product-screenshots',{recursive:true});
    fs.writeFileSync('motion-product-screenshots/'+width+'.png',Buffer.from(screenshot.data,'base64'));
    if(width===1280){
      const {cssContentSize}=await call('Page.getLayoutMetrics');
      const full=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:cssContentSize.width,height:cssContentSize.height,scale:1}});
      fs.writeFileSync('motion-product-screenshots/1280-full.png',Buffer.from(full.data,'base64'));
    }
    console.log('Motion product browser PASS',JSON.stringify(report));
  }
  await evaluate("document.querySelector('a[href=\"../motion-studio/capture.html\"]').click()");
  await until(()=>evaluate("location.pathname==='/motion-studio/capture.html'"),'existing workspace route');
  console.log('Existing authorized workspace navigation PASS');
  const page='/motion-capture/workspace/';
  const navigate=async scenario=>{
    await call('Page.navigate',{url:origin+page+'?fixture='+scenario});
    await until(()=>evaluate("location.search==='?fixture="+scenario+"' && document.readyState==='complete' && !!window.__fixtureAuth"),'workspace fixture loaded');
  };
  const waitPersonal=()=>until(()=>evaluate("!document.getElementById('personal').hidden"),'personal workspace');
  const waitGate=copy=>until(()=>evaluate("document.getElementById('personal').hidden && document.getElementById('auth-message').textContent.includes("+JSON.stringify(copy)+")"),'auth gate: '+copy);
  const e=expr=>evaluate(expr);
  await navigate('guest');
  await waitGate('请登录');
  assert.equal(await e("document.getElementById('draft-list').children.length"),0);
  assert.equal(await e("new URL(document.getElementById('login-link').href).searchParams.get('next')"),page);
  await navigate('expired');
  await waitGate('登录已失效');
  await navigate('network');
  await waitGate('暂时无法验证');
  await e("window.__fixtureAuth.recover();document.getElementById('retry-auth').click()");
  await waitPersonal();
  assert.equal(await e("document.getElementById('user-email').textContent"),'a@example.invalid');
  assert.equal(await e("document.getElementById('jobs-form').hidden"),true,'private upload disabled by production configuration');
  for (const width of [360,768,1280]) {
    await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===360});
    await until(()=>e('innerWidth==='+width),'workspace viewport');
    const report=await e("({width:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,controls:[...document.querySelectorAll('#personal button:not([hidden]),#sidebar nav a')].filter(x=>x.getClientRects().length).every(x=>x.getBoundingClientRect().height>=44),external:performance.getEntriesByType('resource').filter(r=>!r.name.startsWith(location.origin)).length})");
    assert.ok(report.scroll<=report.client+1,JSON.stringify(report));assert.ok(report.controls);assert.equal(report.external,0);
    await e("window.scrollTo(0,0)");
    const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.writeFileSync('motion-product-screenshots/workspace-'+width+'.png',Buffer.from(shot.data,'base64'));
    console.log('Motion workspace (synthetic auth fixture) browser PASS',JSON.stringify(report));
  }
  await e("document.getElementById('new-draft').click();document.getElementById('draft-name').value='<b>测试动作</b>';document.getElementById('draft-duration').value='23';document.getElementById('draft-form').requestSubmit()");
  assert.equal(await e("document.querySelector('#draft-list strong').textContent"),'<b>测试动作</b>');
  assert.equal(await e("document.querySelector('#draft-list strong').children.length"),0);
  await e("document.querySelector('#draft-list button').click();document.getElementById('draft-name').value='编辑动作';document.getElementById('draft-form').requestSubmit()");
  assert.equal(await e("document.querySelector('#draft-list strong').textContent"),'编辑动作');
  await e("document.querySelector('#draft-list button:last-child').click()");
  assert.equal(await e("document.getElementById('draft-list').children.length"),0);
  await e("document.getElementById('new-draft').click();document.getElementById('draft-name').value='A 用户草稿';document.getElementById('draft-form').requestSubmit()");
  assert.equal(await e("document.getElementById('draft-list').children.length"),1);
  await e("window.__fixtureAuth.switchTo('b')");
  await until(()=>e("document.getElementById('user-email').textContent==='b@example.invalid' && !document.getElementById('personal').hidden"),'account switch');
  assert.equal(await e("document.getElementById('draft-list').children.length"),0,'A draft not revealed to B');
  await e("window.__fixtureAuth.slowNext();window.__fixtureAuth.switchTo('c')");
  await delay(80);
  await e("window.__fixtureAuth.signOut()");
  await waitGate('请登录');
  await delay(450);
  assert.equal(await e("document.getElementById('personal').hidden"),true,'old verification cannot reopen after logout');
  assert.equal(await e("document.getElementById('user-email').textContent"),'');
  console.log('Workspace guest/expired/network/retry, verified identity, draft CRUD, XSS text, account isolation, stale verification PASS (synthetic auth fixture)');
  pilotEnabled=true;
  await navigate('pilot');
  await waitPersonal();
  await until(()=>e("!document.getElementById('jobs-form').hidden"),'pilot list ready via real Worker');
  for(const width of [360,768,1280]){
    await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===360});
    await until(()=>e('innerWidth==='+width),'private upload viewport');
    const report=await e("({width:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,visible:!document.getElementById('jobs-form').hidden})");
    assert.ok(report.scroll<=report.client+1,JSON.stringify(report));assert.ok(report.visible);
    await e("document.getElementById('history').scrollIntoView()");
    const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.writeFileSync('motion-product-screenshots/jobs-'+width+'.png',Buffer.from(shot.data,'base64'));
    console.log('V3 private task pilot responsive PASS',JSON.stringify(report));
  }
  await e("(()=>{const dt=new DataTransfer();dt.items.add(new File([new Uint8Array([0,0,0,16,102,116,121,112,105,115,111,109,0,0,0,0])],'fixture.mp4',{type:'video/mp4'}));document.getElementById('jobs-video').files=dt.files;document.getElementById('jobs-name').value='V3 合成测试';document.getElementById('jobs-consent').checked=true;document.getElementById('jobs-form').requestSubmit()})()");
  await until(()=>e("document.getElementById('jobs-list').textContent.includes('已私有保存')"),'uploaded via actual Worker');
  assert.equal(pilotObjects.size,1);
  assert.equal(pilotDb.prepare("SELECT status FROM motion_jobs_v1").get().status,'stored');
  await call('Page.reload');
  await until(()=>e("document.getElementById('jobs-list').textContent.includes('V3 合成测试')"),'task persisted after reload');
  await e("window.__fixtureAuth.switchTo('b')");
  await until(()=>e("document.getElementById('user-email').textContent==='b@example.invalid' && document.getElementById('jobs-list').textContent.includes('尚无私有视频')"),'other account isolated');
  await e("window.__fixtureAuth.switchTo('a')");
  await until(()=>e("document.getElementById('jobs-list').textContent.includes('V3 合成测试')"),'original owner task restored');
  await e("window.confirm=()=>true;document.querySelector('#jobs-list button').click()");
  await until(()=>e("document.getElementById('jobs-list').textContent.includes('尚无私有视频')"),'private deletion complete');
  assert.equal(pilotObjects.size,0);
  assert.equal(pilotDb.prepare("SELECT status FROM motion_jobs_v1").get().status,'deleted');
  console.log('V3 browser→actual Worker→SQLite+synthetic private R2 upload, persisted reload, account isolation and deletion PASS');

}finally{client?.close();child.kill();await new Promise(r=>server.close(r));if(child.exitCode===null)await new Promise(r=>child.once('exit',r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:250});}
