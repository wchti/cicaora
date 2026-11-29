// Cicaóra offline gyorsítótár. Új verziónál növeld a VERSION értékét.
const VERSION = 'kakistopper-v10';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'sounds/meow1.mp3',
  'sounds/meow2.mp3',
  'sounds/meow3.mp3',
  'sounds/meow4.mp3',
  'sounds/purr.mp3',
  'img/papir.jpg',
  'img/cica/f1.jpg',
  'img/cica/f2.jpg',
  'img/cica/f3.jpg',
  'img/cica/f4.jpg',
  'img/cica/f5.jpg',
  'img/cica/f6.jpg',
  'img/cica/f7.jpg',
  'img/cica/f8.jpg',
  'img/cica/f9.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Az oldal: előbb hálózat (hogy a frissítés megjöjjön), offline esetén a tárolt példány.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        // csak a kezdőlapot tesszük el offline használatra, és csak ha sikerült betölteni
        const isHome = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
        if (res.ok && isHome) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put('index.html', copy));
        }
        return res;
      }).catch(() => caches.match(url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') ? 'index.html' : req))
    );
    return;
  }
  // Minden más (hangok, ikonok, betűtípusok): előbb a tár, különben hálózat, és eltesszük.
  const cacheable = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!cacheable) return;
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req, copy));
      }
      return res;
    }))
  );
});
