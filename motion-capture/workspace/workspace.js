// V3: reuse verified account identity; private jobs never dispatch capture.
import {createJobsPanel} from "./jobs.js";
const jobsPanel=createJobsPanel();
const $ = id => document.getElementById(id);
const cfg = window.OOGLEX_AUTH_CONFIG || {};
const resource = window.OoglexSupabaseResource;
let client, generation = 0, identity = null, token = null, verified = false;
let drafts = [], editing = null, draftId = 0;
const modeLabel = { standard: '标准身体采集', advanced: '高精度身体与手部（规划）' };

function resetDrafts() {
  drafts = [];
  editing = null;
  $('draft-form').reset();
  $('draft-form').hidden = true;
  $('draft-message').textContent = '';
  renderDrafts();
}

function conceal() {
  jobsPanel.clear();
  verified = false;
  $('personal').hidden = $('sidebar').hidden = true;
  $('user-email').textContent = '';
  $('auth-panel').hidden = false;
  $('auth-message').textContent = '正在验证登录状态…';
  $('login-link').hidden = $('signup-link').hidden = $('retry-auth').hidden = true;
}

function gate(kind) {
  conceal();
  identity = token = null;
  resetDrafts();
  const copy = {
    guest: '请登录或注册现有 Ooglex 账户，进入个人工作台。',
    expired: '登录已失效，请重新登录。',
    network: '暂时无法验证账户。请检查网络后重试；个人资料未显示。'
  };
  $('auth-message').textContent = copy[kind];
  $('login-link').hidden = false;
  $('signup-link').hidden = kind !== 'guest';
  $('retry-auth').hidden = kind !== 'network';
}

function expired(error) {
  return [400, 401, 403].includes(Number(error?.status)) ||
    ['AuthSessionMissingError', 'AuthInvalidJwtError'].includes(error?.name);
}

async function verify(session, seq) {
  if (seq !== generation) return;
  if (!session?.access_token) { gate('guest'); return; }
  try {
    // getSession is only a token source. The server's getUser response establishes identity.
    const result = await resource.withDeadline(client.auth.getUser(session.access_token));
    if (seq !== generation) return;
    if (result.error) { gate(expired(result.error) ? 'expired' : 'network'); return; }
    const user = result.data?.user;
    if (!user?.id || typeof user.id !== 'string') { gate('expired'); return; }
    if (identity !== user.id) resetDrafts();
    identity = user.id;
    token = session.access_token;
    verified = true;
    $('user-email').textContent = user.email || '已登录账户';
    $('auth-panel').hidden = true;
    $('personal').hidden = $('sidebar').hidden = false;
    jobsPanel.activate(token);
  } catch (error) {
    if (seq === generation) gate(expired(error) ? 'expired' : 'network');
  }
}

function changed(event, session) {
  if (event === 'INITIAL_SESSION') return; // explicit getSession below handles startup
  if (event !== 'SIGNED_OUT' && verified && session?.access_token === token &&
      session?.user?.id === identity && event !== 'USER_UPDATED') return;
  const seq = ++generation;
  conceal();
  if (event === 'SIGNED_OUT') { gate('guest'); return; }
  if (identity !== session?.user?.id) resetDrafts();
  // Supabase auth callbacks must not await another auth API inside the SDK lock.
  setTimeout(() => verify(session, seq), 0);
}

async function check() {
  const seq = ++generation;
  conceal();
  try {
    if (!cfg.enabled || !cfg.supabaseUrl || !cfg.supabasePublishableKey || !resource) throw Error('account_unavailable');
    if (!client) {
      const createClient = await resource.withDeadline(resource.load());
      if (seq !== generation) return;
      client = createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, {
        global: { fetch: resource.timedFetch },
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
      });
      client.auth.onAuthStateChange(changed);
    }
    const result = await resource.withDeadline(client.auth.getSession());
    if (seq !== generation) return;
    if (result.error) { gate(expired(result.error) ? 'expired' : 'network'); return; }
    await verify(result.data?.session, seq);
  } catch (error) {
    if (seq === generation) gate(expired(error) ? 'expired' : 'network');
  }
}

function renderDrafts() {
  const list = $('draft-list');
  list.replaceChildren();
  $('draft-empty').hidden = drafts.length !== 0;
  for (const draft of drafts) {
    const row = document.createElement('li');
    const info = document.createElement('div');
    info.className = 'ws-draft-info';
    const name = document.createElement('strong');
    name.textContent = draft.name;
    const meta = document.createElement('small');
    meta.textContent = modeLabel[draft.mode] + ' · ' + draft.duration + ' 秒 · 本页草稿';
    info.append(name, meta);
    const actions = document.createElement('div');
    actions.className = 'ws-draft-buttons';
    for (const [label, fn] of [['编辑', () => openDraft(draft)], ['删除', () => {
      if (!verified) return;
      drafts = drafts.filter(item => item.id !== draft.id);
      if (editing === draft.id) closeDraft();
      renderDrafts();
      $('draft-message').textContent = '草稿已删除。';
    }]]) {
      const button = document.createElement('button');
      button.className = 'button small outline';
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', fn);
      actions.append(button);
    }
    row.append(info, actions);
    list.append(row);
  }
}

function openDraft(draft = null) {
  if (!verified) return;
  editing = draft?.id ?? null;
  $('draft-form').reset();
  if (draft) {
    $('draft-name').value = draft.name;
    $('draft-mode').value = draft.mode;
    $('draft-duration').value = draft.duration;
  }
  $('draft-message').textContent = '';
  $('draft-form').hidden = false;
  $('draft-name').focus();
}
function closeDraft() {
  editing = null;
  $('draft-form').reset();
  $('draft-form').hidden = true;
}

$('new-draft').addEventListener('click', () => openDraft());
$('cancel-draft').addEventListener('click', closeDraft);
$('draft-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!verified) return;
  const name = $('draft-name').value.trim();
  const mode = $('draft-mode').value;
  const duration = Number($('draft-duration').value);
  if (!name || name.length > 60 || !Object.hasOwn(modeLabel, mode) ||
      !Number.isInteger(duration) || duration < 1 || duration > 600) {
    $('draft-message').textContent = '请填写有效的动作名称、采集模式及 1–600 秒的预估时长。';
    return;
  }
  if (editing === null && drafts.length >= 30) {
    $('draft-message').textContent = '本页最多保留 30 个草稿，请先删除不需要的草稿。';
    return;
  }
  const item = { id: editing ?? ++draftId, name, mode, duration };
  if (editing === null) drafts.unshift(item);
  else drafts = drafts.map(draft => draft.id === editing ? item : draft);
  closeDraft();
  renderDrafts();
  $('draft-message').textContent = '草稿已保存于当前页面；未提交采集任务。';
});
$('retry-auth').addEventListener('click', check);
// Clear personal DOM before BFCache; reverify when restored.
window.addEventListener('pagehide', () => { ++generation; gate('guest'); });
window.addEventListener('pageshow', event => { if (event.persisted) check(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && client) check(); });
check();
