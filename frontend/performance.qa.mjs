import { chromium, devices } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';

const url = process.env.SPOT_URL;
if (!url) throw Error('Set SPOT_URL to the release root');
const directory = process.env.SPOT_OUTPUT || '/tmp/spot-performance';
const repeat = Number(process.env.SPOT_REPEATS || 3);
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.SPOT_CHROMIUM_EXEC,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});
const p95 = values => {
  const sorted = values.filter(Number.isFinite).sort((a,b) => a-b);
  return sorted[Math.ceil(sorted.length * .95) - 1] ?? null;
};
const group = url => {
  const u = new URL(url);
  if (u.pathname.includes('/xyz/') || u.hostname === 'tiles.openfreemap.org')
    return u.pathname.includes('/fonts/') ? 'glyphs' : 'tiles';
  if (u.pathname.endsWith('/data/start.json')) return 'startup';
  if (/\/data\/cells\//.test(u.pathname)) return 'cells';
  if (u.pathname.endsWith('/data/index.json')) return 'catalog';
  if (/\.(m?js)$/.test(u.pathname)) return 'script';
  if (/\.css$/.test(u.pathname)) return 'css';
  if (/\.(woff2?|ttf)$/.test(u.pathname)) return 'font';
  if (/\.(png|webp|jpe?g)$/.test(u.pathname)) return 'image';
  return 'other';
};
function summarize(requests) {
  const out = {};
  for (const item of requests) {
    if (!item.url?.startsWith('http')) continue;
    const key = group(item.url);
    const data = out[key] ??= { count:0, bytes:0, cache:0, failed:0, duplicate:0, sizes:[], tt:[], download:[] };
    data.count++;
    data.bytes += item.bytes ?? 0;
    data.cache += Number(!!item.cache);
    data.failed += Number(!!item.failed || item.status >= 400);
    data.sizes.push(item.bytes ?? 0);
    if (item.ttfb >= 0 && !item.cache) data.tt.push(item.ttfb);
    if (item.download >= 0 && !item.cache) data.download.push(item.download);
  }
  for (const [key, data] of Object.entries(out)) {
    const matching = requests.filter(r => r.url?.startsWith('http') && group(r.url) === key);
    data.duplicate = matching.length - new Set(matching.map(r => r.url)).size;
    data.ttfbP95 = p95(data.tt);
    data.downloadP95 = p95(data.download);
    delete data.tt;
    delete data.download;
    delete data.sizes;
  }
  return out;
}
async function originWire() {
  if (process.env.SPOT_ORIGIN_COUNTER !== '1') return null;
  const response=await fetch(new URL('/__spot_qa_count',url));
  if (!response.ok) throw Error('Missing loopback transfer counter');
  return response.json();
}
function wireDelta(before, after) {
  if (!before || !after) return null;
  const paths=Object.keys(after.counts).filter(path=>after.counts[path]>(before.counts[path] ?? 0));
  const data=paths.map(path=>({path,count:after.counts[path]-(before.counts[path] ?? 0),
    bytes:after.bytes[path]-(before.bytes[path] ?? 0)}));
  return {count:data.reduce((total,row)=>total+row.count,0),
    bytes:data.reduce((total,row)=>total+row.bytes,0),
    duplicate:data.reduce((total,row)=>total+row.count-1,0), paths:data};
}
const results = [];
try {
  for (let sample = 0; sample < repeat; sample++) {
    const context = await browser.newContext({ ...devices['iPhone 14'], deviceScaleFactor:2,
      serviceWorkers: process.env.SPOT_SERVICE_WORKERS || 'allow', reducedMotion:'reduce' });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setCPUThrottlingRate', {rate:2});
    await cdp.send('Network.emulateNetworkConditions', {offline:false,latency:65,
      downloadThroughput: 1_000_000, uploadThroughput:250_000, connectionType:'cellular4g'});
    const pending = new Map();
    const workerNetwork = [];
    let workerMeasurements = [];
    context.on('requestfinished', request => {
      if (!request.serviceWorker()) return;
      const captured = phase;
      workerMeasurements.push(request.sizes().then(({responseBodySize, responseHeadersSize}) => {
        workerNetwork.push({phase:captured,url:request.url(),bytes:responseBodySize+responseHeadersSize});
      }).catch(() => {}));
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    let phase = 'cold';
    cdp.on('Network.requestWillBeSent', event => pending.set(event.requestId,
      {url:event.request.url, start:event.timestamp, phase}));
    cdp.on('Network.requestServedFromCache', ({requestId}) => {
      const item = pending.get(requestId);
      if (item) item.cache = true;
    });
    cdp.on('Network.responseReceived', event => {
      const item=pending.get(event.requestId);
      if (!item) return;
      item.status=event.response.status;
      item.cache ||= event.response.fromDiskCache || event.response.fromServiceWorker;
      item.ttfb=(event.timestamp-item.start)*1000;
      item.headers=event.timestamp;
    });
    cdp.on('Network.loadingFinished', event => {
      const item=pending.get(event.requestId);
      if (!item) return;
      item.bytes=event.encodedDataLength;
      item.download=(event.timestamp-item.headers)*1000;
    });
    cdp.on('Network.loadingFailed', event => {
      const item=pending.get(event.requestId);
      if (item) item.failed=event.canceled ? null : event.errorText;
    });
    await page.addInitScript(() => {
      const model={ long:[], dataDecode:[], fcp:null, list:null, longSupported:PerformanceObserver.supportedEntryTypes.includes('longtask') };
      window.__spotPerformanceQA=model;
      const readJson=Response.prototype.json;
      Response.prototype.json=async function(...args) {
        if (!this.url.includes('/spot/data/')) return readJson.apply(this,args);
        const start=performance.now();
        const result=await readJson.apply(this,args);
        model.dataDecode.push(performance.now()-start);
        return result;
      };
      new PerformanceObserver(entries => {
        for (const item of entries.getEntries()) {
          if (item.name==='first-contentful-paint') model.fcp=item.startTime;
        }
      }).observe({type:'paint',buffered:true});
      if (model.longSupported) new PerformanceObserver(entries => {
        for (const entry of entries.getEntries()) model.long.push(entry.duration);
      }).observe({type:'longtask',buffered:true});
      new MutationObserver((_, obs) => {
        if (document.querySelector('.result-source[data-source="dataset"][data-state="ready"]') &&
            document.querySelector('.spot-open')) {
          model.list=performance.now();
          obs.disconnect();
        }
      }).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['data-source','data-state']});
    });
    const before=await originWire();
    await page.goto(url, {waitUntil:'domcontentloaded'});
    await page.locator('.result-source[data-source="dataset"][data-state="ready"]').waitFor({timeout:25000});
    await page.locator('.spot-open').first().waitFor();
    await page.waitForTimeout(2400);
    const originCold=wireDelta(before,await originWire());
    const cold = await page.evaluate(() => window.__spotPerformanceQA);
    if (sample===0) await page.screenshot({path:directory+'/standard.png'});
    const category = await page.locator('.filter-chip[data-category-control=toilet]').evaluate(async button => {
      const values=[];
      for (let i=0;i<10;i++) {
        const start=performance.now();
        button.click();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        values.push(performance.now()-start);
        document.querySelector('.filter-chip[data-category-control=all]').click();
        await new Promise(requestAnimationFrame);
      }
      return values;
    });
    await page.locator('.sheet-handle').press('End');
    const camera = await page.locator('.maplibregl-canvas').boundingBox();
    const x=Math.round(camera.x+camera.width/2), y=Math.round(camera.y+camera.height/2);
    const frames = page.evaluate(() => new Promise(resolve => {
      let previous=performance.now();
      const samples=[];
      const next=t=>{samples.push(t-previous);previous=t;
        if(samples.length<25) requestAnimationFrame(next); else resolve(samples);};
      requestAnimationFrame(next);
    }));
    phase='pan';
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+75,y-48,{steps:16});
    await page.mouse.up();
    const mapFrames=await frames;
    for (const [name, button] of [['aerial','航空写真'],['hybrid','ハイブリッド']]) {
      phase=name;
      await page.getByRole('button',{name:'地図の種類',exact:true}).click();
      await page.getByRole('button',{name:button,exact:true}).click();
      await page.locator('[data-map-mode="'+name+'"]').waitFor();
      await page.waitForTimeout(2200);
      if (sample===0) await page.screenshot({path:directory+'/'+name+'.png'});
    }
    phase='warm';
    await page.reload({waitUntil:'domcontentloaded'});
    await page.locator('.result-source[data-source="dataset"][data-state="ready"]').waitFor({timeout:25000});
    await page.waitForTimeout(1200);
    const warm=await page.evaluate(()=>window.__spotPerformanceQA);
    const records=[...pending.values()];
    const phases=Object.fromEntries(['cold','pan','aerial','hybrid','warm'].map(key=>[
      key,summarize(records.filter(r=>r.phase===key))]));
    const heap=await cdp.send('Runtime.getHeapUsage');
    await Promise.allSettled(workerMeasurements);
    const workerPhases=Object.fromEntries(['cold','pan','aerial','hybrid','warm'].map(key=>[
      key,summarize(workerNetwork.filter(item=>item.phase===key))]));
    const info={cold,warm,originCold,workerPhases,categoryTwoFrameP95:p95(category),panFrameP95:p95(mapFrames),heapUsed:heap.usedSize,phases,errors};
    results.push(info);
    await writeFile(directory+'/results.json',JSON.stringify(results,null,2)+'\n');
    console.log(JSON.stringify(info));
    await context.close();
  }
} finally {
  await browser.close();
}
