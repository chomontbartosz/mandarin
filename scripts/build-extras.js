// Word-card extras → public/data/extras.json (loaded only when a word card opens; koncepcja §6.8):
//   s: example sentences [chinese, english] from Tatoeba (CC BY 2.0 FR), up to 3 short ones per word,
//   w: { hanzi: [sentence indexes] },
//   c: { char: [decomposition (IDS), radical, hint] } from Make Me a Hanzi (LGPL / Arphic).
// Run: npm run extras (after npm run data). Downloads are cached in scripts/.cache/.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const CACHE = new URL('./.cache/', import.meta.url).pathname;
const OUT = new URL('../public/data/extras.json', import.meta.url);
const TATOEBA = 'https://downloads.tatoeba.org/exports/per_language/';
const FILES = {
  'cmn_sentences.tsv': TATOEBA + 'cmn/cmn_sentences.tsv.bz2',
  'cmn-eng_links.tsv': TATOEBA + 'cmn/cmn-eng_links.tsv.bz2',
  'eng_sentences.tsv': TATOEBA + 'eng/eng_sentences.tsv.bz2',
  'mmah.txt': 'https://raw.githubusercontent.com/skishore/makemeahanzi/master/dictionary.txt',
};
const PER_WORD = 3, MAX_LEN = 22, MIN_LEN = 3, IDEAL = 9;

function file(name) {
  const path = CACHE + 'dl/' + name;
  if (!existsSync(path)) {
    execFileSync('mkdir', ['-p', CACHE + 'dl']);
    const bz = FILES[name].endsWith('.bz2');
    execFileSync('curl', ['-sSL', '-o', bz ? path + '.bz2' : path, FILES[name]]);
    if (bz) execFileSync('bunzip2', ['-f', path + '.bz2']);
  }
  return readFileSync(path, 'utf8');
}
const tsv = (name) => file(name).split('\n').filter(Boolean).map((l) => l.split('\t'));

// Traditional → simplified, character by character, from CC-CEDICT single-character entries.
const toSimp = new Map();
for (const line of readFileSync(CACHE + 'cedict.txt', 'utf8').split('\n')) {
  const m = line.match(/^(\S) (\S) \[/);
  if (m && m[1] !== m[2] && !toSimp.has(m[1])) toSimp.set(m[1], m[2]);
}
const simp = (s) => [...s].map((c) => toSimp.get(c) ?? c).join('');

const dict = ['dict.json', 'dict-more.json'].flatMap((f) => JSON.parse(readFileSync(new URL('../public/data/' + f, import.meta.url))).w);
const known = new Set(dict.map((w) => w.h));
const wanted = new Set(dict.filter((w) => w.l || w.a).map((w) => w.h)); // HSK + words with a recording

/** Greedy longest match: whole words only, so 和 is not found inside 和平. */
function words(s) {
  const cs = [...s], out = [];
  for (let i = 0; i < cs.length;) {
    let n = Math.min(4, cs.length - i);
    while (n > 1 && !known.has(cs.slice(i, i + n).join(''))) n--;
    out.push(cs.slice(i, i + n).join('')); i += n;
  }
  return out;
}

// Sentences with an English translation, short ones first.
const english = new Map();
const links = tsv('cmn-eng_links.tsv');
const need = new Set(links.map(([, e]) => e));
for (const [id, , text] of tsv('eng_sentences.tsv')) if (need.has(id)) english.set(id, text);
const firstEn = new Map();
for (const [c, e] of links) if (!firstEn.has(c) && english.has(e)) firstEn.set(c, english.get(e));
const seen = new Set();
const sentences = tsv('cmn_sentences.tsv')
  .map(([id, , zh]) => [simp(zh.trim()), firstEn.get(id)])
  .filter(([zh, en]) => en && [...zh].length >= MIN_LEN && [...zh].length <= MAX_LEN && !/[A-Za-z0-9]/.test(zh) && !seen.has(zh) && seen.add(zh))
  .sort((a, b) => Math.abs(a[0].length - IDEAL) - Math.abs(b[0].length - IDEAL)); // natural, not "好嘞！"

/** Near-duplicates ("他是医生。" / "她是医生。") make three examples feel like one. */
const similar = (a, b) => a.length === b.length && [...a].filter((ch, i) => ch !== b[i]).length <= 1;

const byWord = new Map();
sentences.forEach(([zh], i) => {
  for (const w of new Set(words(zh))) {
    if (!wanted.has(w)) continue;
    const list = byWord.get(w) ?? byWord.set(w, []).get(w);
    if (list.length < PER_WORD && !list.some((j) => similar(sentences[j][0], zh))) list.push(i);
  }
});
const used = [...new Set([...byWord.values()].flat())].sort((a, b) => a - b);
const remap = new Map(used.map((i, j) => [i, j]));

// Character components.
const chars = new Set(dict.flatMap((w) => [...w.h]));
const c = {};
for (const line of file('mmah.txt').split('\n').filter(Boolean)) {
  const e = JSON.parse(line);
  if (!chars.has(e.character) || !e.decomposition || e.decomposition === '？') continue;
  c[e.character] = [e.decomposition, e.radical ?? '', e.etymology?.hint ?? ''];
}

const out = { s: used.map((i) => sentences[i]), w: Object.fromEntries([...byWord].map(([w, l]) => [w, l.map((i) => remap.get(i))])), c };
writeFileSync(OUT, JSON.stringify(out));
console.log(`extras.json: ${out.s.length} sentences for ${byWord.size} words, ${Object.keys(c).length} characters, ${(JSON.stringify(out).length / 1024) | 0} KB`);
