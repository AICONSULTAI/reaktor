// Netz zuerst, Zwischenspeicher als Reserve: immer aktuell, läuft aber auch ohne Empfang.
const LAGER = 'reaktor';
const DATEIEN = ['./', 'style.css', 'manifest.webmanifest', 'js/main.js', 'js/spiele.js', 'js/zeichnen.js', 'js/labyrinth.js', 'js/hauptstaedte.js', 'js/ton.js', 'js/zufall.js', 'js/figuren.js', 'js/becken.js', 'js/netz.js', 'lib/peerjs.min.js', 'lib/qrcode.mjs',
  'fonts/b612-latin-400-normal.woff2', 'fonts/b612-latin-700-normal.woff2', 'fonts/bagel-fat-one-latin-400-normal.woff2', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(LAGER).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const k = r.clone(); caches.open(LAGER).then((c) => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
