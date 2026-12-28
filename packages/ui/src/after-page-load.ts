/**
 * Runs `run` once the page has finished loading and the browser has a quiet moment, at least `delayMs` later, so
 * extras (animations, files for later) don't slow the page down. Returns a function that cancels it.
 */
export function afterPageLoad(run: () => void, delayMs = 0): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancelled = false;
  const go = () => {
    if (!cancelled) run();
  };
  const start = () => {
    timer = setTimeout(() => {
      // Safari has no requestIdleCallback
      if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 3000 });
      else go();
    }, delayMs);
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
  return () => {
    cancelled = true;
    clearTimeout(timer);
    window.removeEventListener('load', start);
  };
}
