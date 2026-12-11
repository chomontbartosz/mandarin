// Neural recordings for dictionary words without an audio-cmn recording (dict.json + dict-more.json `a: 2`)
// plus every word listed in scripts/audio-extra.txt.
// Run: npm run word-audio   (needs Python 3 + `pip3 install edge-tts`; resumable, re-run after npm run data)
// Output: public/audio/words/{code points}.mp3 — played by src/lib/audio.js, system voice as fallback.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { promisify } from 'node:util';
import { ttsFile } from '../src/lib/dict.js';

const run = promisify(execFile);
const OUT = new URL('../public/audio/words/', import.meta.url).pathname;
const DICT = ['dict.json', 'dict-more.json'].map((f) => new URL('../public/data/' + f, import.meta.url));
const EXTRA = new URL('./audio-extra.txt', import.meta.url);
const VOICE = 'zh-CN-XiaoxiaoNeural'; // one clear, neutral voice for all single words
const PARALLEL = 8;

mkdirSync(OUT, { recursive: true });
const words = DICT.filter(existsSync).flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).w).filter((w) => w.a === 2).map((w) => w.h);
const extra = readFileSync(EXTRA, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const jobs = [...new Map([...words, ...extra].map((h) => [ttsFile(h), h])).entries()];
const keep = new Set(jobs.map(([f]) => f));
const todo = jobs.filter(([f]) => !existsSync(OUT + f) || statSync(OUT + f).size < 1000);

let done = 0, failed = [];
async function one([file, h]) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await run('python3', ['-m', 'edge_tts', '--voice', VOICE, '--rate=-10%', '--text', h, '--write-media', OUT + file]);
      if (statSync(OUT + file).size >= 1000) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
  failed.push(h);
}
async function worker() {
  while (todo.length) {
    await one(todo.shift());
    if (++done % 100 === 0) console.log(`${done} done, ${todo.length} left`);
  }
}
console.log(`${jobs.length} words need neural audio, ${todo.length} to generate`);
await Promise.all(Array.from({ length: PARALLEL }, worker));
for (const f of readdirSync(OUT)) if (!keep.has(f)) { unlinkSync(OUT + f); console.log('– removed', f); }
console.log(`ready: ${jobs.length - failed.length}/${jobs.length}` + (failed.length ? `; failed (re-run to retry): ${failed.join(' ')}` : ''));
