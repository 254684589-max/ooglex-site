(function () {
  "use strict";

  var PROJECT_REF = "nwthqkpkvbtilafqpjlf";
  var STORAGE_KEY = "sb-" + PROJECT_REF + "-auth-token";
  var DEFAULT_API_BASE = "https://pro-api.ooglex.com";
  // 会员 API 使用 Ooglex 自有域名的 Cloudflare Worker，避免浏览器直接依赖 workers.dev。
  // 仍保留超时保护：任何网络异常都只能降级为预览，不能把原版页面卡死。
  var REQUEST_TIMEOUT_MS = 7000;

  function apiBase() {
    var meta = document.querySelector('meta[name="ooglex-pro-api"]');
    var value = meta && meta.getAttribute("content");
    return (value || window.OOGLEX_PRO_API || DEFAULT_API_BASE).replace(/\/$/, "");
  }

  function session() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && parsed.access_token ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  // token 临近过期时先经 auth-session.js 续期，避免已登录用户被 Worker 当成访客。
  async function authHeaders() {
    var token = "";
    if (window.OoglexAuthSession) {
      try { token = await window.OoglexAuthSession.getAccessToken(); } catch (_) { token = ""; }
    }
    if (!token) {
      var s = session();
      token = s && s.access_token ? String(s.access_token) : "";
    }
    return token ? { Authorization: "Bearer " + token } : {};
  }

  function networkError(code, cause) {
    var error = new Error(code);
    error.status = 0;
    if (cause) error.cause = cause;
    return error;
  }

  function abortGuard(ms) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var expired = false;
    var timer;
    var timeout = new Promise(function (_, reject) {
      timer = setTimeout(function () {
        expired = true;
        if (ctrl) { try { ctrl.abort(); } catch (_) {} }
        reject(networkError("network_timeout"));
      }, ms);
    });
    return {
      signal: ctrl ? ctrl.signal : undefined, timeout: timeout,
      expired: function () { return expired; },
      clear: function () { clearTimeout(timer); }
    };
  }

  async function request(path, options) {
    var opts = Object.assign({ method: "GET", cache: "no-store" }, options || {});
    var guard = opts.signal ? null : abortGuard(REQUEST_TIMEOUT_MS);

    // The deadline covers token lookup/refresh, response headers AND JSON body.
    // If a refresh finishes after the deadline, never dispatch the late request.
    async function perform() {
      opts.headers = Object.assign({ Accept: "application/json" }, await authHeaders(), opts.headers || {});
      if (guard && guard.expired()) throw networkError("network_timeout");
      if (guard && guard.signal) opts.signal = guard.signal;

      var res;
      try {
        res = await fetch(apiBase() + path, opts);
      } catch (e) {
        throw networkError((guard && guard.expired()) || (e && e.name === "AbortError") ? "network_timeout" : "network_error", e);
      }

      var body = null;
      try {
        body = await res.json();
      } catch (e) {
        if ((guard && guard.expired()) || (opts.signal && opts.signal.aborted)) throw networkError("network_timeout", e);
      }
      if (!res.ok) {
        var err = new Error(body && body.error ? body.error : ("HTTP " + res.status));
        err.status = res.status;
        err.body = body;
        throw err;
      }
      return body;
    }

    try {
      return await (guard ? Promise.race([perform(), guard.timeout]) : perform());
    } finally {
      if (guard) guard.clear();
    }
  }

  async function getAccess(product) {
    return request("/v1/access?product=" + encodeURIComponent(product));
  }

  async function getData(product, mode) {
    return request("/v1/data/" + encodeURIComponent(product) + "?mode=" + encodeURIComponent(mode || "preview"));
  }

  window.OoglexPro = Object.freeze({
    products: Object.freeze({
      supplyChain: "supply_chain",
      macroRisk: "macro_risk",
      billionaires: "billionaires",
      financeColumn: "finance_column"
    }),
    requestTimeoutMs: REQUEST_TIMEOUT_MS,
    getSession: session,
    getAccess: getAccess,
    getData: getData
  });
})();
