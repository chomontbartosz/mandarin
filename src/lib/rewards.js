// Rewards (koncepcja §12): how the app celebrates an event — toast text, sound and vibration, the mastery moment
// and their timing. Views only pass on the events from the store (recordAnswer, addXP, textDone, earnSeals).
import { app, toast } from './app.svelte.js';
import { db } from './store.svelte.js';
import { SKILL } from './quiz.js';
import { SEALS } from './game.js';
import { feel } from './fx.js';

/** Delays (ms) that let the answer feedback land first and keep toasts from overlapping. */
const AT = { stamp: 300, unlock: 350, mastery: 600, goal: 400, goalAfterUnlock: 1800, seals: 900, sealGap: 1400, sealShown: 3200 };

/** Daily goal just reached. */
export function goalReached(delay = AT.goal) {
  setTimeout(() => { toast(`Daily goal reached · ${db.settings.goal} XP`, { holo: true }); feel.unlock(); }, delay);
}

/**
 * Events of one answer → unlock toast, mastery moment, daily goal. `note` is added to the unlock toast
 * (e.g. the character written in WRITE).
 */
export function celebrate(ev, wordId, skill, note = '') {
  if (ev.unlocked) {
    const sk = SKILL[skill];
    setTimeout(() => { toast(`${sk.zh} ${sk.elName} unlocked${note ? ` · ${note}` : ''}`, { holo: true }); feel.unlock(); }, AT.unlock);
  }
  if (ev.mastered) setTimeout(() => (app.mastery = wordId), AT.mastery);
  if (ev.goal) goalReached(ev.unlocked ? AT.goalAfterUnlock : AT.goal);
}

/** READ text understood (`textDone` result): the 懂 stamp lands on `el`, then the daily goal if reached. */
export function understood(el, { goal }) {
  setTimeout(() => feel.stamp(el), AT.stamp);
  if (goal) goalReached();
}

/** Seals 印 earned at the end of a session, one after another. */
export function sealsWon(ids) {
  ids.forEach((id, i) => {
    const s = SEALS.find((x) => x.id === id);
    setTimeout(() => { toast(`印 ${s.zh} · ${s.name}`, { holo: true, ms: AT.sealShown }); feel.unlock(); }, AT.seals + i * AT.sealGap);
  });
}
