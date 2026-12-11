// CC-CEDICT parsing for build-data.js (tested in tests/cedict.test.js).
// Line format: 傳統 传统 [chuan2 tong3] /tradition/traditional/CL:個|个[ge4]/
import { mark } from '../src/lib/pinyin.js';

const LINE = /^(\S+) (\S+) \[([^\]]+)\] \/(.+)\/\s*$/;
const HAN = /^[\u3400-\u9fff\uf900-\ufaff]+$/;

/** 'chi1 yao4' → 'chī yào'; null if the reading has letters, punctuation or erhua oddities. */
export function markPinyin(numeric) {
  const out = [];
  for (const raw of numeric.trim().split(/\s+/)) {
    const m = raw.match(/^([a-zA-Z:]+)([1-5])$/);
    if (!m) return null;
    const cap = /^[A-Z]/.test(m[1]);
    const s = mark(m[1].toLowerCase().replace(/u:/g, 'v'), Number(m[2]));
    out.push(cap ? s[0].toUpperCase() + s.slice(1) : s);
  }
  return out.join(' ');
}

/** Cross-references → simplified only: '藥|药[yao4]' → '药', '个[ge4]' → '个'. */
export const plainRefs = (g) => g.replace(/[^\s|,;()]+\|([^\s\[,;()]+)\[[^\]]+\]/g, '$1').replace(/([\u3400-\u9fff]+)\[[^\]]+\]/g, '$1');

/** 'CL:個|个[ge4],張|张[zhang1]' → ['个 gè', '张 zhāng'] */
export function classifiers(gloss) {
  if (!gloss.startsWith('CL:')) return null;
  return [...gloss.slice(3).matchAll(/(?:[^\s|,]+\|)?([^\s|,\[]+)\[([^\]]+)\]/g)].map(([, h, p]) => `${h} ${markPinyin(p) ?? p}`);
}

/** One line → { h, p, numeric, glosses[], cl[] } or null (comments, non-Chinese headwords, odd readings). */
export function parseLine(line) {
  const m = line.match(LINE);
  if (!m) return null;
  const [, , h, numeric, defs] = m;
  if (!HAN.test(h)) return null;
  const p = markPinyin(numeric);
  if (!p || p.split(' ').length !== [...h].length) return null;
  const glosses = [], cl = [];
  for (const g of defs.split('/')) {
    const c = classifiers(g);
    if (c) cl.push(...c);
    else if (g.trim()) glosses.push(plainRefs(g.trim()));
  }
  return { h, p, numeric, glosses, cl };
}
