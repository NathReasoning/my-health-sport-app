/* My Health Sport — service worker (offline support) */
const CACHE = 'mhs-v6.2.1';
const ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './styles.css',
  './js/i18n.js',
  './js/data.js',
  './js/sfx.js',
  './js/icons.js',
  './js/recovery.js',
  './js/bonus.js',
  './js/units.js',
  './js/science.js',
  './js/badges.js',
  './js/native.js',
  './js/spark-ai.js',
  './js/store.js',
  './js/voice.js',
  './js/share.js',
  './js/figure.js',
  './js/anatomy.js',
  './js/extra.js',
  './js/music.js',
  './js/spark.js',
  './js/programs.js',
  './js/app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for same-origin app files (instant updates when online, full offline fallback); stale-while-revalidate for fonts
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })))
    );
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          const net = fetch(req).then((res) => {
            if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          }).catch(() => hit);
          return hit || net;
        })
      )
    );
  }
});
