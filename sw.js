// Pencil Box service worker: lets phones install the site as an app and keeps visited pages working offline.
// Pages: always try the network first (so updates show at once), fall back to the saved copy when offline.
// Scripts, icons and fonts: their names change whenever they change, so a saved copy is served straight away.
// Only this site's own files are saved. Nothing you put into a tool is ever cached or sent anywhere.
const CACHE = 'pb-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // analytics and other sites: untouched

  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) (await caches.open(CACHE)).put(req, res.clone());
        return res;
      } catch {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match(new URL('index.html', self.registration.scope).href)) || Response.error();
      }
    })());
    return;
  }

  if (/\/(assets|icons|fonts|vendor|app)\//.test(url.pathname) || url.pathname.endsWith('search.json')) {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      const net = fetch(req).then(async (res) => { if (res.ok) (await caches.open(CACHE)).put(req, res.clone()); return res; }).catch(() => hit);
      return url.pathname.endsWith('search.json') ? (await net.catch(() => hit)) || hit : hit || net;
    })());
  }
});
