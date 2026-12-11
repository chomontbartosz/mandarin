import { describe, it, expect } from 'vitest';
import { parse, mark, split, normalize, keyOf, checkPinyin, numbered, parseInput, formatInput, answerSyllables, toneTarget } from '../src/lib/pinyin.js';

describe('tones', () => {
  it('parses marks and digits', () => {
    expect(parse('hǎo')).toEqual({ base: 'hao', tone: 3 });
    expect(parse('lǜ')).toEqual({ base: 'lv', tone: 4 });
    expect(parse('ma')).toEqual({ base: 'ma', tone: 5 });
    expect(numbered('nǚ')).toBe('nv3');
  });
  it('places marks by the standard rule', () => {
    expect(mark('hao', 3)).toBe('hǎo');
    expect(mark('dou', 1)).toBe('dōu');
    expect(mark('gui', 4)).toBe('guì');
    expect(mark('liu', 2)).toBe('liú');
    expect(mark('lv', 4)).toBe('lǜ');
    expect(mark('xue', 2)).toBe('xué');
    expect(mark('ma', 5)).toBe('ma');
  });
  it('normalizes free input', () => {
    expect(normalize('Ni3 hao3')).toBe('nǐhǎo');
    expect(normalize("nǐ'hǎo")).toBe('nǐhǎo');
    expect(normalize('nv3er2')).toBe('nǚér');
    expect(normalize('ma5')).toBe('ma');
  });
  it('builds search keys', () => {
    expect(keyOf('Nǚ ér')).toBe('nver');
    expect(keyOf("xi'an")).toBe('xian');
  });
});

describe('split', () => {
  it('splits by syllable table', () => {
    expect(split('nihao')).toEqual(['ni', 'hao']);
    expect(split('xian', 2)).toEqual(['xi', 'an']);
    expect(split('xian', 1)).toEqual(['xian']);
    expect(split('yihuir', 3)).toEqual(['yi', 'hui', 'r']);
    expect(split('zhongguo')).toEqual(['zhong', 'guo']);
    expect(split('qqq')).toBeNull();
  });
});

describe('checkPinyin', () => {
  const hao = { h: '好', p: 'hǎo' };
  it('accepts exact answers', () => {
    expect(checkPinyin(['hǎo'], hao)).toEqual({ ok: true, almost: false });
    expect(checkPinyin('hao3', hao).ok).toBe(true);
    expect(checkPinyin(['nǐ', 'hǎo'], { h: '你好', p: 'nǐ hǎo' }).ok).toBe(true);
  });
  it('flags wrong tones as almost', () => {
    expect(checkPinyin(['hào'], hao)).toEqual({ ok: false, almost: true });
    expect(checkPinyin(['hao'], hao)).toEqual({ ok: false, almost: true });
    expect(checkPinyin(['gǎo'], hao)).toEqual({ ok: false, almost: false });
  });
  it('accepts 一/不 tone sandhi', () => {
    expect(checkPinyin(['bú', 'kè', 'qi'], { h: '不客气', p: 'bù kè qi' }).ok).toBe(true);
    expect(checkPinyin(['yí', 'gè'], { h: '一个', p: 'yī gè' }).ok).toBe(true);
    expect(checkPinyin(['bá', 'ba'], { h: '爸爸', p: 'bà ba' }).ok).toBe(false);
  });
  it('treats capitalized dictionary pinyin as lowercase', () => {
    expect(checkPinyin(['běi', 'jīng'], { h: '北京', p: 'Běi jīng' }).ok).toBe(true);
  });
});

describe('pinyin answer field', () => {
  const p = (q) => parseInput(q).map((x) => x.base + (x.tone ?? ''));
  it('never splits a finished syllable while typing (er ≠ e + r)', () => {
    expect(p('er')).toEqual(['er']);
    expect(p('erzi')).toEqual(['er', 'zi']);
    expect(p('zh')).toEqual(['zh']);
  });
  it('reads digits, tone marks and explicit boundaries', () => {
    expect(p('er2zi')).toEqual(['er2', 'zi']);
    expect(p('ér zi')).toEqual(['er2', 'zi']);
    expect(p("xi'an")).toEqual(['xi', 'an']);
    expect(p('nv3er2')).toEqual(['nv3', 'er2']);
    expect(p('ma0')).toEqual(['ma5']);
  });
  it('shows tones in the field', () => {
    expect(formatInput(parseInput('er2zi'))).toBe('ér zi');
    expect(formatInput(parseInput('nv3'))).toBe('nǚ');
  });
  it('re-splits to the expected count on submit, keeping tones', () => {
    expect(answerSyllables(parseInput('xian1'), 2)).toEqual(['xī', 'an']);
    expect(answerSyllables(parseInput('er2zi'), 2)).toEqual(['ér', 'zi']);
    expect(checkPinyin(answerSyllables(parseInput('ér zi'), 2), { h: '儿子', p: 'ér zi' }).ok).toBe(true);
  });
  it('marks a chosen neutral tone with · so it survives re-reading the field', () => {
    expect(formatInput(parseInput('er2zi5'))).toBe('ér ·zi');
    expect(p('zhī ·dao le')).toEqual(['zhi1', 'dao5', 'le']);
  });
  it('sends the tone row to the first syllable without a tone (mifan → mi, then fan)', () => {
    expect(toneTarget(parseInput('mifan'))).toBe(0);
    expect(toneTarget(parseInput('mǐ fan'))).toBe(1);
    expect(toneTarget(parseInput('zhī ·dao le'))).toBe(2);
    expect(toneTarget(parseInput('mǐ fàn'))).toBe(1);
    expect(toneTarget(parseInput('mǐ fàn'), 0)).toBe(0);
    expect(toneTarget([])).toBe(-1);
  });
});
