// Cleaning CC-CEDICT style meanings (used by build-data.js, tested in tests/meanings.test.js).
// Goal: learner-friendly glosses for Mainland Mandarin, without regional or pronunciation notes.

// Inline notes removed from a gloss: "(Taiwan pr. [hàn])", "(colloquial pr. [nèi])", "(Note: …)", "(PRC)".
const INLINE = [
  /\s*\([^()]*\bpr\.[^()]*\)/g,
  /\s*\(Note:[^()]*\)/gi,
  /,?\s*Jyutping:[^)]*/gi,
  /\(PRC\)\s*/g,
  /\s*\((?:old )?variant of [^()]*\)/g,
];
// A part of a gloss that only applies outside the Mainland.
const REGIONAL = /\((?:Tw|HK|Taiwan|Singapore|Malaysia|Macau)\b[^)]*\)|\b(?:Taiwan|Hong Kong) pr\b|\bin Taiwan\b|Cantonese/i;
// Never shown: cross-references, variants, surnames, pronunciation notes.
const DROP = /^(?:(?:old |archaic |unofficial |euphemistic |erroneous )?variant of|see |surname |(?:\w+ )?pr\.|also written |Taiwan pr)/i;
// Shown only when a word has nothing better.
const SECONDARY = /^used in |\((?:old|archaic|dialect)\)/i;

/** One gloss → { text, regional }; text '' when nothing useful is left. */
export function cleanGloss(m) {
  let s = m;
  for (const re of INLINE) s = s.replace(re, '');
  const parts = s.split(/;\s*/).map((p) => p.replace(/\s{2,}/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '').trim()).filter(Boolean);
  const local = parts.filter((p) => !REGIONAL.test(p));
  return { text: (local.length ? local : parts).join('; '), regional: !local.length };
}

/** Meanings list → at most `max` clean glosses, best first ([] = skip this reading). */
export function cleanMeanings(ms, max = 5) {
  const main = [], extra = [], regional = [];
  for (const m of ms) {
    const { text, regional: r } = cleanGloss(m);
    if (!text || DROP.test(text)) continue;
    (r ? regional : SECONDARY.test(text) ? extra : main).push(text);
  }
  const out = main.length ? main : extra.length ? extra : regional;
  return [...new Set(out)].slice(0, max);
}
