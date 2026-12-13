import { describe, it, expect } from 'vitest';
import { orderLessons, activeLesson, splitList, move, createdAt } from '../src/lib/lessons.js';

const L = (id, extra = {}) => ({ id, title: id, words: [], ...extra });
const idAt = (ms) => 'l' + ms.toString(36) + 'abc';
const starters = [L('s1'), L('s2'), L('s3')];

describe('lesson order', () => {
  it('reads the creation time from the id, starters count as oldest', () => {
    expect(createdAt(L(idAt(1765600000000)))).toBe(1765600000000);
    expect(createdAt(L('s1'))).toBe(0);
  });
  it('without a saved order: new lessons on top (newest first), starters keep their order', () => {
    const a = L(idAt(1765600000000)), b = L(idAt(1765700000000));
    expect(orderLessons([...starters, a, b], null).map((l) => l.id)).toEqual([b.id, a.id, 's1', 's2', 's3']);
  });
  it('follows the saved order; lessons it does not know go on top; deleted ones disappear', () => {
    const n = L(idAt(1765800000000));
    const lessons = [...starters, n, L('x', { del: true })];
    expect(orderLessons(lessons, { order: ['s3', 's1', 'x', 's2'] }).map((l) => l.id)).toEqual([n.id, 's3', 's1', 's2']);
  });
});

describe('active lesson', () => {
  const ordered = orderLessons(starters, { order: ['s2', 's1', 's3'] });
  it('is the chosen one', () => expect(activeLesson(ordered, { active: 's3' }).id).toBe('s3'));
  it('falls back to the first lesson when none is chosen or it was deleted', () => {
    expect(activeLesson(ordered, { active: null }).id).toBe('s2');
    expect(activeLesson(ordered, { active: 'gone' }).id).toBe('s2');
    expect(activeLesson([], null)).toBe(null);
  });
});

describe('home list', () => {
  const many = Array.from({ length: 8 }, (_, i) => L('l' + i));
  it('shows the active lesson, then the next few, the rest behind Show all', () => {
    const s = splitList(many, 'l5', 3);
    expect(s.active.id).toBe('l5');
    expect(s.shown.map((l) => l.id)).toEqual(['l0', 'l1', 'l2']);
    expect(s.hidden.map((l) => l.id)).toEqual(['l3', 'l4', 'l6', 'l7']);
  });
  it('has nothing hidden for short lists', () => expect(splitList(many.slice(0, 3), 'l0', 3).hidden).toEqual([]));
});

describe('move', () => {
  it('moves an item and keeps the rest in order', () => {
    expect(move(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(move(['a', 'b', 'c', 'd'], 3, 0)).toEqual(['d', 'a', 'b', 'c']);
    expect(move(['a', 'b'], 0, 9)).toEqual(['b', 'a']);
  });
});
