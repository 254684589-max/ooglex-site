(() => {
'use strict';

const $ = s => document.querySelector(s);
const stage = $('#stage');
const globeEl = $('#globe');
const viewer = $('#viewer');
const playlist = $('#playlist');
const search = $('#search');
const count = $('#count');
const listCount = $('#listCount');
const status = $('#status');
const sourceLink = $('#openSource');
const attribution = $('#attribution');
const centerCoords = $('#centerCoords');
const playlistTabs = $('#playlistTabs');
const reticle = $('#reticle');
const reticleTip = $('#rtip');
const cfg = window.OOGLEX_GLOBAL_CAMS || {};
const WINDOW_CDN_BASE = String(cfg.windowCdnBase || '').replace(/\/$/, '');

const TOKYO = Object.freeze({ lat: 35.6762, lng: 139.6503, altitude: 1.45 });
// 与环球TV相同的中央照准圈：圆圈固定在地球中央，拖动地球把窗口转进圈内，
// 松手后吸附到圈中心最近的窗口并播放。吸附半径与环球TV一致。
const SNAP_KM = 900;
// 1×1 透明图。空 poster 会被忽略，安卓 WebView 就会画默认播放海报。
const TRANSPARENT_POSTER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
let windows = [];
let filtered = [];
let selectedId = '';
let selectedWindow = null;
let catalogSource = 'fallback';
let activeSort = 'featured';
let popularity = new Map();
let popularityLoaded = false;
let popularityPromise = null;
let audioUnlocked = false;
let chromeTimer = 0;
let ignoreClickUntil = 0;
let globe = null;
let stopMediaWatch = null;
const reportedWindowPlays = new Set();

function startGlobe() {
  if (globe || typeof window.Globe !== 'function') return;
  try {
    globeEl.replaceChildren();
    globe = Globe()(globeEl)
      .width(stage.clientWidth)
      .height(stage.clientHeight)
      .globeImageUrl('../radio/vendor/earth-blue-marble.jpg')
      .backgroundColor('#05070f')
      .pointAltitude(d => itemKey(d) === selectedId ? 0.025 : 0.015)
      .pointResolution(6)
      .pointRadius(d => itemKey(d) === selectedId ? 0.45 : 0.26)
      .pointColor(d => itemKey(d) === selectedId ? '#ffd36b' : '#68a8ff')
      .pointLabel(d => '<b>' + escapeHtml(d.name || '沉浸窗口') + '</b><br>' + escapeHtml(itemSubLabel(d)))
      .onPointHover(d => { globeEl.style.cursor = d ? 'pointer' : 'grab'; })
      .onPointClick(d => {
        activateAudio();
        showWindow(d, { focus: true, reveal: true });
      });

    const controls = globe.controls();
    controls.autoRotate = false;
    // 与环球TV一致：关掉松手后的惯性滑行，拖到哪停到哪。
    controls.enableDamping = false;
    // 拖动中：每帧最多刷新一次中心坐标，并实时提示圈内是否已有窗口（只提示，不播放）。
    let readoutQueued = false;
    controls.addEventListener('change', () => {
      if (readoutQueued) return;
      readoutQueued = true;
      requestAnimationFrame(() => {
        readoutQueued = false;
        updateCenterReadout();
        updateReticle();
      });
    });
    // 松手：圈内有窗口就吸附到圈中心并播放。只看经纬度是否真的转动过，
    // 单击点位或滚轮缩放不会触发吸附。
    let dragStart = null;
    controls.addEventListener('start', () => {
      const pov = globe.pointOfView();
      dragStart = { lat: Number(pov.lat) || 0, lng: Number(pov.lng) || 0 };
    });
    controls.addEventListener('end', () => {
      const pov = globe.pointOfView();
      const moved = dragStart && distanceKm(dragStart.lat, dragStart.lng, Number(pov.lat) || 0, Number(pov.lng) || 0) > 25;
      dragStart = null;
      if (moved) tuneCenter();
    });
    globe.pointOfView(TOKYO, 0);
    sizeGlobe();
    render();
    if (selectedWindow) focusWindow(selectedWindow);
    for (const id of ['resetGlobe','zoomIn','zoomOut']) $('#'+id).disabled = false;
    reticle.hidden = false;
    globeEl.removeAttribute('aria-busy');
  } catch (error) {
    globe = null;
    globeUnavailable('3D 地球暂不可用，可继续从播放列表观看。');
  }
}
function globeUnavailable(message) {
  if (globe) return;
  const p = document.createElement('p');
  p.className = 'globe-placeholder';
  p.setAttribute('role','status');
  p.textContent = message;
  globeEl.replaceChildren(p);
  globeEl.removeAttribute('aria-busy');
}
function initGlobe() {
  reticle.hidden = true;
  for (const id of ['resetGlobe','zoomIn','zoomOut']) $('#'+id).disabled = true;
  globeUnavailable('正在加载 3D 地球，可先浏览视频列表…');
  globeEl.setAttribute('aria-busy','true');
  if (typeof window.Globe === 'function') { startGlobe(); return; }
  const script = $('#globe-library');
  const timer = setTimeout(() => globeUnavailable('3D 地球加载较慢，可继续从播放列表观看。'), 8000);
  script?.addEventListener('load', () => { clearTimeout(timer); startGlobe(); }, {once:true});
  script?.addEventListener('error', () => {
    clearTimeout(timer);
    globeUnavailable('3D 地球未能加载，可继续从播放列表观看。');
  }, {once:true});
}
initGlobe();
void loadWindows();

// Bound every catalog/metadata request so a weak route cannot hold the list forever.
async function fetchJSONWithin(url, {timeout = 8000, cache = 'no-cache'} = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const r = await fetch(url, {cache, signal: controller.signal, headers: {Accept:'application/json'}});
    if (!r.ok) throw new Error('HTTP '+r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}
async function readCatalog(candidate, timeout) {
  const data = await fetchJSONWithin(candidate.url, {
    timeout, cache: candidate.lite ? 'default' : candidate.source === 'cdn' ? 'no-cache' : 'default'
  });
  const rows = (Array.isArray(data) ? data : [])
    .map(d => ({
      ...d, kind:'window', lat:Number(d.lat), lng:Number(d.lng),
      video_url:resolveWindowVideoUrl(d)
    }))
    .filter(d => safeHttpUrl(d.video_url) && Number.isFinite(d.lat) && Number.isFinite(d.lng));
  if (!rows.length) throw new Error('WINDOW 清单为空');
  return rows;
}
function publishCatalog(rows, source) {
  windows = rows;
  catalogSource = source;
  applySearch();
  if (activeSort === 'popular') void loadPopularity();
  setStatus('WINDOW 窗口库已加载 · '+windows.length+' 个窗口'+
    (source === 'cdn' ? ' · Ooglex R2/CDN' : ' · 本地备用清单'),
    source === 'cdn' ? 'window' : 'warn');
}
async function loadWindows() {
  const fallback = { url: './windows.json', source: 'fallback' };
  const preferred = WINDOW_CDN_BASE ? {url:WINDOW_CDN_BASE + '/manifest.json',source:'cdn'} : null;
  const lite = WINDOW_CDN_BASE ? {url:WINDOW_CDN_BASE + '/manifest-lite.json',source:'cdn',lite:true} : null;
  let preferredReady = false, lastError = null;
  // Start the official catalog immediately. Hedge after 1.5 s with the existing
  // same-origin fallback instead of waiting for the cross-border request to fail.
  const primary = preferred ? readCatalog(lite,5000).catch(() => readCatalog(preferred,5000)).then(rows => {
    preferredReady = true;
    publishCatalog(rows,'cdn');
    return true;
  }).catch(error => { lastError = error; return false; }) : Promise.resolve(false);
  let timer;
  const first = await Promise.race([primary,new Promise(resolve => {timer=setTimeout(()=>resolve(false),1500);})]);
  clearTimeout(timer);
  if (first) return;
  const seed = readCatalog(fallback,5000).then(rows => {
    if (!preferredReady) publishCatalog(rows,'fallback');
  }).catch(error => { lastError = error; });
  await Promise.all([primary,seed]);
  if (windows.length) return;
  filtered = [];
  render();
  setStatus('WINDOW 视频库加载失败：'+safeMessage(lastError)+'。请稍后刷新重试。','error');
}

function applySearch() {
  const q = String(search.value || '').trim().toLowerCase();
  const rows = !q ? windows.slice() : windows.filter(d => {
    const haystack = [
      d.name, d.name_zh, d.original_title, d.city_zh, d.city, d.country_zh, d.country, d.category, d.license, d.author
    ].map(v => String(v || '').toLowerCase()).join(' ');
    return haystack.includes(q);
  });
  filtered = sortWindows(rows);
  render();
}

function sortWindows(rows) {
  const out = rows.slice();
  if (activeSort === 'latest') {
    out.sort((a, b) =>
      catalogTimestamp(b) - catalogTimestamp(a) ||
      Number(b.quality_score || 0) - Number(a.quality_score || 0) ||
      String(a.name || '').localeCompare(String(b.name || ''))
    );
  } else if (activeSort === 'popular') {
    out.sort((a, b) => {
      const pa = popularityFor(a);
      const pb = popularityFor(b);
      return pb.plays - pa.plays ||
        pb.plays30d - pa.plays30d ||
        Number(b.quality_score || 0) - Number(a.quality_score || 0) ||
        String(a.name || '').localeCompare(String(b.name || ''));
    });
  }
  return out;
}

async function loadPopularity() {
  if (popularityLoaded || popularityPromise || !WINDOW_CDN_BASE) return popularityPromise;
  popularityPromise = (async () => {
    try {
      const data = await fetchJSONWithin(WINDOW_CDN_BASE + '/stats/popular?days=7&limit=500', {timeout:5000,cache:'no-store'});
      const rows = Array.isArray(data && data.items) ? data.items : [];
      popularity = new Map(rows.map(x => [String(x.id || ''), {
        plays: Number(x.plays || 0),
        plays30d: Number(x.plays30d || 0),
        total: Number(x.total || 0),
        lastPlayedAt: x.lastPlayedAt || null
      }]));
      popularityLoaded = true;
      if (activeSort === 'popular') applySearch();
    } catch (err) {
      popularityLoaded = false;
      if (activeSort === 'popular') {
        setStatus('热门统计暂不可用，当前仍可正常浏览精选 WINDOW。', 'warn');
      }
    } finally {
      popularityPromise = null;
    }
  })();
  return popularityPromise;
}

function popularityFor(d) {
  return popularity.get(String(d && d.id || '')) || { plays: 0, plays30d: 0, total: 0, lastPlayedAt: null };
}

function catalogTimestamp(d) {
  for (const value of [d && d.catalog_added_at, d && d.source_updated_at, d && d.source_published_at]) {
    const ts = Date.parse(String(value || ''));
    if (Number.isFinite(ts)) return ts;
  }
  return 0;
}

function listSubLabel(d) {
  const base = itemSubLabel(d);
  if (activeSort === 'popular') {
    const p = popularityFor(d);
    return (popularityLoaded ? '🔥 7天 ' + p.plays + ' 次 · ' : '') + base;
  }
  if (activeSort === 'latest') {
    const ts = catalogTimestamp(d);
    return (ts ? '新加入 ' + new Date(ts).toISOString().slice(0, 10) + ' · ' : '较早收录 · ') + base;
  }
  return base;
}

function render() {
  if (globe) globe.pointsData(filtered);
  updateReticle();
  count.textContent = filtered.length + ' 个 WINDOW';
  listCount.textContent = filtered.length + ' 个窗口';

  playlist.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-list';
    empty.textContent = windows.length ? '没有匹配的 WINDOW。' : '正在加载 WINDOW 窗口库…';
    playlist.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const d of filtered) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'window-row' + (itemKey(d) === selectedId ? ' active' : '');
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', itemKey(d) === selectedId ? 'true' : 'false');
    row.dataset.key = itemKey(d);

    const dot = document.createElement('span');
    dot.className = 'window-dot';

    const main = document.createElement('span');
    main.className = 'window-main';
    const name = document.createElement('span');
    name.className = 'window-name';
    name.textContent = d.name || '沉浸窗口';
    const sub = document.createElement('span');
    sub.className = 'window-sub';
    sub.textContent = listSubLabel(d);
    main.append(name, sub);
    row.append(dot, main);
    row.addEventListener('click', () => {
      activateAudio();
      showWindow(d, { focus: true });
    });
    frag.appendChild(row);
  }
  playlist.appendChild(frag);
}

// Only metadata from actual published R2 derivatives can create quality choices.
function mediaVariants(d) {
  const original = { id:'original', url:d.video_url, height:Number(d.height)||0, bytes:Number(d.bytes)||0, label:'原画' };
  const seen = new Set();
  const derived = (Array.isArray(d.variants) ? d.variants : []).filter(v =>
    WINDOW_CDN_BASE && v && [360,480].includes(v.height) && v.height<original.height &&
    /^media\/v3-[a-f0-9]{24}-[a-f0-9]{16}-(360|480)p\.mp4$/.test(v.r2_key||'') &&
    v.r2_key.endsWith('-'+v.height+'p.mp4') && v.mime==='video/mp4' &&
    Number.isInteger(v.bytes) && v.bytes>0 && v.bytes<original.bytes &&
    !seen.has(v.height) && seen.add(v.height)
  ).map(v=>({id:String(v.height),url:WINDOW_CDN_BASE+'/'+v.r2_key,height:v.height,bytes:v.bytes,label:v.height+'P'}));
  return [...derived,original].sort((a,b)=>a.height-b.height);
}
function initialVariant(variants, connection) {
  if (variants.length === 1) return variants[0];
  const type = connection?.effectiveType;
  const down = Number(connection?.downlink);
  if (connection?.saveData || ['slow-2g','2g','3g'].includes(type) || (down>0&&down<1.5)) return variants[0];
  if (type==='4g' && down>=5) return variants.find(v=>v.id==='original');
  return variants.find(v=>v.id==='480') || variants[0];
}
function lowerVariant(variants,current,tried) {
  return variants.filter(v=>v.height<current.height&&!tried.has(v.id)).at(-1) || null;
}
function prepareQualitySelect(variants) {
  const select = $('#mediaQuality');
  select.replaceChildren();
  select.hidden = variants.length<2;
  for (const choice of [{id:'auto',label:'自动清晰度'},...variants]) {
    const opt = document.createElement('option'); opt.value=choice.id; opt.textContent=choice.label; select.append(opt);
  }
  select.value='auto';
  return select;
}
function showWindow(d, options = {}) {
  if (!d) return;
  selectedId = itemKey(d);
  selectedWindow = d;

  $('#windowName').textContent = d.name || '沉浸窗口';
  $('#windowMeta').textContent = itemSubLabel(d);

  releasePreviousVideo();
  viewer.replaceChildren();
  const badge = document.createElement('div');
  badge.className = 'media-badge';
  badge.id = 'mediaBadge';
  badge.textContent = 'WINDOW';
  badge.dataset.empty = 'false';
  viewer.appendChild(badge);

  const video = document.createElement('video');
  // poster 必须写在 src 之前。安卓 WebView 没海报时会用系统默认图：
  // 椭圆描边加大三角，播起来也不撤，controls=false 和伪元素都压不住。
  video.setAttribute('poster', TRANSPARENT_POSTER);
  video.poster = TRANSPARENT_POSTER;
  video.autoplay = true;
  video.defaultMuted = !audioUnlocked;
  video.muted = !audioUnlocked;
  video.volume = 1;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  // 只开同层页内播放。x5-playsinline 会改走原生播放器，正中大三角和白圆暂停会盖回来。
  video.setAttribute('x5-video-player-type', 'h5-page');
  video.setAttribute('x5-video-player-fullscreen', 'false');
  video.controls = false;
  video.removeAttribute('controls');
  video.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback noplaybackrate');
  video.setAttribute('disableremoteplayback', '');
  try { video.disablePictureInPicture = true; } catch {}
  try { video.disableRemotePlayback = true; } catch {}
  video.preload = 'metadata';
  const variants = mediaVariants(d);
  const initial = initialVariant(variants, navigator.connection || navigator.mozConnection || navigator.webkitConnection);
  const select = prepareQualitySelect(variants);
  video.src = initial.url;
  lockNativeVideoOverlay(video);
  armPlayReport(video, d);
  video.addEventListener('play', updatePlayPauseButton);
  video.addEventListener('pause', updatePlayPauseButton);
  viewer.appendChild(video);
  let poster = null;
  if (WINDOW_CDN_BASE && d.poster && /^media\/v3-[a-f0-9]{24}-[a-f0-9]{16}-poster\.jpg$/.test(d.poster.r2_key||'') && Number(d.poster.bytes)>0 && Number(d.poster.bytes)<=100000) {
    poster = document.createElement('img');
    poster.className='media-poster'; poster.alt=''; poster.decoding='async';
    poster.src=WINDOW_CDN_BASE+'/'+d.poster.r2_key;
    poster.addEventListener('error',()=>poster.remove(),{once:true});
    video.addEventListener('loadeddata',()=>poster.remove(),{once:true});
    viewer.append(poster);
  }
  stopMediaWatch = watchVideo(video, variants, initial, select, badge);
  const shield = document.createElement('div');
  shield.className = 'viewer-shield';
  shield.setAttribute('aria-hidden', 'true');
  viewer.appendChild(shield);
  viewer.appendChild(buildViewerProgress());
  bindViewerProgress(video);
  viewer.appendChild(buildViewerControls());
  syncImmersiveMode();
  hideViewerChrome();
  startWindowPlayback(video);
  updatePlayPauseButton();
  updateExpandButton();
  // 自动播放被拦住时才露出轻量播控；已经在播就保持画面干净。
  window.setTimeout(() => {
    if (currentVideo() !== video || !video.paused || !viewer.classList.contains('is-immersive')) return;
    revealViewerChrome(4200);
  }, 800);

  const source = safeHttpUrl(d.source_url);
  if (source) {
    sourceLink.href = source;
    sourceLink.removeAttribute('aria-disabled');
  } else {
    sourceLink.href = '#';
    sourceLink.setAttribute('aria-disabled', 'true');
  }

  const bits = [];
  if (d.author) bits.push('作者：' + stripHtml(d.author));
  if (d.license) bits.push('许可：' + d.license);
  bits.push(/^media\//.test(d.r2_key||'') ? '播放：Ooglex R2/CDN' : '播放：备用源');
  if (variants.length>1) bits.push('轻量档：由原素材转码，作者及许可不变');
  attribution.textContent = bits.join(' · ');

  if (options.focus) focusWindow(d);

  render();
  if (options.focus) {
    reticle.classList.add('live');
    reticleTip.textContent = '正在播放：' + (d.name || '沉浸窗口');
  }
  if (options.reveal) {
    const row = playlist.querySelector('[data-key="' + cssEscape(selectedId) + '"]');
    if (row) row.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
}

function armPlayReport(video, d) {
  let fired = false;
  const check = () => {
    if (fired || Number(video.currentTime || 0) < 8) return;
    fired = true;
    void reportPlay(d);
  };
  video.addEventListener('timeupdate', check);
}

async function reportPlay(d) {
  const id = String(d && d.id || '');
  if (!WINDOW_CDN_BASE || catalogSource !== 'cdn' || !/^r2-(?:seed-)?[a-z0-9]{8,32}$/i.test(id)) return;
  const day = new Date().toISOString().slice(0, 10);
  const memoryKey = id + '|' + day;
  if (reportedWindowPlays.has(memoryKey)) return;
  reportedWindowPlays.add(memoryKey);

  const storageKey = 'ooglex-window-play-v1:' + memoryKey;
  try {
    if (localStorage.getItem(storageKey)) return;
    localStorage.setItem(storageKey, '1');
  } catch {}

  try {
    const r = await fetch(WINDOW_CDN_BASE + '/stats/play', {
      method: 'POST',
      mode: 'cors',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (r.ok) {
      popularityLoaded = false;
      if (activeSort === 'popular') void loadPopularity();
    }
  } catch {}
}

function randomWindow() {
  const pool = filtered.length ? filtered : windows;
  if (!pool.length) return;
  let d = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && itemKey(d) === selectedId) {
    const current = pool.findIndex(x => itemKey(x) === selectedId);
    d = pool[(current + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
  }
  showWindow(d, { focus: true, reveal: true });
}

function stepWindow(delta) {
  const pool = filtered.length ? filtered : windows;
  if (!pool.length) return;
  let index = pool.findIndex(d => itemKey(d) === selectedId);
  if (index < 0) index = 0;
  index = (index + delta + pool.length) % pool.length;
  showWindow(pool[index], { focus: true, reveal: true });
}

function currentVideo() {
  return viewer.querySelector('video');
}
function releasePreviousVideo() {
  if (stopMediaWatch) { stopMediaWatch(); stopMediaWatch = null; }
  const old = currentVideo();
  if (!old) return;
  old._nativeOverlayLock?.disconnect();
  old.pause();
  old.removeAttribute('src');
  old.load(); // cancel downloads on rapid switching instead of competing with the next video
}
function watchVideo(video, variants, initial, select, badge) {
  const panel = document.createElement('div');
  panel.className = 'media-network'; panel.hidden = true;
  const message = document.createElement('p'); message.setAttribute('role','status');
  const retry = document.createElement('button'); retry.type='button'; retry.textContent='重试播放';
  panel.append(message,retry); viewer.append(panel);
  let timer=null, restore=null, current=initial, automatic=true, disposed=false;
  const tried = new Set([initial.id]);
  const clear = () => { clearTimeout(timer); timer=null; panel.hidden=true; };
  const show = text => {
    if (disposed || currentVideo()!==video) return;
    message.textContent=text; panel.hidden=false;
  };
  const paint = () => { badge.textContent=variants.length>1?'WINDOW · '+(current.id==='original'?'原画':current.label)+(automatic?' · 自动':''):'WINDOW'; };
  const switchTo = (next, resume=true) => {
    if (disposed || currentVideo()!==video || next.id===current.id) return;
    const at=Number(video.currentTime)||0;
    clear();
    if(restore) video.removeEventListener('loadedmetadata',restore);
    current=next; tried.add(next.id); paint();
    video.pause();
    restore=()=>{if(at>0&&Number.isFinite(video.duration)) {try{video.currentTime=Math.min(at,Math.max(0,video.duration-.2));}catch{}} restore=null;};
    video.addEventListener('loadedmetadata',restore,{once:true});
    video.src=next.url;
    video.load();
    if(resume) {startWindowPlayback(video); arm();}
  };
  const arm = () => {
    if (disposed || timer!==null || !panel.hidden) return;
    timer=setTimeout(()=>{
      timer=null;
      const lower=automatic?lowerVariant(variants,current,tried):null;
      if(lower) switchTo(lower);
      else show('网络较慢，视频仍在缓冲。可重试或切换窗口。');
    },12000);
  };
  const error = () => {
    if(disposed)return;
    clear();
    const lower=automatic?lowerVariant(variants,current,tried):null;
    const original=automatic?variants.find(v=>v.id==='original'&&!tried.has(v.id)):null;
    if(lower||original) switchTo(lower||original);
    else show('视频连接失败，可重试或切换窗口。');
  };
  const change = () => {
    automatic=select.value==='auto';
    tried.clear(); tried.add(current.id);
    const next=automatic ? initialVariant(variants,navigator.connection||navigator.mozConnection||navigator.webkitConnection) : variants.find(v=>v.id===select.value);
    if(next) switchTo(next,!video.paused);
    paint();
  };
  select.addEventListener('change',change);
  retry.addEventListener('click',event=>{
    event.stopPropagation(); clear(); video.load(); startWindowPlayback(video); arm();
  });
  video.addEventListener('playing',clear);
  video.addEventListener('waiting',arm);
  video.addEventListener('stalled',arm);
  video.addEventListener('error',error);
  video.addEventListener('pause',()=>{if(video.currentTime>0)clear();});
  paint(); arm();
  return ()=>{disposed=true;clear();select.removeEventListener('change',change);if(restore)video.removeEventListener('loadedmetadata',restore);};
}


function activateAudio() {
  audioUnlocked = true;
  const video = currentVideo();
  if (!video) return;
  const gesture = !!(navigator.userActivation && navigator.userActivation.isActive);
  // 没有手势就先别开声。正在播的静音视频被无手势取消静音时，浏览器会直接暂停，大播放层又回来。
  if (!gesture) return;
  video.defaultMuted = false;
  video.muted = false;
  video.volume = 1;
}

function toggleCurrentVideo() {
  const video = currentVideo();
  if (!video) return;
  activateAudio();
  if (video.paused) {
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } else {
    video.pause();
  }
  updatePlayPauseButton();
}

function buildViewerControls() {
  const bar = document.createElement('div');
  bar.className = 'viewer-controls';
  bar.setAttribute('aria-label', 'WINDOW 播放控制');
  const controls = [
    ['prev', '⏮', 'icon', '上一个窗口'],
    ['toggle', '⏸', 'icon', '暂停当前 WINDOW'],
    ['next', '⏭', 'icon', '下一个窗口'],
    ['random', '随机窗口', 'random', '随机窗口'],
    ['expand', '⛶', 'icon expand', '放大 WINDOW']
  ];
  for (const [action, label, extra, title] of controls) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'viewer-control' + (extra ? ' ' + extra : '');
    btn.dataset.viewerAction = action;
    btn.textContent = label;
    btn.title = title;
    btn.setAttribute('aria-label', title);
    bar.appendChild(btn);
  }
  return bar;
}

function isViewerExpanded() {
  return document.fullscreenElement === viewer ||
    document.webkitFullscreenElement === viewer ||
    viewer.classList.contains('is-expanded');
}

async function closeViewer() {
  if (document.fullscreenElement === viewer && document.exitFullscreen) {
    await document.exitFullscreen();
  } else if (document.webkitFullscreenElement === viewer && document.webkitExitFullscreen) {
    document.webkitExitFullscreen();
  }
  viewer.classList.remove('is-expanded');
  document.documentElement.style.overflow = '';
  updateExpandButton();
}

async function toggleViewerExpanded() {
  if (isViewerExpanded()) {
    await closeViewer();
    hideViewerChrome();
    return;
  }
  await toggleFullscreen(viewer);
  updateExpandButton();
  if (isViewerExpanded()) revealViewerChrome(4200);
}

function disarmNativeVideoControls(video) {
  if (!video) return;
  video.controls = false;
  video.removeAttribute('controls');
  if (video.hasAttribute('x5-playsinline')) video.removeAttribute('x5-playsinline');
}

function lockNativeVideoOverlay(video) {
  const lock = () => disarmNativeVideoControls(video);
  lock();
  if (video._nativeOverlayLock) return;
  const obs = new MutationObserver(lock);
  video._nativeOverlayLock = obs;
  // 只盯 controls。播放开始后再改 poster 会让部分浏览器重新加载，画面又停回大播放层。
  obs.observe(video, { attributes: true, attributeFilter: ['controls'] });
  video.addEventListener('loadedmetadata', lock);
  video.addEventListener('loadeddata', lock);
  video.addEventListener('play', lock);
  video.addEventListener('playing', lock);
  video.addEventListener('pause', lock);
}

function startWindowPlayback(video) {
  const gesture = !!(navigator.userActivation && navigator.userActivation.isActive);
  const wantSound = audioUnlocked && gesture;
  // 没有手势时先静音开播。停在暂停帧上时，安卓 WebView 会一直盖着默认大播放海报。
  video.muted = !wantSound;
  video.defaultMuted = video.muted;
  const task = video.play();
  if (!task || typeof task.catch !== 'function') return;
  task.catch(() => {
    if (currentVideo() !== video || video.muted) return;
    video.muted = true;
    video.defaultMuted = true;
    const retry = video.play();
    if (retry && typeof retry.catch === 'function') retry.catch(() => {});
  });
}

function buildViewerProgress() {
  const wrap = document.createElement('div');
  wrap.className = 'viewer-progress';
  wrap.setAttribute('aria-hidden', 'true');
  const bar = document.createElement('span');
  bar.className = 'viewer-progress-bar';
  wrap.appendChild(bar);
  return wrap;
}

function bindViewerProgress(video) {
  const wrap = viewer.querySelector('.viewer-progress');
  const bar = wrap && wrap.querySelector('.viewer-progress-bar');
  if (!wrap || !bar) return;
  const paint = () => {
    const dur = Number(video.duration);
    const now = Number(video.currentTime) || 0;
    const pct = Number.isFinite(dur) && dur > 0 ? Math.max(0, Math.min(100, (now / dur) * 100)) : 0;
    bar.style.width = pct + '%';
  };
  video.addEventListener('timeupdate', paint);
  video.addEventListener('loadedmetadata', paint);
  video.addEventListener('durationchange', paint);
  video.addEventListener('seeking', paint);
  video.addEventListener('seeked', paint);
}

function hideViewerChrome() {
  if (chromeTimer) {
    clearTimeout(chromeTimer);
    chromeTimer = 0;
  }
  viewer.classList.remove('is-chrome');
}

function revealViewerChrome(ms = 2600) {
  if (!viewer.classList.contains('is-immersive')) return;
  viewer.classList.add('is-chrome');
  if (chromeTimer) clearTimeout(chromeTimer);
  chromeTimer = setTimeout(() => {
    chromeTimer = 0;
    viewer.classList.remove('is-chrome');
  }, ms);
}

function syncImmersiveMode() {
  viewer.classList.toggle('is-immersive', isMobileSwipeMode());
  if (!viewer.classList.contains('is-immersive')) hideViewerChrome();
}

function updatePlayPauseButton() {
  const btn = viewer.querySelector('[data-viewer-action="toggle"]');
  const video = currentVideo();
  disarmNativeVideoControls(video);
  if (!btn) return;
  const paused = !video || video.paused;
  btn.textContent = paused ? '▶' : '⏸';
  btn.title = paused ? '播放当前 WINDOW' : '暂停当前 WINDOW';
  btn.setAttribute('aria-label', btn.title);
  btn.disabled = !video;
}

function updateExpandButton() {
  const btn = viewer.querySelector('[data-viewer-action="expand"]');
  if (!btn) return;
  const expanded = isViewerExpanded();
  btn.textContent = expanded ? '⤢' : '⛶';
  btn.title = expanded ? '退出放大' : '放大 WINDOW';
  btn.setAttribute('aria-label', btn.title);
}

function distanceKm(lat1, lng1, lat2, lng2) {
  const toRad = v => v * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function nearestWindow(lat, lng) {
  let best = null;
  let bestKm = Infinity;
  for (const d of filtered) {
    const km = distanceKm(lat, lng, Number(d.lat), Number(d.lng));
    if (km < bestKm) { bestKm = km; best = d; }
  }
  return { d: best, km: bestKm };
}

function updateReticle() {
  if (!globe) return;
  const pov = globe.pointOfView();
  const { d, km } = nearestWindow(Number(pov.lat) || 0, Number(pov.lng) || 0);
  const live = !!d && km <= SNAP_KM;
  reticle.classList.toggle('live', live);
  if (!live) reticleTip.textContent = filtered.length ? '拖动地球，把窗口转进圈内即可观看' : '没有可显示的 WINDOW';
  else if (itemKey(d) === selectedId) reticleTip.textContent = '正在播放：' + (d.name || '沉浸窗口');
  else reticleTip.textContent = '松手观看：' + (d.name || '沉浸窗口');
}

// 把圈中心最近的窗口吸附到正中并播放（拖动松手是用户手势，可以带声音播放）。
function tuneCenter() {
  if (!globe) return;
  const pov = globe.pointOfView();
  const { d, km } = nearestWindow(Number(pov.lat) || 0, Number(pov.lng) || 0);
  if (!d || km > SNAP_KM) {
    updateReticle();
    return;
  }
  activateAudio();
  if (itemKey(d) === selectedId) focusWindow(d);
  else showWindow(d, { focus: true, reveal: true });
}

function focusWindow(d) {
  if (!globe) return;
  globe.pointOfView({
    lat: Number(d.lat),
    lng: Number(d.lng),
    altitude: Math.min(Number(globe.pointOfView().altitude) || 1.45, 1.15)
  }, prefersReducedMotion() ? 0 : 650);
}

function resolveWindowVideoUrl(d) {
  const direct = safeHttpUrl(d && d.video_url);
  if (direct) return direct;

  const key = String(d && d.r2_key || '').replace(/^\/+/, '');
  if (!WINDOW_CDN_BASE || !/^media\/[a-z0-9][a-z0-9._-]{2,160}$/i.test(key)) return '';
  return WINDOW_CDN_BASE + '/' + key;
}

function itemKey(d) {
  const id = String(d && d.id || '').trim();
  if (id) return 'window:' + id;
  return 'window:' + [
    Number(d && d.lat).toFixed(5),
    Number(d && d.lng).toFixed(5),
    String(d && d.name || '')
  ].join('|');
}

function itemSubLabel(d) {
  return [
    cleanPlace(d.city_zh || d.city),
    cleanPlace(d.country_zh || d.country),
    d.category,
    technicalLabel(d),
    d.license
  ].filter(Boolean).join(' · ') || 'WINDOW 沉浸窗口';
}

function technicalLabel(d) {
  const width = Number(d && d.width || 0);
  const height = Number(d && d.height || 0);
  const duration = Number(d && d.duration_seconds || 0);
  const parts = [];
  if (width >= 3840 && height >= 2160) parts.push('4K');
  else if (width >= 1920 && height >= 1080) parts.push('1080p');
  else if (width >= 1280 && height >= 720) parts.push('720p');
  else if (width && height) parts.push(width + '×' + height);
  if (duration > 0) {
    const total = Math.round(duration);
    const mm = Math.floor(total / 60);
    const ss = String(total % 60).padStart(2, '0');
    parts.push(mm ? mm + ':' + ss : total + '秒');
  }
  return parts.join(' · ');
}

function cleanPlace(value) {
  const s = String(value || '').trim();
  return !s || s.toLowerCase() === 'unknown' ? '' : s;
}

function updateCenterReadout() {
  if (!globe) return;
  const pov = globe.pointOfView();
  centerCoords.textContent = '视图中心 · ' + formatCoord(Number(pov.lat) || 0, Number(pov.lng) || 0);
}

function focusTokyo() {
  if (!globe) return;
  globe.pointOfView(TOKYO, prefersReducedMotion() ? 0 : 650);
}

function zoomBy(factor) {
  if (!globe) return;
  const pov = globe.pointOfView();
  globe.pointOfView({
    lat: Number(pov.lat) || 0,
    lng: Number(pov.lng) || 0,
    altitude: clamp((Number(pov.altitude) || 1.5) * factor, 0.28, 4.5)
  }, prefersReducedMotion() ? 0 : 260);
}

async function toggleFullscreen(target) {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (target && target.requestFullscreen) {
      await target.requestFullscreen();
      return;
    }
    if (target === viewer) {
      viewer.classList.toggle('is-expanded');
      document.documentElement.style.overflow = viewer.classList.contains('is-expanded') ? 'hidden' : '';
      return;
    }
    setStatus('当前浏览器不支持全屏 API。', 'warn');
  } catch (err) {
    if (target === viewer) {
      viewer.classList.toggle('is-expanded');
      document.documentElement.style.overflow = viewer.classList.contains('is-expanded') ? 'hidden' : '';
      return;
    }
    setStatus('无法进入全屏：' + safeMessage(err), 'warn');
  }
}

function sizeGlobe() {
  if (!globe) return;
  globe.width(stage.clientWidth).height(stage.clientHeight);
  updateCenterReadout();
}

function setStatus(message, kind) {
  status.textContent = message;
  status.dataset.kind = kind || 'window';
}

function formatCoord(lat, lng) {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lng >= 0 ? 'E' : 'W';
  return Math.abs(lat).toFixed(2) + '°' + ns + ' · ' + Math.abs(lng).toFixed(2) + '°' + ew;
}

function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function safeMessage(err) {
  return String(err && err.message || err || '未知错误').slice(0, 160);
}

function safeHttpUrl(value) {
  try {
    const u = new URL(String(value || ''));
    return /^https?:$/.test(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}

function stripHtml(value) {
  const el = document.createElement('div');
  el.innerHTML = String(value || '');
  return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 240);
}

function escapeHtml(v = '') {
  return String(v).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[m]));
}

function cssEscape(value) {
  if (window.CSS && typeof window.CSS.escape === 'function') return window.CSS.escape(value);
  return String(value).replace(/["\\]/g, '\\$&');
}

search.addEventListener('input', applySearch);
playlistTabs.addEventListener('click', event => {
  const btn = event.target.closest('.sort-btn');
  if (!btn) return;
  activeSort = btn.dataset.sort || 'featured';
  playlistTabs.querySelectorAll('.sort-btn').forEach(x => x.classList.toggle('active', x === btn));
  if (activeSort === 'popular') void loadPopularity();
  applySearch();
});
viewer.addEventListener('click', event => {
  if (performance.now() < ignoreClickUntil) return;
  const btn = event.target.closest('[data-viewer-action]');
  if (!btn) {
    if (!viewer.classList.contains('is-immersive') || !currentVideo()) return;
    activateAudio();
    disarmNativeVideoControls(currentVideo());
    if (viewer.classList.contains('is-chrome')) hideViewerChrome();
    else revealViewerChrome();
    return;
  }
  const action = btn.dataset.viewerAction;
  if (action !== 'expand') activateAudio();
  disarmNativeVideoControls(currentVideo());
  if (action === 'prev') stepWindow(-1);
  else if (action === 'next') stepWindow(1);
  else if (action === 'random') randomWindow();
  else if (action === 'toggle') {
    toggleCurrentVideo();
    revealViewerChrome();
  } else if (action === 'expand') void toggleViewerExpanded();
});
$('#resetGlobe').addEventListener('click', focusTokyo);
$('#zoomIn').addEventListener('click', () => zoomBy(0.72));
$('#zoomOut').addEventListener('click', () => zoomBy(1.38));
$('#fullscreen').addEventListener('click', () => toggleFullscreen(document.documentElement));
$('#expandViewer').addEventListener('click', () => void toggleViewerExpanded());

function isMobileSwipeMode() {
  return matchMedia('(max-width: 820px)').matches || matchMedia('(pointer: coarse)').matches;
}

let swipeStart = null;
viewer.addEventListener('touchstart', event => {
  if (event.touches.length !== 1) return;
  const t = event.touches[0];
  swipeStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
viewer.addEventListener('touchmove', event => {
  if (!swipeStart || event.touches.length !== 1 || !isMobileSwipeMode()) return;
  const t = event.touches[0];
  const dx = t.clientX - swipeStart.x;
  const dy = t.clientY - swipeStart.y;
  if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 1.08) {
    hideViewerChrome();
    event.preventDefault();
  }
}, { passive: false });
viewer.addEventListener('touchend', event => {
  if (!swipeStart || event.changedTouches.length !== 1) {
    swipeStart = null;
    return;
  }
  const t = event.changedTouches[0];
  const dx = t.clientX - swipeStart.x;
  const dy = t.clientY - swipeStart.y;
  swipeStart = null;

  if (isMobileSwipeMode()) {
    if (Math.abs(dy) < 58 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
    ignoreClickUntil = performance.now() + 500;
    hideViewerChrome();
    activateAudio();
    stepWindow(dy < 0 ? 1 : -1);
    return;
  }

  if (!isViewerExpanded()) return;
  if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
  ignoreClickUntil = performance.now() + 500;
  activateAudio();
  stepWindow(dx < 0 ? 1 : -1);
}, { passive: true });

document.addEventListener('keydown', event => {
  if (!isViewerExpanded()) return;
  const tag = String(event.target && event.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    stepWindow(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    stepWindow(1);
  } else if (event.key === ' ' || event.code === 'Space') {
    event.preventDefault();
    toggleCurrentVideo();
  } else if (event.key === 'r' || event.key === 'R') {
    event.preventDefault();
    randomWindow();
  } else if (event.key === 'Escape' && viewer.classList.contains('is-expanded')) {
    event.preventDefault();
    void closeViewer();
  }
});

addEventListener('resize', () => {
  sizeGlobe();
  syncImmersiveMode();
});
syncImmersiveMode();
document.addEventListener('fullscreenchange', () => {
  sizeGlobe();
  updatePlayPauseButton();
  updateExpandButton();
});
document.addEventListener('webkitfullscreenchange', () => {
  sizeGlobe();
  updatePlayPauseButton();
  updateExpandButton();
});
})();
