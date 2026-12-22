// Prüfstand: hält die App offline verfügbar. Neue Version = neuer Cache-Name.
const CACHE = 'pruefstand-5b71371d2e';
const DATEIEN = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "style.css", "fragen.js", "rechnen.js", "formeln.js", "wissen.js", "figuren.js", "haus.js", "speicher.js", "app.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Erst aus dem Speicher, sonst aus dem Netz. Die Startseite holt sich im Hintergrund die neueste Fassung.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(treffer => {
    const netz = fetch(e.request).then(r => { if (r.ok && e.request.mode === 'navigate') caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; });
    return treffer || netz.catch(() => caches.match('index.html'));
  }));
});
