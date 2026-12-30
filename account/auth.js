const cfg = window.OOGLEX_AUTH_CONFIG || {};
const $ = (id) => document.getElementById(id);
const states = [
  $('setup-state'),
  $('guest-state'),
  $('recovery-state'),
  $('recovery-error-state'),
  $('user-state')
].filter(Boolean);
const msg = $('message');

function show(state) {
  states.forEach((s) => s.classList.add('hidden'));
  if (state) state.classList.remove('hidden');
}

function say(text, kind = '') {
  msg.textContent = text || '';
  msg.className = 'message' + (kind ? ' ' + kind : '');
}

function isEnglish() {
  try {
    return document.documentElement.getAttribute('data-lang') === 'en' ||
      localStorage.getItem('ooglex.language') === 'en';
  } catch (_) {
    return false;
  }
}

function tr(zh, en) {
  return isEnglish() ? en : zh;
}

function protectFromTranslation(element) {
  if (!element) return;
  element.setAttribute('translate', 'no');
  element.classList.add('notranslate');
}

function displayPlan(value) {
  const plan = String(value || 'free').toLowerCase();
  if (plan === 'pro_plus') return 'PRO+';
  if (plan === 'pro') return 'PRO';
  return 'FREE';
}

function displayMembership(plan, role) {
  if (String(role || '').toLowerCase() === 'owner') return 'OWNER';
  return displayPlan(plan);
}

function syncDocumentLanguage() {
  const en = isEnglish();
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  document.documentElement.setAttribute('data-lang', en ? 'en' : 'zh');
}

function tab(login) {
  $('tab-login').classList.toggle('active', login);
  $('tab-signup').classList.toggle('active', !login);
  $('login-form').classList.toggle('hidden', !login);
  $('signup-form').classList.toggle('hidden', login);
  say('');
}

function safeNextUrl() {
  try {
    const next = new URLSearchParams(location.search || '').get('next') || '';
    if (!next || next[0] !== '/' || next.startsWith('//')) return '';
    const u = new URL(next, location.origin);
    if (u.origin !== location.origin) return '';
    return u.pathname + u.search + u.hash;
  } catch (_) {
    return '';
  }
}

function requestedSignupMode() {
  try {
    return new URLSearchParams(location.search || '').get('mode') === 'signup';
  } catch (_) {
    return false;
  }
}

function readAuthUrlState() {
  const query = new URLSearchParams(location.search || '');
  const hash = new URLSearchParams((location.hash || '').replace(/^#/, ''));
  const pick = (key) => query.get(key) || hash.get(key) || '';
  const code = pick('error_code');
  const description = pick('error_description');
  const type = pick('type');
  return {
    code,
    description,
    recovery: type === 'recovery',
    hasError: Boolean(code || description || pick('error'))
  };
}

function cleanAuthUrl() {
  try {
    history.replaceState({}, document.title, location.pathname);
  } catch (_) {}
}

function friendlyAuthError(state) {
  if (state.code === 'otp_expired') {
    return tr(
      '此密码重置链接已失效或已被使用，请重新申请一封新的重置邮件。',
      'This password-reset link has expired or has already been used. Please request a new reset email.'
    );
  }
  if (state.description) {
    const text = state.description.replace(/\+/g, ' ');
    return tr('验证链接无法使用：' + text, 'The verification link could not be used: ' + text);
  }
  return tr(
    '验证链接无法使用，请重新申请一封新的重置邮件。',
    'The verification link could not be used. Please request a new reset email.'
  );
}

function friendlyError(error) {
  const text = error?.message || String(error || '');
  if (/network_timeout|fetch failed|failed to fetch|networkerror|aborterror|timeout/i.test(text) || /AbortError|TimeoutError/.test(error?.name || '')) {
    return tr('网络连接超时或失败，请稍后重试。', 'Network unavailable or timed out. Please try again.');
  }
  if (/email rate limit exceeded/i.test(text)) {
    return tr('邮件发送过于频繁，请稍后再试。', 'Too many emails were requested. Please try again later.');
  }
  return text;
}

function applyRecoveryCopy() {
  const en = isEnglish();
  const pairs = {
    'recovery-error-badge': ['链接失效', 'Link expired'],
    'recovery-error-title': ['重置链接已失效', 'Reset link expired'],
    'recovery-error-help': ['重新申请后，请只使用最新收到的重置邮件。', 'Request a new email and use only the newest reset message.'],
    'retry-email-label': ['邮箱', 'Email'],
    'retry-recovery-submit': ['重新发送重置邮件', 'Send a new reset email'],
    'back-account-button': ['返回账户中心 / 登录', 'Back to account / sign in'],
    'mail-note': ['收不到邮件？注册的验证邮件和找回密码的重置邮件，有时会被归进「垃圾邮件 / 垃圾箱」「广告 / 推广」或「订阅」等文件夹。收件箱里没有时请去这些文件夹找一找，并把发件人标记为「不是垃圾邮件」；等几分钟仍没收到，可以稍后再发一次。',
      "Can't find the email? Confirmation and password-reset emails sometimes land in Spam / Junk, Promotions or Updates. If it isn't in your inbox, check those folders and mark the sender as not spam. Still nothing after a few minutes? Try again a little later."],
    'retry-mail-note': ['重置邮件有时会被归进「垃圾邮件 / 垃圾箱」或「广告 / 推广」文件夹，收件箱里没有时请去那里找一找。',
      "Reset emails sometimes land in Spam / Junk or Promotions — check there if it isn't in your inbox."]
  };
  Object.entries(pairs).forEach(([id, copy]) => {
    const el = $(id);
    if (el) el.textContent = en ? copy[1] : copy[0];
  });
}

syncDocumentLanguage();
['user-email', 'user-name', 'user-plan', 'user-status'].forEach((id) => protectFromTranslation($(id)));
$('tab-login').onclick = () => tab(true);
$('tab-signup').onclick = () => tab(false);
applyRecoveryCopy();

if (!cfg.enabled || !cfg.supabaseUrl || !cfg.supabasePublishableKey) {
  show($('setup-state'));
  say('');
} else {
  say(tr('正在连接账户服务…', 'Connecting to the account service…'));
  boot();
}

async function boot() {
  let active = true;
  let subscription;
  try {
    const resource = window.OoglexSupabaseResource;
    if (!resource) throw new Error('sdk_unavailable');
    const createClient = await resource.load();
    const urlState = readAuthUrlState();
    let authError = urlState.hasError ? urlState : null;
    let recoveryMode = urlState.recovery;

    const sb = createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, {
      global: { fetch: resource.timedFetch },
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });

    async function render(user) {
      if (!active) return;
      if (!user) {
        show($('guest-state'));
        return;
      }
      let profile = null;
      try {
        const result = await resource.withDeadline(sb
          .from('profiles')
          .select('display_name,plan,status,role')
          .eq('id', user.id)
          .maybeSingle());
        if (!result.error) profile = result.data;
      } catch (_) {}
      if (!active) return;

      const emailEl = $('user-email');
      const nameEl = $('user-name');
      const planEl = $('user-plan');
      const statusEl = $('user-status');
      [emailEl, nameEl, planEl, statusEl].forEach(protectFromTranslation);

      emailEl.textContent = user.email || '—';
      nameEl.textContent = profile?.display_name || user.user_metadata?.display_name || tr('未设置', 'Not set');
      planEl.textContent = profile ? displayMembership(profile.plan, profile.role) : tr('暂无法确认', 'Unavailable');
      statusEl.textContent = profile ? String(profile.status || 'active').toUpperCase() : tr('暂无法确认', 'Unavailable');

      const nameInput = $('name-input');
      if (nameInput) {
        nameInput.value = profile?.display_name || user.user_metadata?.display_name || '';
      }
      show($('user-state'));
    }

    // 昵称是唯一由用户自己控制的公开身份：它决定想法流里显示的名字，也决定
    // 生成头像的首字与配色。列权限只开放了 display_name（plan/status/role 由
    // 服务端管理，客户端改不了），改完由数据库触发器回填历史帖子。
    async function saveDisplayName(event) {
      event.preventDefault();
      const current = await sb.auth.getUser();
      const user = current?.data?.user;
      if (!user) {
        say(tr('登录状态已过期，请重新登录。', 'Your session expired; please sign in again.'), 'error');
        return;
      }
      const button = $('name-save');
      const next = ($('name-input').value || '').trim().slice(0, 40);
      if (button) button.disabled = true;
      const result = await sb
        .from('profiles')
        .update({ display_name: next })
        .eq('id', user.id);
      if (button) button.disabled = false;
      if (result.error) {
        say(friendlyError(result.error), 'error');
        return;
      }
      say(
        next
          ? tr('昵称已更新为 ' + next + '。', 'Nickname updated to ' + next + '.')
          : tr('昵称已清空，想法流里会显示为「匿名用户」。',
               'Nickname cleared; you will appear as Anonymous in the thought feed.'),
        'ok'
      );
      await render(user);
    }

    async function sendRecovery(email) {
      const result = await sb.auth.resetPasswordForEmail(email, {
        redirectTo: cfg.redirectUrl
      });
      if (result.error) {
        say(friendlyError(result.error), 'error');
        return false;
      }
      say(
        tr('如果该邮箱已注册，你会收到一封新的重置邮件；收件箱里没有的话，请看看「垃圾邮件」或「广告 / 推广」文件夹。',
           "If that email is registered, a new reset email will be sent. If it isn't in your inbox, check Spam / Junk or Promotions."),
        'ok'
      );
      return true;
    }

    // Register the listener before reading the initial session so PASSWORD_RECOVERY
    // cannot be missed while Supabase processes the callback URL.
    subscription = sb.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        authError = null;
        recoveryMode = true;
        say('');
        show($('recovery-state'));
        return;
      }
      if (authError || recoveryMode) return;
      if (event === 'SIGNED_OUT') {
        show($('guest-state'));
        return;
      }
      if (session?.user) await render(session.user);
    }).data.subscription;

    const initial = await resource.withDeadline(sb.auth.getSession());
    if (initial.error && !authError) throw initial.error;
    const initialUser = initial.data?.session?.user || null;
    say('');

    if (authError) {
      $('retry-recovery-email').value = initialUser?.email || '';
      show($('recovery-error-state'));
      say(friendlyAuthError(authError), 'error');
    } else if (recoveryMode) {
      show($('recovery-state'));
    } else {
      await render(initialUser);
    }

    $('login-form').onsubmit = async (event) => {
      event.preventDefault();
      say(tr('正在登录…', 'Signing in…'));
      const result = await sb.auth.signInWithPassword({
        email: $('login-email').value.trim(),
        password: $('login-password').value
      });
      if (result.error) return say(friendlyError(result.error), 'error');
      say(tr('登录成功。', 'Signed in.'), 'ok');
      const next = safeNextUrl();
      if (next) location.assign(next);
    };

    $('signup-form').onsubmit = async (event) => {
      event.preventDefault();
      say(tr('正在创建账户…', 'Creating account…'));
      const result = await sb.auth.signUp({
        email: $('signup-email').value.trim(),
        password: $('signup-password').value,
        options: {
          emailRedirectTo: cfg.redirectUrl,
          data: { display_name: $('signup-name').value.trim() }
        }
      });
      if (result.error) return say(friendlyError(result.error), 'error');
      say(
        result.data.session
          ? tr('注册成功并已登录。', 'Account created and signed in.')
          : tr('注册成功，请查收验证邮件；收件箱里没有的话，请看看「垃圾邮件」或「广告 / 推广」文件夹。',
               "Account created. Check your email to confirm it — if it isn't in your inbox, look in Spam / Junk or Promotions."),
        'ok'
      );
      if (result.data.session) {
        const next = safeNextUrl();
        if (next) location.assign(next);
      }
    };

    $('forgot-button').onclick = async () => {
      const email = $('login-email').value.trim();
      if (!email) return say(tr('请先输入邮箱。', 'Enter your email first.'), 'error');
      await sendRecovery(email);
    };

    $('retry-recovery-form').onsubmit = async (event) => {
      event.preventDefault();
      const email = $('retry-recovery-email').value.trim();
      if (!email) return say(tr('请先输入邮箱。', 'Enter your email first.'), 'error');
      await sendRecovery(email);
    };

    $('recovery-form').onsubmit = async (event) => {
      event.preventDefault();
      const password = $('recovery-password').value;
      if (!password || password.length < 6) {
        return say(tr('新密码至少需要 6 位。', 'The new password must be at least 6 characters.'), 'error');
      }
      say(tr('正在更新密码…', 'Updating password…'));
      const result = await sb.auth.updateUser({ password });
      if (result.error) return say(friendlyError(result.error), 'error');
      recoveryMode = false;
      cleanAuthUrl();
      say(tr('密码已更新。', 'Password updated.'), 'ok');
      const current = await sb.auth.getUser();
      await render(current.data.user || null);
    };

    const nameForm = $('name-form');
    if (nameForm) nameForm.onsubmit = saveDisplayName;

    $('logout-button').onclick = async () => {
      await sb.auth.signOut();
      say(tr('已退出。', 'Signed out.'), 'ok');
      tab(true);
    };
  } catch (error) {
    active = false;
    subscription?.unsubscribe();
    show(null);
    say(tr('账户服务暂时无法连接，请检查网络后刷新重试。', 'The account service is unavailable. Check your connection and reload to retry.'), 'error');
  }
}
