// Cache only category/public combinations for the current ranked data.
// Search text is applied to the selected group and does not expand the cache.
export function createResultSelector(rows, { featured, publicAccess, radius, favorites }) {
  const nearby = favorites ? rows : rows.filter(({ distance }) => distance <= radius);
  const cache = new Map();
  return (category, publicOnly, query, index) => {
    const group = category === 'featured' && (favorites || query) ? 'all' : category;
    const key = group + (publicOnly ? ':public:' + category : '');
    if (!cache.has(key)) {
      cache.set(key, nearby.filter(({ facility }) =>
        (group === 'all' || (group === 'featured'
          ? featured(facility) : facility.categories.includes(group))) &&
        (!publicOnly || publicAccess(facility, category))));
    }
    const matched = cache.get(key);
    return query ? matched.filter(({ facility }) => index.get(facility.id)?.includes(query)) : matched;
  };
}

const markerLists = new WeakMap();
export function categoryPins(rows, category, displayCategory) {
  let variants = markerLists.get(rows);
  if (!variants) {
    variants = new Map();
    markerLists.set(rows, variants);
  }
  if (!variants.has(category)) variants.set(category, rows.map(({ facility }) => ({
    id: facility.id, lat: facility.lat, lng: facility.lng, category: displayCategory(facility, category),
  })));
  return variants.get(category);
}

export function useMapStartup({ useState, useEffect, useCallback }, facilitiesReady) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (enabled) return;
    const deadline = setTimeout(() => setEnabled(true), 180);
    return () => clearTimeout(deadline);
  }, [enabled]);
  useEffect(() => {
    if (enabled || !facilitiesReady) return;
    // Let the browser present the facility list before starting MapLibre.
    let next;
    const first = requestAnimationFrame(() => {
      next = requestAnimationFrame(() => setEnabled(true));
    });
    return () => {
      cancelAnimationFrame(first);
      if (next !== undefined) cancelAnimationFrame(next);
    };
  }, [enabled, facilitiesReady]);
  const startMap = useCallback(() => setEnabled(true), []);
  return [enabled, startMap];
}

export function reportPinFrame(map, source, pins, latest, notify, ready) {
  if (!notify) return;
  Promise.resolve(ready).then(() => {
    if (latest() !== pins || map.getSource(source.id) !== source) return;
    const frame = () => {
      if (latest() !== pins || map.getSource(source.id) !== source) {
        map.off('render', frame);
      } else if (map.isSourceLoaded(source.id)) {
        map.off('render', frame);
        notify(pins);
      }
    };
    map.on('render', frame);
    map.triggerRepaint();
  }).catch(() => {});
}
