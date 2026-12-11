// UI state shared between screens: current tab, open sheets, practice, toasts.
import { db, libraryIds } from './store.svelte.js';

class AppState {
  dict = $state.raw(null); // big, read-only → not deeply reactive
  tab = $state('lessons');
  /** Practice config: { words, mode, n, title } or null */
  practice = $state(null);
  /** Word card sheet: word id or null */
  word = $state(null);
  settings = $state(false);
  modes = $state(false);
  toasts = $state([]);
  /** Full-screen mastery moment: word id or null */
  mastery = $state(null);
  sync = $state('off'); // 'ok' | 'wait' | 'off'
  /** Optional account: { email, token, last } — stored apart from the synced state. */
  account = $state(JSON.parse(localStorage.getItem('mandarin-account') || 'null'));
}
export const app = new AppState();

export const W = (id) => app.dict?.get(id);

export function startPractice({ words = libraryIds(), mode = 'mix', n = db.settings.sessionLen, title = '' } = {}) {
  app.modes = false;
  app.word = null;
  app.practice = { words, mode, n, title, key: Date.now() };
}

let toastId = 0;
export function toast(text, { holo = false, ms = 2600 } = {}) {
  const id = ++toastId;
  app.toasts = [...app.toasts, { id, text, holo }];
  setTimeout(() => (app.toasts = app.toasts.filter((t) => t.id !== id)), ms);
}

export function setAccount(acc) {
  app.account = acc;
  if (acc) localStorage.setItem('mandarin-account', JSON.stringify(acc));
  else localStorage.removeItem('mandarin-account');
}
