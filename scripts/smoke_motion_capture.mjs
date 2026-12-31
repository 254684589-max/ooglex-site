/* Standalone local browser acceptance; uses installed Chrome and Node's native WebSocket. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {spawn,execFileSync} from 'node:child_process';
const root=path.resolve(process.argv[2]||'.');
const server=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(root,'.'+p+(p.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
  const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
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
}finally{client?.close();child.kill();await new Promise(r=>server.close(r));if(child.exitCode===null)await new Promise(r=>child.once('exit',r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:250});}
