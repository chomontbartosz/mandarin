// Visual layer rules (README §3 → Wygląd). Every value has one file in src/styles/; index.css lists them all.
import { basename } from 'node:path';
import { SRC, read, walk, fail, lineOf, onlyIn } from './util.js';

const S = 'src/styles/';
const COLOURS = S + 'colours.css', TYPE = S + 'typography.css', SHAPE = S + 'shape.css';
const MOTION_CSS = S + 'motion.css', MOTION_JS = S + 'motion.js', ICONS = S + 'icons.js';

// styles: no CSS outside src/styles/, and index.css (the table of contents) imports every CSS file there
for (const p of SRC.filter((p) => p.endsWith('.css') && !p.startsWith(S))) fail('styles', `${p} — CSS files live only in ${S}`);
const index = read(S + 'index.css');
for (const p of walk(S).filter((p) => p !== S + 'index.css')) {
  const f = basename(p);
  if (p.endsWith('.css') && !index.includes(`@import './${f}'`)) fail('styles', `${p} is not imported in ${S}index.css`);
  if (!index.includes(f)) fail('styles', `${p} is not described in ${S}index.css`);
}

// colours: colour values only in colours.css
onlyIn('colours', COLOURS, /(?<!\{)#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|oklch)\(/g, `move the colour to ${COLOURS} and use a variable`);

// themes: Pearl and Obsidian define exactly the same variables (a missing one would fall back silently)
const block = (sel) => {
  const t = read(COLOURS), i = t.indexOf(sel + ' {');
  return i < 0 ? null : new Set([...t.slice(i, t.indexOf('}', i)).matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
};
const light = block(":root:not([data-theme='dark'])"), dark = block(":root[data-theme='dark']");
if (!light || !dark) fail('themes', `${COLOURS} needs the blocks :root:not([data-theme='dark']) and :root[data-theme='dark']`);
else {
  for (const v of light) if (!dark.has(v)) fail('themes', `${v} is set for Pearl but not for Obsidian (${COLOURS})`);
  for (const v of dark) if (!light.has(v)) fail('themes', `${v} is set for Obsidian but not for Pearl (${COLOURS})`);
}

// fonts: families only in typography.css
onlyIn('fonts', TYPE, /font-family\s*:(?!\s*var\()|--font-[\w-]+\s*:/g, `fonts live in ${TYPE}`);

// shape: corner radii only from shape.css tokens
onlyIn('shape', SHAPE, /border(-\w+)*-radius\s*:[^;{}"]*?\d*\.?\d+(px|rem|em)\b|--(r|r-\w+|pill)\s*:/g, `use var(--r-…) / var(--pill) from ${SHAPE}`);

// motion: tempo and keyframes only in motion.css; JS reads the tempo through motion.js
onlyIn('motion', MOTION_CSS, /@keyframes[ \t]+[\w-]+|cubic-bezier\(|--(t-\w+|ease-back)\s*:/g, `tempo and keyframes live in ${MOTION_CSS}`);
for (const p of SRC.filter((p) => p !== MOTION_CSS && p !== MOTION_JS)) {
  const t = read(p);
  for (const m of t.matchAll(/transition\s*:[^;{}]*?(?<![\w-])\d*\.?\d+m?s\b/g)) fail('motion', `${p}:${lineOf(t, m.index)} has a fixed transition time — use var(--t-…)`);
  for (const m of t.matchAll(/\b(duration|delay)\s*:\s*\d/g)) fail('motion', `${p}:${lineOf(t, m.index)} has a fixed ${m[1]} — use MOTION from ${MOTION_JS}`);
}

// icons: no emoji in the UI, SVG shapes only in icons.js
for (const p of SRC) {
  const t = read(p);
  for (const m of t.matchAll(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{FE0F}]/gu)) fail('icons', `${p}:${lineOf(t, m.index)} contains emoji "${m[0]}" — add an icon to ${ICONS}`);
}
onlyIn('icons', ICONS, /<(path|circle|rect|polyline|line)\b/g, `icons live only in ${ICONS}`);
