import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright-core';

const url = process.env.SPOT_URL;
assert(url, 'Set SPOT_URL');
const browser = await chromium.launch({executablePath: process.env.SPOT_CHROMIUM_EXEC,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const options = {...devices['iPhone 14'], deviceScaleFactor: 1, serviceWorkers:'block', reducedMotion:'reduce'};
try {
  const page = await browser.newPage(options);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/assets/MapCanvas-*.js', route => route.abort());
  await page.goto(url);
  await page.getByRole('button', {name:'ページを再読み込み'}).waitFor();
  await page.locator('.spot-open').first().click();
  await page.getByRole('link', {name:'Appleマップで経路案内'}).waitFor();
  assert.deepEqual(errors, []);
  await page.close();

  const map = await browser.newPage(options);
  map.on('pageerror', error => errors.push(error.message));
  await map.route('**/data/start.json', route => route.fulfill({status:503,body:'Temporary error'}));
  await map.route('**/xyz/seamlessphoto/**', route => route.fulfill({
    status:404, headers:{'access-control-allow-origin':'*'}, body:'Missing tile',
  }));
  await map.goto(url);
  await map.locator('[data-source=dataset][data-state=ready]').waitFor();
  await map.locator('[data-base-map=ready]').waitFor();
  assert.equal(await map.locator('.spot-row').count(),12);
  const total = parseInt(await map.locator('.result-count').textContent(),10);
  await map.locator('.more-results').click();
  assert.equal(await map.locator('.spot-row').count(),Math.min(total,40));
  const start = await map.locator('.maplibregl-canvas').boundingBox();
  const x = start.width / 2;
  await map.mouse.move(x, 190);
  await map.mouse.down();
  await map.mouse.move(x - 60, 215, {steps:10});
  await map.mouse.up();
  await map.locator('.result-location', {hasText:'地図の中心周辺'}).waitFor({timeout:7000});
  await map.locator('.sheet-handle').press('End');
  await map.getByRole('button',{name:'地図の種類',exact:true}).click();
  await map.getByRole('button',{name:'航空写真',exact:true}).click();
  await map.locator('[data-map-mode=aerial][data-photo=missing]').waitFor();
  await map.getByText('この範囲の画像を取得できません').waitFor();
  for (const [width,height] of [[390,844],[320,568],[740,360]]) {
    await map.setViewportSize({width,height});
    await map.waitForTimeout(350);
    const bounds = await map.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const controls = box('.location-button');
      const credit = box('.map-attribution');
      const canvas = box('.maplibregl-canvas');
      return {overlap:controls.bottom > credit.top && controls.right > credit.left,
        canvas: Math.round(canvas.width), container:Math.round(box('.map-canvas').width)};
    });
    assert.equal(bounds.overlap, false, 'Location control covers imagery credit at '+width);
    assert.equal(bounds.canvas, bounds.container);
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({mapFailure:'list and details available',startupFailure:'recovered from cells',
    pagination:true,panRefresh:true,missingImagery:'stayed in aerial mode',rotation:true,credits:'clear',errors}));
} finally {
  await browser.close();
}
