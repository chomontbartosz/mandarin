// Lesson list on the home screen (koncepcja §6.2): order, the active lesson, what is shown up front.
// Pure functions; the saved layout lives in db.layout = { order: [ids], active: id | null, t } (store.svelte.js).

/** How the home list is laid out — the only place for these numbers. */
export const LESSON_LIST = {
  compact: 3, // collapsed lessons shown under the active one before "Show all"
  holdMs: 800, // press and hold this long on a lesson to start reordering
  moveTolerance: 10, // px the finger may move during the hold (more = the user is scrolling)
  feedbackAfter: 150, // ms before the hold feedback starts: a swipe is cancelled first and never moves the card
};

/** Creation time of a lesson: user lessons carry it in their id ("l" + base36 time); starter lessons count as oldest. */
export const createdAt = (l) => (/^l[0-9a-z]{8,}/.test(l.id) ? parseInt(l.id.slice(1, 9), 36) || 0 : 0);

/**
 * Lessons in display order: the saved order first-class, lessons it does not know yet (new ones,
 * or added on another device) on top, newest first. Deleted lessons are skipped.
 */
export function orderLessons(lessons, layout) {
  const live = lessons.filter((l) => !l.del);
  const pos = new Map((layout?.order ?? []).map((id, i) => [id, i]));
  const known = live.filter((l) => pos.has(l.id)).sort((a, b) => pos.get(a.id) - pos.get(b.id));
  const fresh = live.filter((l) => !pos.has(l.id)).map((l, i) => [l, i]);
  fresh.sort(([a, i], [b, j]) => createdAt(b) - createdAt(a) || i - j); // newest first, starters keep their order
  return [...fresh.map(([l]) => l), ...known];
}

/** The active lesson: the one chosen in the layout if it still exists, otherwise the first in order. */
export function activeLesson(ordered, layout) {
  return ordered.find((l) => l.id === layout?.active) ?? ordered[0] ?? null;
}

/** Home list: the active lesson (expanded), a few collapsed ones, the rest behind "Show all". */
export function splitList(ordered, activeId, compact = LESSON_LIST.compact) {
  const others = ordered.filter((l) => l.id !== activeId);
  return { active: ordered.find((l) => l.id === activeId) ?? null, shown: others.slice(0, compact), hidden: others.slice(compact) };
}

/** Returns a copy of `list` with the item at `from` moved to `to`. */
export function move(list, from, to) {
  const out = [...list];
  const [item] = out.splice(from, 1);
  out.splice(Math.max(0, Math.min(to, out.length)), 0, item);
  return out;
}
