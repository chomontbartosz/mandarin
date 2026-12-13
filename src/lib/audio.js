// Pronunciation (koncepcja §10): audio-cmn recording → our neural recording → syllable recording → speechSynthesis.
import { syllablesOf, parse } from './pinyin.js';
import { db } from './store.svelte.js';
import { ttsFile } from './dict.js';
import { primeSfx } from './fx.js';

/** "Slow" playback (Listen / Slow buttons): rate of recordings and of the system voice. */
export const SLOW = { recording: 0.75, voice: 0.7 };

let dict = null;
export const setAudioDict = (d) => (dict = d);
const base = () => `https://cdn.jsdelivr.net/gh/hugolpz/audio-cmn@${dict.audio}/24k-abr/`;

/** URL of a native recording for the word, or null (→ speech synthesis). */
export function audioUrl(word) {
  if (!dict || !word) return null;
  if (word.a === 1) return base() + 'hsk/cmn-' + encodeURIComponent(word.h) + '.mp3';
  if (word.a === 2) return import.meta.env.BASE_URL + 'audio/words/' + ttsFile(word.h);
  const syl = syllablesOf(word.p);
  if ([...word.h].length === 1 && syl.length === 1) {
    const { base: b, tone } = parse(syl[0]);
    // No gluing syllables into words: tone sandhi would sound wrong.
    for (const name of [b + tone, b.replace('v', 'u') + tone]) {
      if (dict.syllables.has(name)) return base() + 'syllabs/cmn-' + name + '.mp3';
    }
  }
  // Not pre-recorded: words added later (scripts/audio-extra.txt) may still have a file; if not → system voice.
  return import.meta.env.BASE_URL + 'audio/words/' + ttsFile(word.h);
}

let voice;
/** Best Chinese system voice: premium/enhanced/neural/Google voices sound far less robotic. */
function zhVoice() {
  if (voice !== undefined) return voice;
  const zh = speechSynthesis.getVoices().filter((v) => /^zh[-_](CN|Hans)/i.test(v.lang) || v.lang === 'zh');
  const score = (v) => (/premium|enhanced|neural|natural|online/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 3 : 0)
    + (/lili|yu-?shu|xiaoxiao|yunxi/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);
  voice = zh.sort((a, b) => score(b) - score(a))[0] ?? null;
  return voice;
}
if (typeof speechSynthesis !== 'undefined') speechSynthesis.onvoiceschanged = () => (voice = undefined);

/** Speak any Chinese text with the system voice (fallback only). */
export function speak(text, { slow = false, onend = null } = {}) {
  if (typeof speechSynthesis === 'undefined') return onend?.();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (onend) u.onend = u.onerror = () => onend();
  u.lang = 'zh-CN';
  const v = zhVoice();
  if (v) u.voice = v;
  u.rate = slow ? SLOW.voice : db.settings.rate;
  speechSynthesis.speak(u);
}

let current = null;
const preloaded = new Map();

/** Stop whatever is playing; its `onend` is not called. */
export function stopAudio() {
  if (current) { current.onended = current.onerror = null; current.pause(); current = null; }
  if (typeof speechSynthesis !== 'undefined') { speechSynthesis.cancel(); }
}

/** Start an <audio>; if the file fails, say `text` with the system voice once. `onend` fires when either finishes. */
function start(a, text, { slow, onend }) {
  stopAudio();
  let fellBack = false;
  const fallback = () => { if (fellBack || current !== a) return; fellBack = true; speak(text, { slow, onend }); };
  a.onended = () => { if (current === a) { current = null; onend?.(); } };
  a.onerror = fallback;
  current = a;
  a.play().catch(fallback);
}

/** Plays a word a moment after a view appears, so the screen settles first (new question, drill item, word card). */
export const playSoon = (word) => setTimeout(() => play(word), 250);

/** Play a word: recording if available (slow = SLOW.recording), otherwise speech synthesis. */
export function play(word, { slow = false, onend = null } = {}) {
  if (!word) return;
  const url = audioUrl(word);
  if (!url) { stopAudio(); return speak(word.h, { slow, onend }); }
  const a = preloaded.get(url) ?? new Audio(url);
  preloaded.delete(url);
  a.currentTime = 0;
  a.playbackRate = slow ? SLOW.recording : 1;
  start(a, word.h, { slow, onend });
}

/** Play a READ line: pre-generated neural recording (npm run tts), else the system voice. */
export function playLine(textId, i, text, { slow = false, onend = null } = {}) {
  const a = new Audio(`${import.meta.env.BASE_URL}audio/texts/${textId}-${i}.mp3`);
  a.playbackRate = slow ? SLOW.recording : db.settings.rate;
  start(a, text, { slow, onend });
}

/** Load the next question's recording ahead of time. */
export function preload(word) {
  const url = audioUrl(word);
  if (!url || preloaded.has(url)) return;
  const a = new Audio();
  a.preload = 'auto';
  a.src = url;
  preloaded.set(url, a);
  if (preloaded.size > 6) preloaded.delete(preloaded.keys().next().value);
}

/** iOS: audio may only start after a user gesture — unlock speech on the first tap, effects on every tap. */
export function unlockAudio() {
  const once = () => {
    try {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.speak(new SpeechSynthesisUtterance(''));
    } catch {}
    window.removeEventListener('pointerdown', once);
  };
  window.addEventListener('pointerdown', once);
  window.addEventListener('pointerdown', primeSfx, { capture: true, passive: true });
}
