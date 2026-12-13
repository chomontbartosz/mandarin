// App state ($state), saved locally first (local-first, koncepcja §2) and synced optionally.
import { STARTER_LESSONS } from './starter.js';
import { applyAnswer, isMastered, emptySkill } from './quiz.js';
import { merge } from './merge.js';
import { dayXP, dayKey } from './game.js';
import { orderLessons } from './lessons.js';

/** localStorage keys of this app — the only place they are spelled out. `state` is synced; the rest stay on the device. */
export const STORAGE = { state: 'mandarin', account: 'mandarin-account', last: 'mandarin-last', banner: 'mandarin-banner', reports: 'mandarin-reports' };
/** Settings: the choices offered (Settings, Custom session) and the defaults — the only place for both. */
export const OPTIONS = { sessionLen: [10, 15, 20, 30], goal: [20, 50, 100], rate: { min: 0.7, max: 1, step: 0.05 } };
const DEFAULT_SETTINGS = { expert: false, sessionLen: 15, theme: 'auto', sfx: true, haptics: true, rate: 0.9, keyboard: 'auto', goal: OPTIONS.goal[0], mixSkills: null, t: 0 };
/** Fills settings missing in older saves or synced states, so views never need their own defaults. */
const EMPTY_LAYOUT = { order: [], active: null, t: 0 };
const withDefaults = (s) => ({ ...s, settings: { ...DEFAULT_SETTINGS, ...s.settings }, layout: s.layout ?? { ...EMPTY_LAYOUT } });

export function freshState() {
  return {
    v: 1,
    lessons: STARTER_LESSONS.map((l) => ({ ...l, words: [...l.words], t: 0 })),
    progress: {}, seen: {}, lookups: {}, texts: {}, days: {}, custom: {}, seals: {},
    settings: { ...DEFAULT_SETTINGS },
    layout: { ...EMPTY_LAYOUT }, // lesson order and the active lesson (src/lib/lessons.js)
  };
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE.state));
    if (raw?.v === 1) return withDefaults({ ...freshState(), ...raw });
  } catch {}
  return freshState();
}

export const db = $state(load());
/** Listeners called (debounced) after every change — used by sync.js. */
const listeners = new Set();
export const onChange = (fn) => (listeners.add(fn), () => listeners.delete(fn));

let timer;
$effect.root(() => {
  $effect(() => {
    const json = JSON.stringify(db); // tracks the whole state deeply
    clearTimeout(timer);
    timer = setTimeout(() => {
      localStorage.setItem(STORAGE.state, json);
      listeners.forEach((fn) => fn());
    }, 300);
  });
});

export const snapshot = () => $state.snapshot(db);
export function replaceState(next) {
  for (const k of Object.keys(db)) delete db[k];
  Object.assign(db, withDefaults(next));
}
export const mergeIn = (remote) => replaceState(merge(snapshot(), remote));

const now = () => Date.now();
const today = () => dayKey(now());
const uid = () => 'l' + now().toString(36) + Math.random().toString(36).slice(2, 5);

/** Adds to today's counters; returns true when this pushed today's XP over the daily goal (koncepcja §12.1). */
function bumpDay(field, by = 1) {
  const d = (db.days[today()] ??= { ok: 0, bad: 0, unlocks: 0, mastered: 0, texts: 0, t: 0 });
  d[field] = (d[field] ?? 0) + by;
  d.t = now();
  if (d.g || dayXP(d) < db.settings.goal) return false;
  d.g = 1;
  return true;
}
/** Bonus XP for activities outside the skills (LISTEN, WRITE practice, tone drills). */
export const addXP = (n) => bumpDay('x', n);
/** Records seals 印 (id → date earned); returns the ones that are new. */
export function earnSeals(ids) {
  const fresh = ids.filter((id) => !db.seals[id]);
  for (const id of fresh) db.seals[id] = now();
  return fresh;
}

// ── Lessons ──────────────────────────────────────────────────
export const activeLessons = () => db.lessons.filter((l) => !l.del);
/** Lessons in the order shown on the home screen (src/lib/lessons.js). */
export const orderedLessons = () => orderLessons(db.lessons, db.layout);
/** Saves a new order and/or the active lesson (Reorder mode, new lesson). */
export function saveLayout(order, active) {
  db.layout = { order: [...order], active, t: now() };
}
export const lessonById = (id) => db.lessons.find((l) => l.id === id);
export const libraryIds = () => [...new Set(activeLessons().flatMap((l) => l.words))];
export const lessonsOf = (wordId) => activeLessons().filter((l) => l.words.includes(wordId));

export function addLesson(title, zh = '') {
  const l = { id: uid(), title: title.trim() || 'New lesson', zh: zh.trim(), words: [], text: null, t: now() };
  db.lessons.push(l);
  saveLayout(db.layout.order, l.id); // a new lesson goes on top and becomes the active one
  return l.id;
}
export function updateLesson(id, patch) {
  const l = lessonById(id);
  if (l) Object.assign(l, patch, { t: now() });
}
export const deleteLesson = (id) => updateLesson(id, { del: true, words: [] });
export function addWord(lessonId, wordId) {
  const l = lessonById(lessonId);
  if (l && !l.words.includes(wordId)) updateLesson(lessonId, { words: [...l.words, wordId] });
}
/** Own phrase built from dictionary words ("Combine words"), e.g. 药 + 单子 → 药单子. Returns its id. */
export function addCustom(parts, meaning) {
  const h = parts.map((w) => w.h).join(''), p = parts.map((w) => w.p).join(' ');
  const id = h + '|' + p;
  db.custom[id] = { id, h, p, k: parts.map((w) => w.k).join(''), m: [meaning.trim() || parts.map((w) => w.m[0]).join(' + ')], custom: 1, f: 999999, t: now() };
  return id;
}
export function removeWord(lessonId, wordId) {
  const l = lessonById(lessonId);
  if (l) updateLesson(lessonId, { words: l.words.filter((w) => w !== wordId) });
}

// ── Learning ─────────────────────────────────────────────────
export const skillState = (wordId, skill) => db.progress[wordId]?.[skill] ?? emptySkill();
export const markSeen = (wordId) => { if (!db.seen[wordId]) db.seen[wordId] = now(); };
export const lookup = (wordId) => { db.lookups[wordId] = (db.lookups[wordId] ?? 0) + 1; };

/** Apply an answer; returns events { streak, unlocked, rusted, mastered }. */
export function recordAnswer(wordId, skill, opts) {
  const before = isMastered(db.progress[wordId]);
  const { st, ev } = applyAnswer(db.progress[wordId]?.[skill], { ...opts, now: now() });
  (db.progress[wordId] ??= {})[skill] = st;
  let goal = bumpDay(opts.correct ? 'ok' : 'bad');
  bumpDay((opts.correct ? 'ok_' : 'bad_') + skill); // per-skill daily counts → this week's accuracy (Progress)
  if (ev.unlocked) goal = bumpDay('unlocks') || goal;
  const mastered = !before && isMastered(db.progress[wordId]);
  if (mastered) goal = bumpDay('mastered') || goal;
  return { ...ev, mastered, goal };
}

/** Marks a READ text understood; returns false if it already was, else { goal } (daily goal just reached). */
export function textDone(textId) {
  if (db.texts[textId]?.done) return false;
  db.texts[textId] = { done: now(), t: now() };
  return { goal: bumpDay('texts') };
}

// ── Settings & backup ────────────────────────────────────────
export const setSetting = (k, v) => { db.settings[k] = v; db.settings.t = now(); };
export const exportJSON = () => JSON.stringify(snapshot(), null, 1);
export function importJSON(text) {
  const data = JSON.parse(text);
  if (data?.v !== 1) throw new Error('Not a Mandarin backup');
  mergeIn(data);
}
export const resetProgress = () => replaceState({ ...freshState(), settings: { ...db.settings } });
