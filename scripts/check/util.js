// Shared helpers for the check rules (scripts/check.js runs them all).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = new URL('../..', import.meta.url).pathname;
export const exists = (p) => existsSync(join(ROOT, p));
export const read = (p) => readFileSync(join(ROOT, p), 'utf8');
export const walk = (dir) => {
  if (!exists(dir)) return [];
  return readdirSync(join(ROOT, dir)).flatMap((f) => {
    const p = join(dir, f);
    return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p];
  });
};
export const errors = [];
export const fail = (rule, msg) => errors.push(`✗ [${rule}] ${msg}`);
export const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** All app source files (components, logic, styles). */
export const SRC = walk('src').filter((p) => /\.(svelte|js|css)$/.test(p));

/** Reports every match of `re` in files other than `allowed` (one path or a list). */
export function onlyIn(rule, allowed, re, why) {
  const ok = [].concat(allowed);
  for (const p of SRC.filter((p) => !ok.includes(p))) {
    const t = read(p);
    for (const m of t.matchAll(re)) fail(rule, `${p}:${lineOf(t, m.index)} has "${m[0].trim()}" — ${why}`);
  }
}
