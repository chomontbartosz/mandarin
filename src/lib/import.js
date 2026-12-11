// Import a lesson's words from a photo / screenshot (OCR) or a PDF (text layer; OCR for scans). Plan §6.3.
// ONE file on purpose: to swap the OCR engine or the matching, change only this file. findWords() is pure (tests/import.test.js).
import { SYLLABLES } from './pinyin.js';

const HAN = /\p{Script=Han}/u;
const POS = new Set('n v vt vi adj adv prep conj pron m mw num part interj aux phr cl'.split(' '));
const STOP = new Set('the a an to of and or be is in on at for with as by one sb sth'.split(' '));

/* ---------- 1. File → boxes: { han: [{ t, c, b }], latin: [{ t, c, b }] }, b = { x0, y0, x1, y1 } ---------- */

/** → a list of box sets (one per OCR pass) for findWords(). */
export async function readFile(file, onProgress = () => {}) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return [await readPdf(file, onProgress)];
  // Two sizes: each one gets different characters wrong, together they find far more.
  const img = await createImageBitmap(file);
  const out = [];
  for (const px of [1600, 3200]) out.push(await ocr(toCanvas(img, px), onProgress));
  return out;
}

function toCanvas(img, px) {
  const k = Math.min(4, px / Math.max(img.width, img.height)), c = document.createElement('canvas');
  [c.width, c.height] = [Math.round(img.width * k), Math.round(img.height * k)];
  const g = c.getContext('2d');
  g.fillStyle = 'white'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); // paper for OCR, not UI
  return c;
}

/** Two passes: Chinese for hanzi, English for pinyin and translations (each model reads its script far better). */
async function ocr(canvas, onProgress, base = { han: [], latin: [] }, dy = 0) {
  const { createWorker } = await import('tesseract.js');
  for (const [i, lang] of ['chi_sim', 'eng'].entries()) {
    onProgress(i === 0 ? 'Reading Chinese…' : 'Reading pinyin and English…');
    const w = await createWorker(lang, 1);
    const r = await w.recognize(canvas, {}, { blocks: true });
    await w.terminate();
    const words = r.data.blocks.flatMap((b) => b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words))), shift = (b) => ({ ...b, y0: b.y0 + dy, y1: b.y1 + dy });
    if (lang === 'eng') base.latin.push(...words.map((x) => ({ t: x.text, c: x.confidence, b: shift(x.bbox) })));
    else base.han.push(...words.flatMap((x) => x.symbols).map((s) => ({ t: s.text, c: s.confidence, b: shift(s.bbox) })));
  }
  return base;
}

/** PDF text is exact: every character becomes a box with confidence 100. Pages without text are OCR-ed. */
async function readPdf(file, onProgress) {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const out = { han: [], latin: [] };
  let top = 0;
  for (let n = 1; n <= Math.min(doc.numPages, 20); n++) {
    onProgress(`Reading page ${n} of ${doc.numPages}…`);
    const page = await doc.getPage(n), view = page.getViewport({ scale: 2 });
    // NFKC: some PDFs store 子 as the look-alike radical ⼦ (U+2F26).
    const items = (await page.getTextContent()).items.filter((it) => it.str?.trim()).map((it) => ({ ...it, str: it.str.normalize('NFKC') }));
    if (!items.some((it) => HAN.test(it.str))) {
      const c = Object.assign(document.createElement('canvas'), { width: view.width, height: view.height });
      await page.render({ canvasContext: c.getContext('2d'), viewport: view }).promise;
      await ocr(c, onProgress, out, top);
    }
    for (const it of items) {
      const [x, y] = view.convertToViewportPoint(it.transform[4], it.transform[5]);
      const h = Math.hypot(it.transform[2], it.transform[3]) * 2 || 20, w = it.width * 2;
      const box = (a, b) => ({ x0: x + a, x1: x + b, y0: top + y - h, y1: top + y });
      if (!HAN.test(it.str)) { out.latin.push(...words(it.str, box, w)); continue; }
      const chars = [...it.str], step = w / chars.length;
      chars.forEach((t, i) => (HAN.test(t) ? out.han : out.latin).push({ t, c: 100, b: box(i * step, (i + 1) * step) }));
    }
    top += view.height + 40;
  }
  return out;
}
const words = (str, box, w) => {
  let at = 0;
  return str.split(/(\s+)/).flatMap((t) => { const a = at; at += t.length; return t.trim() ? [{ t, c: 100, b: box((a / str.length) * w, (at / str.length) * w) }] : []; });
};

/* ---------- 2. Boxes → entries: a run of hanzi + the pinyin above it + the English to its right ---------- */

const mid = (b) => (b.y0 + b.y1) / 2;
const overlaps = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.4 * (a.x1 - a.x0) && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.4 * (a.y1 - a.y0);
const bare = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-zü]/g, '');

export function entries({ han, latin }) {
  // Hanzi "read" inside Latin text (e.g. "v." → 色) are noise.
  const text = latin.filter((w) => w.c >= 70 && /[a-z]/i.test(w.t));
  const syms = han.filter((s) => HAN.test(s.t) && [...s.t].length === 1 && !(s.c < 85 && text.some((w) => overlaps(s.b, w.b))));
  if (!syms.length) return [];
  const h = [...syms].map((s) => s.b.y1 - s.b.y0).sort((a, b) => a - b)[syms.length >> 1];
  const rows = [];
  for (const s of [...syms].sort((a, b) => mid(a.b) - mid(b.b))) {
    const row = rows.find((r) => Math.abs(r.y - mid(s.b)) < 0.6 * h);
    if (row) row.s.push(s); else rows.push({ y: mid(s.b), s: [s] });
  }
  const out = [];
  for (const row of rows) {
    const runs = [];
    for (const s of row.s.sort((a, b) => a.b.x0 - b.b.x0)) {
      const last = runs.at(-1);
      if (last && s.b.x0 - last.at(-1).b.x1 < 1.6 * h) last.push(s); else runs.push([s]);
    }
    runs.forEach((run, i) => {
      const b = { x0: run[0].b.x0, x1: run.at(-1).b.x1, y0: Math.min(...run.map((s) => s.b.y0)), y1: Math.max(...run.map((s) => s.b.y1)) };
      const end = runs[i + 1]?.[0].b.x0 ?? Infinity;
      const pinyin = latin.filter((w) => w.b.y1 <= b.y0 + 0.3 * h && w.b.y1 > b.y0 - 1.6 * h && (w.b.x0 + w.b.x1) / 2 > b.x0 - 0.5 * h && (w.b.x0 + w.b.x1) / 2 < b.x1 + 0.5 * h)
        .sort((x, y) => x.b.x0 - y.b.x0).map((w) => bare(w.t)).filter((t) => SYLLABLES.has(t.replace('ü', 'v')));
      const gloss = latin.filter((w) => w.b.x0 > b.x1 && w.b.x0 < end && Math.abs(mid(w.b) - mid(b)) < 0.7 * h)
        .sort((x, y) => x.b.x0 - y.b.x0).map((w) => w.t.replace(/[^\w\s'()-]/g, '')).filter((t) => /[a-z]{2}/i.test(t) && !POS.has(t.toLowerCase().replace(/\W/g, '')));
      out.push({ h: run.map((s) => s.t).join(''), c: run.map((s) => s.c), pinyin, gloss: gloss.join(' ').trim() });
    });
  }
  return out;
}

/* ---------- 3. Entries → dictionary words (exact match first; OCR mistakes fixed by pinyin + English) ---------- */

const cache = new WeakMap();
function lookups(dict) {
  if (cache.has(dict)) return cache.get(dict);
  const byH = new Map(), byChar = new Map();
  for (const w of dict.words) {
    (byH.get(w.h) ?? byH.set(w.h, []).get(w.h)).push(w);
    if ([...w.h].length <= 4) for (const ch of new Set(w.h)) (byChar.get(ch) ?? byChar.set(ch, []).get(ch)).push(w);
  }
  return cache.set(dict, { byH, byChar }).get(dict);
}
/** Same length and one letter off, or one letter missing (OCR of small pinyin). */
const close = (x, y) => (x.length === y.length ? [...x].filter((c, i) => c !== y[i]).length === 1 : Math.abs(x.length - y.length) === 1 && (y.includes(x) || x.includes(y)));
const terms = (s) => new Set(s.toLowerCase().split(/[^a-z]+/).filter((t) => t.length > 2 && !STOP.has(t)));

function score(w, e) {
  const a = [...w.h], b = [...e.h];
  const chars = a.reduce((n, ch, i) => n + (b[i] === ch ? 1 : b.includes(ch) ? 0.5 : 0), 0) / Math.max(a.length, b.length);
  const syl = w.p.toLowerCase().split(' ').map(bare);
  const near = (x) => syl.some((y) => y === x) ? 1 : syl.some((y) => close(x, y)) ? 0.6 : 0;
  const pin = e.pinyin.length ? e.pinyin.reduce((n, x) => n + near(x), 0) / Math.max(syl.length, e.pinyin.length) : 0;
  const g = terms(e.gloss), m = terms(w.m.join(' '));
  const gloss = g.size ? [...g].filter((t) => m.has(t)).length / g.size : 0;
  const total = 2 * chars + 2 * pin + 2 * gloss - (w.f > 50000 ? 0.3 : 0);
  return Object.assign(new Number(total), { support: pin > 0 || gloss > 0, both: pin > 0 && gloss > 0 });
}

/** Greedy longest-match split into dictionary words (for phrases like 药单子 = 药 + 单子). */
export function segment(dict, h) {
  const { byH } = lookups(dict), cs = [...h], parts = [];
  for (let i = 0; i < cs.length;) {
    let n = Math.min(4, cs.length - i);
    while (n > 1 && !byH.has(cs.slice(i, i + n).join(''))) n--;
    const best = byH.get(cs.slice(i, i + n).join(''))?.sort((x, y) => x.f - y.f)[0];
    if (!best) return null;
    parts.push(best); i += n;
  }
  return parts;
}

/**
 * Box sets (one per OCR pass) → [{ h, pinyin, gloss, word, alts, sure, phrase }], best guess first per row.
 * word: best dictionary match (null if none); phrase: dictionary parts of a phrase that is not in the dictionary.
 */
export function findWords(dict, passes) {
  const all = [].concat(passes).flatMap((boxes) => entries(boxes).map((e) => match(dict, e)).filter(Boolean));
  const out = [], ids = new Map(), glosses = new Set();
  for (const r of all.sort((a, b) => b.sure - a.sure)) {
    if (r.word) {
      const prev = ids.get(r.word.id);
      if (prev) { prev.sure ||= r.sure; continue; }
      ids.set(r.word.id, r);
    } else if (!r.gloss || glosses.has(r.gloss) || all.some((x) => x.word && x.gloss && x.gloss === r.gloss)) continue;
    if (r.gloss) glosses.add(r.gloss);
    out.push(r);
  }
  // A lone character that is also part of a found word is usually a misread piece of it: leave it unticked.
  for (const r of out) if (r.word && [...r.word.h].length === 1 && out.some((x) => x.sure && x.word?.h.length > 1 && x.word.h.includes(r.word.h))) r.sure = false;
  return out;
}

function match(dict, e) {
  const { byH, byChar } = lookups(dict);
  const exact = byH.get(e.h);
  const len = [...e.h].length;
  const avg = e.c.reduce((a, b) => a + b, 0) / len;
  if (!exact && len > 4 && !e.gloss) return null; // running text: not a vocabulary row
  const pool = new Set(exact ?? []);
  const key = e.pinyin.join('');
  for (const w of key ? dict.byKey.get(key.replace(/ü/g, 'v')) ?? [] : []) pool.add(w);
  for (const ch of new Set(e.h)) for (const w of (byChar.get(ch) ?? []).slice(0, 400)) if (Math.abs([...w.h].length - len) <= 1) pool.add(w);
  const ranked = [...pool].map((w) => [w, score(w, e)]).sort((x, y) => y[1] - x[1] || x[0].f - y[0].f);
  const [best, s] = ranked[0] ?? [null, 0];
  const own = exact && ranked.find(([w]) => w.h === e.h);
  // A lone character is trusted only with support: its pinyin or a translation next to it.
  if (len === 1) return own?.[1].support && avg >= 85 ? pick(own[0], ranked, e, own[1].both) : s >= 3 && s.both ? pick(best, ranked, e, true) : null;
  if (own && (own[1] >= s - 1 || avg >= 90)) return pick(own[0], ranked, e, avg >= 70);
  // Clearly read text (PDF, sharp photo) made of dictionary words → a phrase, not a similar-looking word.
  const parts = avg >= 80 ? segment(dict, e.h) : null;
  if (s >= 2.4 && !(avg >= 90 && parts?.length > 1 && [...best.h].length !== len)) return pick(best, ranked, e, s >= 3.5);
  return { ...pick(null, ranked, e, false), phrase: parts?.length > 1 ? parts : null };
}
const pick = (word, ranked, e, sure) => ({ h: e.h, pinyin: e.pinyin, gloss: e.gloss, word, sure, phrase: null,
  alts: ranked.map(([w]) => w).filter((w) => w !== word && w.h.length > 1).slice(0, 3) });
