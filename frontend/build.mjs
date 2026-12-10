import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const release = 'c2464d550f3a1f11a6b47aff459f535015fe76c5';
const fromRelease = path => execFileSync('git', ['show', `${release}:${path}`], {
  cwd, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024,
});
const source = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const files = ['app.recovered.mjs', 'map-canvas.recovered.mjs', 'map-touch.mjs', 'sheet.mjs', 'touch.css'];
const hash = createHash('sha256').update(files.map(source).join('\0')).update(source('build.mjs'))
  .digest('hex').slice(0, 12);
const css = `spot-touch-${hash}.css`;
const gesture = `spot-map-touch-${hash}.mjs`;
const sheet = `spot-sheet-${hash}.mjs`;
const entries = {
  'index-C1x8ESp8.js': `index-${hash}.js`,
  'App-CbkMoOKh.js': `App-${hash}.js`,
  'MapCanvas-Cj6T0XT-.js': `MapCanvas-${hash}.js`,
  'Analytics-SVK_lQ3_.js': `Analytics-${hash}.js`,
  'theme-Bsi6AH7Y.js': `theme-${hash}.js`,
};
const assetsDir = 'demo/assets/';
const names = Object.entries(entries);
for (const file of readdirSync(new URL('../' + assetsDir, import.meta.url))) {
  if (/^(?:index|App|MapCanvas|Analytics|theme|spot-map-touch|spot-sheet|spot-touch)-[a-f0-9]{12}\.(?:m?js|css)$/.test(file))
    rmSync(new URL('../' + assetsDir + file, import.meta.url));
}
const substitute = text => names.reduce((body, [old, next]) => body.replaceAll(old, next), text);
const write = (path, body) => writeFileSync(new URL(`../${path}`, import.meta.url), body);
const originalMap = fromRelease(assetsDir + 'MapCanvas-Cj6T0XT-.js');
const boundary = originalMap.indexOf('var JO=');
if (boundary < 1000000 || originalMap.indexOf('var JO=', boundary + 1) !== -1)
  throw new Error('Unable to locate the MapLibre vendor boundary');
const bodies = {
  'App-CbkMoOKh.js': source(files[0]).replace('./sheet.mjs', './' + sheet),
  'MapCanvas-Cj6T0XT-.js': originalMap.slice(0, boundary) + '\n' +
    source(files[1]).replace('./map-touch.mjs', './' + gesture),
};
for (const [old, next] of names) {
  write(assetsDir + next, substitute(bodies[old] ?? fromRelease(assetsDir + old)));
  rmSync(new URL('../' + assetsDir + old, import.meta.url), { force: true });
}
write(assetsDir + css, source('touch.css'));
write(assetsDir + gesture, source('map-touch.mjs'));
write(assetsDir + sheet, source('sheet.mjs'));

const base = '/Today-public-candidate/spot/';
write('demo/index.html', substitute(fromRelease('demo/index.html')).replace(
  '  </head>', `    <link rel="stylesheet" href="${base}assets/${css}" />\n  </head>`,
));
write('demo/analytics/index.html', substitute(fromRelease('demo/analytics/index.html')));
write('demo/sw.js', substitute(fromRelease('demo/sw.js'))
  .replace('51f4f6c6422f', hash)
  .replace('cache.addAll(FILES)', "cache.addAll(FILES.map(path => new Request(path, { cache: 'reload' })))")
  .replace('const FILES = [', 'const FILES = [' +
    [css, gesture, sheet].map(file => JSON.stringify(base + 'assets/' + file) + ',').join(''))
  // Keep the previous worker alive until all clients of its version are closed.
  .replace('fetch(event.request).catch(() => caches.open(CACHE).then(cache => cache.match(BASE + \'index.html\')))',
    'fetch(event.request, { cache: \'no-cache\' }).catch(() => caches.open(CACHE).then(cache => cache.match(url.pathname).then(response => response || cache.match(BASE + \'index.html\'))))')
);
console.log(`Spot release ${hash}`);
