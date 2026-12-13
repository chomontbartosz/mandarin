// Progress numbers: word/lesson %, what is waiting today, LIBRARY review and strength, READ text %. Streak/XP: game.js.
import { SKILLS, STREAK_TO_UNLOCK, isDue, isWeak, isRusty, lapseNow, unlockedCount } from './quiz.js';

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

/** LIBRARY "To review": a skill is due or rusty, or the word was missed recently (what Fix Mistakes practises). */
export const needsReview = (wp, now) => isWeak(wp, now) || SKILLS.some((s) => isDue(wp?.[s.id], now));

/** LIBRARY "Strongest first": elements, then streaks, minus fresh mistakes and rust. Lower = weaker. */
export const wordStrength = (wp, now) =>
  unlockedCount(wp) + SKILLS.reduce((a, s) => a + (wp?.[s.id]?.s ?? 0) / 12 - lapseNow(wp?.[s.id], now) / 4, 0) - (isRusty(wp) ? 1 : 0);

/** 0…100 — share of a READ text's distinct words (segments with pinyin, not punctuation) whose meaning is known. isKnown(hanzi) → boolean. */
export function textKnown(text, isKnown) {
  const hs = [...new Set(text.lines.flatMap((l) => l.seg.filter((s) => s.length > 1).map((s) => s[0])))];
  return hs.length ? Math.round((hs.filter(isKnown).length / hs.length) * 100) : 0;
}
