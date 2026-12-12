import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright-core';
import { gzipSync } from 'node:zlib';
import { readdir, readFile } from 'node:fs/promises';

const url = process.env.SPOT_URL;
assert(url, 'Set SPOT_URL');
const lightFixture = process.env.SPOT_PERF_FIXTURE === '1';
const assetRoot = new URL('../demo/assets/', import.meta.url);
const releaseFiles = (await readdir(assetRoot)).filter(name =>
  /^(App|index|MapCanvas|theme|imagery|spot-|maplibre-gl-worker|offline-shell|facility-data|responsive)/.test(name)
  && /\.(m?js|css)$/.test(name));
let footprint = 0;
for (const name of releaseFiles)
  footprint += gzipSync(await readFile(new URL(name, assetRoot))).byteLength;
assert(footprint <= 645_000, `Map and app gzip budget exceeded: ${footprint}`);

const browser = await chromium.launch({executablePath:process.env.SPOT_CHROMIUM_EXEC,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try {
  const context=await browser.newContext({...devices['iPhone 14'],deviceScaleFactor:1,
    serviceWorkers:'allow',reducedMotion:'reduce'});
  // Deterministic transport fixtures for third-party map providers, never published.
  const emptyImage=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLttAAAAABJRU5ErkJggg==','base64');
  await context.route('https://tiles.openfreemap.org/**',route=>{
    if(route.request().url().endsWith('/planet')) return route.fulfill({json:{tiles:['https://tiles.openfreemap.org/test/{z}/{x}/{y}.pbf'],minzoom:0,maxzoom:14}});
    return route.fulfill({body:Buffer.alloc(0),headers:{'access-control-allow-origin':'*'}});
  });
  await context.route('https://cyberjapandata.gsi.go.jp/xyz/**',route=>route.fulfill({
    contentType:'image/png',body:emptyImage,headers:{'access-control-allow-origin':'*'}
  }));
  if(lightFixture) await context.route('**/data/start.json',route=>route.fulfill({json:{
    schema:1,revision:'000000000000000001',updatedAt:'2026-01-01',center:[33.567,133.544],radius:800,partial:false,
    items:[{id:'test:1',source:'osm',lat:33.567,lng:133.544,name:'Startup test only',
      categories:['toilet'],tags:{amenity:'toilets'}}],
  }}));
  await context.route('**/assets/MapCanvas-*.js',async route=>{
    const response=await route.fetch();
    const source=await response.text();
    const body=source.replace('n.current = c;', 'n.current = c; window.__spotGateMap=c;');
    assert.notEqual(body,source);
    await route.fulfill({response,body});
  });
  const page=await context.newPage();
  const failures=[], calls=[];
  page.on('pageerror',error=>failures.push(error.message));
  context.on('request',request=>calls.push(request.url()));
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:60,
    downloadThroughput:1_000_000,uploadThroughput:250_000,connectionType:'cellular4g'});
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('.result-source[data-source="dataset"][data-state="ready"]').waitFor({timeout:5000});
  await page.locator('.spot-open').first().waitFor({timeout:1000});
  const initial=await page.evaluate(()=>performance.now());
  assert(initial<=4000,`Severe cold-load regression: ${initial.toFixed()} ms`);
  const initialData=calls.filter(value=>value.includes('/spot/data/'));
  assert.equal(initialData.length,1,'Default startup must not fan out into the national catalog or cells');
  assert(initialData[0].endsWith('/start.json'));
  assert(!calls.some(value=>/interpreter|Analytics-.*\.js/.test(value)),
    'The default map must not prefetch Analytics or use Overpass');
  await page.locator('.filter-chip[data-category-control=toilet]').click();
  await page.locator('.filter-chip[data-category-control=toilet][aria-pressed=true]').waitFor({timeout:1200});
  await page.locator('.sheet-handle').press('End');
  await page.waitForFunction(()=>!!window.__spotGateMap);
  const zoom=await page.evaluate(()=>window.__spotGateMap.getZoom());
  const box=await page.locator('.maplibregl-canvas').boundingBox();
  const x=box.x+box.width/2, y=box.y+box.height/2;
  const intervals=page.evaluate(()=>new Promise(resolve=>{
    const frames=[];
    let previous;
    const tick=time=>{
      if(previous!==undefined) frames.push(time-previous);
      previous=time;
      if(frames.length<20) requestAnimationFrame(tick); else resolve(frames);
    };
    requestAnimationFrame(tick);
  }));
  const sendTouch=(type,distance)=>cdp.send('Input.dispatchTouchEvent',{
    type,touchPoints:distance?[{x:x-distance,y,id:0},{x:x+distance,y,id:1}]:[],
  });
  await sendTouch('touchStart',24);
  for(let distance=28;distance<=60;distance+=4) await sendTouch('touchMove',distance);
  await sendTouch('touchEnd',0);
  await page.waitForFunction(initial=>window.__spotGateMap.getZoom()>initial+.4,zoom,{timeout:1800});
  assert(await page.locator('.workbench.sheet-stowed').count(),'Pinching reopened the bottom sheet');
  const frames=(await intervals).sort((a,b)=>a-b);
  const frameP95=frames[18];
  assert(frameP95<=400,`Severe fixture-frame regression: p95 ${frameP95.toFixed()} ms`);
  // Restore the same camera for a reproducible imagery request budget.
  await page.evaluate(initial=>window.__spotGateMap.jumpTo({zoom:initial},{spotProgrammatic:true}),zoom);
  await page.getByRole('button',{name:'地図の種類',exact:true}).click();
  await page.getByRole('button',{name:'航空写真',exact:true}).click();
  await page.locator('[data-map-mode=aerial]').waitFor();
  await page.waitForTimeout(850);
  const aerialState = await page.evaluate(() => {
    const map = window.__spotGateMap;
    const locationButton = document.querySelector('.location-button').getBoundingClientRect();
    const attribution = document.querySelector('.map-attribution').getBoundingClientRect();
    return {
      rangeFill: map.getLayoutProperty('range-fill', 'visibility'),
      rail: map.hasImage('rail'),
      overlap: locationButton.bottom > attribution.top && locationButton.right > attribution.left,
    };
  });
  assert.deepEqual(aerialState, {rangeFill:'none', rail:true, overlap:false});
  assert(!calls.some(value => value.includes('/sprites/ofm_')), 'Station icons must stay local');
  const photos=calls.filter(value=>value.includes('/xyz/seamlessphoto/'));
  assert(photos.length>0, 'Aerial must request official raster tiles');
  assert(photos.every(value=>!value.includes('/seamlessphoto/13/')),
    'Aerial must not prefetch the z13 mosaic in parallel at the default camera');
  assert.deepEqual(failures,[]);
  console.log(JSON.stringify({coldMs:initial,staticGzip:footprint,dataRequests:initialData.length,
    imageryRequests:photos.length,frameP95,errors:failures,fixture:lightFixture}));
} finally {await browser.close();}
