// Gamification (koncepcja §12.1): XP, daily goal, streak with a weekly freeze, this week's view, accuracy, seals 印.
// Pure functions over the synced state; everything is computed from `days` and `progress`, so it works
// retroactively and merges between devices without conflicts.
import { SKILLS, isMastered, unlockedCount } from './quiz.js';

const DAY = 86400000;
export const dayKey = (t) => new Date(t).toLocaleDateString('sv'); // YYYY-MM-DD, local time

/** XP per event. `x` = bonus XP from activities outside the skill system (LISTEN, WRITE practice, tone drills). */
export const XP = { ok: 1, unlocks: 5, mastered: 20, texts: 10, x: 1 };
export const GOALS = [20, 50, 100];

export const dayXP = (d) => (d ? Object.entries(XP).reduce((a, [k, v]) => a + (d[k] ?? 0) * v, 0) : 0);
export const totalXP = (days) => Object.values(days).reduce((a, d) => a + dayXP(d), 0);
const reached = (d, goal) => !!d && (d.g === 1 || dayXP(d) >= goal);

/** Monday of the week (local) as YYYY-MM-DD: freezes are counted per calendar week. */
const weekOf = (t) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d); };

/**
 * Days in a row with the daily goal reached. Today counts once reached; until then the streak lives on from
 * yesterday. One missed day per calendar week is covered by a freeze (it keeps the streak, adds nothing).
 * → { n, todayDone, frozen: [dates], freezeLeft }
 */
export function goalStreak(days, goal, now = Date.now()) {
  const first = Object.keys(days).sort()[0];
  const todayDone = reached(days[dayKey(now)], goal);
  const used = new Set();
  let n = 0, frozen = [], oldest = null;
  for (let t = todayDone ? now : now - DAY; first && dayKey(t) >= first; t -= DAY) {
    const k = dayKey(t);
    if (reached(days[k], goal)) { n++; oldest = k; continue; }
    const w = weekOf(t);
    if (used.has(w)) break;
    used.add(w); frozen.push(k);
  }
  frozen = frozen.filter((k) => oldest && k > oldest); // a freeze counts only when it bridges to an earlier reached day
  return { n, todayDone, frozen, freezeLeft: !frozen.some((k) => weekOf(new Date(k + 'T12:00:00')) === weekOf(now)) };
}

/** Start of the current calendar week (Monday 00:00, local) as a timestamp: the Progress week resets here. */
export const weekStart = (now = Date.now()) => new Date(weekOf(now) + 'T00:00:00').getTime();

/** This week, Monday → Sunday: { key, xp, level 0–4, future, today }. */
export function weekDays(days, goal, now = Date.now()) {
  const start = new Date(weekOf(now) + 'T12:00:00').getTime(), todayKey = dayKey(now);
  return Array.from({ length: 7 }, (_, i) => {
    const t = start + i * DAY, key = dayKey(t), xp = dayXP(days[key]);
    return { key, xp, future: key > todayKey, today: key === todayKey, level: !xp ? 0 : xp < goal / 2 ? 1 : xp < goal ? 2 : xp < goal * 2 ? 3 : 4 };
  });
}

/** Numbers of the current week: XP, words seen for the first time, elements unlocked, words mastered, accuracy per skill. */
export function weekStats({ days, seen }, now = Date.now()) {
  const from = weekStart(now), keys = Object.keys(days).filter((k) => k >= dayKey(from));
  const sum = (f) => keys.reduce((a, k) => a + (days[k][f] ?? 0), 0);
  const acc = Object.fromEntries(SKILLS.map((s) => {
    const ok = sum('ok_' + s.id), bad = sum('bad_' + s.id);
    return [s.id, { ok, bad, pct: ok + bad ? Math.round((100 * ok) / (ok + bad)) : null }];
  }));
  return {
    xp: keys.reduce((a, k) => a + dayXP(days[k]), 0),
    seen: Object.values(seen).filter((t) => t >= from).length,
    elements: sum('unlocks'), mastered: sum('mastered'), acc,
  };
}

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
    ...c, xp: totalXP(db.days), streak: goalStreak(db.days, db.settings.goal ?? GOALS[0], now),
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
