// Pinyin typing (koncepcja §6.4): which keyboard to use and what each key does.
// 'auto'     → own keyboard in the installed app (home-screen PWA) on a touch screen, system keyboard elsewhere;
// 'mandarin' → always our keyboard; 'system' → always the phone's keyboard.

export const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

const standalone = () =>
  typeof window !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
const touch = () => typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;

export const ownKeyboard = (setting = 'auto', env = { standalone: standalone(), touch: touch() }) =>
  setting === 'mandarin' || (setting === 'auto' && env.standalone && env.touch);

/** One key → new text. Keys: a letter, 'space', 'apos' (syllable break), 'back'. */
export function applyKey(q, key) {
  if (key === 'back') return q.replace(/\s+$/, '').slice(0, -1);
  if (key === 'space') return /\s$/.test(q) || !q ? q : q + ' ';
  if (key === 'apos') return q + "'";
  return q + key;
}
