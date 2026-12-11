// Guards the rules from README.md → "Single source of truth" and "Przed każdym commitem".
// Run: npm run check           (whole project)
//      node scripts/check.js --staged   (git pre-commit hook: also checks what is being committed)
// Each rule names the README category it protects. Add a rule here when README gets a new SoT row.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, relative, basename } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const walk = (dir) => {
  if (!existsSync(join(ROOT, dir))) return [];
  return readdirSync(join(ROOT, dir)).flatMap((f) => {
    const p = join(dir, f);
    return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p];
  });
};
const errors = [];
const fail = (rule, msg) => errors.push(`✗ [${rule}] ${msg}`);
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const SRC = walk('src').filter((p) => /\.(svelte|js|css)$/.test(p));
const THEME = 'src/theme.css';
const ICONS = 'src/lib/icons.js';

// 1. Colours: only src/theme.css (README → Kolory)
for (const p of SRC.filter((p) => p !== THEME)) {
  const t = read(p);
  for (const m of t.matchAll(/(?<!\{)#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|oklch)\(/g)) {
    fail('colours', `${p}:${lineOf(t, m.index)} has "${m[0]}" — move the colour to ${THEME} and use a variable`);
  }
}

// 2. Fonts: only src/theme.css (README → Typografia)
for (const p of SRC.filter((p) => p !== THEME)) {
  const t = read(p);
  for (const m of t.matchAll(/font-family\s*:(?!\s*var\()/g)) {
    fail('fonts', `${p}:${lineOf(t, m.index)} sets font-family — use var(--font-…) from ${THEME}`);
  }
}

// 3. Icons: no emoji in the UI, SVG shapes only in src/lib/icons.js (README → Ikony)
for (const p of SRC) {
  const t = read(p);
  for (const m of t.matchAll(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{FE0F}]/gu)) {
    fail('icons', `${p}:${lineOf(t, m.index)} contains emoji "${m[0]}" — add an icon to ${ICONS}`);
  }
  if (p !== ICONS) {
    for (const m of t.matchAll(/<(path|circle|rect|polyline|line)\b/g)) {
      fail('icons', `${p}:${lineOf(t, m.index)} draws <${m[1]}> — icons live only in ${ICONS}`);
    }
  }
}

// 4. Constants are defined once (README → Algorytm nauki and others)
const seen = new Map();
for (const p of SRC.filter((p) => p.endsWith('.js'))) {
  for (const m of read(p).matchAll(/^export const ([A-Z][A-Z0-9_]+)\b/gm)) {
    if (seen.has(m[1])) fail('constants', `${m[1]} defined in ${seen.get(m[1])} and ${p}`);
    else seen.set(m[1], p);
  }
}

// 5. Small files: max 200 lines per source file (README → Zasady kodu)
for (const p of [...SRC, ...walk('api').filter((p) => p.endsWith('.php')), ...walk('scripts').filter((p) => p.endsWith('.js'))]) {
  const n = read(p).split('\n').length;
  if (n > 200) fail('size', `${p} has ${n} lines (max 200) — split it`);
}

// 6. File map is complete, documented paths exist, "koncepcja §N" references point at real sections
//    (README → Single source of truth; map: docs/STRUKTURA.md)
const map = read('docs/STRUKTURA.md');
const ignored = read('.gitignore').split('\n').map((l) => l.trim()).filter(Boolean);
const mapped = [
  ...walk('src'), ...walk('api'), ...walk('scripts').filter((p) => !p.includes('.cache')),
  ...walk('tests'), ...walk('docs'), ...walk('.githooks'), ...walk('prototypes'),
].filter((p) => !ignored.some((g) => p === g || p.startsWith(g) || (g.startsWith('*') && p.endsWith(g.slice(1)))) && !basename(p).startsWith('.DS_Store'));
for (const p of mapped) {
  if (!map.includes(basename(p))) fail('readme', `${p} is not described in docs/STRUKTURA.md`);
}
const DOCS = ['README.md', 'docs/STRUKTURA.md', 'docs/KOMENDY.md', 'docs/koncepcja-projektu.md', 'docs/DECYZJE.md', 'docs/pomysly-na-pozniej.md'];
for (const doc of DOCS) {
  for (const m of read(doc).matchAll(/`((?:src|api|scripts|tests|docs|public|prototypes|\.githooks)\/[^`*\s]+)`/g)) {
    const p = m[1].replace(/\/$/, '');
    const planned = doc === 'docs/pomysly-na-pozniej.md'; // the backlog may name files that do not exist yet
    if (!planned && !existsSync(join(ROOT, p)) && !ignored.some((g) => p === g || p.startsWith(g))) {
      fail('readme', `${doc} mentions \`${m[1]}\`, which does not exist`);
    }
  }
}
const sections = new Set([...read('docs/koncepcja-projektu.md').matchAll(/^#{2,3} (\d+(?:\.\d+)*)\.? /gm)].map((m) => m[1]));
for (const p of [...SRC, ...walk('api'), ...walk('scripts').filter((p) => p.endsWith('.js'))]) {
  for (const m of read(p).matchAll(/koncepcja §(\d+(?:\.\d+)*)/g)) {
    if (!sections.has(m[1])) fail('readme', `${p} points at koncepcja §${m[1]}, which does not exist in docs/koncepcja-projektu.md`);
  }
}

// 7. Logs: newest entry right under the title, dated (README → Przed każdym commitem)
for (const p of ['docs/CHANGELOG.md', 'docs/LESSONS-LEARNED.md']) {
  if (!existsSync(join(ROOT, p))) { fail('logs', `${p} is missing`); continue; }
  const dates = [...read(p).matchAll(/^## (\d{4}-\d{2}-\d{2})/gm)].map((m) => m[1]);
  if (!dates.length) fail('logs', `${p} has no dated entry ("## YYYY-MM-DD — title")`);
  if (dates.some((d, i) => i && d > dates[i - 1])) fail('logs', `${p}: entries must be newest first (add new ones at the top)`);
}

// 8. Commit gate (pre-commit only): logs updated, no secrets staged
if (process.argv.includes('--staged')) {
  const staged = execSync('git diff --cached --name-only --diff-filter=ACMR', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const secret = staged.filter((p) => /(^|\/)(config\.php|\.env\.deploy|.*\.local\.md)$/.test(p) || p.startsWith('.claude/settings.local'));
  if (secret.length) fail('secrets', `never commit: ${secret.join(', ')}`);
  const work = staged.filter((p) => !p.startsWith('docs/') && p !== 'README.md');
  for (const log of ['docs/CHANGELOG.md', 'docs/LESSONS-LEARNED.md']) {
    if (work.length && !staged.includes(log)) fail('logs', `add an entry to ${log} and stage it (git add ${log})`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s). Rules: README.md → "Single source of truth". Fix them, then commit again.`);
  process.exit(1);
}
console.log(`✓ check passed (${relative(ROOT, ROOT) || 'project'}: ${SRC.length} source files, ${mapped.length} mapped files)`);
