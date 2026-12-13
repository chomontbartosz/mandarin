// Drills (koncepcja §6.6.1): short extra exercises outside the skill system — they give XP, not elements.
// Pure round builders; the views are src/ui/Drill*.svelte.
import { shuffle, meaningOptions } from './distractors.js';
import { syllablesOf, parse } from './pinyin.js';
import { sentences, withPinyin } from './extras.js';

export const DRILLS = [
  { id: 'match', icon: 'match', name: 'Match pairs', desc: 'Hanzi ↔ meaning, against the clock', xp: 1 },
  { id: 'tones', icon: 'tones', name: 'Tones', desc: 'Hear a word, pick its tones', xp: 1, listen: true },
  { id: 'gap', icon: 'gap', name: 'Fill the gap', desc: 'The missing word in a real sentence', xp: 1 },
  { id: 'order', icon: 'order', name: 'Build the sentence', desc: 'Put the words in order', xp: 2 },
  { id: 'speed', icon: 'speed', name: 'Speed round', desc: '60 seconds, as many as you can', xp: 1 },
  { id: 'dictation', icon: 'dictation', name: 'Dictation', desc: 'Hear a word, type its pinyin', xp: 2, listen: true },
];
export const SPEED_SECONDS = 60;

/** Words → rounds of up to 5 pairs: { left: words, right: words (shuffled) }. */
export function matchRounds(words, rng = Math.random) {
  const ws = shuffle(words.filter((w) => w.m?.[0]), rng);
  const out = [];
  for (let i = 0; i + 1 < ws.length; i += 5) {
    const left = ws.slice(i, i + 5);
    if (left.length >= 2) out.push({ left, right: shuffle(left, rng) });
  }
  return out;
}

/** Tone question: { word, tones: [1–5 per syllable] } (words whose pinyin matches their characters). */
export function toneItems(words, n, rng = Math.random) {
  return shuffle(words, rng)
    .filter((w) => syllablesOf(w.p).length === [...w.h].length)
    .slice(0, n)
    .map((w) => ({ word: w, tones: syllablesOf(w.p).map((s) => parse(s).tone) }));
}

/** Example sentence with the word cut out → { word, en, before, after, options }. Needs extras.json. */
export function gapItems(words, { ex, dict, n, rng = Math.random }) {
  const out = [];
  for (const w of shuffle(words, rng)) {
    const s = sentences(ex, w.h).find(([zh]) => zh.includes(w.h) && zh.length > w.h.length + 2);
    if (!s) continue;
    const at = s[0].indexOf(w.h);
    const options = gapOptions(w, words, dict, rng);
    out.push({ word: w, en: s[1], before: s[0].slice(0, at), after: s[0].slice(at + w.h.length), options });
    if (out.length >= n) break;
  }
  return out;
}

/** Wrong options for a gap: other lesson words first (same length if possible), then common HSK words — no rare homophones. */
function gapOptions(word, words, dict, rng) {
  const len = [...word.h].length, seen = new Set([word.h]);
  const pool = [...shuffle(words, rng).sort((a, b) => ([...a.h].length === len ? 0 : 1) - ([...b.h].length === len ? 0 : 1)),
    ...shuffle(dict.words.filter((w) => w.l && w.l <= 2 && [...w.h].length === len), rng).slice(0, 30)];
  const wrong = pool.filter((w) => !seen.has(w.h) && seen.add(w.h)).slice(0, 3);
  return shuffle([word, ...wrong], rng);
}

/** Sentence → tiles to put in order → { word, en, tiles: [{ id, h, p }] (shuffled), answer: 'joined' }. */
export function orderItems(words, { ex, dict, n, rng = Math.random }) {
  const out = [];
  for (const w of shuffle(words, rng)) {
    const s = sentences(ex, w.h).find(([zh]) => [...zh].length <= 14);
    if (!s) continue;
    const parts = withPinyin(dict, s[0].replace(/[。！？，.!?,、]+$/u, ''));
    if (parts.length < 3 || parts.length > 8) continue;
    const tiles = parts.map(([h, p], i) => ({ id: i, h, p }));
    let mixed = shuffle(tiles, rng);
    if (mixed.every((t, i) => t.id === i)) mixed = [...mixed.slice(1), mixed[0]];
    out.push({ word: w, en: s[1], tiles: mixed, answer: tiles.map((t) => t.h).join('') });
    if (out.length >= n) break;
  }
  return out;
}

/** Dictation: words heard and typed — ones you have already met first (no point dictating unseen words). */
export function dictationItems(words, progress, n, rng = Math.random) {
  const met = (w) => Object.values(progress?.[w.id] ?? {}).some((s) => s?.ok);
  const [seen, rest] = [shuffle(words.filter(met), rng), shuffle(words.filter((w) => !met(w)), rng)];
  return [...seen, ...rest].slice(0, n).map((word) => ({ word }));
}

/** Speed round: endless hanzi → meaning questions. */
export const speedItem = (words, dict, rng = Math.random) => {
  const word = words[Math.floor(rng() * words.length)];
  return { word, options: meaningOptions(word, { dict, lesson: words.map((x) => x.id), rng }) };
};
