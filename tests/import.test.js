import { describe, it, expect } from 'vitest';
import { indexDict } from '../src/lib/dict.js';
import { entries, findWords, segment } from '../src/lib/import.js';

const W = (h, p, m, f = 100) => ({ h, p, k: p.replace(/[^a-z]/g, ''), m: [m], f });
const dict = indexDict({ s: '', w: [
  W('医生', 'yi sheng', 'doctor'), W('吃药', 'chi yao', 'to take medicine'), W('药', 'yao', 'medicine'),
  W('单子', 'dan zi', 'list of items'), W('从', 'cong', 'from'), W('色', 'se', 'color'),
] });
// A vocabulary row like the class notes: pinyin above, hanzi, English on the right (boxes in px).
const box = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
const row = (y, chars, pinyin, gloss, conf = 95) => ({
  han: [...chars].map((t, i) => ({ t, c: conf, b: box(40 + i * 60, y, 90 + i * 60, y + 50) })),
  latin: [...pinyin.map((t, i) => ({ t, c: 80, b: box(45 + i * 60, y - 30, 85 + i * 60, y - 8) })), { t: gloss, c: 95, b: box(400, y + 10, 600, y + 40) }],
});
const join = (...rs) => ({ han: rs.flatMap((r) => r.han), latin: rs.flatMap((r) => r.latin) });

describe('import', () => {
  it('reads rows: hanzi + pinyin above + English on the right', () => {
    const e = entries(row(100, '医生', ['yī', 'shēng'], 'doctor'));
    expect(e).toEqual([{ h: '医生', c: [95, 95], pinyin: ['yi', 'sheng'], gloss: 'doctor' }]);
  });
  it('fixes a misread character using pinyin and English', () => {
    const [r] = findWords(dict, row(100, '医华', ['yi', 'sheng'], 'doctor', 70));
    expect(r.word.h).toBe('医生');
  });
  it('offers a phrase that is not in the dictionary as dictionary parts', () => {
    const [r] = findWords(dict, row(100, '药单子', ['yao', 'dan', 'zi'], 'medicine list', 100));
    expect(r.word).toBe(null);
    expect(r.phrase.map((w) => w.h)).toEqual(['药', '单子']);
  });
  it('ignores lone characters without pinyin or translation (noise like "v." → 色)', () => {
    const noise = { han: [{ t: '色', c: 60, b: box(300, 500, 340, 540) }], latin: [] };
    expect(findWords(dict, join(row(100, '吃药', ['chi', 'yao'], 'take medicine'), noise)).map((r) => r.word.h)).toEqual(['吃药']);
  });
  it('merges OCR passes without duplicates', () => {
    const a = row(100, '从', ['cong'], 'from', 95);
    expect(findWords(dict, [a, a])).toHaveLength(1);
  });
  it('splits text into dictionary words', () => {
    expect(segment(dict, '吃药单子').map((w) => w.h)).toEqual(['吃药', '单子']);
    expect(segment(dict, '吃X')).toBe(null);
  });
});
