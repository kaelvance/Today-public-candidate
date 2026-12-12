import { reportPinFrame } from "./responsive.mjs";
import { gsiRaster, imageTile, imageZoom, imageryStatus, photoSource as rk } from "./imagery.mjs";
import { bindMapTouch } from "./map-touch.mjs";
var JO = `/Today-public-candidate/spot/assets/maplibre-gl-worker-B9FtPRkf.mjs`,
  YO = `osm`,
  XO = (e) => [`get`, e],
  ZO = (...e) => [`match`, XO(`class`), e, !0, !1],
  QO = [`coalesce`, XO(`name:ja`), XO(`name`), XO(`name_en`)],
  $O = (...e) => [`interpolate`, [`exponential`, 1.32], [`zoom`], ...e];
function ek(e) {
  let t = e === `dark`,
    n = (e, n) => (t ? n : e),
    r = n(`#c2def0`, `#214360`),
    i = n(`#ffffff`, `#37465c`),
    a = n(`#dfe4e9`, `#253243`),
    o = n(`#49596d`, `#c3d2e8`),
    s = n(`#f3f6f8`, `#172335`),
    c = ZO(`minor`, `service`),
    l = ZO(`tertiary`, `secondary`, `primary`, `trunk`),
    u = ZO(`motorway`),
    d = [`!=`, XO(`brunnel`), `tunnel`],
    f = (e, t, n, r) => ({
      id: e,
      type: `fill`,
      source: YO,
      "source-layer": t,
      ...(r ? { filter: r } : {}),
      paint: { "fill-color": n },
    }),
    p = (e, t, n, r, i) => ({
      id: e,
      type: `line`,
      source: YO,
      "source-layer": `transportation`,
      minzoom: i,
      filter: [`all`, t, d],
      layout: { "line-cap": `round`, "line-join": `round` },
      paint: { "line-color": n, "line-width": r },
    }),
    m = [
      {
        id: `background`,
        type: `background`,
        paint: { "background-color": n(`#edf1f4`, `#182438`) },
      },
      f(
        `landuse`,
        `landuse`,
        n(`#e9edf2`, `#1f2c41`),
        ZO(`residential`, `industrial`, `commercial`),
      ),
      f(
        `schools`,
        `landuse`,
        n(`#f1eee0`, `#2c3440`),
        ZO(`school`, `university`, `college`),
      ),
      f(`parks`, `park`, n(`#dcead7`, `#243d38`), [
        `==`,
        [`geometry-type`],
        `Polygon`,
      ]),
      f(`grass`, `landcover`, n(`#e0ebdc`, `#2a433d`), ZO(`grass`, `farmland`)),
      f(`woods`, `landcover`, n(`#d2e4cb`, `#294133`), ZO(`wood`)),
      {
        id: `streams`,
        type: `line`,
        source: YO,
        "source-layer": `waterway`,
        filter: [`!=`, XO(`brunnel`), `tunnel`],
        paint: { "line-color": r, "line-width": $O(9, 0.35, 14, 1.4, 18, 5) },
      },
      f(`water`, `water`, r),
      {
        id: `blocks`,
        type: `fill`,
        source: YO,
        "source-layer": `building`,
        minzoom: 12.7,
        paint: {
          "fill-color": n(`#e0e5ec`, `#28364c`),
          "fill-outline-color": n(`#d4dde7`, `#33455c`),
          "fill-opacity": $O(13, 0.25, 15, 0.72, 17, 0.95),
        },
      },
      f(`pedestrian-plazas`, `transportation`, n(`#eae8df`, `#273747`), [
        `all`,
        ZO(`path`, `minor`),
        [`==`, [`geometry-type`], `Polygon`],
      ]),
      p(
        `path`,
        ZO(`path`),
        n(`#fcfaf4`, `#344754`),
        $O(13.2, 0.5, 15, 1.4, 18, 3.5),
        13,
      ),
      p(`lanes-edge`, c, a, $O(11, 0.5, 14, 3, 16, 5.7, 20, 19), 11.5),
      p(
        `main-edge`,
        l,
        n(`#e1dfd4`, `#263341`),
        $O(9, 0.6, 14, 5.1, 16, 9, 20, 26),
        9,
      ),
      p(
        `highway-edge`,
        u,
        n(`#e8d6b1`, `#384451`),
        $O(7, 0.7, 14, 6.1, 16, 10, 20, 28),
        7,
      ),
      p(`lanes`, c, i, $O(11, 0.2, 14, 2.1, 16, 4.7, 20, 17), 11.5),
      p(
        `main-roads`,
        l,
        n(`#fffefa`, `#415065`),
        $O(9, 0.5, 14, 4, 16, 7.5, 20, 23),
        9,
      ),
      p(
        `highways`,
        u,
        n(`#f8edcf`, `#4b5665`),
        $O(7, 0.45, 14, 4.9, 16, 8.5, 20, 24),
        7,
      ),
      {
        id: `rail`,
        type: `line`,
        source: YO,
        "source-layer": `transportation`,
        minzoom: 11.5,
        filter: [`all`, ZO(`rail`), d],
        paint: {
          "line-color": n(`#aeb6bb`, `#7f8d9d`),
          "line-width": $O(12, 0.7, 14, 1.05, 16, 1.6, 20, 3),
          "line-opacity": 0.75,
        },
      },
      {
        id: `rail-ties`,
        type: `line`,
        source: YO,
        "source-layer": `transportation`,
        minzoom: 12.5,
        filter: [`all`, ZO(`rail`), d],
        paint: {
          "line-color": n(`#f8f7f0`, `#273848`),
          "line-width": $O(13, 0.55, 16, 1.05, 20, 2),
          "line-dasharray": [2.5, 3],
        },
      },
      {
        id: `major-places`,
        type: `symbol`,
        source: YO,
        "source-layer": `place`,
        minzoom: 7,
        maxzoom: 13.2,
        filter: ZO(`city`, `town`, `village`),
        layout: {
          "text-field": QO,
          "text-font": [`Noto Sans Bold`],
          "text-size": $O(7, 12, 13, 17),
          "text-max-width": 8,
        },
        paint: {
          "text-color": o,
          "text-halo-color": s,
          "text-halo-width": 1.6,
        },
      },
      {
        id: `area-labels`,
        type: `symbol`,
        source: YO,
        "source-layer": `place`,
        minzoom: 11.3,
        filter: ZO(
          `suburb`,
          `quarter`,
          `neighbourhood`,
          `town`,
          `village`,
          `city_district`,
        ),
        layout: {
          "text-field": QO,
          "text-font": [`Noto Sans Bold`],
          "text-size": $O(12, 10.4, 15, 12.5, 17, 14),
          "text-max-width": 10,
          "text-letter-spacing": 0.09,
          "text-padding": 8,
        },
        paint: {
          "text-color": o,
          "text-halo-color": s,
          "text-halo-width": 1.45,
          "text-opacity": 0.96,
        },
      },
      {
        id: `park-labels`,
        type: `symbol`,
        source: YO,
        "source-layer": `park`,
        minzoom: 12.3,
        layout: {
          "text-field": QO,
          "text-font": [`Noto Sans Regular`],
          "text-size": $O(13, 11.4, 16, 13.7),
          "text-max-width": 7,
          "text-padding": 10,
        },
        paint: {
          "text-color": n(`#587955`, `#a7c9a6`),
          "text-halo-color": n(`#e7f2e1`, `#293f38`),
          "text-halo-width": 1.3,
        },
      },
      {
        id: `station-labels`,
        type: `symbol`,
        source: YO,
        "source-layer": `poi`,
        minzoom: 13.6,
        filter: [
          `all`,
          ZO(`rail`),
          [`match`, XO(`subclass`), [`station`, `halt`, `tram_stop`], !0, !1],
        ],
        layout: {
          "icon-image": `rail`,
          "icon-size": 0.69,
          "text-field": QO,
          "text-font": [`Noto Sans Bold`],
          "text-size": $O(14, 11, 17, 14),
          "text-anchor": `top`,
          "text-offset": [0, 0.85],
          "text-max-width": 9,
        },
        paint: {
          "text-color": n(`#456781`, `#a6c7e8`),
          "text-halo-color": s,
          "text-halo-width": 1.5,
        },
      },
      {
        id: `street-labels`,
        type: `symbol`,
        source: YO,
        "source-layer": `transportation_name`,
        minzoom: 13.7,
        filter: ZO(`primary`, `secondary`, `tertiary`, `trunk`),
        layout: {
          "symbol-placement": `line`,
          "symbol-spacing": 320,
          "text-field": QO,
          "text-font": [`Noto Sans Regular`],
          "text-size": $O(14, 10, 17, 12.5),
          "text-rotation-alignment": `map`,
          "text-padding": 9,
        },
        paint: {
          "text-color": o,
          "text-halo-color": s,
          "text-halo-width": 1.35,
        },
      },
      {
        id: `water-labels`,
        type: `symbol`,
        source: YO,
        "source-layer": `water_name`,
        minzoom: 12.6,
        filter: [`==`, [`geometry-type`], `LineString`],
        layout: {
          "symbol-placement": `line`,
          "symbol-spacing": 315,
          "text-field": QO,
          "text-font": [`Noto Sans Italic`],
          "text-size": 11.5,
          "text-padding": 6,
        },
        paint: {
          "text-color": n(`#5185a5`, `#99b6cd`),
          "text-halo-color": r,
          "text-halo-width": 1,
        },
      },
    ];
  return {
    version: 8,
    sources: {
      [YO]: { type: `vector`, url: `https://tiles.openfreemap.org/planet` },
    },
    glyphs: `https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf`,
    layers: m,
  };
}
var tk = {
  vending: `M6 9h12l-1.5 12h-9L6 9Zm-1-3h14M11 6l2-4h4`,
  toilet: `M6 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3 14v-2c0-1 1-2 2-2h2c1 0 2 1 2 2v2H7v6H5v-6H3Zm11 2 1.5-5 1-1h3l1 1 1.5 5h-3v4h-2v-4h-3Z`,
  convenience: `M4 10v10h16V10M3 10l2-6h14l2 6H3Zm5 10v-6h4v6m3-6h2`,
  parking: `M8 20V4h5a4 4 0 0 1 0 8H8`,
  coin: `M3 8V6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6V8Zm12 1v.5m0 2.5v.5m0 2.5v.5`,
  bicycle: `M7 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Zm16 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM4 17l5-8 4 8h-3m3 0 4-11h3M8 9H6`,
  wifi: `M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0m-4 4h.01`,
  charging: `M7 3v5m7-5v5M5 8h11v3a5.5 5.5 0 0 1-5.5 5.5v2a2 2 0 0 0 2 2H16m3-11-2 4h4l-2 4`,
  rest: `M6 12V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4M4 11a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3a2 2 0 1 0-4 0v1H6v-1a2 2 0 0 0-2-2Zm2 7v2m12-2v2`,
  bin: `M4 6h16M9 6V4h6v2m3 0-1 14H7L6 6m4 4v6m4-6v6`,
  shop: `M4 10v10h16V10M3 10l2-6h14l2 6H3Zm5 10v-6h4v6`,
  supermarket: `M4 10h16l-2 10H6l-2-10Zm4 0 4-6 4 6`,
  atm: `M3 6h18v12H3zM7 10h10M9 14h6`,
  pharmacy: `M3 8h18v12H3zM8 8V5h8v3m-4 3v6m-3-3h6`,
  bench: `M4 7h16v7H4zm0 7v5m16-5v5m-18-6h20`,
  water: `M12 3C9 8 6 10 6 14a6 6 0 0 0 12 0c0-4-3-6-6-11Z`,
  postbox: `M3 6h18v12H3zM3 7l9 7 9-7`,
  aed: `M12 21S2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-10 13-10 13ZM5 12h4l2-3 2 5 2-2h4`,
  evacuation: `M12 3l8 4v5c0 5-8 9-8 9S4 17 4 12V7zm-3 9 2 2 4-4`,
  park: `M12 2 6 10h3l-5 7h16l-5-7h3ZM12 17v4`,
};
function nk(e, categories) {
  const missing = [...categories].filter(category => tk[category] && !e.hasImage(`pin-${category}`));
  if (!missing.length) return;
  let t = document.createElement(`canvas`);
  ((t.width = 108), (t.height = 117));
  let n = t.getContext(`2d`, { willReadFrequently: !0 });
  if (n)
    for (let i of missing) {
      (n.resetTransform(), n.clearRect(0, 0, t.width, t.height), n.scale(3, 3));
      let r = new Path2D(
        `M18 35l-5.1-6H10a6 6 0 0 1-6-6V9a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6h-2.9L18 35Z`,
      );
      ((n.fillStyle = a[i].color),
        (n.strokeStyle = `#fff`),
        (n.lineWidth = 1.7),
        (n.lineJoin = `round`),
        (n.shadowColor = `rgba(26, 43, 69, 0.30)`),
        (n.shadowOffsetY = 1.1 * 3),
        (n.shadowBlur = 4.5),
        n.fill(r),
        (n.shadowColor = `transparent`),
        n.stroke(r),
        n.translate(10.3, 8.25),
        n.scale(0.64, 0.64),
        (n.lineWidth = 2.4),
        (n.lineCap = `round`),
        n.stroke(new Path2D(tk[i])),
        e.addImage(`pin-${i}`, n.getImageData(0, 0, t.width, t.height), {
          pixelRatio: 3,
        }));
    }
}
var sk = `major-places`,
  ck = `range-fill`,
  lk = new Set([
    `lanes-edge`,
    `main-edge`,
    `highway-edge`,
    `lanes`,
    `main-roads`,
    `highways`,
  ]);
// Station labels are the only style layer that needs a non-facility icon.
function addRailIcon(map) {
  if (map.hasImage('rail')) return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 48;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(2, 2);
  ctx.beginPath();
  ctx.arc(12, 12, 11, 0, 2 * Math.PI);
  ctx.fillStyle = '#375571';
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.stroke(new Path2D('M7 6H17V15H7ZM7 11H17M10 15L7 18M14 15L17 18M8 17H16'));
  map.addImage('rail', ctx.getImageData(0, 0, 48, 48), { pixelRatio: 2 });
}
function uk(e, t) {
  let n = ek(e);
  const detailZoom = t ? 15.2 : 14.25;
  for (const layer of n.layers)
    if ([`blocks`, `path`, `rail-ties`].includes(layer.id)) layer.minzoom = detailZoom;
  n.sources[rk] = gsiRaster;
  let r = n.layers
    .filter((e) => e.type === `line` && lk.has(e.id))
    .map((e) => {
      let t = e.id.endsWith(`-edge`);
      return {
        ...e,
        id: `photo-` + e.id,
        minzoom: e.id.startsWith(`lanes`) ? 15.2 : e.minzoom,
        layout: { ...e.layout, visibility: `none` },
        paint: {
          ...e.paint,
          "line-color": t
            ? `#343b47`
            : e.id === `highways`
              ? `#ffe6a0`
              : `#f1f4f7`,
          "line-opacity": t ? 0.68 : 0.79,
        },
      };
    });
  return (
    n.layers.splice(
      n.layers.findIndex((e) => e.id === sk),
      0,
      {
        id: rk,
        type: `raster`,
        source: rk,
        layout: { visibility: `none` },
        paint: {
          "raster-fade-duration": Ok(120),
          "raster-resampling": "linear",
        },
      },
      ...r,
    ),
    n
  );
}
function dk(e, t, n, r) {
  if (!e.getLayer(ck)) return;
  const satellite = t !== `standard`;
  e.setLayoutProperty(rk, `visibility`, satellite ? `visible` : `none`);
  // The raster already precedes hybrid roads and labels in the style.
  e.setLayoutProperty(ck, 'visibility', satellite ? 'none' : 'visible');
  e.setPaintProperty('range-edge', 'line-color', satellite ? '#fff' : n === 'dark' ? '#90b3ff' : '#2358df');
  const base = ek(n);
  e.setPaintProperty(`background`, `background-color`, satellite ? `#1b2831` :
    base.layers.find(layer => layer.id === `background`).paint[`background-color`]);
  for (const road of lk)
    e.setLayoutProperty(`photo-` + road, `visibility`, r ? `visible` : `none`);
  for (const layer of base.layers) {
    if (layer.source !== YO) continue;
    const show = !satellite || (r && layer.type === `symbol`);
    e.setLayoutProperty(layer.id, `visibility`, show ? (layer.layout?.visibility ?? `visible`) : `none`);
    if (layer.type !== `symbol` || !layer.paint) continue;
    e.setPaintProperty(layer.id, `text-color`, r ? `#fff` : layer.paint[`text-color`]);
    e.setPaintProperty(layer.id, `text-halo-color`, r ? `#19222d` : layer.paint[`text-halo-color`]);
    e.setPaintProperty(layer.id, `text-halo-width`, r ? 2 : layer.paint[`text-halo-width`]);
  }
}
var pk = e();
qO(JO);
var mk = () => ({ type: `FeatureCollection`, features: [] }),
  hk = (e) => [e.lng, e.lat],
  gk = (e, t = {}) => ({
    type: `Feature`,
    geometry: { type: `Point`, coordinates: hk(e) },
    properties: t,
  }),
  _k = (e) => gk(e, { id: e.id, icon: `pin-${e.category}` }),
  vk = (e) => ({ type: `FeatureCollection`, features: e });
function yk(e, t) {
  let n = [];
  (t.focus &&
    t.radius &&
    (n.push({
      type: `Feature`,
      properties: { shape: `ring` },
      geometry: { type: `Polygon`, coordinates: [i(t.focus, t.radius)] },
    }),
    n.push(gk(t.focus, { shape: `center`, personal: !!t.isUserCenter }))),
    t.location &&
      !t.isUserCenter &&
      n.push(gk(t.location, { shape: `center`, personal: !0 })),
    t.placement && n.push(gk(t.placement, { shape: `placement` })),
    e.getSource(`range`)?.setData(vk(n)));
}
const previousPins = new WeakMap();
const pinCollections = new WeakMap();
function bk(map, props, latest) {
  const source = map.getSource('facilities');
  const pins = props.pins;
  if (!source || !pins || previousPins.get(source) === pins) return;
  previousPins.set(source, pins);
  let collection = pinCollections.get(pins);
  if (!collection) {
    collection = { data: vk(pins.map(_k)), categories: new Set(pins.map(pin => pin.category)) };
    pinCollections.set(pins, collection);
  }
  nk(map, collection.categories);
  const ready = source.setData(collection.data);
  reportPinFrame(map, source, pins, latest, props.onPinsRendered, ready);
}
function xk(e, t) {
  const source = e.getSource(`selected`);
  if (!source) return;
  if (t) nk(e, [t.category]);
  source.setData(vk(t ? [_k(t)] : []));
}
function Sk(e, t) {
  e.getSource(`demand`)?.setData(vk(t.map((e) => gk(e, { weight: e.weight }))));
}
function Ck(e) {
  return e === `shortage`
    ? [
        `interpolate`,
        [`linear`],
        [`heatmap-density`],
        0,
        `rgba(213, 110, 33, 0)`,
        0.2,
        `#f4ab5d`,
        0.55,
        `#e66b38`,
        0.8,
        `#b72c52`,
        1,
        `#771a48`,
      ]
    : [
        `interpolate`,
        [`linear`],
        [`heatmap-density`],
        0,
        `rgba(39, 91, 237, 0)`,
        0.18,
        `#66a0ff`,
        0.4,
        `#3263ed`,
        0.65,
        `#6948dc`,
        0.85,
        `#d3429a`,
        1,
        `#fac477`,
      ];
}
function wk(e, t) {
  (e.addSource(`demand`, { type: `geojson`, data: mk() }),
    e.addLayer(
      {
        id: `demand-heat`,
        type: `heatmap`,
        source: `demand`,
        paint: {
          "heatmap-weight": [`get`, `weight`],
          "heatmap-intensity": [
            `interpolate`,
            [`linear`],
            [`zoom`],
            9,
            1.4,
            11,
            2.3,
            14,
            2.7,
          ],
          "heatmap-radius": [
            `interpolate`,
            [`linear`],
            [`zoom`],
            8,
            16,
            11,
            34,
            14,
            58,
            17,
            80,
          ],
          "heatmap-opacity": 0.78,
          "heatmap-color": Ck(t),
        },
      },
      `station-labels`,
    ));
}
function Tk(e, t) {
  let n = t === `dark`,
    r = n ? `#90b3ff` : `#2358df`;
  (e.addSource(`range`, { type: `geojson`, data: mk() }),
    e.addLayer({
      id: `range-fill`,
      minzoom: 10.5,
      source: `range`,
      type: `fill`,
      filter: [`==`, [`get`, `shape`], `ring`],
      paint: {
        "fill-color": n ? `#5180ee` : `#6493ff`,
        "fill-opacity": n ? 0.1 : 0.045,
      },
    }),
    e.addLayer({
      id: `range-edge`,
      minzoom: 10.5,
      source: `range`,
      type: `line`,
      filter: [`==`, [`get`, `shape`], `ring`],
      paint: {
        "line-color": r,
        "line-opacity": 0.59,
        "line-dasharray": [3, 3],
        "line-width": 1.45,
      },
    }),
    e.addLayer({
      id: `search-halo`,
      source: `range`,
      type: `circle`,
      filter: [`==`, [`get`, `shape`], `center`],
      paint: {
        "circle-radius": [`case`, [`get`, `personal`], 17, 13],
        "circle-color": r,
        "circle-opacity": 0.16,
      },
    }),
    e.addLayer({
      id: `search-center`,
      source: `range`,
      type: `circle`,
      filter: [`==`, [`get`, `shape`], `center`],
      paint: {
        "circle-radius": [`case`, [`get`, `personal`], 7, 4.5],
        "circle-color": r,
        "circle-stroke-color": `#fff`,
        "circle-stroke-width": 2,
      },
    }),
    e.addSource(`facilities`, {
      type: `geojson`,
      data: mk(),
      cluster: !0,
      clusterRadius: 44,
      clusterMinPoints: 3,
      clusterMaxZoom: 15,
      maxzoom: 17,
    }),
    e.addLayer({
      id: `clusters`,
      minzoom: 10.5,
      source: `facilities`,
      type: `circle`,
      filter: [`has`, `point_count`],
      paint: {
        "circle-color": n ? `#263d64` : `#ffffff`,
        "circle-radius": [`step`, [`get`, `point_count`], 13, 10, 15, 35, 17],
        "circle-stroke-color": n ? `#90b3ff` : `#7c95c8`,
        "circle-stroke-width": 1.25,
        "circle-opacity": 0.98,
      },
    }),
    e.addLayer({
      id: `cluster-count`,
      minzoom: 10.5,
      source: `facilities`,
      type: `symbol`,
      filter: [`has`, `point_count`],
      layout: {
        "text-field": [`get`, `point_count_abbreviated`],
        "text-font": [`Noto Sans Bold`],
        "text-size": 11,
        "text-allow-overlap": !0,
        "text-ignore-placement": !0,
      },
      paint: { "text-color": n ? `#dbe9ff` : `#1a56cb` },
    }),
    e.addLayer({
      id: `facility-pins`,
      minzoom: 10.5,
      source: `facilities`,
      type: `symbol`,
      filter: [`!`, [`has`, `point_count`]],
      layout: {
        "icon-image": [`get`, `icon`],
        "icon-anchor": `bottom`,
        "icon-offset": [0, 3],
        "icon-size": [
          `interpolate`,
          [`linear`],
          [`zoom`],
          12,
          0.73,
          14,
          0.88,
          16,
          1,
        ],
        "icon-padding": 1,
        "icon-allow-overlap": !1,
        "icon-ignore-placement": !0,
        "symbol-z-order": `viewport-y`,
      },
    }),
    e.addSource(`selected`, { type: `geojson`, data: mk() }),
    e.addLayer({
      id: `selected-shadow`,
      source: `selected`,
      type: `circle`,
      paint: {
        "circle-radius": 13,
        "circle-color": r,
        "circle-opacity": 0.23,
        "circle-stroke-width": 1.4,
        "circle-stroke-color": r,
      },
    }),
    e.addLayer({
      id: `selected-pin`,
      source: `selected`,
      type: `symbol`,
      layout: {
        "icon-image": [`get`, `icon`],
        "icon-anchor": `bottom`,
        "icon-size": 1.16,
        "icon-allow-overlap": !0,
        "icon-ignore-placement": !0,
      },
    }),
    e.addLayer({
      id: `placement`,
      source: `range`,
      type: `circle`,
      filter: [`==`, [`get`, `shape`], `placement`],
      paint: {
        "circle-radius": 8,
        "circle-color": `#145be8`,
        "circle-stroke-width": 3,
        "circle-stroke-color": `#fff`,
      },
    }));
}
function Ek(e, t, latest) {
  t.heatPoints
    ? (wk(e, t.heatMode), Sk(e, t.heatPoints))
    : (Tk(e, t.theme), yk(e, t), bk(e, t, latest), xk(e, t.selected));
}
function Dk(e) {
  let t = e.getCenter().wrap();
  return { lat: t.lat, lng: t.lng };
}
function Ok(e) {
  return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches ? 0 : e;
}
function kk(e) {
  let t = (0, u.useRef)(null),
    n = (0, u.useRef)(null),
    r = (0, u.useRef)(e),
    i = (0, u.useRef)(e.initialCenter),
    a = (0, u.useRef)(e.theme),
    [o, c] = (0, u.useState)(0),
    d = (0, u.useRef)(() => void 0),
    [f, p] = (0, u.useState)(`off`),
    [m, h] = (0, u.useState)(`loading`),
    g = e.heatPoints !== void 0;
  return (
    (0, u.useLayoutEffect)(() => {
      r.current = e;
    }, [e]),
    (0, u.useImperativeHandle)(
      e.ref,
      () => ({
        goTo(e, t) {
          n.current?.easeTo(
            { center: hk(e), zoom: t, duration: Ok(420) },
            { spotProgrammatic: !0 },
          );
        },
        zoomBy(e) {
          let t = n.current;
          t?.easeTo({ zoom: t.getZoom() + e, duration: Ok(250) });
        },
        center: () => (n.current ? Dk(n.current) : void 0),
      }),
      [],
    ),
    (0, u.useEffect)(() => {
      let e = t.current;
      if (!e) return;
      let { theme: o } = r.current,
        s = window.matchMedia(`(max-width: 790px)`).matches,
        c;
      try {
        c = new KO({
          container: e,
          style: g ? ek(o) : uk(o, !s),
          transformRequest: (e) => ({ url: e, referrerPolicy: `no-referrer` }),
          center: hk(i.current),
          zoom: g ? (s ? 10.9 : 11.45) : s ? 13.72 : 14.55,
          minZoom: 3,
          maxZoom: 19,
          maxPitch: 0,
          attributionControl: !1,
          dragPan: !0,
          dragRotate: !1,
          touchZoomRotate: !0,
          doubleClickZoom: !0,
          scrollZoom: !0,
          cooperativeGestures: !1,
          touchPitch: !1,
          pitchWithRotate: !1,
          ...(g
            ? {}
            : {
                maxTileCacheSize: 64,
                pixelRatio: Math.min(window.devicePixelRatio, 2),
                fadeDuration: Ok(140),
              }),
          localIdeographFontFamily: `sans-serif`,
          canvasContextAttributes: { antialias: g },
        });
      } catch {
        h(`error`);
        return;
      }
      a.current = o;
      n.current = c;
      if (g) c.touchZoomRotate.disableRotation();
      const removeTouchListeners = g ? () => {} : bindMapTouch(c);
      let l = !1,
        u = 0,
        f,
        m = !1,
        _ = new Set(),
        v = window.setTimeout(() => {
          l || h(`error`);
        }, 13500),
        y = (e = !1, t = !1) => {
          if (g || !c.getLayer(`range-fill`)) return;
          let n = r.current.mode ?? `standard`,
            i = n !== `standard`,
            s = i && n === `hybrid`;
          if (t && !i) {
            f = n;
            m = s;
          } else if (t || n !== f || m !== s) {
            dk(c, n, r.current.theme, s);
            f = n;
            m = s;
          }
          const status = i ? imageryStatus(_, c.getCenter().wrap(), c.getZoom(), e) : `off`;
          p(status);
          window.clearTimeout(u);
          if (status === `loading`) u = window.setTimeout(() => y(!0), 8500);
        };
      ((d.current = () => y()),
        c.on(`sourcedata`, (e) => {
          if (
            (e.sourceId === `osm` &&
              e.tile?.state === `loaded` &&
              !l &&
              ((l = !0), h(`ready`)),
            e.sourceId === rk &&
              e.tile?.state === `loaded` &&
              e.coord)
          ) {
            let { z: t, x: n, y: r } = e.coord.canonical,
              i = `${t}/${n}/${r}`;
            (_.add(i),
              _.size > 220 && _.delete(_.values().next().value),
              i === imageTile(c.getCenter().wrap().lng, c.getCenter().lat, imageZoom(c.getZoom())) && y());
          }
        }),
        c.on(`style.load`, () => {
          addRailIcon(c);
          (_.clear(), Ek(c, r.current, () => r.current.pins), y(!1, !0));
        }),
        c.on('error', event => {
          if (event.sourceId !== rk || !event.tile?.tileID) return;
          const { z, x, y: row } = event.tile.tileID.canonical;
          _.delete(`${z}/${x}/${row}`);
        }),
        c.on(`idle`, () => y(!0)),
        c.on(`movestart`, (e) => {
          if (!e.spotProgrammatic && !e.spotTouchFrame) r.current.onMovement?.();
        }),
        c.on(`moveend`, (e) => {
          if (e.spotTouchFrame) return;
          let t = c.getBounds(),
            n = !(`spotProgrammatic` in e && e.spotProgrammatic);
          (r.current.onCenter?.(
            Dk(c),
            {
              south: t.getSouth(),
              west: t.getWest(),
              north: t.getNorth(),
              east: t.getEast(),
            },
            n,
            c.getZoom(),
          ),
            r.current.mode && r.current.mode !== `standard` && y());
        }));
      let b = () =>
          ["selected-pin", "facility-pins", "clusters"].filter((e) =>
            c.getLayer(e),
          ),
        x = (e) => {
          let t = b();
          return t.length
            ? c.queryRenderedFeatures(e.point, { layers: t })[0]
            : void 0;
        },
        S = 0;
      (c.on(`mousemove`, (e) => {
        c.isMoving() ||
          S ||
          (S = requestAnimationFrame(() => {
            ((S = 0),
              (c.getCanvas().style.cursor = r.current.picking
                ? `crosshair`
                : x(e)
                  ? `pointer`
                  : ``));
          }));
      }),
        c.on(`click`, (e) => {
          let t = r.current;
          if (t.picking) {
            let n = e.lngLat.wrap();
            t.onPick?.({ lat: n.lat, lng: n.lng });
            return;
          }
          let i = x(e);
          if (i) {
            if (i.layer.id === "clusters" && i.geometry.type === `Point`) {
              let e = i.geometry.coordinates;
              c.getSource(i.layer.source)
                ?.getClusterExpansionZoom(Number(i.properties.cluster_id))
                .then((t) => {
                  n.current === c &&
                    c.easeTo({ center: e, zoom: t, duration: Ok(400) });
                })
                .catch(() => void 0);
            } else
              typeof i.properties.id == `string` &&
                t.onSelect?.(i.properties.id);
          }
        }));
      r.current.onReady?.();
      let width = e.clientWidth, height = e.clientHeight;
      const C = new ResizeObserver(() => {
        if (width === e.clientWidth && height === e.clientHeight) return;
        width = e.clientWidth;
        height = e.clientHeight;
        c.resize({ spotProgrammatic: !0 });
      });
      return (
        C.observe(e),
        () => {
          (window.clearTimeout(v),
            window.clearTimeout(u),
            cancelAnimationFrame(S),
            C.disconnect(),
            removeTouchListeners(),
            c.remove(),
            (n.current = null));
        }
      );
    }, [o, g]),
    (0, u.useEffect)(() => {
      let t = n.current;
      t &&
        a.current !== e.theme &&
        ((a.current = e.theme),
        t.setStyle(
          g
            ? ek(e.theme)
            : uk(e.theme, !window.matchMedia(`(max-width: 790px)`).matches),
          { diff: !1 },
        ));
    }, [e.theme, g]),
    (0, u.useEffect)(() => {
      d.current();
    }, [e.mode]),
    (0, u.useEffect)(() => {
      let {
          top: t = 0,
          bottom: r = 0,
          left: i = 0,
          right: a = 0,
        } = e.padding ?? {},
        o = n.current,
        s = o?.getPadding();
      if (!o || !s || s.top === t && s.bottom === r && s.left === i && s.right === a) return;
      const applyPadding = () => o.jumpTo(
        { padding: { top: t, bottom: r, left: i, right: a } },
        { spotProgrammatic: !0 },
      );
      if (o.touchZoomRotate.isActive() || o.dragPan.isActive()) {
        o.once(`moveend`, applyPadding);
        return () => o.off(`moveend`, applyPadding);
      }
      applyPadding();
    }, [e.padding, o]),
    (0, u.useEffect)(() => {
      n.current && yk(n.current, r.current);
    }, [e.focus, e.radius, e.placement, e.isUserCenter, e.location]),
    (0, u.useEffect)(() => {
      n.current && bk(n.current, r.current, () => r.current.pins);
    }, [e.pins]),
    (0, u.useEffect)(() => {
      n.current && xk(n.current, e.selected);
    }, [e.selected]),
    (0, u.useEffect)(() => {
      n.current && e.heatPoints && Sk(n.current, e.heatPoints);
    }, [e.heatPoints]),
    (0, u.useEffect)(() => {
      n.current?.getLayer(`demand-heat`) &&
        n.current.setPaintProperty(
          `demand-heat`,
          `heatmap-color`,
          Ck(e.heatMode),
        );
    }, [e.heatMode]),
    (0, pk.jsxs)(`div`, {
      className: `map-canvas-frame`,
      "data-base-map": m,
      "data-map-mode": e.mode,
      "data-photo": f,
      children: [
        (0, pk.jsx)(`div`, {
          ref: t,
          className: `map-canvas`,
          role: `region`,
          "aria-label": g
            ? e.heatMode === `shortage`
              ? `供給不足ヒートマップ`
              : `需要ヒートマップ`
            : `周辺施設の地図`,
        }),
        m === `error` && (g || !n.current || e.mode === `standard`) &&
          (0, pk.jsxs)(`div`, {
            className: `map-error`,
            children: [
              (0, pk.jsx)(s, { size: 22, "aria-hidden": `true` }),
              (0, pk.jsx)(`span`, { children: `ベース地図を表示できません` }),
              (0, pk.jsxs)(`button`, {
                className: `subtle-button`,
                onClick: () => {
                  (h(`loading`), c((e) => e + 1));
                },
                children: [(0, pk.jsx)(l, { size: 15 }), ` 再読み込み`],
              }),
            ],
          }),
        m === `loading` && (g || e.mode === `standard`) &&
          (0, pk.jsx)(`span`, {
            className: `sr-only`,
            role: `status`,
            children: `地図を読み込み中`,
          }),
        f === 'loading' && pk.jsx('div', {
          className: 'photo-status photo-loading', role: 'status', children: '画像を読み込み中',
        }),
        [`missing`, `lower-resolution`, `max-native`].includes(f) &&
          (0, pk.jsx)(`div`, {
            className: `photo-status`,
            role: `status`,
            children:
              f === `lower-resolution`
                ? `この縮尺の画像がなく、広域の画像を表示中`
                : f === `max-native` ? `最大解像度の画像を拡大中`
                : `この範囲の画像を取得できません`,
          }),
        (0, pk.jsxs)(`div`, {
          className: `map-attribution`,
          "aria-label": `地図の提供元`,
          children: [
            (0, pk.jsx)(`a`, {
              href: `https://openfreemap.org/`,
              target: `_blank`,
              rel: `noreferrer`,
              children: `OpenFreeMap`,
            }),
            (0, pk.jsx)(`span`, { "aria-hidden": `true`, children: `·` }),
            (0, pk.jsx)(`a`, {
              href: `https://openmaptiles.org/`,
              target: `_blank`,
              rel: `noreferrer`,
              children: `© OpenMapTiles`,
            }),
            (0, pk.jsx)(`span`, { "aria-hidden": `true`, children: `·` }),
            (0, pk.jsx)(`a`, {
              href: `https://www.openstreetmap.org/copyright`,
              target: `_blank`,
              rel: `noreferrer`,
              children: `© OpenStreetMap`,
            }),
            f !== `off` &&
              (0, pk.jsxs)(`span`, {
                className: `photo-credits`,
                children: [
                  (0, pk.jsx)(`a`, {
                    href: `https://maps.gsi.go.jp/development/ichiran.html#seamlessphoto`,
                    target: `_blank`,
                    rel: `noreferrer`,
                    children: `地理院タイル`,
                  }),
                  (0, pk.jsx)(`span`, {
                    "aria-hidden": `true`,
                    children: ` · `,
                  }),
                  (0, pk.jsx)(`span`, { children: `GRUS画像（© Axelspace）` }),
                  (0, pk.jsxs)(`details`, {
                    className: `imagery-attribution`,
                    children: [
                      (0, pk.jsx)(`summary`, { children: `画像の出典` }),
                      (0, pk.jsxs)(`div`, {
                        children: [
                          (0, pk.jsx)(`a`, {
                            href: `https://maps.gsi.go.jp/development/ichiran.html#seamlessphoto`,
                            target: `_blank`,
                            rel: `noreferrer`,
                            children: `国土地理院 全国最新写真（シームレス）`,
                          }),
                          (0, pk.jsx)(`p`, {
                            children: `GRUS画像（© Axelspace）`,
                          }),
                          (0, pk.jsx)(`p`, {
                            children: `Landsat8画像（GSI,TSIC,GEO Grid/AIST）, Landsat8画像（courtesy of the U.S. Geological Survey）, 海底地形（GEBCO）`,
                          }),
                          (0, pk.jsxs)(`p`, {
                            children: [
                              `世界衛星モザイク画像: `,
                              (0, pk.jsx)(`a`, {
                                href: `https://lpdaac.usgs.gov/data_access`,
                                target: `_blank`,
                                rel: `noreferrer`,
                                children: `NASA LP DAAC`,
                              }),
                              ` / USGS EROS Center, Sioux Falls, South Dakota`,
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
          ],
        }),
      ],
    })
  );
}
export { kk as default };
