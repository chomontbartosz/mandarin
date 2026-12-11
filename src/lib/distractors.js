// Wrong options for multiple-choice questions (koncepcja §8.6).
// `dict` = { get(id), words, byKey: Map(k → words[]) } (see dict.js).
import { syllablesOf, parse, mark } from './pinyin.js';

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Glosses that describe a character instead of meaning something make giveaway wrong options.
const META = /^(used in|abbr\. for|classifier for|particle|radical|component in|\(bound form\)|[A-Z][a-z]+ \(surname\))|[\u4e00-\u9fff]/;

const head = (m) => m.toLowerCase().replace(/^(to|a|an|the)\s+/, '').split(/[\s,;(]/)[0];

/** Pick up to `n` from candidate lists in order, skipping rejected ones. */
function fill(lists, n, ok, rng) {
  const out = [], seen = new Set();
  for (const list of lists) {
    for (const x of shuffle(list, rng)) {
      if (out.length >= n) return out;
      const key = x.h ?? x;
      if (seen.has(key) || !ok(x)) continue;
      seen.add(key); out.push(x);
    }
  }
  return out;
}

const sample = (words, n, rng) => (words.length <= n ? words : Array.from({ length: n }, () => words[Math.floor(rng() * words.length)]));

/** → 4 word objects (one correct); show their first meaning. */
export function meaningOptions(word, { dict, lesson = [], rng = Math.random }) {
  const bad = new Set(word.m.map(head));
  const ok = (w) => w.h !== word.h && !META.test(w.m[0]) && !bad.has(head(w.m[0])) && !word.m.includes(w.m[0]);
  const sameLevel = sample(dict.words.filter((w) => w.l === word.l && w.l), 60, rng);
  const wrong = fill([lesson.map(dict.get).filter(Boolean), sameLevel, sample(dict.words.slice(0, 3000), 60, rng)], 3, ok, rng);
  return shuffle([word, ...wrong], rng);
}

/** → 4 word objects; show hanzi. Homophones first, then same length. */
export function hanziOptions(word, { dict, lesson = [], rng = Math.random }) {
  const len = word.h.length;
  const ok = (w) => w.h !== word.h && w.h.length === len;
  const homo = (dict.byKey.get(word.k) ?? []).slice(0, 12);
  const pool = sample(dict.words.filter((w) => w.h.length === len && w.f < 6000), 80, rng);
  const wrong = fill([homo, lesson.map(dict.get).filter(Boolean), pool], 3, ok, rng);
  return shuffle([word, ...wrong], rng);
}

/** → 4 pinyin strings: correct, 2 one-tone variants, 1 other word. */
export function pinyinOptions(word, { dict, lesson = [], rng = Math.random }) {
  const right = syllablesOf(word.p).join(' ');
  const syl = syllablesOf(word.p);
  const variants = [];
  for (let tries = 0; variants.length < 2 && tries < 40; tries++) {
    const i = Math.floor(rng() * syl.length);
    const { base, tone } = parse(syl[i]);
    const t = 1 + Math.floor(rng() * 4);
    if (t === tone) continue;
    const v = syl.map((s, j) => (j === i ? mark(base, t) : s)).join(' ');
    if (v !== right && !variants.includes(v)) variants.push(v);
  }
  const n = syl.length;
  const others = [...lesson.map(dict.get).filter(Boolean), ...sample(dict.words.slice(0, 3000), 80, rng)]
    .map((w) => syllablesOf(w.p).join(' '))
    .filter((p) => p.split(' ').length === n);
  const other = fill([others], 4 - 1 - variants.length, (p) => p !== right && !variants.includes(p), rng);
  return shuffle([right, ...variants, ...other], rng);
}
