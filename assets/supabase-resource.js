/* OOGLEX: same-origin, version-pinned Supabase SDK for account and ideas only. */
(function () {
  "use strict";
  if (window.OoglexSupabaseResource) return;
  const SDK_URL = "/assets/vendor/supabase-2.121.0/supabase.js";
  const SDK_TIMEOUT_MS = 8000;
  const FETCH_TIMEOUT_MS = 8000;
  const INIT_TIMEOUT_MS = 12000;
  let sdkPromise = null;

  function timeoutError() {
    const error = new Error("network_timeout");
    error.name = "TimeoutError";
    return error;
  }

  function withDeadline(promise, ms = INIT_TIMEOUT_MS) {
    let timer;
    const limit = new Promise((_, reject) => {
      timer = setTimeout(() => reject(timeoutError()), ms);
    });
    return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
  }

  // Do not import esm.sh or fall back to another third-party CDN. Load only
  // on pages that actually need Supabase and deduplicate within each page.
  function load() {
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SDK_URL;
      script.async = true;
      script.integrity = "sha256-TsO36HseQcOxHmL/OloGa7jzXMGKnwbql+A+1YlSt4I=";
      const timer = setTimeout(() => finish(timeoutError()), SDK_TIMEOUT_MS);
      function finish(error) {
        clearTimeout(timer);
        script.onload = script.onerror = null;
        if (error) {
          script.remove();
          reject(error);
        } else {
          const sdk = window.supabase;
          if (!sdk || typeof sdk.createClient !== "function") {
            script.remove();
            reject(new Error("sdk_unavailable"));
          } else resolve(sdk.createClient);
        }
      }
      script.onload = () => finish(null);
      script.onerror = () => finish(new Error("sdk_unavailable"));
      document.head.appendChild(script);
    }).catch(error => {
      sdkPromise = null;
      throw error;
    });
    return sdkPromise;
  }

  // Bound each Supabase API request, including body consumption. Keep the
  // deadline signal alive after response headers; do not retry mutations.
  // Preserve the caller's AbortSignal rather than replacing its cancellation.
  function timedFetch(input, init = {}) {
    const controller = new AbortController();
    const caller = init.signal || (typeof Request !== "undefined" && input instanceof Request ? input.signal : null);
    const onAbort = () => controller.abort(caller.reason);
    if (caller?.aborted) onAbort();
    else caller?.addEventListener("abort", onAbort, { once: true });
    const timer = setTimeout(() => {
      controller.abort(timeoutError());
      caller?.removeEventListener("abort", onAbort);
    }, FETCH_TIMEOUT_MS);
    // On a header/network error, release the timer immediately. Successful
    // headers are not the end of the body, so the timer must remain active.
    return Promise.resolve().then(() => window.fetch(input, { ...init, signal: controller.signal })).catch(error => {
      clearTimeout(timer);
      caller?.removeEventListener("abort", onAbort);
      throw error;
    });
  }

  window.OoglexSupabaseResource = Object.freeze({ load, timedFetch, withDeadline });
})();
