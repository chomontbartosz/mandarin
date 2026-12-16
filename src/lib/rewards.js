// Rewards (koncepcja §12): how the app celebrates an event — toast text, sound and vibration, the end-of-session
// reveal and their timing. Views only pass on the events from the store (recordAnswer, addXP, textDone, earnSeals).
import { toast } from './app.svelte.js';
import { db } from './store.svelte.js';
import { SKILLS } from './quiz.js';
import { SEALS } from './game.js';
import { feel } from './fx.js';

/** Delays (ms) that let the answer feedback land first and keep toasts from overlapping. */
const AT = { stamp: 300, unlock: 250, goal: 400, seals: 600, sealGap: 1400, sealShown: 3200 };

/** Daily goal just reached outside a session (Drills, WRITE trainer, READ). */
export function goalReached(delay = AT.goal) {
  setTimeout(() => { toast(`Daily goal reached · ${db.settings.goal} XP`, { holo: true }); feel.unlock(); }, delay);
}

/**
 * Events of one answer during a session. An unlock only chimes here (the line under the answer says what
 * happened); unlocks, masteries and the daily goal are celebrated once, at the end — the reveal (revealSteps)
 * and the summary's "Daily goal reached" line.
 */
export function celebrate(ev) {
  if (ev.unlocked) setTimeout(() => feel.unlock(), AT.unlock);
}

/**
 * End-of-session reveal (koncepcja §12.2) — the screens shown before the summary, only when there is something
 * to show. Order: smaller rewards first, the biggest last:
 *   1. elements unlocked this session, on one light screen, ALWAYS grouped by element (at most 5 cards: "Fire ×2");
 *      the element that completed a mastery is shown here too;
 *   2. each mastered word, one by one, on the night stage.
 * unlocks = [{ w, skill }], mastered = [word id] → [{ kind: 'elements', groups, n } | { kind: 'mastery', id, i, of }]
 */
export function revealSteps(unlocks, mastered) {
  const groups = SKILLS.filter((s) => unlocks.some((u) => u.skill === s.id))
    .map((s) => ({ skill: s.id, words: unlocks.filter((u) => u.skill === s.id).map((u) => u.w) }));
  return [
    ...(groups.length ? [{ kind: 'elements', groups, n: unlocks.length }] : []),
    ...mastered.map((id, i) => ({ kind: 'mastery', id, i, of: mastered.length })),
  ];
}

/** READ text understood (`textDone` result): the 懂 stamp lands on `el`, then the daily goal if reached. */
export function understood(el, { goal }) {
  setTimeout(() => feel.stamp(el), AT.stamp);
  if (goal) goalReached();
}

/** Seals 印 earned at the end of a session, one after another (once the summary shows). */
export function sealsWon(ids) {
  ids.forEach((id, i) => {
    const s = SEALS.find((x) => x.id === id);
    setTimeout(() => { toast(`印 ${s.zh} · ${s.name}`, { holo: true, ms: AT.sealShown }); feel.unlock(); }, AT.seals + i * AT.sealGap);
  });
}
