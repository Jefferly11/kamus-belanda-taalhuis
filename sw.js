const CACHE_NAME = 'taalhuis-nl-v16';
const FONT_CACHE = 'taalhuis-fonts-v1';
const TTS_CACHE = 'taalhuis-tts-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './data.js',
  './offline-tts.js',
  './pelafalan.js',
  './mascot.js',
  './belajar.js',
  './ngobrol.js',
  './latihan.js',
  './ujian.js'
];

const VOCAB_COUNT = 48;
const VOCAB_ASSETS = Array.from({ length: VOCAB_COUNT }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return `./kata-${num}.js`;
});

const ALL_ASSETS = [...CORE_ASSETS, ...VOCAB_ASSETS];

async function notifyClients(payload) {
  try {
    const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
    for (const client of clients) {
      client.postMessage(payload);
    }
  } catch (e) {}
}

async function cacheAssetList(cache, assets, forceReload) {
  let cached = 0;
  const total = assets.length;
  const batchSize = 8;

  for (let i = 0; i < total; i += batchSize) {
    const batch = assets.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async url => {
        if (!forceReload) {
          const existing = await cache.match(url, { ignoreSearch: true });
          if (existing) {
            cached++;
            return;
          }
        }
        const req = new Request(url, { cache: forceReload ? 'reload' : 'default' });
        const res = await fetch(req);
        if (!res || !res.ok || res.type !== 'basic') {
          throw new Error(`Failed to cache ${url}: ${res ? res.status : 'no response'}`);
        }
        await cache.put(url, res);
        cached++;
      })
    );
    await notifyClients({
      type: 'OFFLINE_PROGRESS',
      cached,
      total,
      ready: cached === total,
      version: CACHE_NAME
    });
  }
  return { cached, total };
}

async function countCachedAssets() {
  const cache = await caches.open(CACHE_NAME);
  let cached = 0;
  for (const url of ALL_ASSETS) {
    const match = await cache.match(url, { ignoreSearch: true });
    if (match) cached++;
  }
  return {
    cached,
    total: ALL_ASSETS.length,
    ready: cached === ALL_ASSETS.length,
    version: CACHE_NAME
  };
}

function fetchWithTimeout(request, timeoutMs) {
  return new Promise((resolve, reject) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => {
      if (controller) controller.abort();
      reject(new Error('network_timeout'));
    }, timeoutMs);

    fetch(request, controller ? { signal: controller.signal } : undefined)
      .then(res => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch(err => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener('install', e => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cacheAssetList(cache, ALL_ASSETS, true);
      await notifyClients({
        type: 'OFFLINE_READY',
        cached: ALL_ASSETS.length,
        total: ALL_ASSETS.length,
        ready: true,
        version: CACHE_NAME
      });
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(k => k !== CACHE_NAME && k !== FONT_CACHE && k !== TTS_CACHE)
          .map(k => caches.delete(k))
      );
      await self.clients.claim();
      const status = await countCachedAssets();
      await notifyClients({ type: 'OFFLINE_STATUS', ...status });
    })()
  );
});

self.addEventListener('message', e => {
  const data = e.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (data.type === 'GET_OFFLINE_STATUS') {
    e.waitUntil(
      countCachedAssets().then(status => notifyClients({ type: 'OFFLINE_STATUS', ...status }))
    );
    return;
  }
  if (data.type === 'ENSURE_OFFLINE_CACHE') {
    e.waitUntil(
      (async () => {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cacheAssetList(cache, ALL_ASSETS, false);
          const status = await countCachedAssets();
          await notifyClients({ type: 'OFFLINE_STATUS', ...status, manualDone: true });
        } catch (err) {
          const status = await countCachedAssets();
          await notifyClients({
            type: 'OFFLINE_STATUS',
            ...status,
            error: 'Tidak dapat mengunduh berkas saat offline.'
          });
        }
      })()
    );
  }
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // Cache Google Fonts stylesheets & font files for offline typography
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    e.respondWith(
      (async () => {
        const cache = await caches.open(FONT_CACHE);
        const cached = await cache.match(e.request);
        if (cached) {
          if (url.origin === 'https://fonts.googleapis.com' && self.navigator?.onLine !== false) {
            fetchWithTimeout(e.request, 2500)
              .then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(e.request, res.clone()); })
              .catch(() => {});
          }
          return cached;
        }
        try {
          const res = await fetchWithTimeout(e.request, 3000);
          if (res && (res.ok || res.type === 'opaque')) {
            await cache.put(e.request, res.clone());
          }
          return res;
        } catch (err) {
          if (url.origin === 'https://fonts.googleapis.com') {
            return new Response('', { status: 200, headers: { 'Content-Type': 'text/css; charset=utf-8' } });
          }
          return new Response('', { status: 504, statusText: 'Offline' });
        }
      })()
    );
    return;
  }

  // Only intercept same-origin app requests
  if (url.origin !== self.location.origin) return;

  // Navigation requests: serve cached app shell immediately when offline or slow/no-quota
  if (e.request.mode === 'navigate') {
    e.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const fallback = (await cache.match('./index.html')) || (await cache.match('./'));

        if (self.navigator && self.navigator.onLine === false && fallback) {
          return fallback;
        }

        try {
          const res = await fetchWithTimeout(e.request, 2200);
          if (res && res.ok && res.type === 'basic') {
            cache.put('./index.html', res.clone());
            return res;
          }
          if (fallback) return fallback;
          return res;
        } catch (err) {
          if (fallback) return fallback;
          return new Response('Taalhuis sedang offline. Buka sekali saat terhubung internet agar tersimpan di perangkat.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        }
      })()
    );
    return;
  }

  // Static app & dictionary assets: Cache-First (0ms, hemat kuota, 100% offline)
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(e.request, { ignoreSearch: true });
      if (cached) return cached;

      try {
        const res = await fetchWithTimeout(e.request, 4000);
        if (res && res.ok && res.type === 'basic') {
          cache.put(e.request, res.clone());
        }
        return res;
      } catch (err) {
        return new Response('', { status: 503, statusText: 'Offline' });
      }
    })()
  );
});
