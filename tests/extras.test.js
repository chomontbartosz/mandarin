import { describe, it, expect } from 'vitest';
import { components, sentences, withPinyin, charMeaning } from '../src/lib/extras.js';

const dict = { words: [
  { h: '会', p: 'kuài', m: ['to balance accounts'], f: 50, l: 1 }, { h: '会', p: 'huì', m: ['can', 'to be able to'], f: 50, l: 1 },
  { h: '我', p: 'wǒ', m: ['I'], f: 1, l: 1 }, { h: '中文', p: 'Zhōng wén', m: ['Chinese'], f: 90, l: 1 },
  { h: '木', p: 'mù', m: ['(bound form) tree; wood'], f: 300 },
] };
const ex = { s: [['我会中文。', 'I know Chinese.']], w: { 会: [0] }, c: { 米: ['⿻丷木', '米', 'Grains of rice'], 丷: ['？', '', ''] } };

describe('word-card extras', () => {
  it('adds pinyin by whole words, preferring the HSK reading', () => {
    expect(withPinyin(dict, '我会中文。')).toEqual([['我', 'wǒ'], ['会', 'huì'], ['中文', 'Zhōng wén'], ['。', '']]);
  });
  it('lists components and short meanings', () => {
    expect(components(ex, '米')).toEqual({ char: '米', parts: ['丷', '木'], radical: '米', hint: 'Grains of rice' });
    expect(components(ex, '丷')).toBe(null);
    expect(charMeaning(dict, '木')).toBe('tree');
  });
  it('finds example sentences', () => {
    expect(sentences(ex, '会')).toEqual([['我会中文。', 'I know Chinese.']]);
    expect(sentences(ex, '我')).toEqual([]);
  });
});
