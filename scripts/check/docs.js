// Documentation rules (README §3 → Dokumentacja, §4): file map, paths and links, roadmap, logs.
import { join, basename } from 'node:path';
import { SRC, ROOT, read, walk, exists, fail } from './util.js';

// 6. File map is complete, documented paths exist, "koncepcja §N" references point at real sections
//    (README → Single source of truth; map: docs/STRUKTURA.md)
const map = read('docs/STRUKTURA.md');
const ignored = read('.gitignore').split('\n').map((l) => l.trim()).filter(Boolean);
const mapped = [
  ...walk('src'), ...walk('api'), ...walk('scripts').filter((p) => !p.includes('.cache')),
  ...walk('tests'), ...walk('docs'), ...walk('.githooks'),
].filter((p) => !ignored.some((g) => p === g || p.startsWith(g) || (g.startsWith('*') && p.endsWith(g.slice(1)))) && !basename(p).startsWith('.DS_Store'));
for (const p of mapped) {
  if (!map.includes(basename(p))) fail('readme', `${p} is not described in docs/STRUKTURA.md`);
}
const DOCS = ['README.md', 'docs/STRUKTURA.md', 'docs/KOMENDY.md', 'docs/koncepcja-projektu.md', 'docs/DECYZJE.md', 'docs/pomysly-na-pozniej.md'];
// Prototypes are ideas, not the product: no current document lists them (README → Zasady kodu)
for (const doc of [...DOCS, 'docs/LESSONS-LEARNED.md']) {
  if (/prototypes\/[^\s`)]+/.test(read(doc))) fail('readme', `${doc} names a file in prototypes/ — prototypes stay out of all documents`);
}
for (const doc of DOCS) {
  for (const m of read(doc).matchAll(/`((?:src|api|scripts|tests|docs|public|prototypes|\.githooks)\/[^`*\s]+)`/g)) {
    const p = m[1].replace(/\/$/, '');
    const planned = doc === 'docs/pomysly-na-pozniej.md'; // the backlog may name files that do not exist yet
    if (!planned && !exists(p) && !ignored.some((g) => p === g || p.startsWith(g))) {
      fail('readme', `${doc} mentions \`${m[1]}\`, which does not exist`);
    }
  }
}
// Markdown links in the documents must point at existing files too
for (const doc of DOCS) {
  const base = doc.includes('/') ? doc.slice(0, doc.lastIndexOf('/') + 1) : '';
  for (const m of read(doc).matchAll(/\]\((?!https?:|#)([^)#\s]+)/g)) {
    const p = join(base, m[1]);
    if (!exists(p)) fail('readme', `${doc} links to ${m[1]}, which does not exist`);
  }
}
const sections = new Set([...read('docs/koncepcja-projektu.md').matchAll(/^#{2,3} (\d+(?:\.\d+)*)\.? /gm)].map((m) => m[1]));
for (const p of [...SRC, ...walk('api'), ...walk('scripts').filter((p) => p.endsWith('.js'))]) {
  for (const m of read(p).matchAll(/koncepcja §(\d+(?:\.\d+)*)/g)) {
    if (!sections.has(m[1])) fail('readme', `${p} points at koncepcja §${m[1]}, which does not exist in docs/koncepcja-projektu.md`);
  }
}

// 6a. Roadmap: the milestones in README match the detail headings in docs/pomysly-na-pozniej.md (README → Roadmap)
const roadmap = [...read('README.md').matchAll(/^\| (0\.\d+) \| (#\d+: .+?) \|/gm)].map((m) => `${m[1]} — ${m[2]}`);
const details = [...read('docs/pomysly-na-pozniej.md').matchAll(/^### (0\.\d+ — #\d+: .+)$/gm)].map((m) => m[1].trim());
if (!roadmap.length) fail('roadmap', 'README.md has no Roadmap rows ("| 0.x | #n: … |")');
if (roadmap.join('\n') !== details.join('\n')) fail('roadmap', `README Roadmap and docs/pomysly-na-pozniej.md headings differ:\n  README: ${roadmap.join(' | ')}\n  ideas:  ${details.join(' | ')}`);

// 7. Logs: newest entry right under the title, dated (README → Przed każdym commitem)
for (const p of ['docs/CHANGELOG.md', 'docs/AUDYT.md']) {
  if (!exists(p)) { fail('logs', `${p} is missing`); continue; }
  const dates = [...read(p).matchAll(/^## (\d{4}-\d{2}-\d{2})/gm)].map((m) => m[1]);
  if (!dates.length) fail('logs', `${p} has no dated entry ("## YYYY-MM-DD — title")`);
  if (dates.some((d, i) => i && d > dates[i - 1])) fail('logs', `${p}: entries must be newest first (add new ones at the top)`);
}

if (!/^Ostatnia aktualizacja: \d{4}-\d{2}-\d{2}/m.test(read('docs/LESSONS-LEARNED.md'))) fail('logs', 'docs/LESSONS-LEARNED.md needs a line "Ostatnia aktualizacja: YYYY-MM-DD (version)"');

export const mappedCount = mapped.length;
