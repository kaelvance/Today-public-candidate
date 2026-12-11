// The device check is opt-in. All samples live only in this page.
const results = { firstFacilitiesMs: null, mapCanvasMs: null, firstBaseTileMs: null,
  aerialSwitchMs: [], categories: [], pinch: null };
let recent;
let measuring = false;
const round = value => Math.round(value * 10) / 10;
const since = start => round(performance.now() - start);
const visible = node => !!node?.getClientRects().length &&
  !node.closest('[inert]') && getComputedStyle(node).visibility === 'visible';

function displayedFacilities() {
  const source = document.querySelector('.result-source[data-source="dataset"][data-state="ready"]');
  return source && visible(document.querySelector('.spot-open'));
}

export function categoryStart(category, eventTime) {
  if (recent?.category === category && recent.row.listFrameMs === null) return;
  const row = { category, listCommitMs: null, listFrameMs: null, markerFrameMs: null };
  results.categories.push(row);
  results.categories = results.categories.slice(-16);
  recent = { category, start: eventTime, row };
}

export function pinFrame(category) {
  if (!recent || recent.category !== category || recent.row.markerFrameMs !== null) return;
  recent.row.markerFrameMs = since(recent.start);
  updatePanel();
}

let output;
function updatePanel() {
  if (output && output.parentElement.open) output.textContent = JSON.stringify(results, null, 2);
}

function createPanel() {
  const panel = document.createElement('details');
  panel.className = 'spot-device-measure';
  const summary = document.createElement('summary');
  summary.textContent = '端末計測';
  const note = document.createElement('p');
  note.textContent = 'この画面内にのみ記録します。カテゴリを切り替え、航空写真を開いてください。';
  const pinch = document.createElement('button');
  pinch.type = 'button';
  pinch.textContent = 'ピンチ計測（3秒）';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = '結果をコピー';
  output = document.createElement('pre');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(results, null, 2));
      copy.textContent = 'コピーしました';
    } catch {
      copy.textContent = '表示された結果を選択してください';
    }
  });
  pinch.addEventListener('click', () => {
    if (measuring) return;
    measuring = true;
    panel.open = false;
    setTimeout(() => {
      const frames = [];
      let previous;
      const begin = performance.now();
      const frame = time => {
        if (previous !== undefined) frames.push(time - previous);
        previous = time;
        if (time - begin < 3000) return requestAnimationFrame(frame);
        frames.sort((a, b) => a - b);
        results.pinch = { frames: frames.length,
          p95Ms: frames.length ? round(frames[Math.ceil(frames.length * .95) - 1]) : null };
        measuring = false;
        panel.open = true;
        updatePanel();
      };
      requestAnimationFrame(frame);
    }, 500);
  });
  panel.append(summary, note, pinch, copy, output);
  panel.addEventListener('toggle', updatePanel);
  document.body.append(panel);
}

let photoStarted;
let previousMode;
function sample() {
  const map = document.querySelector('.map-canvas-frame');
  if (results.firstFacilitiesMs === null && displayedFacilities()) results.firstFacilitiesMs = round(performance.now());
  if (results.mapCanvasMs === null && document.querySelector('.maplibregl-canvas')) results.mapCanvasMs = round(performance.now());
  if (results.firstBaseTileMs === null && map?.dataset.baseMap === 'ready') results.firstBaseTileMs = round(performance.now());
  if (map?.dataset.mapMode !== previousMode) {
    previousMode = map?.dataset.mapMode;
    photoStarted = ['aerial', 'hybrid'].includes(previousMode) ? performance.now() : undefined;
  }
  if (photoStarted !== undefined && ['ready','satellite','max-native'].includes(map?.dataset.photo)) {
    results.aerialSwitchMs.push({ mode:previousMode, ms:since(photoStarted) });
    results.aerialSwitchMs = results.aerialSwitchMs.slice(-12);
    photoStarted = undefined;
  }
  const current = recent;
  const list = document.querySelector('.search-results');
  if (current && current.row.listCommitMs === null &&
      list?.dataset.resultCategory === current.category && visible(list)) {
    current.row.listCommitMs = since(current.start);
    requestAnimationFrame(() => {
      if (recent !== current) return;
      current.row.listFrameMs = since(current.start);
      updatePanel();
    });
  }
  updatePanel();
}
export function enableDeviceMeasure() {
  // Observe application mutations only, so updating the report never feeds back into the observer.
  new MutationObserver(sample).observe(document.getElementById('root'), {
    subtree:true, childList:true, attributes:true,
    attributeFilter:['data-state','data-source','data-result-category','data-map-mode','data-photo','data-base-map'],
  });
  createPanel();
  // If the optional module arrived after a milestone, mark that value unknown.
  if (displayedFacilities()) results.firstFacilitiesMs = '未計測（計測開始前）';
  if (document.querySelector('.maplibregl-canvas')) results.mapCanvasMs = '未計測（計測開始前）';
  if (document.querySelector('[data-base-map=ready]')) results.firstBaseTileMs = '未計測（計測開始前）';
  sample();
}
