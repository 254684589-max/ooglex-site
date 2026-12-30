// Public CC0 library packs only. Never preload the whole library.
export function createPackLoader(load, limit = 2) {
  const ready = new Map(), pending = new Map(), queue = [];
  let active = 0;
  const pump = () => {
    while (active < limit && queue.length) {
      const {key, resolve, reject} = queue.shift();
      active++;
      const finish = () => { pending.delete(key); active--; pump(); };
      Promise.resolve().then(() => load(key)).then(value => {
        ready.set(key, value);
        finish();
        resolve(value);
      }, error => {
        finish();
        reject(error);
      });
    }
  };
  return key => {
    if (ready.has(key)) return Promise.resolve(ready.get(key));
    if (pending.has(key)) return pending.get(key);
    const result = new Promise((resolve, reject) => queue.push({key, resolve, reject}));
    pending.set(key, result);
    pump();
    return result;
  };
}

// Abort only when no bytes arrive for the idle interval, not a fixed total download time.
export async function fetchPack(url, {idleMs = 30000, fetcher = fetch} = {}) {
  const controller = new AbortController();
  let timeout, reader;
  const arm = () => {
    clearTimeout(timeout);
    timeout = setTimeout(() => controller.abort(), idleMs);
  };
  try {
    arm();
    const response = await fetcher(url, {signal: controller.signal, cache: 'default'});
    if (!response.ok) throw Error('HTTP '+response.status);
    if (!response.body) return await response.arrayBuffer();
    reader = response.body.getReader();
    const chunks = [];
    while (true) {
      arm();
      const {done, value} = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    return await new Blob(chunks).arrayBuffer();
  } catch (error) {
    if (reader) void reader.cancel().catch(() => {});
    if (controller.signal.aborted) throw Error('连续 '+(idleMs/1000)+' 秒没有收到资源，请点击动作重试');
    throw error;
  } finally {
    clearTimeout(timeout);
    if (reader) reader.releaseLock();
  }
}
