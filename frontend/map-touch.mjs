// MapLibre 6 listens passively on touchstart. Claim a pair on the actual map
// before WebKit can start a document gesture, then let MapLibre handle it.
export function bindMapTouch(map) {
  const surface = map.getCanvasContainer();
  const options = { capture: true, passive: false };
  let pair = false;
  let touchMoved = false;
  let gesture;
  let frame = 0;

  function isMapPair(event) {
    return event.touches.length === 2 &&
      surface.contains(event.touches[0].target) && surface.contains(event.touches[1].target);
  }

  function claimTouch(event) {
    if (!isMapPair(event)) return;
    if (!pair) touchMoved = false;
    pair = true;
    if (event.type === 'touchmove') touchMoved = true;
    if (event.cancelable) event.preventDefault();
  }

  function finishTouch(event) {
    if (!isMapPair(event)) pair = false;
  }

  function startGesture(event) {
    if (!pair) touchMoved = false;
    if (event.cancelable) event.preventDefault();
    const bounds = surface.getBoundingClientRect();
    const anchor = Number.isFinite(event.clientX) && Number.isFinite(event.clientY)
      ? map.unproject([event.clientX - bounds.left, event.clientY - bounds.top])
      : map.getCenter();
    gesture = { anchor, zoom: map.getZoom(), bearing: map.getBearing(), changed: false };
  }

  function applyGesture() {
    frame = 0;
    // Prefer the native two-touch handler whenever it receives motion.
    if (!gesture || touchMoved || !gesture.scale) return;
    if (!gesture.changed) map.fire('movestart', { spotTouchStart: true });
    gesture.changed = true;
    const zoom = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(),
      gesture.zoom + Math.log2(gesture.scale)));
    map.easeTo({
      zoom, bearing: gesture.bearing + gesture.rotation,
      around: gesture.anchor, duration: 0, animate: false,
    }, { spotTouchFrame: true });
  }

  function changeGesture(event) {
    if (event.cancelable) event.preventDefault();
    if (touchMoved || !gesture || !(event.scale > 0)) return;
    gesture.scale = event.scale;
    gesture.rotation = Number.isFinite(event.rotation) ? event.rotation : 0;
    if (!frame) frame = requestAnimationFrame(applyGesture);
  }

  function endGesture(event) {
    if (event.cancelable) event.preventDefault();
    if (frame) {
      cancelAnimationFrame(frame);
      applyGesture();
    }
    const changed = gesture?.changed;
    gesture = undefined;
    if (!pair) touchMoved = false;
    if (changed) map.fire('moveend', { spotTouchCommit: true });
  }

  const listeners = {
    touchstart: claimTouch, touchmove: claimTouch,
    touchend: finishTouch, touchcancel: finishTouch,
    gesturestart: startGesture, gesturechange: changeGesture, gestureend: endGesture,
  };
  for (const [type, listener] of Object.entries(listeners)) {
    surface.addEventListener(type, listener, options);
  }
  return () => {
    cancelAnimationFrame(frame);
    for (const [type, listener] of Object.entries(listeners)) {
      surface.removeEventListener(type, listener, options);
    }
  };
}
