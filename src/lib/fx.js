// Feel (koncepcja §12): Web Audio sounds, haptics, holo sparkles, finger-following shine.
import confetti from 'canvas-confetti';
import { db } from './store.svelte.js';
import { vibrate } from './haptics.js';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let ctx;
function ac() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume();
  return ctx;
}

/**
 * Call on every tap (main.js). iOS only lets Web Audio start inside a user gesture and suspends it in
 * the background; 'playback' makes effects audible with the silent switch on (iOS 17+, Safari only).
 */
let primed = false;
export function primeSfx() {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch {}
  try {
    const c = ac();
    if (!primed) {
      const s = c.createBufferSource(); // a silent sample unlocks output on old iOS versions
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
      primed = true;
    }
  } catch {}
}

/** One soft sine note. */
function note(freq, start, dur = 0.25, gain = 0.12, type = 'sine') {
  const c = ac(), t = c.currentTime + start;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880]; // C D E G A

export const sounds = {
  ok: () => { note(659.25, 0, 0.18); note(987.77, 0.07, 0.3, 0.09); },
  bad: () => note(196, 0, 0.22, 0.06, 'triangle'),
  unlock: () => PENTA.forEach((f, i) => note(f, i * 0.07, 0.4, 0.1)),
  mastery: () => {
    for (let i = 0; i < 12; i++) note(PENTA[i % 5] * (i < 5 ? 1 : 2), i * 0.045, 0.5, 0.06, 'triangle');
    setTimeout(() => sounds.thud(), 1100);
  },
  thud: () => note(90, 0, 0.18, 0.25, 'sine'),
};

export function sfx(name) {
  if (!db.settings.sfx) return;
  try { sounds[name](); } catch {}
}

export const haptic = vibrate;

// Sparkle colours come from the theme (--holo-colors in src/styles/colours.css).
const holoColors = () => getComputedStyle(document.documentElement).getPropertyValue('--holo-colors').split(',').map((c) => c.trim()).filter(Boolean);

let stars = null; // ✦ shapes, one per holo colour (text shapes keep their own colour)

/** ✦ sparkles in holo colours from an element (or the screen centre). */
export function sparkle(el, { big = false } = {}) {
  if (reducedMotion()) return;
  const r = el?.getBoundingClientRect?.();
  const origin = r ? { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight } : { x: 0.5, y: 0.45 };
  stars ??= holoColors().slice(0, 5).map((color) => confetti.shapeFromText({ text: '✦', scalar: 2, color }));
  confetti({
    origin, colors: holoColors(), shapes: [...stars, 'circle'], scalar: big ? 1.4 : 1,
    particleCount: big ? 90 : 36, spread: big ? 110 : 70, startVelocity: big ? 38 : 24,
    gravity: 0.6, ticks: big ? 160 : 90, disableForReducedMotion: true,
  });
}

/** Feedback bundles used by the practice screen. */
export const feel = {
  correct: () => { sfx('ok'); haptic(10); },
  wrong: () => sfx('bad'),
  unlock: (el) => { sfx('unlock'); haptic([20, 40, 20]); sparkle(el); },
  mastery: () => { sfx('mastery'); haptic([30, 50, 80]); sparkle(null, { big: true }); },
  stamp: (el) => { sfx('thud'); haptic(20); sparkle(el); },
};

/** Svelte action: the holo shine follows the finger / cursor (TCG-card feel). */
export function holoTrack(node) {
  const move = (e) => {
    const r = node.getBoundingClientRect();
    node.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
    node.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
  };
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerdown', move);
  return { destroy: () => { node.removeEventListener('pointermove', move); node.removeEventListener('pointerdown', move); } };
}
