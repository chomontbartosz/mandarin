import { describe, it, expect } from 'vitest';
import { parseLine, markPinyin, classifiers, plainRefs } from '../scripts/cedict.js';

describe('CC-CEDICT', () => {
  it('turns numbered pinyin into tone marks', () => {
    expect(markPinyin('liu2 bi2 ti4')).toBe('liú bí tì');
    expect(markPinyin('nu:3 er2')).toBe('nǚ ér');
    expect(markPinyin('A A zhi4')).toBe(null);
  });
  it('reads classifiers and simplifies cross-references', () => {
    expect(classifiers('CL:個|个[ge4],顆|颗[ke1]')).toEqual(['个 gè', '颗 kē']);
    expect(plainRefs('variant of 藥|药[yao4]')).toBe('variant of 药');
  });
  it('parses a line', () => {
    expect(parseLine('蘋果 苹果 [ping2 guo3] /apple/CL:個|个[ge4],顆|颗[ke1]/')).toEqual({ h: '苹果', p: 'píng guǒ', numeric: 'ping2 guo3', glosses: ['apple'], cl: ['个 gè', '颗 kē'] });
    expect(parseLine('# comment')).toBe(null);
    expect(parseLine('AA制 AA制 [A A zhi4] /to split the bill/')).toBe(null);
  });
});
