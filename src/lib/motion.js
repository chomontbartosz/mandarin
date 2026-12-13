// Motion tempo (koncepcja §12): the ONLY place with transition durations and the easing curve.
// Svelte transitions use MOTION directly; CSS uses the variables set here (--t-fast …, --ease-back).
// Keyframes (what moves) live in src/motion.css; a one-off timeline (e.g. the mastery moment) keeps its own timing.
export const MOTION = {
  fast: 150, // taps, hovers, small fades
  base: 250, // panels, sheets, cards sliding in
  slow: 400, // state changes worth noticing (answer colours, progress steps)
  fill: 700, // progress bars filling up
  stagger: 120, // gap between items that appear one after another
};
export const EASE_BACK = 'cubic-bezier(0.34, 1.56, 0.64, 1)'; // slight overshoot: stamps, bars, cards landing

/** Exposes the tempo to CSS as --t-<name> and --ease-back (called once at start-up, before the app mounts). */
export function applyMotion(root = document.documentElement) {
  for (const [k, v] of Object.entries(MOTION)) root.style.setProperty(`--t-${k}`, `${v}ms`);
  root.style.setProperty('--ease-back', EASE_BACK);
}
