/* Take a Moment — offline layer.
   A deliberately small, honest service worker: no build tools, no libraries.
   - the app shell (index + fixed public assets) is ready offline from the first visit;
   - hashed JS/CSS/fonts cache forever (they cannot change without a new name);
   - pages visited run network-first (fresh when possible, saved when dark);
   - large media caches best-effort under a size guard;
   navigation falls back to the saved shell, so lessons, rooms and cards still open
   with no signal. Clearing site data — or the switch on the /offline page — empties it. */

const VERSION = 'tam-offline-v2.10';
const SHELL = './';
const CORE = ['./', './index.html', './favicon.svg', './manifest.webmanifest', './icons/tam-192.png', './icons/tam-512.png'];
const MAX_CACHE_BYTES = 24 * 1024 * 1024;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then(async (c) => { try { await c.addAll(CORE) } catch (err) { /* retry is fine */ } })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function cacheableSize(response) {
  try {
    const size = Number(response.headers.get('content-length') || 0);
    return size <= MAX_CACHE_BYTES;
  } catch (err) { return false }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url
  try { url = new URL(req.url) } catch (err) { return }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(SHELL, copy).catch(() => {}));
        return res;
      }).catch(async () => {
        const c = await caches.open(VERSION);
        return (await c.match(req)) || (await c.match('./index.html')) || (await c.match('./'))
      })
    );
    return;
  }

  if (url.pathname.includes('/assets/')) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy).catch(() => {}));
        return res;
      }))
    );
    return;
  }

  e.respondWith(
    fetch(req).then(async (res) => {
      if (await cacheableSize(res)) {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy).catch(() => {}));
      }
      return res;
    }).catch(async () => (await caches.match(req)) || Response.error())
  );
});

// the /offline page asks how much is saved on this device
self.addEventListener('message', (e) => {
  if (!e.data || e.data.type !== 'tam-storage') return;
  caches.open(VERSION).then(async (c) => {
    const keys = await c.keys();
    let bytes = 0;
    for (const k of keys) { const r = await c.match(k); const b = r && await r.blob(); bytes += b ? b.size : 0 }
    e.source.postMessage({ type: 'tam-storage', items: keys.length, bytes });
  });
});
