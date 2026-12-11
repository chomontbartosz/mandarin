// Pre-generates natural (neural) recordings for every line of the READ texts.
// Run: npm run tts   (needs Python 3 + `pip3 install edge-tts`; re-run with --force after editing src/lib/texts.js)
// Output: public/audio/texts/{textId}-{line}.mp3 — the app plays these and falls back to the system voice.
// Voices per speaker are configured in VOICES below (the only place they are set).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { TEXTS, lineText } from '../src/lib/texts.js';

const OUT = new URL('../public/audio/texts/', import.meta.url).pathname;
const VOICES = {
  '王明': 'zh-CN-YunxiNeural',     // Wang Ming — young male
  '安娜': 'zh-CN-XiaoxiaoNeural',  // Anna — warm female
  '李老师': 'zh-CN-YunyangNeural', // Teacher Li — calm, mature
  '大卫': 'zh-CN-YunjianNeural',   // David — lively male
  '服务员': 'zh-CN-XiaoyiNeural',  // waiter — bright female
};
const FALLBACK = 'zh-CN-XiaoxiaoNeural';
const force = process.argv.includes('--force');

mkdirSync(OUT, { recursive: true });
const keep = new Set();
for (const [id, t] of Object.entries(TEXTS)) {
  t.lines.forEach((line, i) => {
    const file = `${id}-${i}.mp3`;
    keep.add(file);
    if (existsSync(OUT + file) && !force) return;
    const voice = VOICES[line.who?.[0]] ?? FALLBACK;
    execFileSync('python3', ['-m', 'edge_tts', '--voice', voice, '--rate=-8%', '--text', lineText(line), '--write-media', OUT + file]);
    console.log('✓', file, voice, lineText(line));
  });
}
for (const f of readdirSync(OUT)) if (!keep.has(f)) { unlinkSync(OUT + f); console.log('– removed', f); }
console.log(`${keep.size} lines ready in public/audio/texts/`);
