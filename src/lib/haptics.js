// Haptics (koncepcja §12). One place for "how does a tap feel".
// Android: Vibration API (patterns work).
// iOS: WebKit has no Vibration API. The only way a web app can reach the Taptic Engine is a native
// switch (<input type="checkbox" switch>, iOS 17.4+) toggled by a REAL tap — so answer/navigation buttons get an
// invisible switch on top of them. Since iOS 26.5 this gives exactly one tick per tap; ticks from
// timers or after an animation are impossible, so iOS feedback always happens at the moment of the tap.
import { db } from './store.svelte.js';

const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
const isIOS = () => /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Pattern vibration (Android). On iOS the tap itself already ticked. */
export function vibrate(pattern) {
  if (db.settings.haptics && canVibrate()) navigator.vibrate(pattern);
}

// Switches go only where you answer and navigate — never on scrollable content (lesson cards, word chips,
// library rows): iOS lets a switch catch the swipe, so scrolling there used to open lessons and words.
const HX_AREAS = '.practice, .drill, .kb, .moment, .sum, .trainer, header, nav';

function addSwitch(button) {
  if (button.querySelector(':scope > .hx') || button.closest('[data-nohx]') || !button.closest(HX_AREAS)) return;
  const s = document.createElement('input');
  s.type = 'checkbox';
  s.setAttribute('switch', '');
  s.className = 'hx';
  s.tabIndex = -1;
  s.setAttribute('aria-hidden', 'true');
  if (getComputedStyle(button).position === 'static') button.style.position = 'relative';
  button.appendChild(s);
}

/** A tap on a switch is a tap on its button (submit buttons included); a swipe that ended on it is nothing. */
function forwardTaps() {
  let x = 0, y = 0, moved = false;
  document.addEventListener('touchstart', (e) => { const t = e.touches[0]; x = t.clientX; y = t.clientY; moved = false; }, { capture: true, passive: true });
  document.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (Math.hypot(t.clientX - x, t.clientY - y) > 10) moved = true; }, { capture: true, passive: true });
  window.addEventListener('click', (e) => {
    const sw = e.target;
    if (!(sw instanceof HTMLInputElement) || !sw.classList.contains('hx')) return;
    e.stopImmediatePropagation(); // the switch's own click never reaches the app
    if (!moved) sw.parentElement?.click(); // native button click: runs handlers and submits forms
  }, true);
}

/** iOS only: give answer and navigation buttons (now and later) an invisible switch, so each tap ticks. */
export function installTapHaptics() {
  if (typeof document === 'undefined' || canVibrate() || !isIOS()) return;
  forwardTaps();
  const scan = (root) => root.querySelectorAll('button').forEach(addSwitch);
  scan(document);
  new MutationObserver((list) => {
    for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.tagName === 'BUTTON') addSwitch(n);
      scan(n);
    }
  }).observe(document.body, { childList: true, subtree: true });
}
