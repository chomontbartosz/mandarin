// Running a practice session (koncepcja §8.5): question forms, retries, keeping N fixed.
import { RETRY_GAP, modeSkills, SKILL, isWeak } from './quiz.js';

/** Session sizes besides the user's setting: "Practice this word" and the review of mistakes after a session. */
export const WORD_SESSION = 5;
export const reviewLength = (words) => Math.min(10, Math.max(5, words * 2));

export function createRun(items, mode = 'mix', only = null) {
  return { items: items.map((x) => ({ ...x })), i: 0, mode, only, retried: new Set(), log: [] };
}

export const current = (run) => run.items[run.i] ?? null;
export const total = (run) => run.items.filter((x) => x.type === 'q').length;
export const done = (run) => run.items.slice(0, run.i).filter((x) => x.type === 'q').length;

/** Form chosen when the question is shown: 'choice' (4 options) or 'type'. */
export function formFor(item, wp, now) {
  if (!SKILL[item.skill].typed || item.easy || isWeak(wp, now)) return 'choice';
  if (item.skill === 'listening' && !(wp?.listening?.ok > 0)) return 'choice';
  return 'type';
}

/** How an answer counts towards the streak. */
export function answerMode(item, form, hintUsed, wp, now) {
  const typed = SKILL[item.skill].typed;
  const weakChoice = typed && form === 'choice' && isWeak(wp, now);
  return { assisted: !!(hintUsed || item.easy || weakChoice), full: form === 'type' || !typed };
}

/**
 * Record the outcome of the current item and adapt the queue.
 * result: { correct, assisted, dontKnow } (ignored for 'new' cards).
 * Returns { second } — true if this was the second miss of the pair.
 */
export function advance(run, result = {}) {
  const item = current(run);
  let second = false;
  if (item?.type === 'q') {
    run.log.push({ w: item.w, skill: item.skill, ...result });
    if (!result.correct) {
      const pair = item.w + '#' + item.skill;
      if (!run.retried.has(pair)) {
        run.retried.add(pair);
        schedule(run, { type: 'q', w: item.w, skill: item.skill, retry: true, easy: true });
      } else {
        second = true;
        const ids = modeSkills(run.mode, run.only);
        const k = ids.indexOf(item.skill);
        if (k > 0) schedule(run, { type: 'q', w: item.w, skill: ids[k - 1], easy: true });
      }
    }
  }
  run.i++;
  return { second };
}

/** Insert `item` RETRY_GAP questions ahead, replacing the last planned question. */
function schedule(run, item) {
  let last = -1;
  for (let j = run.items.length - 1; j > run.i; j--) {
    if (run.items[j].type === 'q' && !run.items[j].retry) { last = j; break; }
  }
  if (last < 0) return false;
  const [removed] = run.items.splice(last, 1);
  // Drop a now-orphaned "new word" card.
  const orphan = run.items.findIndex((x, j) => j > run.i && x.type === 'new' && x.w === removed.w);
  if (orphan > -1 && !run.items.some((x, j) => j > orphan && x.type === 'q' && x.w === removed.w)) run.items.splice(orphan, 1);
  let pos = Math.min(run.i + 1 + RETRY_GAP, run.items.length);
  // Avoid the same word twice in a row where possible.
  if (run.items[pos - 1]?.w === item.w && pos < run.items.length) pos++;
  run.items.splice(pos, 0, item);
  return true;
}

/** Summary data from the log: score and words to review. */
export function summary(run) {
  const qs = run.log;
  const wrong = [...new Set(qs.filter((x) => !x.correct).map((x) => x.w))];
  const misses = Object.fromEntries(wrong.map((w) => [w, qs.filter((x) => x.w === w && !x.correct).length]));
  return { ok: qs.filter((x) => x.correct).length, n: qs.length, review: wrong, misses };
}
