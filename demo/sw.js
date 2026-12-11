const BASE = '/Today-public-candidate/spot/';
const PREFIX = 'spot-shell:' + BASE + ':';
const CACHE = PREFIX + '4fd0be9f816a';
const FILES = new Set(["/Today-public-candidate/spot/assets/Analytics-4fd0be9f816a.js","/Today-public-candidate/spot/assets/Analytics-982LXSF5.css","/Today-public-candidate/spot/assets/App-4fd0be9f816a.js","/Today-public-candidate/spot/assets/MapCanvas-4fd0be9f816a.js","/Today-public-candidate/spot/assets/MapCanvas-qvkd0SPb.css","/Today-public-candidate/spot/assets/device-measure-4fd0be9f816a.mjs","/Today-public-candidate/spot/assets/facility-data-4fd0be9f816a.mjs","/Today-public-candidate/spot/assets/imagery-4fd0be9f816a.mjs","/Today-public-candidate/spot/assets/index-4fd0be9f816a.js","/Today-public-candidate/spot/assets/index-pp4rInl1.css","/Today-public-candidate/spot/assets/inter-cyrillic-ext-wght-normal-BOeWTOD4.woff2","/Today-public-candidate/spot/assets/inter-cyrillic-wght-normal-DqGufNeO.woff2","/Today-public-candidate/spot/assets/inter-greek-ext-wght-normal-DlzME5K_.woff2","/Today-public-candidate/spot/assets/inter-greek-wght-normal-CkhJZR-_.woff2","/Today-public-candidate/spot/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","/Today-public-candidate/spot/assets/inter-latin-wght-normal-Dx4kXJAl.woff2","/Today-public-candidate/spot/assets/inter-vietnamese-wght-normal-CBcvBZtf.woff2","/Today-public-candidate/spot/assets/maplibre-gl-worker-B9FtPRkf.mjs","/Today-public-candidate/spot/assets/offline-shell-4fd0be9f816a.mjs","/Today-public-candidate/spot/assets/responsive-4fd0be9f816a.mjs","/Today-public-candidate/spot/assets/spot-map-touch-4fd0be9f816a.mjs","/Today-public-candidate/spot/assets/spot-sheet-4fd0be9f816a.mjs","/Today-public-candidate/spot/assets/spot-touch-4fd0be9f816a.css","/Today-public-candidate/spot/assets/theme-4fd0be9f816a.js","/Today-public-candidate/spot/manifest.webmanifest","/Today-public-candidate/spot/icons/spot-192.png","/Today-public-candidate/spot/icons/spot-512.png","/Today-public-candidate/spot/icons/spot-maskable.png"]);
const pages = new Set([BASE, BASE + 'index.html', BASE + 'analytics/', BASE + 'analytics/index.html']);

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(PREFIX) && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

async function saveVisited(paths) {
  const cache = await caches.open(CACHE);
  await Promise.all([...new Set(paths)].filter(path => FILES.has(path) || pages.has(path))
    .slice(0, 36).map(async path => {
      try {
        if (await cache.match(path)) return;
        const request = new Request(new URL(path, self.location.origin),
          { mode:'same-origin', cache:'only-if-cached' });
        const response = await fetch(request);
        if (response.ok && !response.redirected) await cache.put(path,response);
      } catch {
        // An HTTP cache miss can be filled by the next ordinary page visit.
      }
    }));
}

self.addEventListener('message', event => {
  if (event.data?.type === 'save-visited-shell' && Array.isArray(event.data.paths))
    event.waitUntil(saveVisited(event.data.paths));
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin ||
      !url.pathname.startsWith(BASE)) return;
  const navigation = event.request.mode === 'navigate' && pages.has(url.pathname);
  if (!navigation && !FILES.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (!navigation) {
      const response = await cache.match(url.pathname);
      if (response) return response;
    }
    try {
      const response = await fetch(event.request);
      if (response.ok && !response.redirected) await cache.put(url.pathname,response.clone()).catch(() => {});
      return response;
    } catch (error) {
      const offline = await cache.match(url.pathname);
      if (offline) return offline;
      throw error;
    }
  })());
});
