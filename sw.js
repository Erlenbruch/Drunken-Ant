// Service Worker: hält alle Dateien auf dem Handy bereit, damit das Spiel auch ohne Internet startet.
// Mit Internet wird das Spiel selbst (index.html) immer frisch geholt – so kommt jede neue Version sofort an.
const CACHE = 'drunken-ant-8296a3c2fe';
const FILES = ["./", "index.html", "manifest.webmanifest", "peerjs.min.js", "jsQR.js", "qrcode.js", "da-cooper.woff2", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "maskable-512.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('da-lan.json') || url.pathname.includes('/peerjs')) return;   // Laptop-Kneipe: immer live fragen
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  e.respondWith(caches.open(CACHE).then(async c => {
    if (isPage) {   // erst frisch aus dem Netz (max. 4 s), sonst gespeicherte Version
      try {
        const res = await timeout(fetch(req.url.split('#')[0], {cache: 'no-cache'}), 4000);
        if (res && res.ok) { c.put('index.html', res.clone()); return res; }
      } catch (err) { /* offline */ }
      return (await c.match('index.html')) || new Response('Offline', {status: 503});
    }
    const hit = await c.match(req, {ignoreSearch: true});
    if (hit) return hit;
    const res = await fetch(req).catch(() => null);
    if (res && res.ok) c.put(req, res.clone());
    return res || new Response('Offline', {status: 503});
  }));
});
