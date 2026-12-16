// Gamification (koncepcja §12.1): XP, daily goal, streak, this week's view, accuracy, seals 印.
// Pure functions over the synced state; everything is computed from `days` and `progress`, so it works
// retroactively and merges between devices without conflicts.
import { SKILLS, DAY, isMastered, unlockedCount } from './quiz.js';

export const dayKey = (t) => new Date(t).toLocaleDateString('sv'); // YYYY-MM-DD, local time

/** XP per event. `x` = bonus XP from activities outside the skill system (Drills, WRITE stroke trainer). */
export const XP = { ok: 1, unlocks: 5, mastered: 20, texts: 10, x: 1 };
/** Bonus units (`x`) for writing a character from memory in the WRITE stroke trainer (Drills: `xp` in drills.js). */
export const TRAINER_XP = 1;

export const dayXP = (d) => (d ? Object.entries(XP).reduce((a, [k, v]) => a + (d[k] ?? 0) * v, 0) : 0);
export const totalXP = (days) => Object.values(days).reduce((a, d) => a + dayXP(d), 0);
const reached = (d, goal) => !!d && (d.g === 1 || dayXP(d) >= goal);

/** Monday of the week (local) as YYYY-MM-DD: the Progress week starts here. */
const weekOf = (t) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d); };

/**
 * Days in a row with the daily goal reached. Today counts once reached; until then the streak lives on from
 * yesterday. A missed day ends it. → { n, todayDone }
 */
export function goalStreak(days, goal, now = Date.now()) {
  const todayDone = reached(days[dayKey(now)], goal);
  let n = 0;
  for (let t = todayDone ? now : now - DAY; reached(days[dayKey(t)], goal); t -= DAY) n++;
  return { n, todayDone };
}

/** Start of the current calendar week (Monday 00:00, local) as a timestamp: the Progress week resets here. */
export const weekStart = (now = Date.now()) => new Date(weekOf(now) + 'T00:00:00').getTime();

/** This week, Monday → Sunday: { key, xp, level 0–4, future, today }. */
export function weekDays(days, goal, now = Date.now()) {
  const start = new Date(weekOf(now) + 'T12:00:00').getTime(), todayKey = dayKey(now);
  return Array.from({ length: 7 }, (_, i) => {
    const t = start + i * DAY, key = dayKey(t), xp = dayXP(days[key]);
    // level 4 = goal reached (holo); below it three shades of ink by the share of the goal
    return { key, xp, future: key > todayKey, today: key === todayKey, level: reached(days[key], goal) ? 4 : !xp ? 0 : xp < goal / 3 ? 1 : xp < (goal * 2) / 3 ? 2 : 3 };
  });
}

/** Accuracy per skill in the current week (from the daily per-skill counters): { meaning: { ok, bad, pct }, … } */
export function weekAccuracy(days, now = Date.now()) {
  const from = dayKey(weekStart(now)), keys = Object.keys(days).filter((k) => k >= from);
  const sum = (f) => keys.reduce((a, k) => a + (days[k][f] ?? 0), 0);
  return Object.fromEntries(SKILLS.map((s) => {
    const ok = sum('ok_' + s.id), bad = sum('bad_' + s.id);
    return [s.id, { ok, bad, pct: ok + bad ? Math.round((100 * ok) / (ok + bad)) : null }];
  }));
}

/** Account nudge on the home screen: only once there is progress worth protecting (days with activity). */
export const NUDGE_AFTER_DAYS = 3;
export const nudgeDue = (days, now = Date.now()) => Object.keys(days).filter((k) => k <= dayKey(now)).length >= NUDGE_AFTER_DAYS;

/** Daily badges: skill ids whose element was unlocked today on at least one word (rule: koncepcja §8.3 pt 8, shown §6.2). */
export const badgesToday = (progress, now = Date.now()) =>
  SKILLS.filter((s) => Object.values(progress).some((wp) => wp[s.id]?.u && dayKey(wp[s.id].u) === dayKey(now))).map((s) => s.id);

/**
 * Daily element badges collected so far: one per (day, element) on which that element was unlocked on any word.
 * Read from the unlock times in progress, so it counts the past too and needs no separate counter.
 */
export const dailyBadges = (progress) =>
  new Set(Object.values(progress).flatMap((wp) => SKILLS.filter((s) => wp?.[s.id]?.u).map((s) => dayKey(wp[s.id].u) + s.id))).size;

/** All-time correct answers per skill: { meaning: { ok, bad, pct }, … } */
export function accuracy(progress) {
  const out = Object.fromEntries(SKILLS.map((s) => [s.id, { ok: 0, bad: 0, pct: null }]));
  for (const wp of Object.values(progress)) for (const s of SKILLS) { out[s.id].ok += wp[s.id]?.ok ?? 0; out[s.id].bad += wp[s.id]?.bad ?? 0; }
  for (const a of Object.values(out)) a.pct = a.ok + a.bad ? Math.round((100 * a.ok) / (a.ok + a.bad)) : null;
  return out;
}

export function counters({ progress, seen, texts }) {
  const wps = Object.values(progress);
  return {
    seen: Object.keys(seen).length,
    learned: wps.filter((wp) => unlockedCount(wp)).length,
    elements: wps.reduce((a, wp) => a + unlockedCount(wp), 0),
    mastered: wps.filter(isMastered).length,
    badges: dailyBadges(progress),
    texts: Object.values(texts).filter((x) => x.done).length,
  };
}

/** Seals 印. `test(ctx)` for the ones earned by state; event seals (perfect, night) are granted at session end. */
export const SEALS = [
  { id: 'start', zh: '开始', name: 'First step', text: 'Answer your first question', test: (c) => c.seen > 0 },
  { id: 'goal', zh: '目标', name: 'On target', text: 'Reach your daily goal', test: (c) => c.streak.n > 0 || c.streak.todayDone },
  { id: 'week', zh: '坚持', name: 'Persistence', text: '7-day streak', test: (c) => c.streak.n >= 7 },
  { id: 'month', zh: '一月', name: 'One moon', text: '30-day streak', test: (c) => c.streak.n >= 30 },
  { id: 'ten', zh: '十字', name: 'Ten words', text: 'Learn 10 words', test: (c) => c.learned >= 10 },
  { id: 'hundred', zh: '百字', name: 'Hundred words', text: 'Learn 100 words', test: (c) => c.learned >= 100 },
  { id: 'gold', zh: '金字', name: 'Golden word', text: 'Master your first word', test: (c) => c.mastered > 0 },
  { id: 'wuxing', zh: '五行', name: 'Five phases', text: 'Unlock every element at least once', test: (c) => c.allElements },
  { id: 'reader', zh: '读者', name: 'Reader', text: 'Understand every text in READ', test: (c) => c.textsAll },
  { id: 'xp', zh: '千分', name: 'A thousand', text: 'Earn 1,000 XP', test: (c) => c.xp >= 1000 },
  { id: 'perfect', zh: '完美', name: 'Flawless', text: 'A session of 10+ questions without a mistake', test: null },
  { id: 'night', zh: '夜猫', name: 'Night owl', text: 'Finish a session after midnight', test: null },
];

/** Seal ids earned by the current state but not yet recorded. */
export function newSeals(db, textCount, now = Date.now()) {
  const c = counters(db);
  const ctx = {
    ...c, xp: totalXP(db.days), streak: goalStreak(db.days, db.settings.goal, now),
    textsAll: textCount > 0 && c.texts >= textCount,
    allElements: SKILLS.every((s) => Object.values(db.progress).some((wp) => wp[s.id]?.u)),
  };
  return SEALS.filter((s) => s.test && !db.seals?.[s.id] && s.test(ctx)).map((s) => s.id);
}

/** Event seals at the end of a session. */
export function sessionSeals({ ok, n }, hour) {
  const out = [];
  if (n >= 10 && ok === n) out.push('perfect');
  if (hour >= 0 && hour < 4) out.push('night');
  return out;
}
