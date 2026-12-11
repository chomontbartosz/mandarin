// Word-card extras (koncepcja §6.8): example sentences, character components, classifiers.
// Data: public/data/extras.json (npm run extras), loaded only when a word card opens.
import { syllablesOf } from './pinyin.js';

let cache = null;
export const loadExtras = () => (cache ??= fetch(import.meta.env.BASE_URL + 'data/extras.json').then((r) => r.json()).catch(() => (cache = null)));

const IDS = /[⿰-⿿？]/g;

/** '好' → { char, parts: ['女', '子'], radical, hint } (null if unknown). */
export function components(ex, ch) {
  const c = ex?.c[ch];
  if (!c) return null;
  const parts = [...c[0].replace(IDS, '')].filter((x) => x !== ch);
  return parts.length ? { char: ch, parts, radical: c[1], hint: c[2] } : null;
}

/** Up to 3 [chinese, english] sentences for a word. */
export const sentences = (ex, h) => (ex?.w[h] ?? []).map((i) => ex.s[i]);

/** Sentence → [[hanzi, pinyin], …] by longest dictionary match (most frequent reading). */
// One reading per word: lowest HSK level first (会 huì, not kuài), then the most frequent. Later entries win in a Map.
// Lower HSK level, then frequency, then more meanings (the HSK list gives 会 huì/kuài the same level and rank).
const rank = (w) => (w.l ? w.l * 1e7 : 1e9) + w.f * 10 - Math.min(9, w.m.length);
const index = (dict) => (dict.byH ??= new Map([...dict.words].sort((a, b) => rank(b) - rank(a)).map((w) => [w.h, w])));

export function withPinyin(dict, zh) {
  const byH = index(dict);
  const cs = [...zh], out = [];
  for (let i = 0; i < cs.length;) {
    let n = Math.min(4, cs.length - i);
    while (n > 1 && !byH.has(cs.slice(i, i + n).join(''))) n--;
    const h = cs.slice(i, i + n).join(''), w = byH.get(h);
    out.push([h, w && syllablesOf(w.p).length === n ? w.p : '']);
    i += n;
  }
  return out;
}

/** Meaning of a single character for the components list. */
export const charMeaning = (dict, ch) => (index(dict).get(ch)?.m[0] ?? '')
  .replace(/\(.*?\)|"/g, '').replace(/\s*(radical|component) in Chinese characters.*$/, '').split(';')[0].trim();
