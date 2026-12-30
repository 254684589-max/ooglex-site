import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import crypto from "node:crypto";
const read = path => fs.readFileSync(new URL("../" + path, import.meta.url), "utf8");
const helper = read("assets/supabase-resource.js");
const bundle = read("assets/vendor/supabase-2.121.0/supabase.js");
const tick = () => new Promise(resolve => setImmediate(resolve));

function resourceEnv(fetch = () => Promise.resolve(new Response("{}"))) {
  const timers = new Map(), scripts = [];
  let n = 0;
  const win = { fetch };
  const ctx = {
    window: win, AbortController, Request, Response, Promise, Error,
    setTimeout(fn, ms) { timers.set(++n, { fn, ms }); return n; },
    clearTimeout(id) { timers.delete(id); },
    document: {
      createElement() { return { removed: false, remove() { this.removed = true; } }; },
      head: { appendChild(s) { scripts.push(s); } }
    }
  };
  vm.runInNewContext(helper, ctx);
  return { api: win.OoglexSupabaseResource, win, scripts, timers,
    expire(ms) { for (const [id, v] of [...timers]) if (v.ms === ms) { timers.delete(id); v.fn(); } } };
}

test("official SDK matches the pinned integrity and exposes createClient", async () => {
  assert.equal(crypto.createHash("sha256").update(bundle).digest("hex"), "4ec3b7e87b1e41c3b11e62ff3a5a066bb8f35cc18a9f06ea97e03ed58952b782");
  const ctx = { console, fetch, URL, URLSearchParams, Headers, Request, Response, AbortController, AbortSignal,
    setTimeout, clearTimeout, setInterval, clearInterval, crypto: globalThis.crypto, TextEncoder, TextDecoder,
    WebSocket: globalThis.WebSocket, navigator: { userAgent: "Ooglex regression" } };
  ctx.window = ctx; ctx.self = ctx;
  vm.runInNewContext(bundle, ctx);
  assert.equal(typeof ctx.supabase.createClient, "function");
  const calls = [];
  const client = ctx.supabase.createClient("https://example.invalid", "test-public-key", {
    auth: { persistSession:false, autoRefreshToken:false, detectSessionInUrl:false },
    global: { fetch: async (url, options) => {
      calls.push({url: String(url), method: options.method});
      return new Response("[]", { headers: {"content-type":"application/json"} });
    }}
  });
  assert.equal((await client.auth.getSession()).data.session, null);
  const res = await client.from("thoughts").select("id");
  assert.equal(res.error, null);
  assert.equal(res.data.length, 0);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].url.startsWith("https://example.invalid/rest/v1/thoughts"));
});

test("SDK runtime requests use exactly one same-origin URL and deduplicate", async () => {
  const e = resourceEnv();
  const a = e.api.load(), b = e.api.load();
  assert.equal(a, b);
  assert.equal(e.scripts.length, 1);
  assert.equal(e.scripts[0].src, "/assets/vendor/supabase-2.121.0/supabase.js");
  const client = () => ({});
  e.win.supabase = { createClient:client };
  e.scripts[0].onload();
  assert.equal(await a, client);
  assert.equal(e.timers.size, 0);
});

test("SDK timeout removes the failed script without any third-party fallback", async () => {
  const e = resourceEnv(), p = e.api.load();
  e.expire(8000);
  await assert.rejects(p, /network_timeout/);
  assert.equal(e.scripts[0].removed, true);
  assert.equal(e.scripts.length, 1);
  const next = e.api.load();
  e.scripts[1].onerror();
  await assert.rejects(next, /sdk_unavailable/);
});

test("API deadline covers the response body and preserves caller cancellation", async () => {
  let signal;
  const e = resourceEnv((_input, options) => {
    signal = options.signal;
    return Promise.resolve(new Response(new ReadableStream({
      start(controller) { signal.addEventListener("abort", () => controller.error(signal.reason), {once:true}); }
    })));
  });
  const response = await e.api.timedFetch("https://example.invalid/rest/v1/thoughts");
  const body = response.text();
  assert.equal(signal.aborted,false);
  e.expire(8000);
  await assert.rejects(body, /network_timeout/);
  assert.equal(signal.aborted,true);
  const caller = new AbortController();
  const other = await e.api.timedFetch("https://example.invalid", {signal:caller.signal});
  const pending = other.text();
  caller.abort(new Error("caller_cancelled"));
  await assert.rejects(pending, /caller_cancelled/);
  e.expire(8000);
});

test("initialization deadline rejects a stalled SDK operation", async () => {
  const e = resourceEnv();
  const p = e.api.withDeadline(new Promise(() => {}));
  e.expire(12000);
  await assert.rejects(p, /network_timeout/);
  assert.equal(e.timers.size,0);
});

function pageEnv(page, options = {}) {
  const html = read(page === "account" ? "account/index.html" : "apps/ideas/index.html");
  const ids = new Map();
  function node(id, hidden = false, cls = "") {
    const classes = new Set(cls.split(" ").filter(Boolean));
    return { id, hidden, value:"", textContent:"", childNodes:[], className:cls, disabled:false,
      classList:{ add(c){classes.add(c);}, remove(c){classes.delete(c);}, contains(c){return classes.has(c);},
        toggle(c, force){if(force)classes.add(c);else classes.delete(c);} },
      setAttribute(){}, getAttribute(){return null;}, addEventListener(){},
      appendChild(x){this.childNodes.push(x);} };
  }
  for(const m of html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)) {
    const tag=m[0],cls=/class="([^"]+)"/.exec(tag);
    ids.set(m[1],node(m[1],/\shidden(?:\s|>)/.test(tag),cls?.[1]||""));
  }
  let clientOptions, sessionListener;
  const calls=[];
  const authError = options.authError || null;
  const query = (table) => {
    calls.push(table);
    return {select(){return this;},eq(){return this;},order(){return this;},
      maybeSingle(){return Promise.resolve(options.profileError ? {error:new Error("network_timeout")} : {data:options.profile || null});},
      range(){return options.feedStall ? Promise.reject(new Error("network_timeout")) : Promise.resolve({data:[]});}};
  };
  const sdk = { auth:{
    onAuthStateChange(fn){sessionListener=fn;return {data:{subscription:{unsubscribe(){}}}};},
    getSession(){return Promise.resolve({data:{session:options.user?{user:options.user}:null},error:authError});},
    getUser(){return Promise.resolve({data:{user:options.user||null},error:authError});}
  }, from:query };
  const win={ OOGLEX_AUTH_CONFIG:{enabled:true,supabaseUrl:"https://example.invalid",supabasePublishableKey:"fake"},
    OoglexSupabaseResource:{
      load:async()=>{if(options.sdkError)throw new Error("sdk_unavailable");return (_url,_key,opts)=>{clientOptions=opts;return sdk;};},
      timedFetch(){},withDeadline:p=>Promise.resolve(p)
    }, addEventListener(){} };
  const document={getElementById:id=>ids.get(id)||null, documentElement:{getAttribute(){return null;},setAttribute(){}},
    readyState:"complete",title:"test",createElement:()=>node("new")};
  const ctx={window:win,document,localStorage:{getItem(){return null;}},location:{search:options.search||"",hash:"",
    origin:"https://www.ooglex.com",pathname:"/account/"},history:{replaceState(){}},URL,URLSearchParams,console};
  vm.runInNewContext(read(page==="account"?"account/auth.js":"apps/ideas/app.js"),ctx);
  return { ids, calls, options:()=>clientOptions, session:()=>sessionListener };
}

test("account startup works for a guest and retains authorization configuration", async () => {
  const p=pageEnv("account"); await tick();
  assert.equal(p.ids.get("guest-state").classList.contains("hidden"),false);
  assert.equal(p.options().auth.persistSession,true);
  assert.equal(p.options().auth.detectSessionInUrl,true);
  assert.equal(typeof p.options().global.fetch,"function");
});

test("account SDK failure shows network error, not unconfigured or guest state", async () => {
  const p=pageEnv("account",{sdkError:true}); await tick();
  assert.match(p.ids.get("message").textContent,/暂时无法连接/);
  assert.equal(p.ids.get("setup-state").classList.contains("hidden"),true);
  assert.equal(p.ids.get("guest-state").classList.contains("hidden"),true);
});

test("account profile failure does not claim free or active membership", async () => {
  const p=pageEnv("account",{user:{id:"fake",email:"guest@example.invalid"},profileError:true}); await tick();
  assert.equal(p.ids.get("user-state").classList.contains("hidden"),false);
  assert.equal(p.ids.get("user-plan").textContent,"暂无法确认");
  assert.equal(p.ids.get("user-status").textContent,"暂无法确认");
});

test("ideas guest feed remains public, while unknown auth never enables posting", async () => {
  const normal=pageEnv("ideas"); await tick();
  assert.equal(normal.ids.get("auth-anon").hidden,false);
  assert.equal(normal.ids.get("composer-form").hidden,true);
  assert.ok(normal.calls.includes("thoughts"));
  const p=pageEnv("ideas",{authError:Object.assign(new Error("network_timeout"),{name:"TimeoutError"})}); await tick();
  assert.match(p.ids.get("auth-loading").textContent,/暂时无法确认登录状态/);
  assert.equal(p.ids.get("composer-form").hidden,true);
  assert.ok(p.calls.includes("thoughts"));
});

test("ideas timeout exits loading with a recoverable network state", async () => {
  const p=pageEnv("ideas",{feedStall:true}); await tick();
  assert.match(p.ids.get("feed-state").textContent,/网络连不上/);
  assert.equal(p.ids.get("feed-state").hidden,false);
  assert.equal(p.ids.get("composer-form").hidden,true);
});

test("both HTML entrypoints contain local versioned resource loader before app, and no esm.sh imports", () => {
  for (const [html,js] of [["account/index.html","account/auth.js"],["apps/ideas/index.html","apps/ideas/app.js"]]) {
    const h=read(html);
    assert.ok(h.indexOf("/assets/supabase-resource.js?v=20261231")>=0);
    assert.ok(h.indexOf("/assets/supabase-resource.js?v=20261231")<h.indexOf(js.split("/").at(-1)+"?v=20261231-resource"));
    assert.ok(!read(js).includes("esm.sh"));
  }
});

function proEnv({ auth, fetch }) {
  let timer, calls=[];
  const w={OoglexAuthSession:auth};
  vm.runInNewContext(read("assets/pro-access.js"), {
    window:w, document:{querySelector(){return null;}}, localStorage:{getItem(){return null;}},
    AbortController, fetch:async (url,opts)=>{calls.push({url, opts});return fetch(url,opts);},
    setTimeout(fn,ms){assert.equal(ms,7000);timer=fn;return 1;},clearTimeout(){timer=null;}
  });
  return {api:w.OoglexPro,calls,expire(){assert.ok(timer);timer();}};
}

test("shared membership API timeout covers a stalled auth refresh and sends no late request", async () => {
  let resolve;
  const e=proEnv({auth:{getAccessToken:()=>new Promise(r=>resolve=r)},fetch:()=>new Response("{}")});
  const p=e.api.getAccess("macro_risk");
  e.expire();
  await assert.rejects(p,err=>err.message==="network_timeout"&&err.status===0);
  resolve("fake-token");
  await tick();
  assert.equal(e.calls.length,0);
});

test("shared membership API timeout covers stalled response body", async () => {
  const e=proEnv({fetch:()=>({ok:true,json:()=>new Promise(()=>{})})});
  const p=e.api.getData("macro_risk","preview");
  await tick();
  assert.equal(e.calls.length,1);
  assert.equal(e.calls[0].opts.signal.aborted,false);
  e.expire();
  await assert.rejects(p,err=>err.message==="network_timeout"&&err.status===0);
  assert.equal(e.calls[0].opts.signal.aborted,true);
});

test("shared membership API retains bearer authentication and HTTP rejection semantics", async () => {
  const e=proEnv({auth:{getAccessToken:async()=>"fake-token"},fetch:()=>new Response('{"error":"forbidden"}',{status:403})});
  await assert.rejects(e.api.getData("macro_risk","full"),err=>err.status===403&&err.message==="forbidden");
  assert.equal(e.calls[0].opts.headers.Authorization,"Bearer fake-token");
  assert.equal(e.calls[0].opts.cache,"no-store");
});
