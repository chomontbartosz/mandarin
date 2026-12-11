import { describe, it, expect } from 'vitest';
import { TEXTS, lineText } from '../src/lib/texts.js';

describe('READ texts', () => {
  it('every word has pinyin with one syllable per character', () => {
    for (const t of Object.values(TEXTS)) for (const l of t.lines) for (const s of [l.who, ...l.seg]) {
      if (s.length === 1) continue;
      expect(s[1].split(' ').length, `${s[0]} ${s[1]}`).toBe([...s[0]].length);
    }
  });
  it('quiz answers point at existing lines', () => {
    for (const t of Object.values(TEXTS)) for (const q of t.quiz) {
      expect(q.line).toBeGreaterThan(0);
      expect(q.line).toBeLessThanOrEqual(t.lines.length);
      expect(q.options[q.a]).toBeTruthy();
    }
  });
  it('builds plain text for speech', () => {
    expect(lineText(TEXTS.t1.lines[3])).toBe('我叫安娜。你呢？');
  });
});
