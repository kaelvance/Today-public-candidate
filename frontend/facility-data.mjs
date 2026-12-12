// The v1 public catalog remains the authority for non-startup searches.
const indexTtl = 5 * 60_000;
const maxQueryCells = 30;
const maxCachedCells = 40;
const maxCellRows = 16_000;
const cellWorkers = 4;

export function cellsIn(bounds, step, available) {
  const left = Math.floor(bounds.west / step);
  const right = Math.floor(bounds.east / step);
  const bottom = Math.floor(bounds.south / step);
  const top = Math.floor(bounds.north / step);
  if (right < left || (right - left + 1) * (top - bottom + 1) > maxQueryCells) return [];
  const cells = [];
  for (let y = bottom; y <= top; y++) {
    for (let x = left; x <= right; x++) {
      const key = `${x}_${y}`;
      if (available.has(key)) cells.push(key);
    }
  }
  return cells;
}

function insideRing([lng, lat], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x, y] = ring[i], [prevX, prevY] = ring[j];
    if ((y > lat) !== (prevY > lat) && lng < (prevX - x) * (lat - y) / (prevY - y) + x)
      inside = !inside;
  }
  return inside;
}

function covered(point, geometry) {
  return geometry.some(shape => (shape.type === 'Polygon' ? [shape.coordinates] : shape.coordinates)
    .some(([outer, ...holes]) => insideRing(point, outer) && holes.every(hole => !insideRing(point, hole))));
}

class RevisionChanged extends Error {}

function attach(entry, signal) {
  signal.throwIfAborted();
  entry.users++;
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      signal.removeEventListener('abort', cancel);
      if (--entry.users === 0) queueMicrotask(() => {
        if (!entry.users && !entry.done) entry.controller.abort();
      });
    };
    const cancel = () => { cleanup(); reject(signal.reason); };
    signal.addEventListener('abort', cancel, {once:true});
    entry.job.then(result => {
      if (!signal.aborted) { cleanup(); resolve(result); }
    }, error => {
      if (!signal.aborted) { cleanup(); reject(error); }
    });
  });
}

export function createFacilityData({ base, normalize, distance, fetchData = globalThis.fetch.bind(globalThis) }) {
  const cachedCells = new Map();
  const pending = new Map();
  const queued = [];
  let running = 0, cachedRows = 0, catalog, catalogTime = 0, catalogJob, startupJob;

  function runQueue() {
    while (running < cellWorkers && queued.length) {
      const task = queued.shift();
      if (task.signal.aborted) { task.reject(task.signal.reason); continue; }
      running++;
      task.run().then(task.resolve, task.reject).finally(() => { running--; runQueue(); });
    }
  }

  async function json(path, signal, cache = 'default') {
    const response = await fetchData(base + path, { credentials:'same-origin', cache,
      referrerPolicy:'no-referrer', signal });
    if (response.status === 404 && path.startsWith('cells/')) throw new RevisionChanged();
    if (!response.ok || !response.headers.get('content-type')?.includes('json'))
      throw Error('事前収集データを取得できませんでした。');
    return response.json();
  }

  async function timedJson(path, timeout, cache, controller = new AbortController()) {
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      return await json(path, controller.signal, cache);
    } finally {
      clearTimeout(timer);
    }
  }

  function loadStartup(signal) {
    if (!startupJob || startupJob.controller.signal.aborted) {
      const entry = { controller: new AbortController(), users: 0, done: false };
      entry.job = timedJson('start.json', 5000, 'default', entry.controller).finally(() => {
        entry.done = true;
        if (startupJob === entry) startupJob = undefined;
      });
      startupJob = entry;
    }
    return attach(startupJob, signal);
  }

  function loadCatalog(refresh = false) {
    if (!refresh && catalog && Date.now() - catalogTime < indexTtl) return Promise.resolve(catalog);
    catalogJob ??= timedJson('index.json', 12000, refresh ? 'reload' : 'default').then(data => {
      if (data.schema !== 1 || !/^[a-f0-9]{18}$/.test(data.revision) ||
          ![0.1, 0.05, 0.025].includes(data.step) ||
          !Array.isArray(data.cells) || !Array.isArray(data.coverage))
        throw Error('配信データの形式が不明です。');
      catalogTime = Date.now();
      catalog = { ...data, keys: new Set(data.cells) };
      return catalog;
    }).catch(error => {
      if (catalog && !refresh) return catalog;
      throw error;
    }).finally(() => { catalogJob = undefined; });
    return catalogJob;
  }

  function loadCell(index, key, signal) {
    signal.throwIfAborted();
    const versionedKey = index.revision + '/' + key;
    const cached = cachedCells.get(versionedKey);
    if (cached) {
      cachedCells.delete(versionedKey);
      cachedCells.set(versionedKey, cached);
      return Promise.resolve(cached);
    }
    let entry = pending.get(versionedKey);
    if (!entry || entry.controller.signal.aborted) {
      const controller = new AbortController();
      const lifetime = setTimeout(() => controller.abort(), 12_000);
      entry = { controller, users:0, done:false };
      const current = entry;
      current.job = new Promise((resolve, reject) => {
        queued.push({ signal:controller.signal, resolve, reject,
          run:() => json(`cells/${key}.json?v=${index.revision}`, controller.signal, 'force-cache') });
        runQueue();
      }).then(cell => {
        if (cell.revision !== index.revision || !Array.isArray(cell.items)) {
          throw new RevisionChanged('配信データが更新されました。');
        }
        const rows = cell.items.map(normalize).filter(row => row !== null);
        cachedCells.set(versionedKey, rows);
        cachedRows += rows.length;
        while (cachedCells.size > maxCachedCells || cachedRows > maxCellRows) {
          const [key, rows] = cachedCells.entries().next().value;
          cachedCells.delete(key);
          cachedRows -= rows.length;
        }
        return rows;
      }).finally(() => {
        current.done = true;
        clearTimeout(lifetime);
        if (pending.get(versionedKey) === current) pending.delete(versionedKey);
      });
      pending.set(versionedKey, current);
    }
    return attach(entry, signal);
  }

  async function search(center, radius, signal) {
    const span = (radius + 100) / 110500;
    const maxLatitude = Math.max(Math.abs(center.lat - span), Math.abs(center.lat + span));
    if (maxLatitude >= 90) return null;
    const width = span / Math.cos(maxLatitude * Math.PI / 180);
    const south = center.lat - span, north = center.lat + span;
    const west = center.lng - width, east = center.lng + width;
    const inRadius = row => distance(center, row) <= radius + 100;
    signal.throwIfAborted();
    // Only the exact public default search uses the revision-matched starter pack.
    if (!catalog && center.lat === 33.567 && center.lng === 133.544 && radius === 800) {
      const startup = await loadStartup(signal).catch(() => null);
      signal.throwIfAborted();
      if (startup?.schema === 1 && /^[a-f0-9]{18}$/.test(startup.revision) &&
          startup.center?.[0] === center.lat && startup.center?.[1] === center.lng &&
          startup.radius === radius && Array.isArray(startup.items)) {
        return { facilities:startup.items.map(normalize).filter(row => row && inRadius(row)),
          revision:startup.revision, partial:startup.partial, sourceDate:startup.updatedAt?.slice(0,10) };
      }
    }
    const index = await loadCatalog();
    try {
      return await readArea(index);
    } catch (error) {
      signal.throwIfAborted();
      if (!(error instanceof RevisionChanged)) throw error;
      // Pages may switch releases between catalog and cell requests. Retry once,
      // sharing a refresh across readers and never mixing two sets of rows.
      if (catalog === index) catalogTime = 0;
      const current = catalog === index ? await loadCatalog(true) : catalog;
      return readArea(current);
    }

    async function readArea(index) {
      signal.throwIfAborted();
      const keys = cellsIn({south, north, west, east}, index.step, index.keys);
      if (!keys.length && (west > east || !covered([center.lng, center.lat], index.coverage))) return null;
      const batches = await Promise.all(keys.map(key => loadCell(index, key, signal)));
      signal.throwIfAborted();
      return { facilities:batches.flat().filter(row => row.lat >= south && row.lat <= north &&
        row.lng >= west && row.lng <= east && inRadius(row)),
        sourceDate:index.updatedAt?.slice(0,10), revision:index.revision,
        partial:![[west,south],[west,north],[east,south],[east,north]].every(point => covered(point,index.coverage)) };
    }
  }
  return { search };
}
