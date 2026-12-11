// Dictionary: loading, indexing and search for PinyinInput / LIBRARY.
import { keyOf, normalize, syllablesOf } from './pinyin.js';

/** Build lookup structures from dict.json data ({ audio, s, w }). */
export function indexDict(data) {
  const words = data.w;
  for (const w of words) w.id ??= w.h + '|' + w.p; // dict-more.json leaves ids out to stay small
  const byId = new Map(words.map((w) => [w.id, w]));
  const byKey = new Map();
  for (const w of words) (byKey.get(w.k) ?? byKey.set(w.k, []).get(w.k)).push(w);
  for (const w of words) w.i = syllablesOf(w.p).map((s) => s[0]).join(''); // initials
  return { words, byKey, get: (id) => byId.get(id), audio: data.audio, syllables: new Set(data.s.split(' ')) };
}

/** File name of our neural word recording (a: 2): code points, ASCII-safe for any FTP server. */
export const ttsFile = (h) => [...h].map((c) => c.codePointAt(0).toString(16)).join('-') + '.mp3';

let cache = null;
const get = (file) => fetch(import.meta.env.BASE_URL + 'data/' + file).then((r) => r.json());
/** HSK words first (fast start; cached by the service worker for offline use). */
export function loadDict() {
  cache ??= get('dict.json').then((data) => Object.assign(indexDict(data), { raw: data }));
  return cache;
}
/** Then the rest of CC-CEDICT (~105k words) in the background → a new, complete index. */
export async function loadMore(dict) {
  const more = await get('dict-more.json');
  return Object.assign(indexDict({ ...dict.raw, w: [...dict.raw.w, ...more.w] }), { raw: dict.raw, full: true });
}

const flat = (p) => normalize(p.toLowerCase());
const lvl = (w) => w.l || 7;

/** Distinct readings for a toneless key, most frequent first: ['hǎo', 'hào']. */
export function readings(dict, input, within) {
  const list = (dict.byKey.get(keyOf(input)) ?? []).filter((w) => !within || within.has(w.id));
  const seen = new Map();
  for (const w of [...list].sort((a, b) => a.f - b.f)) {
    const p = syllablesOf(w.p).join(' ');
    if (!seen.has(p)) seen.set(p, w.f);
  }
  return [...seen.keys()];
}

/**
 * Word-mode search: exact key → key prefix → initials (nh → 你好) → English (optional).
 * opts: { tone, within: Set<id>, english, limit }
 */
export function search(dict, input, { tone = null, within = null, english = false, limit = 12 } = {}) {
  const q = input.trim().toLowerCase();
  if (!q) return [];
  const k = keyOf(q);
  const typedTone = /[0-5āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(q) ? normalize(q) : null;
  const want = tone ? flat(tone) : typedTone;
  const hits = [];
  for (const w of dict.words) {
    if (within && !within.has(w.id)) continue;
    let rank = -1;
    if (k && w.k === k) rank = 0;
    else if (k && w.k.startsWith(k)) rank = 1;
    else if (k.length >= 2 && w.i.startsWith(k) && w.h.length >= k.length) rank = 2;
    else if (english && q.length >= 2 && w.m.some((m) => m.toLowerCase().includes(q))) rank = 3;
    if (rank < 0) continue;
    if (want && rank < 2 && !flat(w.p).startsWith(want)) continue;
    hits.push([rank, w]);
  }
  hits.sort((a, b) => a[0] - b[0] || lvl(a[1]) - lvl(b[1]) || a[1].f - b[1].f);
  return hits.slice(0, limit).map((x) => x[1]);
}

/**
 * Hanzi-mode candidates (like a real IME): hanzi only, by frequency, deduped.
 * If `answer` matches the typed key exactly, it is guaranteed to be visible.
 */
export function hanziCandidates(dict, input, { tone = null, answer = null, limit = 8, rng = Math.random } = {}) {
  const k = keyOf(input);
  if (!k) return [];
  const want = tone ? flat(tone) : null;
  const exact = [], prefix = [];
  for (const w of dict.words) {
    if (w.k === k) exact.push(w);
    else if (w.k.startsWith(k) && prefix.length < 200) prefix.push(w);
  }
  const ok = (w) => !want || flat(w.p) === want;
  const seen = new Set(), out = [];
  for (const w of [...exact.filter(ok).sort((a, b) => a.f - b.f), ...prefix.sort((a, b) => a.f - b.f)]) {
    if (seen.has(w.h)) continue;
    seen.add(w.h); out.push(w);
  }
  let top = out.slice(0, limit);
  if (answer && answer.k === k && ok(answer) && !top.some((w) => w.h === answer.h)) {
    top = top.slice(0, limit - 1);
    top.splice(Math.floor(rng() * (top.length + 1)), 0, answer);
  }
  return top;
}
