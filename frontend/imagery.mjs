export const photoSource = 'gsi-photo';
export const gsiRaster = {
  type: 'raster', tileSize: 256, minzoom: 2, maxzoom: 18,
  tiles: ['https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg'],
};

export function imageZoom(mapZoom) {
  // MapLibre raster sources round the effective zoom, adding one when tileSize=256.
  return Math.max(2, Math.min(18, Math.round(mapZoom + 1)));
}

export function imageTile(lng, lat, zoom) {
  const scale = 2 ** zoom;
  const x = Math.min(scale - 1, Math.max(0, Math.floor((lng + 180) / 360 * scale)));
  const normalized = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2;
  const y = Math.min(scale - 1, Math.max(0, Math.floor(normalized * scale)));
  return `${zoom}/${x}/${y}`;
}

export function imageryStatus(available, {lng, lat}, zoom, settled) {
  const target = imageZoom(zoom);
  if (available.has(imageTile(lng, lat, target))) {
    if (target <= 13) return 'satellite';
    return zoom + 1 > gsiRaster.maxzoom + 0.5 ? 'max-native' : 'ready';
  }
  if (!settled) return 'loading';
  for (let parent = target - 1; parent >= 2; parent--) {
    if (available.has(imageTile(lng, lat, parent))) return 'lower-resolution';
  }
  return 'missing';
}
