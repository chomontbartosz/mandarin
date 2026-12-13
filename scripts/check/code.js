// Logic and platform rules (README §3 → Nauka, Treści i dane, Platforma).
import { SRC, read, walk, fail, lineOf, onlyIn } from './util.js';

// constants: every UPPER_CASE constant is defined once, in .js and in components
const seen = new Map();
for (const p of SRC.filter((p) => !p.endsWith('.css'))) {
  for (const m of read(p).matchAll(/^\s*(?:export )?const ([A-Z][A-Z0-9_]+)\s*=/gm)) {
    if (seen.has(m[1])) fail('constants', `${m[1]} defined in ${seen.get(m[1])} and ${p}`);
    else seen.set(m[1], p);
  }
}
// calendar days (YYYY-MM-DD, local time) only through dayKey
onlyIn('constants', 'src/lib/game.js', /toLocaleDateString\(\s*'sv'/g, 'build day keys with dayKey from src/lib/game.js');

// settings: defaults and option lists only in the store
const STORE = 'src/lib/store.svelte.js';
onlyIn('settings', STORE, /settings\.\w+\s*\?\?/g, `defaults live in DEFAULT_SETTINGS (${STORE})`);
onlyIn('settings', STORE, /\{#each \[\s*[\d'"]/g, 'keep option lists in src/lib (e.g. OPTIONS)');

// rewards: achievement toasts and the mastery moment only via rewards.js
onlyIn('rewards', 'src/lib/rewards.js', /toast\([^;]*holo:\s*true|app\.mastery\s*=(?!\s*null)/g, 'celebrate through src/lib/rewards.js');

// elements: the names of the five elements only from SKILLS
for (const p of SRC.filter((p) => p !== 'src/lib/quiz.js')) {
  read(p).split('\n').forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // comments may name them
    if (/[木金水火土] (Wood|Metal|Water|Fire|Earth)\b|['"`](Wood|Metal|Water|Fire|Earth)['"`]/.test(line)) fail('elements', `${p}:${i + 1} spells out an element — use SKILL.<id>.zh / .elName`);
  });
}

// platform: each device API has one owner file
onlyIn('platform', 'src/lib/haptics.js', /navigator\.vibrate/g, 'vibration goes through src/lib/haptics.js');
onlyIn('platform', 'src/lib/fx.js', /AudioContext/g, 'effect sounds go through src/lib/fx.js');
onlyIn('platform', 'src/lib/audio.js', /new Audio\(|speechSynthesis|SpeechSynthesisUtterance/g, 'recordings and voices go through src/lib/audio.js');
onlyIn('platform', 'src/lib/update.js', /serviceWorker|virtual:pwa-register/g, 'app updates go through src/lib/update.js');
onlyIn('platform', ['src/lib/sync.js', 'src/lib/dict.js', 'src/lib/extras.js'], /\bfetch\(/g, 'server calls go through src/lib/sync.js, static data through dict.js / extras.js');
for (const p of SRC.filter((p) => !p.startsWith('src/lib/'))) {
  const t = read(p);
  for (const m of t.matchAll(/localStorage/g)) fail('platform', `${p}:${lineOf(t, m.index)} touches localStorage — screens use src/lib (keys: STORAGE in ${STORE})`);
}

// size: max 200 lines per source file
for (const p of [...SRC, ...walk('api').filter((p) => p.endsWith('.php')), ...walk('scripts').filter((p) => p.endsWith('.js'))]) {
  const n = read(p).split('\n').length;
  if (n > 200) fail('size', `${p} has ${n} lines (max 200) — split it`);
}
