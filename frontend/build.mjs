import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';

const source = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const legacy = file => source('legacy/' + file.replace(/^demo\//, ''));
const legacyFiles = [
  'index.html', 'analytics/index.html', 'assets/index-C1x8ESp8.js',
  'assets/Analytics-SVK_lQ3_.js', 'assets/theme-Bsi6AH7Y.js',
  'assets/maplibre-runtime.js',
];
const extras = ['facility-data.mjs', 'imagery.mjs', 'offline-shell.mjs', 'responsive.mjs', 'device-measure.mjs'];
const files = ['app.recovered.mjs', 'map-canvas.recovered.mjs', 'map-touch.mjs', 'sheet.mjs', 'touch.css',
  ...extras, 'service-worker.mjs'];
const snapshot = source('../demo/openstreetmap-tokyo-station.json');
const tokyo = JSON.parse(snapshot);
const hash = createHash('sha256').update(files.map(source).join('\0')).update(legacyFiles.map(legacy).join('\0')).update(source('build.mjs')).update(snapshot)
  .digest('hex').slice(0, 12);
const css = `spot-touch-${hash}.css`;
const gesture = `spot-map-touch-${hash}.mjs`;
const sheet = `spot-sheet-${hash}.mjs`;
const modules = Object.fromEntries(extras.map(name => [name, `${name.slice(0, -4)}-${hash}.mjs`]));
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
  if (/^(?:index|App|MapCanvas|Analytics|theme|spot-map-touch|spot-sheet|spot-touch|facility-data|imagery|offline-shell|responsive|device-measure)-[a-f0-9]{12}\.(?:m?js|css)$/.test(file))
    rmSync(new URL('../' + assetsDir + file, import.meta.url));
}
const substitute = text => [...names, ...Object.entries(modules)].reduce(
  (body, [old, next]) => body.replaceAll(old, next), text);
const write = (path, body) => writeFileSync(new URL(`../${path}`, import.meta.url), body);
const bodies = {
  'App-CbkMoOKh.js': source(files[0]).replace('./sheet.mjs', './' + sheet)
    .replace('__TOKYO_DATE__', tokyo.osm3s.timestamp_osm_base.slice(0, 10))
    .replace("'__TOKYO_ELEMENTS__'", () => JSON.stringify(JSON.stringify(tokyo.elements))),
  'MapCanvas-Cj6T0XT-.js': legacy('assets/maplibre-runtime.js') + '\n' +
    source(files[1]).replace('./map-touch.mjs', './' + gesture),
};
for (const [old, next] of names) {
  write(assetsDir + next, substitute(bodies[old] ?? legacy(assetsDir + old)));
  rmSync(new URL('../' + assetsDir + old, import.meta.url), { force: true });
}
write(assetsDir + css, source('touch.css'));
write(assetsDir + gesture, source('map-touch.mjs'));
write(assetsDir + sheet, source('sheet.mjs'));
for (const [name, target] of Object.entries(modules)) write(assetsDir + target, source(name));

const base = '/Today-public-candidate/spot/';
const dependencies = [sheet, modules['responsive.mjs'], modules['facility-data.mjs'],
  modules['offline-shell.mjs'], gesture, modules['imagery.mjs']];
const preload = dependencies.map(file =>
  `    <link rel="modulepreload" href="${base}assets/${file}" crossorigin />`).join('\n');
write('demo/index.html', substitute(legacy('demo/index.html')).replace(
  '  </head>', `    <link rel="stylesheet" href="${base}assets/${css}" />
    <link rel="preload" as="fetch" href="${base}data/start.json" crossorigin fetchpriority="high" />
    <link rel="modulepreload" href="${base}assets/${entries['App-CbkMoOKh.js']}" crossorigin />
    <link rel="modulepreload" href="${base}assets/${entries['theme-Bsi6AH7Y.js']}" crossorigin />
${preload}
  </head>`,
));
write('demo/analytics/index.html', substitute(legacy('demo/analytics/index.html')));
const shellPaths = [
  ...readdirSync(new URL('../' + assetsDir, import.meta.url)).map(name => base + 'assets/' + name),
  ...['manifest.webmanifest','icons/spot-192.png','icons/spot-512.png','icons/spot-maskable.png']
    .map(name => base + name),
];
write('demo/sw.js', source('service-worker.mjs')
  .replace('__SPOT_BASE__', base).replace('__SPOT_HASH__', hash)
  .replace('__SPOT_FILES__', JSON.stringify(shellPaths)));
console.log(`Spot release ${hash}`);
