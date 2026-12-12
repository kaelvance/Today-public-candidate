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

import { categoryPins, createResultSelector } from './responsive.mjs';
test('switching back reuses the ranking and pins while text and access stay contextual', () => {
  const rows = [
    { facility:{id:'bench',lat:1,lng:2,categories:['bench'],featured:true}, distance:40 },
    { facility:{id:'public',lat:2,lng:3,categories:['toilet'],access:true,featured:true}, distance:80 },
    { facility:{id:'private',lat:3,lng:4,categories:['toilet'],featured:false}, distance:120 },
    { facility:{id:'far',lat:3,lng:5,categories:['toilet'],featured:true}, distance:900 },
  ];
  const select = createResultSelector(rows, { featured:f=>f.featured,
    publicAccess:f=>f.access, radius:800, favorites:false });
  const close = select('featured',false,'',null);
  const toilets=select('toilet',false,'',null);
  const getCategory=(f,category)=>category==='featured'?f.categories[0]:category;
  assert.deepEqual(close.map(({facility})=>facility.id),['bench','public']);
  assert.deepEqual(toilets.map(({facility})=>facility.id),['public','private']);
  assert.strictEqual(select('featured',false,'',null), close);
  assert.strictEqual(categoryPins(toilets,'toilet',getCategory),categoryPins(toilets,'toilet',getCategory));
  assert.deepEqual(select('toilet',true,'',null).map(({facility})=>facility.id),['public']);
  assert.deepEqual(select('featured',false,'個室',new Map([['private','個室']]))
    .map(({facility})=>facility.id),['private']);
});

test('one cancelled subscriber does not cancel the other starter request', async () => {
  let calls = 0;
  const center = {lat:33.567, lng:133.544};
  const loader = createFacilityData({base:'/', normalize:row=>row, distance:()=>0,
    fetchData: async (url, {signal}) => {
      calls++;
      assert.equal(url, '/start.json');
      await new Promise(resolve => setTimeout(resolve, 10));
      signal.throwIfAborted();
      return Response.json({schema:1, revision:'123456789012345678', center:[33.567,133.544],
        radius:800, items:[{id:'sample'}]});
    }});
  const cancelled = new AbortController();
  const first = loader.search(center,800,cancelled.signal);
  const second = loader.search(center,800,new AbortController().signal);
  cancelled.abort();
  await assert.rejects(first, {name:'AbortError'});
  assert.equal((await second).facilities.length, 1);
  assert.equal(calls, 1);
});

test('a catalog rollover refreshes once, shares the retry and never mixes revisions', async () => {
  const first = '123456789012345678', second = '223456789012345678';
  let catalogs = 0;
  const loader = createFacilityData({base:'/', normalize:row=>row, distance:()=>0,
    fetchData: async (url, options) => {
      if (url === '/index.json') {
        if (catalogs++) assert.equal(options.cache, 'reload');
        return Response.json({schema:1, revision:catalogs === 1 ? first : second,
          step:0.025, cells:['5590_1420','5590_1419'], coverage:[]});
      }
      const revision = url.endsWith(first) && url.includes('1420') ? first : second;
      return Response.json({revision, items:[{id:revision,lat:35.5,lng:139.75}]});
    }});
  const search = () => loader.search({lat:35.5,lng:139.75},500,new AbortController().signal);
  const results = await Promise.all([search(), search()]);
  assert.equal(catalogs, 2);
  for (const result of results) {
    assert.equal(result.revision, second);
    assert.deepEqual(result.facilities.map(row => row.id), [second, second]);
  }
});

test('missing cells cannot create an infinite retry loop', async () => {
  let calls = 0;
  const loader = createFacilityData({base:'/', normalize:row=>row, distance:()=>0,
    fetchData: async url => {
      calls++;
      if (url === '/index.json') return Response.json({schema:1, revision:'123456789012345678',
        step:0.025, cells:['5590_1420'], coverage:[]});
      return new Response('', {status:404});
    }});
  await assert.rejects(loader.search({lat:35.5,lng:139.75},500,new AbortController().signal));
  assert.equal(calls, 4);
});
