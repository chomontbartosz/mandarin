// Pronunciation (plan §10): audio-cmn recording → syllable recording → speechSynthesis.
import { syllablesOf, parse } from './pinyin.js';
import { db } from './store.svelte.js';

let dict = null;
export const setAudioDict = (d) => (dict = d);
const base = () => `https://cdn.jsdelivr.net/gh/hugolpz/audio-cmn@${dict.audio}/24k-abr/`;

/** URL of a native recording for the word, or null (→ speech synthesis). */
export function audioUrl(word) {
  if (!dict || !word) return null;
  if (word.a) return base() + 'hsk/cmn-' + encodeURIComponent(word.h) + '.mp3';
  const syl = syllablesOf(word.p);
  if ([...word.h].length === 1 && syl.length === 1) {
    const { base: b, tone } = parse(syl[0]);
    // No gluing syllables into words: tone sandhi would sound wrong.
    for (const name of [b + tone, b.replace('v', 'u') + tone]) {
      if (dict.syllables.has(name)) return base() + 'syllabs/cmn-' + name + '.mp3';
    }
  }
  return null;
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
export function speak(text, { slow = false } = {}) {
  if (typeof speechSynthesis === 'undefined') return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  const v = zhVoice();
  if (v) u.voice = v;
  u.rate = slow ? 0.7 : db.settings.rate;
  speechSynthesis.speak(u);
}

let current = null;
const preloaded = new Map();

/** Play a word: recording if available (slow = 0.75×), otherwise speech synthesis. */
export function play(word, { slow = false } = {}) {
  if (!word) return;
  const url = audioUrl(word);
  if (current) current.pause();
  if (!url) return speak(word.h, { slow });
  const a = preloaded.get(url) ?? new Audio(url);
  preloaded.delete(url);
  a.currentTime = 0;
  a.playbackRate = slow ? 0.75 : 1;
  a.onerror = () => speak(word.h, { slow });
  current = a;
  a.play().catch(() => speak(word.h, { slow }));
}

/** Play a READ line: pre-generated neural recording (npm run tts), else the system voice. */
export function playLine(textId, i, text, { slow = false } = {}) {
  if (current) current.pause();
  speechSynthesis?.cancel?.();
  const a = new Audio(`${import.meta.env.BASE_URL}audio/texts/${textId}-${i}.mp3`);
  a.playbackRate = slow ? 0.75 : db.settings.rate;
  a.onerror = () => speak(text, { slow });
  current = a;
  a.play().catch(() => speak(text, { slow }));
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

/** iOS: audio may only start after a user gesture — unlock on the first tap. */
export function unlockAudio() {
  const once = () => {
    try {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.speak(new SpeechSynthesisUtterance(''));
    } catch {}
    window.removeEventListener('pointerdown', once);
  };
  window.addEventListener('pointerdown', once);
}
