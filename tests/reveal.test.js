import { describe, it, expect, vi } from 'vitest';
// rewards.js reaches the app state, which reads localStorage on load
vi.hoisted(() => { globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }; });
import { revealSteps } from '../src/lib/rewards.js';
import { cheer, unlockedLine, dotNote, badgesWon, badgeTip } from '../src/lib/messages.js';
import { SKILL } from '../src/lib/quiz.js';
import { summary } from '../src/lib/session.js';

describe('end-of-session reveal (koncepcja §12.2)', () => {
  it('shows nothing when nothing was won', () => {
    expect(revealSteps([], [])).toEqual([]);
  });
  it('elements first, grouped by element in skill order; then each mastered word', () => {
    const steps = revealSteps([{ w: 'a', skill: 'recall' }, { w: 'b', skill: 'meaning' }, { w: 'c', skill: 'recall' }], ['a', 'd']);
    expect(steps.map((s) => s.kind)).toEqual(['elements', 'mastery', 'mastery']);
    expect(steps[0].n).toBe(3);
    expect(steps[0].groups).toEqual([{ skill: 'meaning', words: ['b'] }, { skill: 'recall', words: ['a', 'c'] }]);
    expect(steps[2]).toEqual({ kind: 'mastery', id: 'd', i: 1, of: 2 });
  });
  it('mastery alone skips the elements screen', () => {
    expect(revealSteps([], ['x'])).toEqual([{ kind: 'mastery', id: 'x', i: 0, of: 1 }]);
  });
  it('texts: plural, and the cheer varies per mastered word', () => {
    expect(unlockedLine(1)).toBe('You’ve unlocked 1 new element');
    expect(unlockedLine(3)).toBe('You’ve unlocked 3 new elements');
    expect(cheer('mastery', 0, 0)).not.toBe(cheer('mastery', 0, 1));
  });
  it('the line under the answer names the unlock (the celebration waits for the end)', () => {
    expect(dotNote(SKILL.recall, { unlocked: true }, 3)).toContain('unlocked');
    expect(dotNote(SKILL.recall, { unlocked: true, mastered: true }, 3)).toContain('mastered');
  });
  it('daily badges are named, not counted (one per element a day)', () => {
    expect(badgesWon([SKILL.writing])).toBe('Daily badge earned: Earth');
    expect(badgesWon([SKILL.recall, SKILL.writing])).toBe('Daily badges earned: Fire and Earth');
    expect(badgeTip(SKILL.writing, true, 3)).toContain('Badge earned today.');
  });
  it('summary counts misses per word', () => {
    const r = summary({ log: [{ w: 'a', correct: false }, { w: 'a', correct: false }, { w: 'b', correct: true }] });
    expect(r.misses).toEqual({ a: 2 });
  });
});
