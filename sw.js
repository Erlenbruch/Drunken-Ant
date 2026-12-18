// Service Worker: hält alle Dateien auf dem Handy bereit, damit das Spiel auch ohne Internet startet.
const CACHE = 'drunken-ant-c1633a07df';
const FILES = ["./", "index.html", "manifest.webmanifest", "lib/peerjs.min.js", "lib/jsQR.js", "lib/qrcode.js", "fonts/da-cooper.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/maskable-512.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Erst aus dem Speicher (schnell, offline), im Hintergrund nach einer neuen Version schauen
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, {ignoreSearch: true}) || (req.mode === 'navigate' ? await c.match('index.html') : null);
    const net = fetch(req).then(res => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || new Response('Offline', {status: 503});
  }));
});
