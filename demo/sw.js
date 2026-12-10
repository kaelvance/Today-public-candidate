const BASE = "/Today-public-candidate/spot/";
            const CACHE_PREFIX = 'spot-shell:' + BASE + ':';
            const CACHE = CACHE_PREFIX + '7fd4cdc8d88e';
            const FILES = ["/Today-public-candidate/spot/assets/spot-touch-7fd4cdc8d88e.css","/Today-public-candidate/spot/assets/spot-map-touch-7fd4cdc8d88e.mjs","/Today-public-candidate/spot/assets/spot-sheet-7fd4cdc8d88e.mjs","/Today-public-candidate/spot/","/Today-public-candidate/spot/index.html","/Today-public-candidate/spot/analytics/","/Today-public-candidate/spot/manifest.webmanifest","/Today-public-candidate/spot/icons/spot-192.png","/Today-public-candidate/spot/icons/spot-512.png","/Today-public-candidate/spot/icons/spot-maskable.png","/Today-public-candidate/spot/assets/Analytics-982LXSF5.css","/Today-public-candidate/spot/assets/Analytics-7fd4cdc8d88e.js","/Today-public-candidate/spot/assets/App-7fd4cdc8d88e.js","/Today-public-candidate/spot/assets/MapCanvas-7fd4cdc8d88e.js","/Today-public-candidate/spot/assets/MapCanvas-qvkd0SPb.css","/Today-public-candidate/spot/assets/index-7fd4cdc8d88e.js","/Today-public-candidate/spot/assets/index-pp4rInl1.css","/Today-public-candidate/spot/assets/inter-cyrillic-ext-wght-normal-BOeWTOD4.woff2","/Today-public-candidate/spot/assets/inter-cyrillic-wght-normal-DqGufNeO.woff2","/Today-public-candidate/spot/assets/inter-greek-ext-wght-normal-DlzME5K_.woff2","/Today-public-candidate/spot/assets/inter-greek-wght-normal-CkhJZR-_.woff2","/Today-public-candidate/spot/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","/Today-public-candidate/spot/assets/inter-latin-wght-normal-Dx4kXJAl.woff2","/Today-public-candidate/spot/assets/inter-vietnamese-wght-normal-CBcvBZtf.woff2","/Today-public-candidate/spot/assets/maplibre-gl-worker-B9FtPRkf.mjs","/Today-public-candidate/spot/assets/theme-7fd4cdc8d88e.js"];
            const NEEDS_ONLINE_AUTH = false;
            self.addEventListener('install', event => {
              event.waitUntil(NEEDS_ONLINE_AUTH ? self.skipWaiting() : caches.open(CACHE).then(cache => cache.addAll(FILES)));
            });
            self.addEventListener('activate', event => {
              event.waitUntil(caches.keys().then(keys => Promise.all(keys
                .filter(key => key.startsWith(CACHE_PREFIX) && (NEEDS_ONLINE_AUTH || key !== CACHE))
                .map(key => caches.delete(key)))).then(() => self.clients.claim()));
            });
            self.addEventListener('fetch', event => {
              const url = new URL(event.request.url);
              if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
              if (NEEDS_ONLINE_AUTH) {
                // A private host can require a fresh access check on navigation.
                if (event.request.mode === 'navigate') {
                  event.respondWith(fetch(event.request, { cache: 'no-store' }).catch(() => new Response(
                    '<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Spot</title><p>Spotを開くには接続してアクセスを確認してください。</p></html>',
                    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
                  )));
                }
                return;
              }
              if (event.request.mode === 'navigate') {
                event.respondWith(fetch(event.request).catch(() => caches.open(CACHE).then(cache => cache.match(url.pathname).then(response => response || cache.match(BASE + 'index.html')))));
              } else if (FILES.includes(url.pathname)) {
                event.respondWith(caches.open(CACHE).then(cache => cache.match(url.pathname)).then(response => response || fetch(event.request)));
              }
            });
