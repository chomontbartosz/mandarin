import { describe, it, expect } from 'vitest';
import { dayXP, totalXP, goalStreak, weekDays, weekAccuracy, accuracy, newSeals, sessionSeals } from '../src/lib/game.js';

const T = (s) => new Date(s + 'T15:00:00').getTime();
const d = (ok, extra = {}) => ({ ok, bad: 0, unlocks: 0, mastered: 0, texts: 0, ...extra });

describe('game', () => {
  it('counts XP per day and in total', () => {
    expect(dayXP(d(10, { unlocks: 2, mastered: 1, texts: 1, x: 3 }))).toBe(10 + 10 + 20 + 10 + 3);
    expect(totalXP({ a: d(5), b: d(7) })).toBe(12);
  });
  it('streak: today counts once the goal is reached, otherwise it lives on from yesterday', () => {
    const days = { '2026-12-08': d(25), '2026-12-09': d(25), '2026-12-10': d(5) };
    expect(goalStreak(days, 20, T('2026-12-10'))).toMatchObject({ n: 2, todayDone: false });
    days['2026-12-10'] = d(20);
    expect(goalStreak(days, 20, T('2026-12-10'))).toMatchObject({ n: 3, todayDone: true });
  });
  it('a missed day ends the streak', () => {
    const days = { '2026-12-07': d(30), '2026-12-08': d(0), '2026-12-09': d(30), '2026-12-10': d(30), '2026-12-11': d(30) };
    expect(goalStreak(days, 20, T('2026-12-11'))).toEqual({ n: 3, todayDone: true });
    expect(goalStreak({ '2026-12-10': d(1) }, 20, T('2026-12-11'))).toEqual({ n: 0, todayDone: false });
  });
  it('weekDays: Monday → Sunday of the current week with levels', () => {
    const w = weekDays({ '2026-12-10': d(45) }, 20, T('2026-12-11'));
    expect(w).toHaveLength(7);
    expect(w[0].key).toBe('2026-12-07');
    expect(w[3]).toMatchObject({ key: '2026-12-10', xp: 45, level: 4 });
    expect(w[4].today).toBe(true);
    expect(w[6].future).toBe(true);
    // the square turns holo as soon as the goal is reached, not at twice the goal
    expect(weekDays({ '2026-12-10': d(20) }, 20, T('2026-12-11'))[3].level).toBe(4);
    expect(weekDays({ '2026-12-10': d(19) }, 20, T('2026-12-11'))[3].level).toBe(3);
  });
  it('weekAccuracy: only this week (resets on Monday)', () => {
    const days = { '2026-12-06': { ok_meaning: 9 }, '2026-12-08': { ok_meaning: 3, bad_meaning: 1 } };
    const a = weekAccuracy(days, T('2026-12-11'));
    expect(a.meaning).toEqual({ ok: 3, bad: 1, pct: 75 });
    expect(a.pinyin.pct).toBe(null);
  });
  it('accuracy per skill', () => {
    expect(accuracy({ a: { meaning: { ok: 3, bad: 1 } } }).meaning).toEqual({ ok: 3, bad: 1, pct: 75 });
  });
  it('seals from state and from a session', () => {
    const db = { days: { [new Date().toLocaleDateString('sv')]: d(25) }, progress: { w: { meaning: { u: 1 } } }, seen: { w: 1 }, texts: {}, settings: { goal: 20 }, seals: { start: 1 } };
    expect(newSeals(db, 3)).toEqual(['goal']);
    expect(sessionSeals({ ok: 10, n: 10 }, 1)).toEqual(['perfect', 'night']);
    expect(sessionSeals({ ok: 9, n: 10 }, 14)).toEqual([]);
  });
});
