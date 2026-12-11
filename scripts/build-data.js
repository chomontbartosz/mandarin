// One-off data build: HSK dictionary + audio index → public/data/dict.json
// Run: npm run data   (downloads into scripts/.cache, which is git-ignored)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const CACHE = new URL('./.cache/', import.meta.url);
const OUT = new URL('../public/data/dict.json', import.meta.url);
const DICT_URL = 'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.json';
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

// Drop meta-notes (variants, Taiwan pronunciations…) and keep the list short.
const cleanMeanings = (ms) => [...new Set(ms.filter((m) => !/^(variant of|old variant|see |Taiwan pr|also pr|surname )/i.test(m)))].slice(0, 5);

async function main() {
  await mkdir(CACHE, { recursive: true });
  await mkdir(new URL('../public/data/', import.meta.url), { recursive: true });
  const raw = await cached('complete.json', DICT_URL);
  const audio = await audioLists();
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
  const words = [...byId.values()].sort((a, b) => a.f - b.f);
  const out = { audio: AUDIO_COMMIT, s: audio.syls.join(' '), w: words };
  await writeFile(OUT, JSON.stringify(out));
  const kb = (JSON.stringify(out).length / 1024).toFixed(0);
  console.log(`dict.json: ${words.length} words, ${audio.syls.length} syllables, ${words.filter((w) => w.a).length} with word audio, ${kb} KB`);
}

main().catch((e) => { console.error(e); process.exit(1); });
