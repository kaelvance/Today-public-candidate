const stops = ['stowed', 'collapsed', 'peek', 'expanded'];
const limit = (value, min, max) => Math.min(max, Math.max(min, value));

export function sheetHeights(height, toolbarBottom) {
  const mapClearance = Math.min(110, Math.round(height * 0.20));
  const max = Math.max(138, height - Math.max(58, toolbarBottom + mapClearance));
  return {
    stowed: 44,
    collapsed: 76,
    peek: Math.round(limit(height * 0.46, 106, max - 28)),
    expanded: max,
  };
}

export function snapSheet(sheet, heights, distance, velocity) {
  if (Math.abs(distance) < 16) return sheet;
  const position = heights[sheet] + distance + limit(velocity * 135, -150, 150);
  const nearest = stops.reduce((best, candidate) =>
    Math.abs(heights[candidate] - position) < Math.abs(heights[best] - position)
      ? candidate : best, sheet);
  if (nearest !== sheet || Math.abs(distance) < 38) return nearest;
  return stops[limit(stops.indexOf(sheet) + Math.sign(distance), 0, stops.length - 1)];
}

export function useSpotBottomSheet(React) {
  const { useState, useRef, useLayoutEffect } = React;
  const [sheet, setSheet] = useState('peek');
  const [metrics, setMetrics] = useState({ height: 0, width: 0, mobile: false, toolbarBottom: 0, navHeight: 0 });
  const workbench = useRef(null);
  const measure = useRef();
  const settings = useRef();
  const drag = useRef();
  const frame = useRef(0);
  const settleOffset = useRef(null);
  const snapAnimation = useRef(null);
  const suppressClick = useRef(false);
  const heights = sheetHeights(metrics.height, metrics.toolbarBottom);
  const height = metrics.mobile && metrics.height ? heights[sheet] : 0;
  settings.current = { sheet, heights, height, mobile: metrics.mobile };

  function resetDrag() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    drag.current = undefined;
    workbench.current?.removeAttribute('data-dragging');
    workbench.current?.style.removeProperty('--drag-offset');
    workbench.current?.style.removeProperty('--drag-space');
  }

  function step(direction) {
    setSheet(current => stops[limit(stops.indexOf(current) + direction, 0, stops.length - 1)]);
  }

  function start(id, y, time) {
    if (!settings.current.mobile || drag.current) return false;
    snapAnimation.current?.cancel();
    workbench.current?.removeAttribute('data-settling');
    suppressClick.current = false;
    drag.current = { id, y, last: y, time, speed: 0 };
    return true;
  }

  function update(id, y, time) {
    const active = drag.current;
    if (!active || active.id !== id) return;
    const distance = active.y - y;
    if (Math.abs(distance) < 5 && !suppressClick.current) return;
    suppressClick.current = true;
    active.speed = 0.3 * active.speed + 0.7 * (active.last - y) / Math.max(8, time - active.time);
    active.last = y;
    active.time = time;
    active.distance = distance;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const root = workbench.current;
      const { heights, height } = settings.current;
      root?.setAttribute('data-dragging', '');
      root?.style.setProperty('--drag-offset',
        `${height - limit(height + active.distance, heights.stowed, heights.expanded)}px`);
      root?.style.setProperty('--drag-space', `${heights.expanded - heights.stowed}px`);
    });
  }

  function animateSnap() {
    const root = workbench.current;
    const offset = settleOffset.current;
    if (offset === null) return;
    settleOffset.current = null;
    resetDrag();
    const sidebar = root?.querySelector('.sidebar');
    if (!sidebar?.animate || Math.abs(offset) < 1 ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root?.removeAttribute('data-settling');
      return;
    }
    const animation = sidebar.animate([
      { transform: `translate3d(0, ${offset}px, 0)` },
      { transform: 'translate3d(0, 0, 0)' },
    ], { duration: 210, easing: 'cubic-bezier(.2,.78,.28,1)' });
    snapAnimation.current = animation;
    const clear = () => {
      if (snapAnimation.current !== animation) return;
      snapAnimation.current = null;
      root.removeAttribute('data-settling');
    };
    animation.finished.then(clear, clear);
  }

  function finishDrag(next) {
    const active = drag.current;
    if (!active) return;
    const { sheet, heights, height } = settings.current;
    if (active.distance === undefined) {
      resetDrag();
      return;
    }
    // Commit the new layout before painting, then animate from the dragged
    // position. The temporary oversized drag layout must never animate its height.
    const visibleHeight = limit(height + active.distance, heights.stowed, heights.expanded);
    settleOffset.current = heights[next] - visibleHeight;
    workbench.current?.setAttribute('data-settling', '');
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    drag.current = undefined;
    if (next === sheet) animateSnap();
    else setSheet(next);
  }

  function cancelDrag() {
    finishDrag(settings.current.sheet);
  }

  function end(id, y, time) {
    const active = drag.current;
    if (!active || active.id !== id) return;
    const { sheet, heights } = settings.current;
    finishDrag(snapSheet(sheet, heights, active.y - y, time - active.time < 96 ? active.speed : 0));
  }

  useLayoutEffect(() => {
    const root = workbench.current;
    if (!root) return;
    const app = root.parentElement;
    const narrow = matchMedia('(max-width: 790px)');
    const viewport = window.visualViewport;
    const toolbar = root.querySelector('.experience-toolbar');
    const nav = app.querySelector('.bottom-bar');
    const panel = root.querySelector('.panel-scroll');
    const read = () => {
      const navHeight = nav?.clientHeight ?? 0;
      const next = { height: root.clientHeight - navHeight, width: root.clientWidth,
        mobile: narrow.matches, navHeight,
        toolbarBottom: Math.round(toolbar.getBoundingClientRect().bottom - root.getBoundingClientRect().top) };
      setMetrics(current => Object.keys(next).every(key => current[key] === next[key]) ? current : next);
    };
    const resize = () => {
      // A page-level pinch must not be interpreted as a keyboard.
      if (viewport && Math.abs(viewport.scale - 1) > 0.02) return;
      if (narrow.matches && viewport && document.activeElement?.matches('input, textarea') &&
          window.innerHeight - viewport.height > 96) {
        app.style.setProperty('--app-height', `${Math.floor(viewport.height)}px`);
      } else app.style.removeProperty('--app-height');
      read();
    };
    const observer = new ResizeObserver(read);
    for (const element of [root, toolbar, nav]) if (element) observer.observe(element);
    measure.current = read;
    read();

    // Leave native vertical scrolling alone except for a single downward pull
    // that started at the top. Interactive input controls keep their touches.
    let pull;
    const touchStart = event => {
      if (event.touches.length !== 1) {
        if (pull?.claimed) cancelDrag();
        pull = undefined;
        return;
      }
      if (!settings.current.mobile || panel.scrollTop > 1 ||
          event.target.closest('input, textarea, select, [contenteditable]')) return;
      const finger = event.touches[0];
      pull = { id: finger.identifier, x: finger.clientX, y: finger.clientY, time: event.timeStamp };
    };
    const touchMove = event => {
      if (!pull || event.touches.length !== 1) return;
      const finger = event.touches[0];
      if (finger.identifier !== pull.id) return;
      const dy = finger.clientY - pull.y;
      const dx = finger.clientX - pull.x;
      if (!pull.claimed) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        if (dy < 0 || Math.abs(dx) > dy || panel.scrollTop > 1 || !event.cancelable) {
          pull = undefined;
          return;
        }
        pull.claimed = start('list', pull.y, pull.time);
      }
      if (!pull.claimed) return;
      if (event.cancelable) event.preventDefault();
      update('list', finger.clientY, event.timeStamp);
    };
    const touchEnd = event => {
      if (pull?.claimed) {
        const finger = Array.from(event.changedTouches).find(touch => touch.identifier === pull.id);
        if (finger && event.type !== 'touchcancel') end('list', finger.clientY, event.timeStamp);
        else cancelDrag();
      }
      pull = undefined;
    };
    panel.addEventListener('touchstart', touchStart, { passive: true });
    panel.addEventListener('touchmove', touchMove, { passive: false });
    panel.addEventListener('touchend', touchEnd);
    panel.addEventListener('touchcancel', touchEnd);
    narrow.addEventListener('change', resize);
    viewport?.addEventListener('resize', resize);
    app.addEventListener('focusin', resize);
    app.addEventListener('focusout', resize);
    window.addEventListener('resize', resize);
    return () => {
      observer.disconnect();
      panel.removeEventListener('touchstart', touchStart);
      panel.removeEventListener('touchmove', touchMove);
      panel.removeEventListener('touchend', touchEnd);
      panel.removeEventListener('touchcancel', touchEnd);
      narrow.removeEventListener('change', resize);
      viewport?.removeEventListener('resize', resize);
      app.removeEventListener('focusin', resize);
      app.removeEventListener('focusout', resize);
      window.removeEventListener('resize', resize);
      app.style.removeProperty('--app-height');
      snapAnimation.current?.cancel();
      resetDrag();
    };
  }, []);
  useLayoutEffect(() => {
    measure.current?.();
    animateSnap();
  }, [sheet]);

  return { sheet, setSheet, workbench, ...metrics, height,
    desktopPadding: Math.min(426, Math.max(336, metrics.width * 0.29)) + 22,
    step, suppressClick, resetDrag: cancelDrag,
    press(event) {
      if (event.button === 0 && event.isPrimary && start(event.pointerId, event.clientY, event.timeStamp))
        event.currentTarget.setPointerCapture(event.pointerId);
    },
    move: event => update(event.pointerId, event.clientY, event.timeStamp),
    release: event => end(event.pointerId, event.clientY, event.timeStamp),
  };
}
