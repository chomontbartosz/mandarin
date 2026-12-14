// UI state shared between screens: current tab, open sheets, practice, toasts.
import { db, libraryIds, STORAGE } from './store.svelte.js';

class AppState {
  dict = $state.raw(null); // big, read-only → not deeply reactive
  tab = $state('lessons');
  /** Practice config: { words, mode, n, title } or null */
  practice = $state(null);
  /** Word card sheet: word id or null */
  word = $state(null);
  settings = $state(false);
  progress = $state(false); // Progress sheet (XP, streak, heatmap, seals)
  /** Drill screen: { type, words, n, key } or null (koncepcja §6.6.1) */
  drill = $state(null);
  modes = $state(false);
  toasts = $state([]);
  /** Full-screen mastery moment: word id or null */
  mastery = $state(null);
  sync = $state('off'); // 'ok' | 'wait' | 'off'
  /** New app version: null | 'ready' (downloaded, waiting) | 'installing' — src/lib/update.js */
  update = $state(null);
  /** Optional account: { email, token, last } — stored apart from the synced state. */
  account = $state(JSON.parse(localStorage.getItem(STORAGE.account) || 'null'));
  /** Result of the last finished session on this device: { ok, n, unlocks, mastered, t } or null. */
  last = $state(JSON.parse(localStorage.getItem(STORAGE.last) || 'null'));
  /** Day (YYYY-MM-DD) on which the account nudge on the home screen was dismissed. */
  nudgeDismissed = $state(localStorage.getItem(STORAGE.banner));
  /** Sky behind the home header ('dawn' · 'day' · 'dusk' · 'night') while the home screen is shown, else null. */
  sky = $state(null);
}
export const app = new AppState();

/** Word by id: dictionary first, then the user's own phrases (Combine words). */
export const W = (id) => app.dict?.get(id) ?? db.custom?.[id];

/** only = question types for Smart Mix (default: the ones chosen in Custom session, Settings `mixSkills`). */
export function startPractice({ words = libraryIds(), mode = 'mix', n = db.settings.sessionLen, title = '', only = db.settings.mixSkills } = {}) {
  app.modes = false;
  app.word = null;
  app.practice = { words, mode, n, title, only: mode === 'mix' ? only : null, key: Date.now() };
}

/** Drills (Custom session, LISTEN): same defaults as a practice session. */
export function startDrill(type, { words = libraryIds(), n = db.settings.sessionLen } = {}) {
  app.modes = false;
  app.drill = { type, words, n, key: Date.now() };
}

let toastId = 0;
export function toast(text, { holo = false, ms = 2600 } = {}) {
  const id = ++toastId;
  app.toasts = [...app.toasts, { id, text, holo }];
  setTimeout(() => (app.toasts = app.toasts.filter((t) => t.id !== id)), ms);
}

export function setAccount(acc) {
  app.account = acc;
  if (acc) localStorage.setItem(STORAGE.account, JSON.stringify(acc));
  else localStorage.removeItem(STORAGE.account);
}

export function setLast(v) {
  app.last = v;
  if (v) localStorage.setItem(STORAGE.last, JSON.stringify(v));
  else localStorage.removeItem(STORAGE.last);
}

export function dismissNudge(day) {
  app.nudgeDismissed = day;
  localStorage.setItem(STORAGE.banner, day);
}
