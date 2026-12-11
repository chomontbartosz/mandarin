import { describe, it, expect } from 'vitest';
import { indexDict } from '../src/lib/dict.js';
import { matchRounds, toneItems, gapItems, orderItems, speedItem } from '../src/lib/drills.js';

let seed = 1;
const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const W = (h, p, m, l = 1) => ({ h, p, k: p.replace(/[^a-z]/g, ''), m: [m], l, f: 10 });
const words = [W('我', 'wǒ', 'I'), W('喝', 'hē', 'to drink'), W('茶', 'chá', 'tea'), W('米饭', 'mǐ fàn', 'rice'), W('吃', 'chī', 'to eat'), W('水', 'shuǐ', 'water'), W('好', 'hǎo', 'good')];
const dict = indexDict({ s: '', w: words });
const ex = { s: [['我喝茶。', 'I drink tea.'], ['我吃米饭。', 'I eat rice.']], w: { 茶: [0], 米饭: [1], 喝: [0] }, c: {} };

describe('drills', () => {
  it('match: rounds of up to 5 pairs, every word once', () => {
    const r = matchRounds(words, rng);
    expect(r.map((x) => x.left.length)).toEqual([5, 2]);
    expect(new Set(r.flatMap((x) => x.left.map((w) => w.h))).size).toBe(7);
    expect(r[0].right.map((w) => w.h).sort()).toEqual(r[0].left.map((w) => w.h).sort());
  });
  it('tones: one tone per syllable', () => {
    const t = toneItems([W('米饭', 'mǐ fàn', 'rice'), W('谢谢', 'xiè xie', 'thanks')], 5, rng);
    expect(t.find((x) => x.word.h === '谢谢').tones).toEqual([4, 5]);
  });
  it('gap: sentence around the word + 4 options with the answer', () => {
    const [g] = gapItems([dict.get('茶|chá')], { ex, dict, n: 1, rng });
    expect(g).toMatchObject({ before: '我喝', after: '。', en: 'I drink tea.' });
    expect(g.options.map((o) => o.h)).toContain('茶');
  });
  it('order: tiles are dictionary words, shuffled, answer without final punctuation', () => {
    const [o] = orderItems([dict.get('米饭|mǐ fàn')], { ex, dict, n: 1, rng });
    expect(o.answer).toBe('我吃米饭');
    expect(o.tiles.map((t) => t.h).sort()).toEqual(['吃', '我', '米饭'].sort());
    expect(o.tiles.map((t) => t.h).join('')).not.toBe(o.answer);
  });
  it('speed: a meaning question', () => {
    const q = speedItem(words, dict, rng);
    expect(q.options).toHaveLength(4);
    expect(q.options).toContain(q.word);
  });
});

describe('dictation', () => {
  it('words already met come first', async () => {
    const { dictationItems } = await import('../src/lib/drills.js');
    const ws = words.map((w) => dict.get(`${w.h}|${w.p}`));
    const progress = { [ws[3].id]: { meaning: { ok: 2 } }, [ws[5].id]: { listening: { ok: 1 } } };
    const items = dictationItems(ws, progress, 4, rng);
    expect(items).toHaveLength(4);
    expect(new Set(items.slice(0, 2).map((x) => x.word.h))).toEqual(new Set(['米饭', '水']));
  });
});
