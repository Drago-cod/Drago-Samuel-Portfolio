const CACHE_NAME = 'drago-portfolio-v13';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=13',
  './theme-init.js?v=13',
  './sfx.js?v=13',
  './fx.js?v=13',
  './app.js?v=13',
  './manifest.webmanifest',
  './img/portrait-hero.webp',
  './img/portrait-hero.jpg',
  './img/cyber-alter-ego.webp',
  './img/cyber-alter-ego.jpg',
  './img/about-workstation.webp',
  './img/about-workstation.jpg',
  './img/skills-workstation.webp',
  './img/skills-workstation.jpg',
  './img/avatar.webp',
  './img/favicon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML, CSS, and JS so updates ALWAYS show immediately when online
  const isCodeOrDoc =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js');

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  // Stale-while-revalidate for optimized images & manifest
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
