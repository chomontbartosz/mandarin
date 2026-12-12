// Progress numbers for the home screen: word/lesson %, what is waiting today, last session. Streak/XP: game.js.
import { SKILLS, STREAK_TO_UNLOCK, isDue, unlockedCount } from './quiz.js';

/** 0…1 — unlocked skills count fully, the rest by streak (meaning 2/3 + three skills 1/3 → 5/12). */
export const wordScore = (wp) =>
  SKILLS.reduce((a, s) => a + (wp?.[s.id]?.u ? 1 : Math.min(wp?.[s.id]?.s ?? 0, STREAK_TO_UNLOCK) / STREAK_TO_UNLOCK), 0) / SKILLS.length;

/** 0…1 — average word score of a lesson. */
export const lessonScore = (ids, progress) => (ids.length ? ids.reduce((a, id) => a + wordScore(progress[id]), 0) / ids.length : 0);

/** What is waiting: words with a due/rusty skill, words never seen, words with ≥1 element. */
export function today(ids, { progress = {}, seen = {} }, now = Date.now()) {
  let due = 0, fresh = 0, learned = 0;
  for (const id of ids) {
    const wp = progress[id];
    if (!seen[id]) fresh++;
    if (SKILLS.some((s) => isDue(wp?.[s.id], now))) due++;
    if (unlockedCount(wp)) learned++;
  }
  return { due, fresh, learned };
}
