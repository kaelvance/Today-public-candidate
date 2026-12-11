import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright-core';

const url = process.env.SPOT_URL;
assert(url);
const browser = await chromium.launch({ executablePath:process.env.SPOT_CHROMIUM_EXEC,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] });
try {
  const page = await browser.newPage({ ...devices['iPhone 14'], deviceScaleFactor:1,
    reducedMotion:'reduce', serviceWorkers:'block' });
  let release;
  const waiting = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/MapCanvas-*.js', async route => {
    await waiting;
    const response=await route.fetch();
    const code=await response.text();
    await route.fulfill({response,body:code.replace('n.current = c;', 'n.current = c; window.__spotQAMap=c;')});
  });
  const errors=[];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('?measure=1',url).href,{waitUntil:'domcontentloaded'});
  const facility=page.locator('.spot-open').first();
  await facility.waitFor();
  assert.equal(await page.locator('.maplibregl-canvas').count(),0);
  await facility.click();
  const href=await page.getByRole('link',{name:'Appleマップで経路案内'}).getAttribute('href');
  const coords=new URL(href).searchParams.get('daddr').split(',').map(Number);
  release();
  await page.waitForFunction(([lat,lng])=>{
    const center=window.__spotQAMap?.getCenter();
    return center && Math.abs(center.lat-lat)<0.00001 && Math.abs(center.lng-lng)<0.00001;
  },coords);
  await page.getByRole('button',{name:'マップ',exact:true}).click();
  await page.locator('[data-base-map=ready]').waitFor();
  await page.locator('.spot-device-measure summary').click();
  await page.locator('[data-category-control=toilet]').click();
  const report=page.locator('.spot-device-measure pre');
  await page.waitForFunction(()=> {
    const value=document.querySelector('.spot-device-measure pre')?.textContent;
    const sample=value && JSON.parse(value).categories.at(-1);
    return sample && typeof sample.listFrameMs==='number' && typeof sample.markerFrameMs==='number';
  });
  const result=JSON.parse(await report.textContent());
  assert(result.firstFacilitiesMs !== null);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({ queuedCamera:true, separateCategoryTimings:result.categories.at(-1),
    firstFacilitiesMs:result.firstFacilitiesMs, mapCanvasMs:result.mapCanvasMs }));
} finally { await browser.close(); }
