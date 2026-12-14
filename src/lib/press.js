// Press-and-hold gesture (Svelte action): use:hold={{ ms, onhold }}. Used to start reordering lessons.
// Cancels when the finger moves (the user is scrolling) or lifts early; swallows the click that follows a hold.
import { LESSON_LIST } from './lessons.js';
import { vibrate } from './haptics.js';

export function hold(node, opts) {
  let timer = null, x0 = 0, y0 = 0, fired = false;
  const stop = () => { clearTimeout(timer); timer = null; node.classList.remove('holding'); };
  const down = (e) => {
    if (e.button !== 0) return;
    fired = false; x0 = e.clientX; y0 = e.clientY;
    // Feedback (the card sinks, a line fills) only once the finger has stayed put for a moment: a swipe that
    // scrolls the word row is cancelled before any transform starts, so scrolling stays on the fast path.
    node.style.setProperty('--hold', `${opts.ms - LESSON_LIST.feedbackAfter}ms`);
    timer = setTimeout(() => {
      node.classList.add('holding');
      timer = setTimeout(() => { stop(); fired = true; vibrate(20); opts.onhold(); }, opts.ms - LESSON_LIST.feedbackAfter);
    }, LESSON_LIST.feedbackAfter);
  };
  const move = (e) => {
    if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > LESSON_LIST.moveTolerance) stop();
  };
  const click = (e) => { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } };
  const menu = (e) => e.preventDefault(); // no context menu / iOS callout on long press
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', stop], ['pointercancel', stop], ['pointerleave', stop], ['contextmenu', menu]];
  for (const [ev, fn] of on) node.addEventListener(ev, fn);
  node.addEventListener('click', click, true);
  return {
    update: (o) => (opts = o),
    destroy() { stop(); for (const [ev, fn] of on) node.removeEventListener(ev, fn); node.removeEventListener('click', click, true); },
  };
}
