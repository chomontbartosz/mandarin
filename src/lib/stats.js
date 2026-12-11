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

export const greeting = (hour) => (hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 18 ? 'Good afternoon' : 'Good evening');

/**
 * Message after a session, by score → { title, text, action } (action: a practice mode or null).
 * last: { ok, n, unlocks, mastered }
 */
export function verdict({ ok, n, unlocks = 0, mastered = 0 }) {
  const r = n ? ok / n : 0;
  const won = mastered ? ` ${mastered} word${mastered > 1 ? 's' : ''} mastered.` : unlocks ? ` ${unlocks} element${unlocks > 1 ? 's' : ''} unlocked.` : '';
  if (r >= 0.9) return { title: 'Excellent', text: `Almost flawless.${won} Come back tomorrow to keep it fresh.`, action: null };
  if (r >= 0.7) return { title: 'Keep it up', text: `Solid work.${won} One more short round locks it in.`, action: null };
  if (r >= 0.5) return { title: 'Good effort', text: `Your mistakes are the best next step.${won}`, action: 'fix' };
  return { title: 'Slow and steady', text: 'Tough round — easier questions will help it stick.', action: 'recognize' };
}
