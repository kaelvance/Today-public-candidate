// Save resources that this page has already requested. The worker only reads
// the browser's HTTP cache, so this does not enqueue extra network requests.
export function preserveVisitedShell() {
  if (!navigator.serviceWorker) return;
  const paths = new Set([location.pathname]);
  function record(entries) {
    for (const entry of entries) {
      if (!entry.name.startsWith(location.origin + '/')) continue;
      const { pathname } = new URL(entry.name);
      if (pathname.includes('/spot/assets/') || pathname.includes('/spot/icons/') ||
          pathname.endsWith('/spot/manifest.webmanifest')) paths.add(pathname);
    }
  }
  let scheduled = false;
  function send() {
    scheduled = false;
    navigator.serviceWorker.ready.then(registration => {
      registration.active?.postMessage({ type:'save-visited-shell', paths:[...paths] });
    });
  }
  function queue() {
    if (scheduled) return;
    scheduled = true;
    if (typeof requestIdleCallback === 'function') requestIdleCallback(send,{timeout:1800});
    else setTimeout(send,300);
  }
  record(performance.getEntriesByType('resource'));
  queue();
  if (typeof PerformanceObserver === 'function') {
    new PerformanceObserver(entries => {
      const count = paths.size;
      record(entries.getEntries());
      if (paths.size !== count) queue();
    }).observe({type:'resource',buffered:true});
  }
  navigator.serviceWorker.addEventListener('controllerchange', queue);
}
