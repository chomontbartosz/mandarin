// Motion tempo for JavaScript (Svelte transitions, timelines). The values live in src/styles/motion.css
// (--t-fast …); this file only reads them, so CSS and JS always move at the same pace.
const NAMES = ['fast', 'base', 'slow', 'fill', 'stagger', 'reveal'];
let cache = null;
const read = () => {
  const cs = getComputedStyle(document.documentElement);
  return Object.fromEntries(NAMES.map((n) => [n, parseFloat(cs.getPropertyValue(`--t-${n}`)) || 0]));
};

/** MOTION.fast, MOTION.base … in milliseconds (read once, after the styles are loaded). */
export const MOTION = {};
for (const n of NAMES) Object.defineProperty(MOTION, n, { get: () => (cache ??= read())[n], enumerable: true });
