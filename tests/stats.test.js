import { describe, it, expect } from 'vitest';
import { wordScore, lessonScore, today, needsReview, wordStrength, textKnown } from '../src/lib/stats.js';
import { greeting, verdict } from '../src/lib/messages.js';

import { DAY as D } from '../src/lib/quiz.js';
const NOW = new Date(2026, 11, 11, 20, 0).getTime();
const key = (t) => new Date(t).toLocaleDateString('sv');

describe('progress %', () => {
  it('counts partial streaks: meaning 2/3 + four skills 1/3 → 6/15', () => {
    const wp = { meaning: { s: 2 }, pinyin: { s: 1 }, listening: { s: 1 }, recall: { s: 1 }, writing: { s: 1 } };
    expect(wordScore(wp)).toBeCloseTo(6 / 15);
  });
  it('counts an unlocked skill fully, even when rusty', () => {
    expect(wordScore({ meaning: { u: 1, s: 3, rusty: true } })).toBe(0.2);
    expect(wordScore(undefined)).toBe(0);
  });
  it('averages words in a lesson', () => {
    const all = { meaning: { u: 1 }, pinyin: { u: 1 }, listening: { u: 1 }, recall: { u: 1 }, writing: { u: 1 } };
    expect(lessonScore(['a', 'b'], { a: all })).toBe(0.5);
    expect(lessonScore([], {})).toBe(0);
  });
});

describe('today', () => {
  it('counts due, new and learned words', () => {
    const progress = { a: { meaning: { u: 1, due: NOW - 1 } }, b: { meaning: { u: 1, due: NOW + D } } };
    expect(today(['a', 'b', 'c'], { progress, seen: { a: 1, b: 1 } }, NOW)).toEqual({ due: 1, fresh: 1, learned: 2 });
  });
  it('greets by the hour', () => {
    expect(greeting(7)).toBe('Good morning');
    expect(greeting(14)).toBe('Good afternoon');
    expect(greeting(23)).toBe('Good evening');
    expect(greeting(3)).toBe('Good evening');
  });
});

describe('after a session', () => {
  it('recommends a next step by score', () => {
    expect(verdict({ ok: 15, n: 15 }).action).toBe(null);
    for (let t = 0; t < 8000; t += 1000) expect(verdict({ ok: 15, n: 15, t }).text).not.toMatch(/almost|slip or two/i); // 15/15 is flawless
    expect(new Set([0, 1000, 2000, 3000].map((t) => verdict({ ok: 15, n: 15, t }).title)).size).toBe(4);
    expect(verdict({ ok: 11, n: 15, unlocks: 2 }).text).toContain('2 elements unlocked');
    expect(verdict({ ok: 8, n: 15 }).action).toBe('fix');
    expect(verdict({ ok: 3, n: 15 }).action).toBe('recognize');
  });
});

describe('LIBRARY and READ numbers', () => {
  const NOW = 1_800_000_000_000;
  it('marks due or freshly missed words for review', () => {
    expect(needsReview({ meaning: { u: 1, due: NOW - 1 } }, NOW)).toBe(true);
    expect(needsReview({ meaning: { u: 1, due: NOW + D } }, NOW)).toBe(false);
    expect(needsReview({ meaning: { lapse: 3, t: NOW } }, NOW)).toBe(true);
    expect(needsReview(undefined, NOW)).toBe(false);
  });
  it('orders words from weakest to strongest', () => {
    const weak = { meaning: { s: 1 } }, strong = { meaning: { u: 1, s: 3 }, pinyin: { u: 1, s: 3 } };
    expect(wordStrength(strong, NOW)).toBeGreaterThan(wordStrength(weak, NOW));
    expect(wordStrength({ meaning: { u: 1, rusty: true } }, NOW)).toBeLessThan(wordStrength({ meaning: { u: 1 } }, NOW));
  });
  it('counts the share of known words in a text', () => {
    const text = { lines: [{ seg: [['你好', 'nǐ hǎo'], ['。'], ['朋友', 'péng you']] }, { seg: [['你好', 'nǐ hǎo']] }] };
    expect(textKnown(text, (h) => h === '你好')).toBe(50);
    expect(textKnown({ lines: [] }, () => true)).toBe(0);
  });
});
