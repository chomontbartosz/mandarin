// "Report a problem" with a word (koncepcja §6.8): missing or wrong audio, wrong pinyin or meaning.
// Reports are queued on the device and sent to api.php when the server is reachable (no account needed).
import { call } from './sync.js';
import { audioUrl } from './audio.js';
import { STORAGE } from './store.svelte.js';

export const REPORT_KINDS = [
  { id: 'audio', label: 'No audio' },
  { id: 'wrongaudio', label: 'Wrong audio' },
  { id: 'pinyin', label: 'Wrong pinyin' },
  { id: 'meaning', label: 'Wrong meaning' },
  { id: 'other', label: 'Something else' },
];

const queue = () => JSON.parse(localStorage.getItem(STORAGE.reports) || '[]');
const save = (q) => localStorage.setItem(STORAGE.reports, JSON.stringify(q));

export async function flushReports() {
  const q = queue();
  while (q.length) {
    try { await call('report', { method: 'POST', body: q[0] }); } catch (e) { if (!e.status || e.status >= 500 || e.status === 429) break; }
    q.shift();
    save(q);
  }
}

export function report(word, kind, note = '') {
  const item = { word: `${word.h} ${word.p}`, kind, note: note.trim() };
  const q = queue();
  if (!q.some((x) => x.word === item.word && x.kind === kind && x.note === item.note)) save([...q, item]);
  flushReports();
}

/** A word without a pre-made recording (custom phrases, rare CC-CEDICT words). */
export const lacksAudio = (word) => !!word && (word.custom || (!word.a && !/syllabs\//.test(audioUrl(word) ?? '')));

/** Adding such a word to a lesson reports it automatically, so it can be recorded later. */
export const reportIfSilent = (word) => lacksAudio(word) && report(word, 'audio', 'auto: added to a lesson');
