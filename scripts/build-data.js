// One-off data build: HSK list + CC-CEDICT + audio index → public/data/dict.json (HSK, loaded first)
// and public/data/dict-more.json (rest of CC-CEDICT, loaded in the background).
// Run: npm run data   (downloads into scripts/.cache, which is git-ignored)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { cleanMeanings } from './meanings.js';
import { parseLine } from './cedict.js';
import { syllablesOf, parse } from '../src/lib/pinyin.js';

const CACHE = new URL('./.cache/', import.meta.url);
const OUT = new URL('../public/data/dict.json', import.meta.url);
const DICT_URL = 'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.json';
const CEDICT_URL = 'https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz';
const JIEBA_URL = 'https://raw.githubusercontent.com/fxsjy/jieba/master/jieba/dict.txt'; // word frequencies (MIT)
const MORE = new URL('../public/data/dict-more.json', import.meta.url);
// How many of the most frequent non-HSK words get a pre-made neural recording (npm run word-audio).
export const AUDIO_EXTRA = 20000;
// audio-cmn is served from jsDelivr (see src/lib/audio.js); we only need the file lists.
export const AUDIO_COMMIT = 'f759a0f18f27690742957619e1248ed91e9b3f2c';
const TREE = (sha) => `https://api.github.com/repos/hugolpz/audio-cmn/git/trees/${sha}`;

async function cached(name, url, json = true) {
  const file = new URL(name, CACHE);
  if (!existsSync(file)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url} → ${res.status}`);
    await writeFile(file, await res.text());
  }
  const text = await readFile(file, 'utf8');
  return json ? JSON.parse(text) : text;
}

async function audioLists() {
  const root = await cached('tree-root.json', TREE(AUDIO_COMMIT));
  const dir = await cached('tree-24k.json', TREE(root.tree.find((x) => x.path === '24k-abr').sha));
  const sub = (p) => dir.tree.find((x) => x.path === p).sha;
  const words = await cached('tree-hsk.json', TREE(sub('hsk')));
  const syls = await cached('tree-syl.json', TREE(sub('syllabs')));
  const names = (t) => t.tree.map((x) => x.path.replace(/^cmn-/, '').replace(/\.mp3$/, ''));
  return { words: new Set(names(words)), syls: names(syls).filter((s) => /^[a-z]+[1-5]$/.test(s)) };
}

const level = (levels, prefix) => {
  const hit = levels.find((l) => l.startsWith(prefix + '-'));
  return hit ? Number(hit.split('-')[1]) : 0;
};

const key = (numeric) => numeric.toLowerCase().replace(/u:|ü/g, 'v').replace(/[\s\d·'-]/g, '');

// Single characters can use an audio-cmn syllable recording (same rule as src/lib/audio.js).
const hasSyllable = (w, syls) => {
  const syl = syllablesOf(w.p);
  if ([...w.h].length !== 1 || syl.length !== 1) return false;
  const { base, tone } = parse(syl[0]);
  return syls.has(base + tone) || syls.has(base.replace('v', 'u') + tone);
};

async function cedictLines() {
  const file = new URL('cedict.txt', CACHE);
  if (!existsSync(file)) {
    execFileSync('curl', ['-sSL', '-o', new URL('cedict.txt.gz', CACHE).pathname, CEDICT_URL]);
    execFileSync('gunzip', ['-f', new URL('cedict.txt.gz', CACHE).pathname]);
  }
  return (await readFile(file, 'utf8')).split('\n');
}

/** word → frequency rank (1 = most frequent) from jieba's dictionary. */
async function freqRanks() {
  const text = await cached('jieba-dict.txt', JIEBA_URL, false);
  const rows = text.split('\n').map((l) => l.split(' ')).filter((r) => r.length >= 2).sort((a, b) => b[1] - a[1]);
  return new Map(rows.map((r, i) => [r[0], i + 1]));
}

const norm = (p) => p.toLowerCase().replace(/\s+/g, '');

async function main() {
  await mkdir(CACHE, { recursive: true });
  await mkdir(new URL('../public/data/', import.meta.url), { recursive: true });
  const raw = await cached('complete.json', DICT_URL);
  const audio = await audioLists();
  const rank = await freqRanks();
  const byId = new Map();

  for (const e of raw) {
    const h = e.simplified;
    const readings = new Set(e.forms.map((f) => f.transcriptions.pinyin.toLowerCase()));
    for (const f of e.forms) {
      const p = f.transcriptions.pinyin.replace(/u:/g, 'ü').replace(/[\d˙]/g, '').replace(/\s+/g, ' ').trim();
      const id = `${h}|${p}`;
      const prev = byId.get(id);
      const m = cleanMeanings(f.meanings);
      if (prev) { prev.m = [...new Set([...prev.m, ...m])].slice(0, 5); continue; }
      if (!m.length) continue;
      const w = { id, h, p, k: key(f.transcriptions.numeric), m, l: level(e.level, 'old'), l3: level(e.level, 'new'), f: e.frequency ?? 99999 };
      // Word recordings are keyed by hanzi only — skip them for polyphonic single characters.
      if (audio.words.has(h) && !(h.length === 1 && readings.size > 1)) w.a = 1;
      byId.set(id, w);
    }
  }
  // Everyday words the HSK list lacks (it lists 你 and 好 separately).
  const EXTRA = [{ id: '你好|nǐ hǎo', h: '你好', p: 'nǐ hǎo', k: 'nihao', m: ['hello', 'hi'], l: 1, l3: 1, f: 300 }];
  for (const w of EXTRA) if (!byId.has(w.id)) byId.set(w.id, w);

  // CC-CEDICT: classifiers for HSK words, every other word as a new entry.
  const hsk = new Map([...byId.values()].map((w) => [w.h + '|' + norm(w.p), w]));
  const more = new Map();
  for (const line of await cedictLines()) {
    const e = parseLine(line);
    if (!e) continue;
    const same = hsk.get(e.h + '|' + norm(e.p));
    if (same) { if (e.cl.length) same.c = [...new Set([...(same.c ?? []), ...e.cl])]; continue; }
    const m = cleanMeanings(e.glosses);
    const id = `${e.h}|${e.p}`;
    const prev = more.get(id);
    if (prev) { prev.m = [...new Set([...prev.m, ...m])].slice(0, 5); if (e.cl.length) prev.c = [...new Set([...(prev.c ?? []), ...e.cl])]; continue; }
    if (!m.length) continue;
    const w = { h: e.h, p: e.p, k: key(e.numeric), m, f: rank.get(e.h) ?? 999999 };
    if (e.cl.length) w.c = e.cl;
    more.set(id, w);
  }

  const words = [...byId.values()].sort((a, b) => a.f - b.f);
  // Same characters, same frequency (jieba ranks characters, not readings): the reading with more meanings first.
  const groups = Map.groupBy(more.values(), (w) => w.h);
  for (const g of groups.values()) g.sort((a, b) => b.m.length - a.m.length).forEach((w, i) => (w.f += i / 10));
  const rest = [...more.values()].sort((a, b) => a.f - b.f);
  // a: 1 = audio-cmn word recording, 2 = our neural recording (npm run word-audio), none = syllable recording / system voice.
  const syls = new Set(audio.syls);
  for (const w of words) if (!w.a && !hasSyllable(w, syls)) w.a = 2;
  rest.filter((w) => !hasSyllable(w, syls)).slice(0, AUDIO_EXTRA).forEach((w) => (w.a = 2));

  const out = { audio: AUDIO_COMMIT, s: audio.syls.join(' '), w: words };
  await writeFile(OUT, JSON.stringify(out));
  await writeFile(MORE, JSON.stringify({ w: rest }));
  const kb = (o) => (JSON.stringify(o).length / 1024).toFixed(0);
  console.log(`dict.json: ${words.length} HSK words (${words.filter((w) => w.c).length} with classifiers), ${audio.syls.length} syllables, ${kb(out)} KB`);
  console.log(`dict-more.json: ${rest.length} CC-CEDICT words, ${kb({ w: rest })} KB`);
  console.log(`audio: ${words.filter((w) => w.a === 1).length} audio-cmn, ${[...words, ...rest].filter((w) => w.a === 2).length} neural`);
}

main().catch((e) => { console.error(e); process.exit(1); });
