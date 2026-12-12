// App updates (koncepcja §6.9): the service worker downloads a new version in the background and waits.
// Settings then shows "Update available" (red dot on the settings icon); one tap installs it and reloads.
// No automatic reload — it would interrupt a practice session.
import { registerSW } from 'virtual:pwa-register';
import { app } from './app.svelte.js';

const CHECK_EVERY = 30 * 60 * 1000; // also checked every time the app comes back to the foreground
let apply = null;

export function initUpdates() {
  if (!('serviceWorker' in navigator)) return;
  apply = registerSW({
    onNeedRefresh: () => (app.update = 'ready'),
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
      setInterval(check, CHECK_EVERY);
      // An installed PWA on iOS is usually resumed, not reloaded — so look for a new version on every resume.
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    },
  });
}

/** Installs the waiting version and reloads the page. */
export function installUpdate() {
  app.update = 'installing';
  if (apply) apply(true);
  setTimeout(() => location.reload(), 3000); // fallback if the new worker does not take over
}
