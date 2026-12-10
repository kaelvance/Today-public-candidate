import assert from 'node:assert/strict';
import test from 'node:test';
import { sheetHeights, snapSheet } from './sheet.mjs';
import { bindMapTouch } from './map-touch.mjs';

test('four accessible stops remain ordered in portrait and landscape', () => {
  for (const viewport of [[760, 150], [330, 172], [200, 120]]) {
    const heights = sheetHeights(...viewport);
    const positions = Object.values(heights);
    assert.deepEqual(positions, [...new Set(positions)].sort((a, b) => a - b));
    assert.equal(snapSheet('peek', heights, -170, -1.1), 'stowed');
    assert.equal(snapSheet('stowed', heights, 28, 0), 'collapsed');
    assert.equal(snapSheet('collapsed', heights, -4, 0), 'collapsed');
    assert.equal(snapSheet('expanded', heights, heights.peek - heights.expanded, 0), 'peek');
  }
});

test('touch ownership is limited to a two-finger sequence on the canvas', () => {
  const inside = {};
  const outside = {};
  const surface = new EventTarget();
  surface.contains = target => target === inside;
  const remove = bindMapTouch({ getCanvasContainer: () => surface });
  globalThis.cancelAnimationFrame = () => {};
  function wasClaimed(...targets) {
    const event = new Event('touchstart', { cancelable: true });
    event.touches = targets.map(target => ({ target }));
    surface.dispatchEvent(event);
    return event.defaultPrevented;
  }
  assert.equal(wasClaimed(inside), false);
  assert.equal(wasClaimed(inside, outside), false);
  assert.equal(wasClaimed(inside, inside), true);
  remove();
  assert.equal(wasClaimed(inside, inside), false);
});

import { cellsIn, createFacilityData } from './facility-data.mjs';
import { imageZoom, imageTile, imageryStatus } from './imagery.mjs';

test('imagery preserves the native zoom bands and labels missing or enlarged coverage', () => {
  assert.deepEqual([3, 7.49, 7.5, 12.49, 12.5, 19].map(imageZoom), [4, 8, 9, 13, 14, 18]);
  const center = { lng:139.767, lat:35.681 };
  const tiles = new Set([imageTile(center.lng, center.lat, 17)]);
  assert.equal(imageryStatus(tiles, center, 17, true), 'lower-resolution');
  assert.equal(imageryStatus(new Set(), center, 17, true), 'missing');
  tiles.add(imageTile(center.lng, center.lat, 18));
  assert.equal(imageryStatus(tiles, center, 19, true), 'max-native');
});

test('startup uses a single request and keeps the precise radial filter', async () => {
  const urls=[];
  const fetchData=async url=>{
    urls.push(url);
    return Response.json({schema:1,revision:'123456789012345678',center:[33.567,133.544],radius:800,
      updatedAt:'2026-01-01',partial:false,items:[{id:'near',meters:40},{id:'far',meters:901}]});
  };
  const loader=createFacilityData({base:'/data/',normalize:row=>row,distance:(_,row)=>row.meters,fetchData});
  const result=await loader.search({lat:33.567,lng:133.544},800,new AbortController().signal);
  assert.deepEqual(result.facilities.map(row=>row.id),['near']);
  assert.deepEqual(urls,['/data/start.json']);
});

test('concurrent searches share catalog and cell transfers, and retain versioned cell caching', async () => {
  const keys = new Set(['5590_1420','5590_1419','5589_1419','5589_1420']);
  assert.deepEqual(cellsIn({south:35.49,north:35.52,west:139.74,east:139.76},0.025,keys),
    ['5589_1419','5590_1419','5589_1420','5590_1420']);
  const revision='123456789012345678';
  const calls=[];
  const loader=createFacilityData({base:'/data/',normalize:row=>row,distance:()=>12,
    fetchData:async (url,options)=>{
      calls.push([url,options.cache]);
      if(url.endsWith('index.json')) return Response.json({schema:1,revision,step:0.025,cells:[...keys],
        updatedAt:'2026-01-01',coverage:[]});
      return Response.json({revision,items:[]});
    }});
  const signal=new AbortController().signal;
  await Promise.all([loader.search({lat:35.5,lng:139.75},500,signal),
    loader.search({lat:35.5,lng:139.75},500,signal)]);
  assert.equal(calls.length,5);
  assert.equal(new Set(calls.map(([url])=>url)).size,5);
  assert(calls.slice(1).every(([url,cache])=>url.endsWith(revision) && cache==='force-cache'));
  await loader.search({lat:35.5,lng:139.75},500,signal);
  assert.equal(calls.length,5);
});
