// App state ($state), saved locally first (local-first, plan §2) and synced optionally.
import { STARTER_LESSONS } from './starter.js';
import { applyAnswer, isMastered, emptySkill } from './quiz.js';
import { merge } from './merge.js';

const KEY = 'mandarin';
const DEFAULT_SETTINGS = { expert: false, sessionLen: 15, theme: 'auto', sfx: true, haptics: true, rate: 0.9, t: 0 };

export function freshState() {
  return {
    v: 1,
    lessons: STARTER_LESSONS.map((l) => ({ ...l, words: [...l.words], t: 0 })),
    progress: {}, seen: {}, lookups: {}, texts: {}, days: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw?.v === 1) return { ...freshState(), ...raw, settings: { ...DEFAULT_SETTINGS, ...raw.settings } };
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
      localStorage.setItem(KEY, json);
      listeners.forEach((fn) => fn());
    }, 300);
  });
});

export const snapshot = () => $state.snapshot(db);
export function replaceState(next) {
  for (const k of Object.keys(db)) delete db[k];
  Object.assign(db, next);
}
export const mergeIn = (remote) => replaceState(merge(snapshot(), remote));

const now = () => Date.now();
const today = () => new Date().toLocaleDateString('sv'); // YYYY-MM-DD in local time
const uid = () => 'l' + now().toString(36) + Math.random().toString(36).slice(2, 5);

function bumpDay(field, by = 1) {
  const d = (db.days[today()] ??= { ok: 0, bad: 0, unlocks: 0, mastered: 0, texts: 0, t: 0 });
  d[field] = (d[field] ?? 0) + by;
  d.t = now();
}

// ── Lessons ──────────────────────────────────────────────────
export const activeLessons = () => db.lessons.filter((l) => !l.del);
export const lessonById = (id) => db.lessons.find((l) => l.id === id);
export const libraryIds = () => [...new Set(activeLessons().flatMap((l) => l.words))];
export const lessonsOf = (wordId) => activeLessons().filter((l) => l.words.includes(wordId));

export function addLesson(title, zh = '') {
  const l = { id: uid(), title: title.trim() || 'New lesson', zh: zh.trim(), words: [], text: null, t: now() };
  db.lessons.push(l);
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
  bumpDay(opts.correct ? 'ok' : 'bad');
  if (ev.unlocked) bumpDay('unlocks');
  const mastered = !before && isMastered(db.progress[wordId]);
  if (mastered) bumpDay('mastered');
  return { ...ev, mastered };
}

export function textDone(textId) {
  if (db.texts[textId]?.done) return false;
  db.texts[textId] = { done: now(), t: now() };
  bumpDay('texts');
  return true;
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
