// Haptics (koncepcja §12). One place for "how does a tap feel".
// Android: Vibration API (patterns work).
// iOS: WebKit has no Vibration API. The only way a web app can reach the Taptic Engine is a native
// switch (<input type="checkbox" switch>, iOS 17.4+) toggled by a REAL tap — so every button gets an
// invisible switch on top of it. Since iOS 26.5 this gives exactly one tick per tap; ticks from
// timers or after an animation are impossible, so iOS feedback always happens at the moment of the tap.
import { db } from './store.svelte.js';

const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
const isIOS = () => /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Pattern vibration (Android). On iOS the tap itself already ticked. */
export function vibrate(pattern) {
  if (db.settings.haptics && canVibrate()) navigator.vibrate(pattern);
}

function addSwitch(button) {
  if (button.querySelector(':scope > .hx') || button.closest('[data-nohx]')) return;
  const s = document.createElement('input');
  s.type = 'checkbox';
  s.setAttribute('switch', '');
  s.className = 'hx';
  s.tabIndex = -1;
  s.setAttribute('aria-hidden', 'true');
  if (getComputedStyle(button).position === 'static') button.style.position = 'relative';
  button.appendChild(s);
}

/** iOS only: give every button (now and later) an invisible switch, so each tap ticks. */
export function installTapHaptics() {
  if (typeof document === 'undefined' || canVibrate() || !isIOS()) return;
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
