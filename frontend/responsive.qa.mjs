import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright-core';
import { writeFile } from 'node:fs/promises';
const urls = [process.env.SPOT_BEFORE_URL, process.env.SPOT_AFTER_URL];
const output = process.env.SPOT_OUTPUT || '/tmp/spot-responsive.json';
const repetitions = Number(process.env.SPOT_REPEATS || 4);
const browser = await chromium.launch({ executablePath:process.env.SPOT_CHROMIUM_EXEC,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] });
const handset = { ...devices['iPhone 14'], deviceScaleFactor:1, reducedMotion:'reduce', serviceWorkers:'block' };
const data = [[], []];
if (process.env.SPOT_CATEGORIES_ONLY === '1') {
  const raw = JSON.parse(await (await import('node:fs/promises')).readFile(output,'utf8'));
  data[0] = raw.before;
  data[1] = raw.after;
}
const group = url => /\/data\/start\.json/.test(url) ? 'facilities'
  : /\/assets\/MapCanvas-.*\.js/.test(url) ? 'mapModule' : null;

async function cold(url, slow) {
  const context = await browser.newContext(handset);
  try {
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Emulation.setCPUThrottlingRate',{rate:2});
    await session.send('Network.emulateNetworkConditions',{offline:false,
      latency:slow ? 130 : 65, downloadThroughput:slow ? 200_000 : 1_000_000,
      uploadThroughput:100_000, connectionType:'cellular4g'});
    const requests = { facilities:0, mapModule:0 };
    page.on('request', r => { const kind=group(r.url()); if(kind) requests[kind]++; });
    await page.addInitScript(() => {
      const ready = {};
      window.__spotBootQA = ready;
      const observer = new MutationObserver(() => {
        if (ready.facilities === undefined &&
          document.querySelector('.result-source[data-source="dataset"][data-state="ready"]') &&
          document.querySelector('.spot-open')) ready.facilities = performance.now();
        if (ready.canvas === undefined && document.querySelector('.maplibregl-canvas')) ready.canvas = performance.now();
        if (ready.base === undefined && document.querySelector('[data-base-map=ready]')) ready.base = performance.now();
        if (Object.keys(ready).length === 3) observer.disconnect();
      });
      observer.observe(document,{childList:true,subtree:true, attributes:true,
        attributeFilter:['data-base-map','data-source','data-state']});
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url, {waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => Object.keys(window.__spotBootQA).length === 3, null,{timeout:25000});
    const timings = await page.evaluate(() => window.__spotBootQA);
    assert.deepEqual(errors, []);
    assert.equal(requests.facilities, 1);
    assert.equal(requests.mapModule, 1);
    return { slow, ...timings, requests };
  } finally { await context.close(); }
}

async function categories(url) {
  const context = await browser.newContext(handset);
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', {rate:2});
    await page.route('**/assets/MapCanvas-*.js', async route => {
      const response = await route.fetch();
      const source = await response.text();
      assert(source.includes('n.current = c;'));
      await route.fulfill({ response, body:source.replace('n.current = c;', 'n.current = c; window.__spotQAMap=c;') });
    });
    await page.goto(url);
    await page.locator('.spot-open').first().waitFor();
    await page.locator('[data-base-map=ready]').waitFor();
    await page.waitForFunction(() => window.__spotQAMap.getSource('facilities') &&
      window.__spotQAMap.isSourceLoaded('facilities') && window.__spotQAMap.loaded());
    return await page.evaluate(async () => {
      const map = window.__spotQAMap;
      const values = [];
      const id = 'facilities';
      const source = map.getSource(id);
      for (let i=0; i<16; i++) {
        const category = i%2===0 ? 'toilet' : 'all';
        const button = document.querySelector('.category-scroll button[data-category-control="'+category+'"]');
        const heading = document.querySelector('.result-title h1');
        const setData = source.setData;
        let settled = false, listCommitMs, listFrameMs, markerFrameMs, count;
        const begin = performance.now();
        source.setData = function (data) {
          const result = setData.call(this,data);
          Promise.resolve(result).then(() => { settled = true; });
          return result;
        };
        let observer, render, timer;
        const list = new Promise(resolve => {
          observer = new MutationObserver(() => {
            if (button.ariaPressed !== 'true' ||
              !(category==='toilet' ? heading.textContent.includes('トイレ') : heading.textContent.includes('近く'))) return;
            observer.disconnect();
            listCommitMs = performance.now() - begin;
            requestAnimationFrame(() => {
              listFrameMs = performance.now() - begin;
              resolve();
            });
          });
          observer.observe(document.querySelector('.search-results'),{subtree:true,childList:true,characterData:true});
        });
        const markers = new Promise(resolve => {
          render = async () => {
            if (listCommitMs === undefined) return;
            if (!settled || !map.isSourceLoaded(id)) return;
            map.off('render',render);
            markerFrameMs = performance.now() - begin;
            count = (await map.getSource(id).getData()).features.length;
            resolve();
          };
          map.on('render',render);
        });
        button.click();
        try {
          await Promise.race([Promise.all([markers,list]),new Promise((_,reject)=>{
            timer=setTimeout(()=>reject(new Error('Category did not update: '+category)),4000);
          })]);
        } finally {
          clearTimeout(timer);
          observer.disconnect();
          map.off('render',render);
          source.setData = setData;
        }
        const total = parseInt(document.querySelector('.result-count').textContent,10);
        if (count !== total) throw new Error('Marker total '+count+' does not match list total '+total);
        if (i>=2) values.push({category,count,listCommitMs,listFrameMs,markerFrameMs});
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      return values;
    });
  } finally { await context.close(); }
}

try {
  // Alternate versions to reduce ordering effects on the shared renderer.
  for (let i=0; i<(process.env.SPOT_CATEGORIES_ONLY==='1' ? 0 : repetitions); i++) {
    for (const index of i%2 ? [1,0] : [0,1]) {
      data[index].push(await cold(urls[index], i>=repetitions/2));
      console.log(index ? 'after' : 'before', JSON.stringify(data[index].at(-1)));
      await writeFile(output, JSON.stringify({ before:data[0],after:data[1] },null,2)+'\n');
    }
  }
  if (process.env.SPOT_COLD_ONLY !== "1") {
    const samples = [];
    for (const index of process.env.SPOT_AFTER_FIRST === '1' ? [1, 0] : [0, 1]) {
      samples[index] = await categories(urls[index]);
    }
    const [before, after] = samples;
    assert.deepEqual(before.map(row=>row.count), after.map(row=>row.count));
    await writeFile(output, JSON.stringify({before:data[0],after:data[1],categories:{before,after}},null,2)+'\n');
  }
} finally { await browser.close(); }
