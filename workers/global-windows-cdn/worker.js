const MANIFEST_KEY = "manifest/windows.json";
const VARIANTS_KEY = "manifest/variants-v1.json";
const LITE_FIELDS = ["id","kind","name","name_zh","original_title","country","country_zh","city","city_zh",
  "lat","lng","category","quality_score","duration_seconds","width","height","source","author","license",
  "license_url","source_url","r2_key","bytes","catalog_added_at","source_updated_at","source_published_at"];
const MEDIA_KEY_RE = /^media\/[a-z0-9][a-z0-9._-]{2,160}$/i;
const SHA_RE = /^[a-f0-9]{64}$/;
const MAX_VARIANT_RECORDS = 200;
const MAX_VARIANT_SIDECAR_BYTES = 512 * 1024;
// Cache only the public compact catalog and small, content-addressed derivatives.
const DERIVATIVE_KEY_RE = /^media\/v3-[a-f0-9]{24}-[a-f0-9]{16}-(?:360p\.mp4|480p\.mp4|poster\.jpg)$/;
const MAX_EDGE_MEDIA_BYTES = 4 * 1024 * 1024;
const MAX_EDGE_LITE_BYTES = 1024 * 1024;
const LITE_CACHE_CONTROL = "public, max-age=60, s-maxage=60";
const CONDITIONAL_HEADERS = ["If-Match", "If-Unmodified-Since", "If-None-Match", "If-Modified-Since", "If-Range"];

function hasConditions(request) {
  return CONDITIONAL_HEADERS.some(name => request.headers.has(name));
}
function edgeContext(request, ctx) {
  // Explicit refreshes, cache-busting queries and credentialed requests never share cache entries.
  if (!ctx?.waitUntil || new URL(request.url).search ||
      request.headers.has("Authorization") || request.headers.has("Cookie") ||
      /(?:no-cache|no-store|max-age\s*=\s*0(?:\D|$))/i.test(request.headers.get("Cache-Control") || "") ||
      /no-cache/i.test(request.headers.get("Pragma") || "")) return null;
  try {
    const cache = typeof caches === "undefined" ? null : caches.default;
    if (!cache) return null;
    const url = new URL(request.url);
    url.search = "?__ooglex_edge=stage2-v1";
    return {cache, key: new Request(url, {method:"GET"}), ctx};
  } catch { return null; }
}
async function edgeMatch(edge, range = null) {
  if (!edge) return null;
  try {
    const key = range ? new Request(edge.key, {headers:{Range:range}}) : edge.key;
    const response = await edge.cache.match(key);
    if (response && response.status === (range ? 206 : 200)) return response;
    discard(response);
  } catch {}
  return null;
}
function discard(response) { if (response?.body?.cancel) void response.body.cancel().catch(()=>{}); }
function cacheStatus(response, cors, status, head = false) {
  const headers = new Headers(response.headers);
  Object.entries(cors).forEach(([k,v])=>headers.set(k,v));
  headers.set("X-Ooglex-Cache",status);
  if (head) discard(response);
  return new Response(head ? null : response.body,{status:response.status,headers});
}
function edgeStore(edge, response, maxBytes, ttl, completeRange = false) {
  const control = response.headers.get("Cache-Control") || "";
  const size = Number(response.headers.get("Content-Length"));
  if (!edge || (response.status !== 200 && !completeRange) || !Number.isSafeInteger(size) ||
      size <= 0 || size > maxBytes || !/\bpublic\b/i.test(control) ||
      /\b(?:private|no-store|no-cache)\b/i.test(control) || response.headers.has("Set-Cookie")) return;
  const vary = response.headers.get("Vary");
  if (vary && vary.toLowerCase() !== "origin") return;
  try {
    const copy = response.clone();
    const headers = new Headers(copy.headers);
    // Cache a neutral representation; each request receives its own existing CORS policy.
    for (const name of [...headers.keys()]) if (name.startsWith("access-control-")) headers.delete(name);
    headers.delete("Vary");
    headers.delete("Content-Range");
    headers.delete("X-Ooglex-Cache");
    headers.set("Cache-Control", control.replace(/,\s*s-maxage=\d+/ig,"") + ", s-maxage=" + ttl);
    const stored = new Response(copy.body,{status:200,headers});
    edge.ctx.waitUntil(edge.cache.put(edge.key,stored).catch(()=>{}));
  } catch {} // Cache availability is never required for playback.
}
function tagMatches(value, etag, weak) {
  return value.split(",").map(s=>s.trim()).some(tag=>tag === "*" ||
    (etag && (weak ? tag.replace(/^W\//,"") === etag.replace(/^W\//,"") :
      !tag.startsWith("W/") && !etag.startsWith("W/") && tag === etag)));
}
function timestamp(value) { const ms = Date.parse(value || ""); return Number.isFinite(ms) ? Math.floor(ms/1000) : null; }
function conditionStatus(request, headers) {
  const etag = headers.get("ETag");
  const modified = timestamp(headers.get("Last-Modified"));
  const im = request.headers.get("If-Match");
  const ius = timestamp(request.headers.get("If-Unmodified-Since"));
  if (im !== null && !tagMatches(im,etag,false)) return 412;
  if (im === null && ius !== null && modified !== null && modified > ius) return 412;
  const inm = request.headers.get("If-None-Match");
  const ims = timestamp(request.headers.get("If-Modified-Since"));
  if (inm !== null && tagMatches(inm,etag,true)) return 304;
  if (inm === null && ims !== null && modified !== null && modified <= ims) return 304;
  return 200;
}
function conditionalResponse(headers, status) {
  const result = new Headers(headers);
  result.delete("Content-Length");
  result.delete("Content-Range");
  if (status === 412) result.set("Cache-Control","no-store");
  return new Response(null,{status,headers:result});
}
function rangeAllowed(request, headers) {
  const value = request.headers.get("If-Range");
  if (value === null) return true;
  if (value.startsWith('"') || value.startsWith("W/"))
    return !value.startsWith("W/") && value === headers.get("ETag");
  const date = timestamp(value);
  return date !== null && date === timestamp(headers.get("Last-Modified"));
}
function variantIdentity(id,key,bytes) { return JSON.stringify([id,key,bytes]); }
export function buildLiteCatalog(rows, sidecar) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 500) throw Error("Invalid WINDOW manifest");
  const entries = new Map();
  if (sidecar?.schemaVersion === 1 && Array.isArray(sidecar.items) && sidecar.items.length <= MAX_VARIANT_RECORDS) {
    for (const entry of sidecar.items) {
      if (!entry || !MEDIA_KEY_RE.test(entry.base_key || "") || !SHA_RE.test(entry.source_sha256 || "") || !Number.isSafeInteger(entry.base_bytes) || entry.base_bytes <= 0) continue;
      const key = variantIdentity(entry.id,entry.base_key,entry.base_bytes);
      // Duplicate exact identities are ambiguous: refuse only that record, never the original.
      entries.set(key,entries.has(key)?null:entry);
    }
  }
  return rows.map(row => {
    if (!row || !MEDIA_KEY_RE.test(row.r2_key || "")) throw Error("Invalid WINDOW media key");
    const result = Object.fromEntries(LITE_FIELDS.filter(k => k in row).map(k=>[k,row[k]]));
    // Sidecar is optional; a rotated/replaced original cannot receive old variants.
    const entry = entries.get(variantIdentity(row.id,row.r2_key,row.bytes));
    if (!entry) return result;
    const prefix = "media/v3-" + entry.source_sha256.slice(0,24);
    const variants = (Array.isArray(entry.variants)?entry.variants:[]).filter(v =>
      v && [360,480].includes(v.height) && v.height < row.height && SHA_RE.test(v.sha256 || "") && v.r2_key === prefix + "-" + v.sha256.slice(0,16) + "-" + v.height + "p.mp4" &&
      v.mime === "video/mp4" && Number.isInteger(v.width) && v.width > v.height &&
      Number.isInteger(v.bytes) && v.bytes > 0 && v.bytes < row.bytes && SHA_RE.test(v.sha256 || ""));
    if (variants.length === 2 && new Set(variants.map(v=>v.height)).size===2) result.variants = variants;
    const p = entry.poster;
    if (result.variants && p && SHA_RE.test(p.sha256 || "") && p.r2_key === prefix + "-" + p.sha256.slice(0,16) + "-poster.jpg" && Number.isInteger(p.bytes) && p.bytes > 0 && p.bytes <= 100000 && SHA_RE.test(p.sha256 || "")) result.poster = p;
    return result;
  });
}
async function serveLite(request,env,ctx,cors) {
  const isHead = request.method === "HEAD";
  const edge = edgeContext(request,ctx);
  const cached = await edgeMatch(edge);
  if (cached) {
    // The Cache API may return the zone's browser TTL (observed max-age=14400).
    // Restore the directory's short freshness contract before returning 200/304.
    const headers = new Headers(cached.headers);
    headers.set("Cache-Control",LITE_CACHE_CONTROL);
    const status = conditionStatus(request,headers);
    if (status !== 200) {
      discard(cached);
      return cacheStatus(conditionalResponse(headers,status),cors,"HIT");
    }
    return cacheStatus(new Response(cached.body,{status:200,headers}),cors,"HIT",isHead);
  }
  try {
    const original = await env.WINDOW_MEDIA.get(MANIFEST_KEY);
    if (!original) return json({error:"manifest_unavailable"},503,cors,isHead);
    // An optional pilot failure never blocks the existing full-resolution catalog.
    let sidecar = null, sidecarFailed = false;
    try { const obj = await env.WINDOW_MEDIA.get(VARIANTS_KEY); if (obj && obj.size <= MAX_VARIANT_SIDECAR_BYTES) sidecar = await obj.json(); } catch { sidecarFailed = true; }
    const rows = buildLiteCatalog(await original.json(),sidecar);
    const body = new TextEncoder().encode(JSON.stringify(rows));
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",body)),b=>b.toString(16).padStart(2,"0")).join("");
    const headers = new Headers({...cors,"Content-Type":"application/json; charset=utf-8",
      "Cache-Control":LITE_CACHE_CONTROL,"Content-Length":String(body.byteLength),
      "ETag":'W/"lite-'+hash+'"'});
    const status = conditionStatus(request,headers);
    const marker = edge ? "MISS" : "BYPASS";
    if (status !== 200) return cacheStatus(conditionalResponse(headers,status),cors,marker);
    const response = new Response(isHead ? null : body,{status:200,headers});
    if (!isHead && !sidecarFailed) edgeStore(edge,response,MAX_EDGE_LITE_BYTES,60);
    return cacheStatus(response,cors,marker);
  } catch {
    return json({error:"lite_catalog_unavailable"},503,cors,isHead);
  }
}
const STATS_NAME = "global-v1";
const MAX_STATS_ITEMS = 500;
const STATS_RETENTION_DAYS = 30;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname === "/health" && ["GET", "HEAD"].includes(request.method)) {
      const head = await env.WINDOW_MEDIA.head(MANIFEST_KEY);
      return json({
        ok: true,
        service: "ooglex-global-windows-cdn",
        bucket: "r2",
        manifest: Boolean(head),
        manifestSize: head ? head.size : 0,
        popularity: Boolean(env.WINDOW_STATS)
      }, 200, cors, request.method === "HEAD");
    }

    if (url.pathname === "/stats/health" && ["GET", "HEAD"].includes(request.method)) {
      return statsFetch(request, env, cors);
    }

    if (url.pathname === "/stats/popular" && ["GET", "HEAD"].includes(request.method)) {
      return statsFetch(request, env, cors);
    }

    if (url.pathname === "/stats/play" && request.method === "POST") {
      if (!isAllowedWriteOrigin(request, env)) {
        return json({ ok: false, error: "origin_not_allowed" }, 403, cors);
      }
      const len = Number(request.headers.get("Content-Length") || 0);
      if (len > 1024) return json({ ok: false, error: "payload_too_large" }, 413, cors);

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_json" }, 400, cors);
      }
      const id = String(body && body.id || "");
      if (!/^r2-(?:seed-)?[a-z0-9]{8,32}$/i.test(id)) {
        return json({ ok: false, error: "invalid_window_id" }, 400, cors);
      }

      const stub = statsStub(env);
      const headers = new Headers({ "Content-Type": "application/json" });
      const client = transientClientToken(request);
      const upstream = await stub.fetch("https://stats.internal/play", {
        method: "POST",
        headers,
        body: JSON.stringify({ id, client })
      });
      return withCors(upstream, cors);
    }

    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { ...cors, Allow: "GET, HEAD, POST, OPTIONS" }
      });
    }

    if (url.pathname === "/manifest-lite.json") return serveLite(request,env,ctx,cors);

    if (url.pathname === "/manifest.json") {
      return serveObject(request, env, ctx, MANIFEST_KEY, cors, true);
    }

    if (url.pathname.startsWith("/media/")) {
      const key = decodeURIComponent(url.pathname.slice(1));
      if (!/^media\/[a-z0-9][a-z0-9._-]{2,160}$/i.test(key)) {
        return new Response("Bad media key", { status: 400, headers: cors });
      }
      return serveObject(request, env, ctx, key, cors);
    }

    return json({
      ok: true,
      service: "Ooglex WINDOW CDN",
      endpoints: ["/health", "/manifest.json", "/manifest-lite.json", "/media/:key", "/stats/play", "/stats/popular", "/stats/health"]
    }, 200, cors);
  }
};

export class WindowStats {
  constructor(state) {
    this.state = state;
    this.recentClients = new Map();
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      const stats = await this.readStats();
      return json({ ok: true, items: Object.keys(stats.items).length, updatedAt: stats.updatedAt || null }, 200);
    }

    if (url.pathname === "/play" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_json" }, 400);
      }
      const id = String(body && body.id || "");
      const client = String(body && body.client || "").slice(0, 64);
      if (!/^r2-(?:seed-)?[a-z0-9]{8,32}$/i.test(id)) {
        return json({ ok: false, error: "invalid_window_id" }, 400);
      }

      const now = Date.now();
      const rateKey = client ? client + "|" + id : "";
      if (rateKey) {
        const prev = this.recentClients.get(rateKey) || 0;
        if (now - prev < 5 * 60 * 1000) {
          return json({ ok: true, counted: false, reason: "rate_limited" }, 200);
        }
        this.recentClients.set(rateKey, now);
        if (this.recentClients.size > 2000) this.pruneRecent(now);
      }

      const stats = await this.readStats();
      const day = dayKey(now);
      const item = stats.items[id] || { total: 0, days: {}, lastPlayedAt: null };
      item.total = Number(item.total || 0) + 1;
      item.days = pruneDays(item.days || {}, now);
      item.days[day] = Number(item.days[day] || 0) + 1;
      item.lastPlayedAt = new Date(now).toISOString();
      stats.items[id] = item;
      stats.updatedAt = item.lastPlayedAt;

      if (Object.keys(stats.items).length > MAX_STATS_ITEMS) {
        const keep = Object.entries(stats.items)
          .sort((a, b) => Date.parse(b[1].lastPlayedAt || 0) - Date.parse(a[1].lastPlayedAt || 0))
          .slice(0, MAX_STATS_ITEMS);
        stats.items = Object.fromEntries(keep);
      }

      await this.state.storage.put("stats", stats);
      return json({ ok: true, counted: true }, 200);
    }

    if (url.pathname === "/popular" && ["GET", "HEAD"].includes(request.method)) {
      const days = clampInt(url.searchParams.get("days"), 1, STATS_RETENTION_DAYS, 7);
      const limit = clampInt(url.searchParams.get("limit"), 1, 500, 150);
      const stats = await this.readStats();
      const now = Date.now();
      const rows = Object.entries(stats.items).map(([id, item]) => {
        const daysMap = pruneDays(item.days || {}, now);
        return {
          id,
          plays: sumRecent(daysMap, now, days),
          plays30d: sumRecent(daysMap, now, 30),
          total: Number(item.total || 0),
          lastPlayedAt: item.lastPlayedAt || null
        };
      }).sort((a, b) =>
        b.plays - a.plays ||
        b.plays30d - a.plays30d ||
        b.total - a.total ||
        String(b.lastPlayedAt || "").localeCompare(String(a.lastPlayedAt || ""))
      ).slice(0, limit);

      return json({
        ok: true,
        windowDays: days,
        updatedAt: stats.updatedAt || null,
        items: rows
      }, 200, {}, request.method === "HEAD");
    }

    return json({ ok: false, error: "not_found" }, 404);
  }

  async readStats() {
    const current = await this.state.storage.get("stats");
    if (current && current.version === 1 && current.items && typeof current.items === "object") return current;
    return { version: 1, updatedAt: null, items: {} };
  }

  pruneRecent(now) {
    for (const [key, ts] of this.recentClients) {
      if (now - ts > 10 * 60 * 1000) this.recentClients.delete(key);
    }
  }
}

async function statsFetch(request, env, cors) {
  if (!env.WINDOW_STATS) return json({ ok: false, error: "stats_unavailable" }, 503, cors);
  const url = new URL(request.url);
  const stub = statsStub(env);
  const path = url.pathname === "/stats/health" ? "/health" : "/popular" + url.search;
  const upstream = await stub.fetch("https://stats.internal" + path, { method: request.method });
  return withCors(upstream, cors);
}

function statsStub(env) {
  const id = env.WINDOW_STATS.idFromName(STATS_NAME);
  return env.WINDOW_STATS.get(id);
}

async function serveObject(request, env, ctx, key, cors, manifest = false) {
  const isHead = request.method === "HEAD";
  let hasRange = !isHead && request.headers.has("Range");
  const conditional = hasConditions(request);
  // Revalidate conditional requests against R2 metadata; never cache originals,
  // the mutable full manifest, auth requests or partial bodies.
  const edge = !manifest && DERIVATIVE_KEY_RE.test(key) && !conditional ? edgeContext(request,ctx) : null;
  const cached = await edgeMatch(edge,hasRange ? request.headers.get("Range") : null);
  if (cached) return cacheStatus(cached,cors,"HIT",isHead);

  let object;
  const prepareHeaders = value => {
    const headers = objectHeaders(value,cors);
    headers.set("Accept-Ranges","bytes");
    if (manifest) headers.set("Cache-Control","no-cache, max-age=0, must-revalidate");
    return headers;
  };
  if (isHead || conditional) {
    object = await env.WINDOW_MEDIA.head(key);
    if (!object) return new Response("Not Found",{status:404,headers:cors});
    const headers = prepareHeaders(object);
    const status = conditionStatus(request,headers);
    if (status !== 200) return cacheStatus(conditionalResponse(headers,status),cors,"BYPASS");
    if (hasRange && !rangeAllowed(request,headers)) hasRange = false;
  }
  if (!isHead) {
    object = await env.WINDOW_MEDIA.get(key,hasRange ? {range:request.headers} : {});
    if (!object) return new Response("Not Found",{status:404,headers:cors});
    // If a mutable object changed between HEAD and GET, re-evaluate the actual representation.
    if (conditional) {
      const currentHeaders = prepareHeaders(object);
      const status = conditionStatus(request,currentHeaders);
      if (status !== 200) {
        discard(object);
        return cacheStatus(conditionalResponse(currentHeaders,status),cors,"BYPASS");
      }
      if (hasRange && !rangeAllowed(request,currentHeaders)) {
        discard(object);
        hasRange = false;
        object = await env.WINDOW_MEDIA.get(key,{});
        if (!object) return new Response("Not Found",{status:404,headers:cors});
        const finalHeaders=prepareHeaders(object), finalStatus=conditionStatus(request,finalHeaders);
        if (finalStatus !== 200) {
          discard(object);
          return cacheStatus(conditionalResponse(finalHeaders,finalStatus),cors,"BYPASS");
        }
      }
    }
  }

  const headers = prepareHeaders(object);
  let status = 200, completeRange = false;
  if (hasRange && object.range) {
    const offset = Number(object.range.offset || 0);
    const length = Number(object.range.length || 0);
    if (length > 0) {
      headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
      headers.set("Content-Length",String(length));
      status = 206;
      // A bytes=0- response can contain the entire representation. Only then
      // may we store a canonical 200 without downloading extra data from R2.
      completeRange = offset === 0 && length === object.size;
    }
  } else if (Number.isFinite(Number(object.size))) {
    headers.set("Content-Length",String(object.size));
  }
  const response = new Response(isHead ? null : object.body,{status,headers});
  const mime = (headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
  if (!isHead && (key.endsWith(".mp4") && mime === "video/mp4" || key.endsWith(".jpg") && mime === "image/jpeg"))
    edgeStore(edge,response,MAX_EDGE_MEDIA_BYTES,3600,completeRange);
  return cacheStatus(response,cors,edge ? "MISS" : "BYPASS");
}

function objectHeaders(object, cors) {
  const headers = new Headers(cors);
  if (object.writeHttpMetadata) object.writeHttpMetadata(headers);
  if (object.httpEtag) headers.set("ETag", object.httpEtag);
  if (object.uploaded instanceof Date && Number.isFinite(object.uploaded.getTime())) headers.set("Last-Modified",object.uploaded.toUTCString());
  if (!headers.has("Cache-Control")) headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("X-Content-Type-Options", "nosniff");
  return headers;
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = allowedOrigins(env);
  const allowOrigin = allowed.includes(origin) ? origin : allowed[0] || "*";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Range, Content-Type, If-None-Match, If-Match, If-Modified-Since, If-Unmodified-Since, If-Range",
    "Access-Control-Expose-Headers": "Content-Length, Content-Range, Accept-Ranges, ETag, Cache-Control, Last-Modified, X-Ooglex-Cache",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || "https://www.ooglex.com,https://ooglex.com")
    .split(",").map(x => x.trim()).filter(Boolean);
}

function isAllowedWriteOrigin(request, env) {
  const origin = request.headers.get("Origin") || "";
  return allowedOrigins(env).includes(origin);
}

function transientClientToken(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "";
  const ua = request.headers.get("User-Agent") || "";
  const day = new Date().toISOString().slice(0, 10);
  return hashString(ip + "|" + ua.slice(0, 120) + "|" + day);
}

function hashString(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function dayKey(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

function pruneDays(days, now) {
  const cutoff = new Date(now - (STATS_RETENTION_DAYS - 1) * 86400000).toISOString().slice(0, 10);
  const out = {};
  for (const [day, count] of Object.entries(days || {})) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && day >= cutoff) out[day] = Number(count || 0);
  }
  return out;
}

function sumRecent(days, now, windowDays) {
  const cutoff = new Date(now - (windowDays - 1) * 86400000).toISOString().slice(0, 10);
  return Object.entries(days || {}).reduce((sum, [day, count]) => day >= cutoff ? sum + Number(count || 0) : sum, 0);
}

function clampInt(value, min, max, fallback) {
  const n = Number.parseInt(String(value || ""), 10);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

function withCors(response, cors) {
  const headers = new Headers(response.headers);
  Object.entries(cors).forEach(([k, v]) => headers.set(k, v));
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function json(value, status, extraHeaders = {}, head = false) {
  return new Response(head ? null : JSON.stringify(value), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  });
}
