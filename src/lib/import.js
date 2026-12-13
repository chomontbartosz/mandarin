// Import a lesson's words from a photo / screenshot (OCR) or a PDF (text layer; OCR for scanned pages). koncepcja §6.3.
// ONE file on purpose: to swap the OCR engine or the matching, change only this file. findWords() is pure (tests/import.test.js).
import { SYLLABLES } from './pinyin.js';

/** OCR engine: PaddleOCR (PP-OCRv6 tiny, ~6 MB, files in public/ocr/), loaded only when a file is imported. */
const MODEL = ['PP-OCRv6_tiny_det.ort', 'PP-OCRv6_tiny_rec.ort', 'ppocrv6_tiny_dict.txt'];
/** Only pages with this heading are read (a whole textbook can be imported); text below STOP on such a page is skipped. */
const PAGE = /key\s+(and\s+supplementary\s+)?vocabulary/i, STOP = /study\s+boost/i;
const MAX_PAGES = 200, MIN_SIDE = 2000, MAX_SIDE = 2400; // small photos are enlarged: OCR misses small pinyin and hanzi

const HAN = /\p{Script=Han}/u, JOIN = /[…⋯]/g;
const POS = new Set('n v vt vi vp vo adj adv prep conj pron m mw num part interj aux phr cl'.split(' '));
const STOPWORDS = new Set('the a an to of and or be is in on at for with as by one sb sth'.split(' '));

/* ---------- 1. File → pages of boxes [{ t: text, c: confidence 0–100, b: { x0, y0, x1, y1 } }] ---------- */

export async function readFile(file, onProgress = () => {}) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return readPdf(file, onProgress);
  onProgress('Reading the photo…');
  return [await ocr(toCanvas(await createImageBitmap(file)))];
}

let engine = null;
async function ocr(canvas) {
  engine ??= (async () => {
    const [ort, { default: wasm }] = await Promise.all([import('onnxruntime-web'), import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url')]);
    ort.env.wasm.wasmPaths = { wasm }; // our own copy (dist/assets), not the CDN the library defaults to
    const { PaddleOcrService } = await import('ppu-paddle-ocr/web');
    const at = (f) => `${import.meta.env.BASE_URL}ocr/${f}`;
    const s = new PaddleOcrService({ model: { detection: at(MODEL[0]), recognition: at(MODEL[1]), charactersDictionary: at(MODEL[2]) } });
    return s.initialize().then(() => s);
  })().catch((e) => { engine = null; throw e; });
  const r = await (await engine).recognize(canvas, { flatten: true });
  return r.results.filter((x) => x.text.trim()).map(({ text, confidence, box: b }) => ({ t: text, c: confidence * 100, b: { x0: b.x, y0: b.y, x1: b.x + b.width, y1: b.y + b.height } }));
}

function toCanvas(img, side = Math.max(img.width, img.height), scale = side < MIN_SIDE ? MIN_SIDE / side : Math.min(1, MAX_SIDE / side)) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [Math.round(img.width * scale), Math.round(img.height * scale)];
  const g = Object.assign(c.getContext('2d'), { fillStyle: 'white', imageSmoothingQuality: 'high' }); // paper for OCR, not UI
  g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** PDF text is exact. Pages without text (scans) are OCR-ed — only if no page with text has the vocabulary heading. */
async function readPdf(file, onProgress) {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const n = Math.min(doc.numPages, MAX_PAGES), pages = [];
  for (let i = 1; i <= n; i++) {
    onProgress(`Reading page ${i} of ${n}…`);
    const page = await doc.getPage(i), view = page.getViewport({ scale: 2 });
    pages.push({ page, view, boxes: (await page.getTextContent()).items.filter((it) => it.str?.trim()).map((it) => {
      const [x, y] = view.convertToViewportPoint(it.transform[4], it.transform[5]), h = Math.hypot(it.transform[2], it.transform[3]) * 2 || 20;
      return { t: it.str, c: 100, b: { x0: x, x1: x + it.width * 2, y0: y - h, y1: y } };
    }) });
  }
  if (!pages.some((p) => p.boxes.some((b) => PAGE.test(b.t)))) {
    for (const [i, p] of pages.entries()) if (!p.boxes.some((b) => HAN.test(b.t))) {
      onProgress(`Reading scanned page ${i + 1} of ${n}…`);
      const c = Object.assign(document.createElement('canvas'), { width: p.view.width, height: p.view.height });
      await p.page.render({ canvasContext: c.getContext('2d'), viewport: p.view }).promise;
      p.boxes = await ocr(c);
    }
  }
  return pages.map((p) => p.boxes);
}

/* ---------- 2. Pages → entries: a run of hanzi + the pinyin above it + the English to its right ---------- */

/** Keep only vocabulary pages (if the file marks them) and drop everything below a "Study boost" heading. */
export function vocabulary(pages) {
  const marked = pages.filter((p) => p.some((b) => PAGE.test(b.t)));
  return (marked.length ? marked : pages).map((p) => {
    const stop = p.find((b) => STOP.test(b.t));
    return stop ? p.filter((b) => b.b.y1 <= stop.b.y0 + 0.3 * (stop.b.y1 - stop.b.y0)) : p;
  });
}

/** A box ("生 日", "adj. happy") → one token per hanzi / word, positions spread evenly over the box. */
function tokens({ t, c, b }) {
  const s = t.normalize('NFKC').replace(/\.{3}|⋯/g, '…'), w = (b.x1 - b.x0) / [...s].length; // NFKC turns … into ...
  return [...s.matchAll(/\p{Script=Han}|[…⋯]|[^\s\p{Script=Han}…⋯]+/gu)].map((m) => {
    const i = [...s.slice(0, m.index)].length, n = [...m[0]].length;
    return { t: m[0], c, b: { ...b, x0: b.x0 + i * w, x1: b.x0 + (i + n) * w } };
  });
}

const mid = (b) => (b.y0 + b.y1) / 2, cx = (b) => (b.x0 + b.x1) / 2;
const bare = (t) => t.replace(/ɡ/g, 'g').replace(/ɑ/g, 'a').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-zü]/g, '');
const isPos = (t) => { const w = t.toLowerCase().replace(/[^a-z]/g, ''); return w.length < 2 || POS.has(w) || (/^ad[jv]/.test(w) && w.length <= 5); };
const lineOrder = (h) => (x, y) => (Math.abs(mid(x.b) - mid(y.b)) > 0.5 * h ? mid(x.b) - mid(y.b) : x.b.x0 - y.b.x0);

export function entries(boxes) {
  const all = boxes.flatMap(tokens);
  const han = all.filter((x) => HAN.test(x.t) || /^[…⋯]$/.test(x.t)), latin = all.filter((x) => /[a-zɡɑ]/i.test(x.t) && !HAN.test(x.t));
  const real = han.filter((x) => HAN.test(x.t)), h = real.map((s) => s.b.y1 - s.b.y0).sort((a, b) => a - b)[real.length >> 1];
  if (!real.length) return [];
  const rows = [];
  for (const s of [...han].sort((a, b) => mid(a.b) - mid(b.b))) {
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
      while (run.length && !HAN.test(run.at(-1).t)) run.pop();
      while (run.length && !HAN.test(run[0].t)) run.shift();
      if (!run.length) return; // a lone "…" 
      const b = { x0: run[0].b.x0, x1: run.at(-1).b.x1, y0: Math.min(...run.map((s) => s.b.y0)), y1: Math.max(...run.map((s) => s.b.y1)) };
      const end = runs[i + 1]?.[0].b.x0 ?? Infinity;
      const pinyin = latin.filter((w) => w.b.y1 <= b.y0 + 0.3 * h && w.b.y1 > b.y0 - 1.6 * h && cx(w.b) > b.x0 - 0.5 * h && cx(w.b) < b.x1 + 0.5 * h)
        .sort((x, y) => x.b.x0 - y.b.x0).map((w) => bare(w.t)).filter((t) => SYLLABLES.has(t.replace('ü', 'v')));
      // English: right of the hanzi and before the next column, from the pinyin line to just under the hanzi (2-line glosses too).
      const gloss = latin.filter((w) => w.b.x0 > b.x1 && w.b.x1 < end && mid(w.b) > b.y0 - 1.2 * h && mid(w.b) < b.y1 + 0.3 * h && !isPos(w.t))
        .sort(lineOrder(h)).map((w) => w.t.replace(/[^\w\s'()/-]/g, '')).filter((t) => /[a-z]{2}/i.test(t));
      out.push({ h: run.map((s) => s.t).join(''), c: run.filter((s) => HAN.test(s.t)).map((s) => s.c), pinyin, gloss: gloss.join(' ').trim(), b });
    });
  }
  // Book order: column by column, top to bottom.
  const cols = [...out].sort((x, y) => x.b.x0 - y.b.x0).reduce((cs, e) => (cs.length && e.b.x0 - cs.at(-1) < 3 * h ? cs : [...cs, e.b.x0]), []);
  const col = (e) => cols.findLastIndex((x) => e.b.x0 >= x - 3 * h);
  return out.sort((x, y) => col(x) - col(y) || x.b.y0 - y.b.y0).map(({ b, ...e }) => e);
}

/* ---------- 3. Entries → dictionary words (exact hanzi first; OCR mistakes fixed by pinyin + English) ---------- */

const cache = new WeakMap();
function lookups(dict, byH = new Map(), byChar = new Map()) {
  if (cache.has(dict)) return cache.get(dict);
  for (const w of dict.words) {
    (byH.get(w.h) ?? byH.set(w.h, []).get(w.h)).push(w);
    if ([...w.h].length <= 4) for (const ch of new Set(w.h)) (byChar.get(ch) ?? byChar.set(ch, []).get(ch)).push(w);
  }
  return cache.set(dict, { byH, byChar }).get(dict);
}
/** Same length and one letter off, or one letter missing (OCR of small pinyin). */
const close = (x, y) => (x.length === y.length ? [...x].filter((c, i) => c !== y[i]).length === 1 : Math.abs(x.length - y.length) === 1 && (y.includes(x) || x.includes(y)));
const terms = (s) => new Set(s.toLowerCase().split(/[^a-z]+/).filter((t) => t.length > 2 && !STOPWORDS.has(t)));

function score(w, e) {
  const a = [...w.h], b = [...e.h];
  const chars = a.reduce((n, ch, i) => n + (b[i] === ch ? 1 : b.includes(ch) ? 0.5 : 0), 0) / Math.max(a.length, b.length);
  const syl = w.p.toLowerCase().split(' ').map(bare);
  const near = (x) => syl.some((y) => y === x) ? 1 : syl.some((y) => close(x, y)) ? 0.6 : 0;
  const pin = e.pinyin.length ? e.pinyin.reduce((n, x) => n + near(x), 0) / Math.max(syl.length, e.pinyin.length) : 0;
  const g = terms(e.gloss), m = terms(w.m.join(' '));
  const gloss = g.size ? [...g].filter((t) => m.has(t)).length / g.size : 0;
  return Object.assign(new Number(2 * chars + 2 * pin + 2 * gloss - (w.f > 50000 ? 0.3 : 0)), { support: pin > 0 || gloss > 0, pin, gloss });
}

/** Greedy longest-match split into dictionary words (for phrases like 药单子 = 药 + 单子). */
export function segment(dict, h) {
  const { byH } = lookups(dict), cs = [...h.replace(JOIN, '')], parts = [];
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
 * Pages of boxes → one result per vocabulary row, in book order: { h, pinyin, gloss, word, alts, sure, phrase }.
 * word: the dictionary match (null if none); sure: false = shown for a check; phrase: dictionary parts of a phrase.
 */
export function findWords(dict, pages) {
  const seen = new Set(), key = (r) => r.word?.id ?? r.h;
  return vocabulary(pages).flatMap(entries).map((e) => match(dict, e)).filter((r) => r && !seen.has(key(r)) && seen.add(key(r)));
}

function match(dict, e) {
  const { byH, byChar } = lookups(dict);
  const key = e.h.replace(JOIN, ''), len = [...key].length, joined = key !== e.h;
  const avg = e.c.reduce((a, b) => a + b, 0) / e.c.length;
  const exact = joined ? null : byH.get(key);
  if (!exact && (len > 6 || (!e.gloss && !e.pinyin.length))) return null; // running text or noise, not a vocabulary row
  const pool = new Set(exact ?? []);
  for (const w of e.pinyin.length && !joined ? dict.byKey.get(e.pinyin.join('').replace(/ü/g, 'v')) ?? [] : []) pool.add(w);
  if (!joined) for (const ch of new Set(key)) for (const w of (byChar.get(ch) ?? []).slice(0, 400)) if (Math.abs([...w.h].length - len) <= 1) pool.add(w);
  const ranked = [...pool].map((w) => [w, score(w, e)]).sort((x, y) => y[1] - x[1] || x[0].f - y[0].f);
  const [best, s] = ranked[0] ?? [null, 0], own = exact && ranked.find(([w]) => w.h === key);
  // A lone character needs a translation or its pinyin next to it (a stray mark is not a word); ticked when they agree.
  if (len === 1) return own && (own[1].support || e.gloss) ? pick(own[0], ranked, e, own[1].support && avg >= 80) : null;
  if (own) return pick(own[0], ranked, e, avg >= 80);
  const parts = segment(dict, key);
  if (!joined && s >= 2.4 && !(avg >= 90 && parts?.length > 1)) return pick(best, ranked, e, false);
  return { ...pick(null, ranked, e, false), phrase: parts?.length > 1 ? parts : null };
}
const pick = (word, ranked, e, sure) => ({ h: e.h, pinyin: e.pinyin, gloss: e.gloss, word, sure, phrase: null,
  alts: ranked.filter(([w, s]) => w !== word && w.h.length > 1 && (e.gloss ? s.gloss : s.pin) > 0).map(([w]) => w).slice(0, 3) }); // English (or pinyin) agrees
