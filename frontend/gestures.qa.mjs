import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, devices, webkit } from 'playwright-core';

const url = process.env.SPOT_URL;
assert(url, 'Set SPOT_URL to the Spot page');
const output = process.env.SPOT_QA_OUT || '/tmp/spot-gestures';
const phase = process.env.SPOT_PHASE || 'after';
const engines = (process.env.SPOT_BROWSERS || 'webkit,chromium').split(',');
await mkdir(output, { recursive: true });
const reports = {};
const probe = `window.__spotQA = { map: c, movement: 0, frames: [] }; c.on('movestart', () => { window.__spotQA.movement++; });`;
const wait = (page, ms) => page.waitForTimeout(ms);

async function instrument(context) {
  await context.route('**/assets/MapCanvas-*.js', async route => {
    const response = await route.fetch();
    let body = await response.text();
    if (body.includes('n.current = c;')) body = body.replace('n.current = c;', 'n.current = c; ' + probe);
    else body = body.replace('c.touchZoomRotate.disableRotation();', 'c.touchZoomRotate.disableRotation();' + probe);
    assert(body.includes(probe), 'Read-only camera probe could not attach');
    await route.fulfill({ response, body });
  });
}

const coords = (x, y) => ({ x: Math.round(x), y: Math.round(y) });
class TouchInput {
  constructor(page, session) {
    this.page = page;
    this.session = session;
  }

  async dispatch(type, points, target = '.maplibregl-canvas') {
    if (this.session) {
      await this.session.send('Input.dispatchTouchEvent', {
        type, touchPoints: points.map((point, id) => ({ ...point, id })),
      });
    } else await this.page.evaluate(({ type, points, target }) => {
      let node = document.querySelector(target);
      if (!node) throw new Error('Missing touch target ' + target);
      const eventType = type.toLowerCase();
      const previous = window.__spotLastTouches || [];
      const active = points.map(({ x, y }, id) => document.createTouch(
        window, node, id, x, y, x, y, x, y,
      ));
      window.__spotLastTouches = active;
      const event = new TouchEvent(eventType, { bubbles: true, cancelable: true,
        touches: document.createTouchList(...active), targetTouches: document.createTouchList(...active),
        changedTouches: document.createTouchList(...(active.length ? active : previous)) });
      node.dispatchEvent(event);
    }, { type, points, target });
  }

  async path(steps, target) {
    await this.dispatch('touchStart', steps[0], target);
    for (const points of steps.slice(1)) {
      await wait(this.page, 22);
      await this.dispatch('touchMove', points, target);
    }
    await this.dispatch('touchEnd', [], target);
    await wait(this.page, 105);
  }

  async tap(point) {
    await this.dispatch('touchStart', [point]);
    await this.dispatch('touchEnd', []);
  }
}

const camera = page => page.evaluate(() => {
  const { map, movement } = window.__spotQA;
  const { lng, lat } = map.getCenter();
  return { zoom: map.getZoom(), bearing: map.getBearing(), lng, lat, movement };
});

async function mapPoint(page, desiredRadius = 35, avoidPins = false) {
  return page.evaluate(({ radius, avoidPins }) => {
    const hit = (x, y) => document.elementFromPoint(x, y)?.matches('.maplibregl-canvas');
    const width = window.innerWidth, height = window.innerHeight;
    for (let y = 150; y < height - 64; y += 12) {
      for (const f of [0.49, 0.43, 0.55]) {
        const x = Math.round(width * f);
        if (![[-radius, 0], [radius, 0], [0, -24], [0, 24], [0, 0]]
          .every(([dx, dy]) => hit(x + dx, y + dy))) continue;
        if (avoidPins) {
          const map = window.__spotQA.map;
          const layers = ['facility-pins', 'selected-pin', 'clusters'].filter(layer => map.getLayer(layer));
          if (layers.length && map.queryRenderedFeatures([x, y], { layers }).length) continue;
        }
        return { x, y };
      }
    }
    throw new Error('The visible map has no touchable two-finger area');
  }, { radius: desiredRadius, avoidPins });
}

async function pinch(page, touch, start, end, angle = 0) {
  const anchor = await mapPoint(page, Math.max(start, end));
  const steps = Array.from({ length: 9 }, (_, i) => {
    const r = start + (end - start) * i / 8, a = angle * i / 8;
    return [-1, 1].map(side => coords(anchor.x + side * r * Math.cos(a),
      anchor.y + side * r * Math.sin(a)));
  });
  await touch.path(steps);
}

const sheetIs = (page, sheet) => page.locator(`.workbench.sheet-${sheet}`).waitFor({ timeout: 8000 });
const handle = page => page.locator('.sheet-handle');

async function measureFrames(page) {
  return page.evaluate(() => {
    const records = [];
    let last = performance.now();
    return new Promise(resolve => {
      const frame = now => {
        records.push(now - last);
        last = now;
        if (records.length < 35) requestAnimationFrame(frame);
        else resolve({ medianFrameMs: +records.sort((a,b) => a-b)[17].toFixed(1),
          p95FrameMs: +records[32].toFixed(1) });
      };
      requestAnimationFrame(frame);
    });
  });
}

async function gestureArbitration(page) {
  return page.evaluate(async () => {
    const canvas = document.querySelector('.maplibregl-canvas');
    const outside = document.querySelector('.tab-bar');
    const build = (type, fields = {}) => Object.assign(new Event(type, { bubbles: true, cancelable: true }), fields);
    const point = (identifier, target) => {
      const x = 140 + identifier * 40;
      return document.createTouch
        ? document.createTouch(window, target, identifier, x, 250, x, 250, x, 250)
        : new Touch({ identifier, target, clientX: x, clientY: 250 });
    };
    const touchList = (...list) => document.createTouchList ? document.createTouchList(...list) : list;
    const started = new TouchEvent('touchstart', { cancelable: true, bubbles: true,
      touches: touchList(point(0, canvas), point(1, canvas)), changedTouches: touchList(point(1, canvas)) });
    canvas.dispatchEvent(started);
    const cancelled = new TouchEvent('touchcancel', { cancelable: true, bubbles: true, changedTouches: touchList(point(0, canvas), point(1, canvas)) });
    canvas.dispatchEvent(cancelled);
    const outsideStart = build('gesturestart');
    outside.dispatchEvent(outsideStart);
    const start = build('gesturestart');
    const change = build('gesturechange', { scale: 1.5, rotation: 12 });
    const end = build('gestureend');
    const before = window.__spotQA.map.getZoom();
    canvas.dispatchEvent(start);
    canvas.dispatchEvent(change);
    await new Promise(requestAnimationFrame);
    canvas.dispatchEvent(end);
    return { mapTouchStartClaimed: started.defaultPrevented, safariGestureClaimed: start.defaultPrevented,
      outsideGestureClaimed: outsideStart.defaultPrevented, fallbackZoomDelta: window.__spotQA.map.getZoom() - before };
  });
}

for (const name of engines) {
  const browser = name === 'webkit'
    ? await webkit.launch({ executablePath: process.env.SPOT_WEBKIT_EXEC })
    : await chromium.launch({ executablePath: process.env.SPOT_CHROMIUM_EXEC,
      args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  try {
    const context = await browser.newContext({ ...devices['iPhone 14'], deviceScaleFactor: 1,
      serviceWorkers: 'block', ignoreHTTPSErrors: true, reducedMotion: 'reduce' });
    await instrument(context);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.__spotQA);
    await page.locator('.spot-open').first().waitFor({ timeout: 25000 });
    await page.locator('[data-base-map="ready"]').waitFor({ timeout: 25000 });
    const input = new TouchInput(page, name === 'chromium' ? await context.newCDPSession(page) : null);
    const report = reports[name] = { scenes: {}, errors };
    await page.screenshot({ path: resolve(output, `${phase}-${name}-mobile.png`) });
    const f = measureFrames(page);
    let before = await camera(page);
    await pinch(page, input, 20, 62);
    const zoomed = await camera(page);
    await pinch(page, input, 60, 20);
    const back = await camera(page);
    report.frameTiming = await f;
    report.scenes.standard = { zoomIn: zoomed.zoom - before.zoom, zoomOut: back.zoom - zoomed.zoom };
    assert(zoomed.zoom - before.zoom > 0.6 && zoomed.zoom - back.zoom > 0.6, JSON.stringify(report));
    report.arbitration = await gestureArbitration(page);
    if (phase === 'before' || process.env.SPOT_PERF_ONLY) continue;
    assert(report.arbitration.mapTouchStartClaimed && report.arbitration.safariGestureClaimed);
    assert(!report.arbitration.outsideGestureClaimed);
    assert(report.arbitration.fallbackZoomDelta >= 0.5);
    await pinch(page, input, 45, 55, 1.15);
    const rotated = await camera(page);
    report.rotation = rotated.bearing - back.bearing;
    assert(Math.abs(report.rotation) > 10, 'Two-finger rotation: ' + report.rotation);
    const p = await mapPoint(page);
    await input.path(Array.from({ length: 10 }, (_, i) => [coords(p.x - i * 5, p.y + i * 2)]));
    report.pan = +(Math.abs((await camera(page)).lng - rotated.lng)).toFixed(6);
    assert(report.pan > 0.00001, 'One-finger pan');
    const tap = await mapPoint(page, 22, true);
    before = await camera(page);
    await input.tap(tap);
    await wait(page, 68);
    await input.tap(tap);
    await page.waitForFunction(zoom => window.__spotQA.map.getZoom() - zoom > 0.5, before.zoom);

    const box = await handle(page).boundingBox();
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + box.height / 2);
    const distance = Math.round((await page.locator('.sidebar').boundingBox()).height - 43);
    if (name === 'chromium') {
      await input.path(Array.from({ length: 9 }, (_, i) => [coords(x, y + i * distance / 8)]), '.sheet-handle');
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + distance, { steps: 8 });
      await page.mouse.up();
    }
    await sheetIs(page, 'stowed');
    await page.screenshot({ path: resolve(output, `${phase}-${name}-stowed.png`) });
    await pinch(page, input, 20, 58);
    await sheetIs(page, 'stowed');
    const handleBox = await handle(page).boundingBox();
    const stowedX = Math.round(handleBox.x + handleBox.width / 2);
    const stowedY = Math.round(handleBox.y + handleBox.height / 2);
    if (name === 'chromium') {
      await input.path(Array.from({ length: 7 }, (_, i) => [coords(stowedX, stowedY - i * 5)]), '.sheet-handle');
    } else {
      await page.mouse.move(stowedX, stowedY);
      await page.mouse.down();
      await page.mouse.move(stowedX, stowedY - 30, { steps: 6 });
      await page.mouse.up();
    }
    await sheetIs(page, 'collapsed');
    await handle(page).press('ArrowUp');
    await sheetIs(page, 'peek');
    await handle(page).press('Home');
    await sheetIs(page, 'expanded');
    const expandedZoom = (await camera(page)).zoom;
    await pinch(page, input, 22, 54);
    assert((await camera(page)).zoom > expandedZoom + 0.5, 'Expanded sheet leaves the map touchable');
    await sheetIs(page, 'expanded');

    const panel = page.locator('.panel-scroll');
    assert(await panel.evaluate(node => node.scrollHeight > node.clientHeight), 'List has enough items to scroll');
    await panel.evaluate(node => { node.scrollTop = 80; });
    const area = await panel.boundingBox();
    const path = Array.from({ length: 7 }, (_, i) => [coords(area.x + area.width / 2, area.y + 25 + i * 17)]);
    await input.path(path, '.panel-scroll');
    await sheetIs(page, 'expanded');
    await panel.evaluate(node => { node.scrollTop = 0; });
    await input.path(path, '.panel-scroll');
    await page.waitForFunction(() => !document.querySelector('.sheet-expanded'), null, { timeout: 8000 });
    report.listScrollAndPull = true;
    await handle(page).press('ArrowUp');
    if (!(await page.locator('.spot-open').first().isVisible())) await handle(page).press('Home');
    await page.locator('.spot-open').first().click();
    await page.getByRole('link', { name: 'Appleマップで経路案内' }).waitFor();
    await pinch(page, input, 22, 56);
    await page.getByRole('link', { name: 'Appleマップで経路案内' }).waitFor();
    report.selectedFacility = true;

    const field = page.getByRole('searchbox');
    await field.fill('検索テスト');
    await page.getByRole('button', { name: '検索語をクリア' }).click();
    assert.equal(await field.inputValue(), '');
    await field.press('Enter');
    assert.equal(await field.evaluate(node => node === document.activeElement), false);
    report.searchKeyboardFocus = true;
    await page.getByRole('button', { name: 'マップ', exact: true }).click();
    await sheetIs(page, 'peek');
    await handle(page).press('End');
    await sheetIs(page, 'stowed');

    while ((await camera(page)).zoom > 16) await pinch(page, input, 56, 24);
    for (const [mode, label] of [['aerial', '航空写真'], ['hybrid', 'ハイブリッド']]) {
      await page.getByRole('button', { name: '地図の種類', exact: true }).click();
      await page.getByRole('button', { name: label, exact: true }).click();
      await page.locator(mode === 'hybrid' ? '[data-map-mode="hybrid"]' : '[data-map-mode]:not([data-map-mode="standard"]):not([data-map-mode="hybrid"])').waitFor();
      before = await camera(page);
      await pinch(page, input, 24, 56);
      const up = await camera(page);
      await pinch(page, input, 56, 24);
      const down = await camera(page);
      report.scenes[mode] = { zoomIn: up.zoom - before.zoom, zoomOut: down.zoom - up.zoom };
      assert(up.zoom - before.zoom > 0.45 && up.zoom - down.zoom > 0.45,
        JSON.stringify({ mode, before, up, down }));
    }
    for (let i = 0; i < 10 && (await camera(page)).zoom > 5.5; i++) await pinch(page, input, 68, 21);
    const low = (await camera(page)).zoom;
    assert(low < 6, 'Nationwide coverage zoom: ' + low);
    await page.screenshot({ path: resolve(output, `${phase}-${name}-national.png`) });
    for (let i = 0; i < 9 && (await camera(page)).zoom < 12.5; i++) await pinch(page, input, 21, 68);
    const city = (await camera(page)).zoom;
    assert(city > 12, 'City coverage zoom: ' + city);
    report.zoomRange = [low, city];
    before = await camera(page);
    await page.getByRole('button', {name:'拡大',exact:true}).click();
    await page.waitForFunction(z => window.__spotQA.map.getZoom() > z + 0.6, before.zoom);
    await page.getByRole('button', {name:'縮小',exact:true}).click();
    await page.waitForFunction(z => Math.abs(window.__spotQA.map.getZoom() - z) < 0.1, before.zoom);
    if (input.session) {
      const wheel = await mapPoint(page);
      await page.mouse.move(wheel.x, wheel.y);
      await page.mouse.wheel(0, -350);
      await page.waitForFunction(z => window.__spotQA.map.getZoom() > z + 0.3, before.zoom);
      const wheelZoom = (await camera(page)).zoom;
      await input.session.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: wheel.x, y: wheel.y, deltaX: 0, deltaY: -120, modifiers: 2 });
      await page.waitForFunction(z => window.__spotQA.map.getZoom() > z + 0.1, wheelZoom);
      report.wheelAndTrackpadEquivalent = true;
    }
    assert.deepEqual(errors, []);
    console.log(name, JSON.stringify(report));
  } finally {
    await writeFile(resolve(output, `${phase}-results.json`), JSON.stringify(reports, null, 2) + '\n');
    await browser.close();
  }
}
