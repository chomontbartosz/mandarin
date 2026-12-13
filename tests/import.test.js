import { describe, it, expect } from 'vitest';
import { indexDict } from '../src/lib/dict.js';
import { entries, findWords, segment, vocabulary } from '../src/lib/import.js';

const W = (h, p, m, f = 100) => ({ h, p, k: p.replace(/[^a-z]/g, ''), m: [m], f });
const dict = indexDict({ s: '', w: [
  W('生日', 'sheng ri', 'birthday'), W('礼物', 'li wu', 'present; gift'), W('打开', 'da kai', 'to open'), W('聚会', 'ju hui', 'party'),
  W('结束', 'jie shu', 'to finish; to end'), W('感觉', 'gan jue', 'to feel'), W('特别', 'te bie', 'special'), W('开心', 'kai xin', 'happy'),
  W('蛋糕', 'dan gao', 'cake'), W('厉害', 'li hai', 'awesome'), W('饭店', 'fan dian', 'restaurant'), W('地址', 'di zhi', 'address'),
  W('吃药', 'chi yao', 'to take medicine'), W('药', 'yao', 'medicine'), W('单子', 'dan zi', 'list of items'), W('下', 'xia', 'down; next'),
  W('和', 'he', 'and'), W('比', 'bi', 'to compare'), W('天', 'tian', 'sky; day'), W('阴', 'yin', 'overcast'),
] });
// Real PaddleOCR output for example-2.png (a two-column "Key Vocabulary" page): [text, x, y, width, height, confidence].
const PAGE2 = [['Key Vocabulary', 31, 43, 469, 71, 97], ['shēng rì', 42, 218, 167, 48, 93], ['lí wù', 889, 217, 137, 48, 93], ['生 日', 43, 264, 174, 62, 93], ['n.', 362, 254, 68, 49, 93], ['birthday', 484, 248, 195, 55, 93], ['礼 物', 873, 264, 153, 62, 93], ['n.', 1213, 254, 65, 50, 93], ['gift', 1344, 241, 117, 72, 93], ['dă kāi', 55, 352, 147, 50, 93], ['jù huì', 880, 351, 148, 55, 93], ['打 开', 46, 401, 154, 66, 93], ['ν.', 361, 390, 59, 54, 93], ['to open', 488, 391, 179, 49, 93], ['聚 会', 872, 401, 153, 66, 93], ['n.', 1213, 391, 65, 50, 93], ['party', 1353, 393, 133, 55, 93], ['jié shù', 55, 491, 148, 48, 93], ['găn jué', 876, 492, 152, 50, 93], ['结 束', 48, 539, 151, 61, 88], ['.', 361, 529, 57, 48, 88], ['to end', 484, 522, 159, 54, 88], ['感 觉', 874, 537, 152, 66, 88], ['2.', 1215, 529, 56, 48, 88], ['to feel', 1357, 521, 154, 55, 88], ['tè bié', 63, 638, 136, 47, 94], ['kāi xīn', 881, 639, 143, 47, 94], ['特 别', 47, 685, 153, 62, 94], ['adji special', 365, 663, 282, 59, 94], ['开 心', 873, 686, 152, 61, 94], ['adj. happy', 1215, 661, 293, 65, 94], ['dàn gāo', 52, 776, 151, 49, 94], ['lì hai', 889, 775, 136, 48, 94], ['蛋 糕', 47, 822, 156, 62, 94], ['n.', 362, 814, 67, 48, 94], ['cake', 478, 806, 125, 54, 94], ['厉 害', 876, 821, 150, 66, 94], ['adji.', 1211, 800, 119, 72, 94], ['a mazing (people)', 1352, 808, 373, 56, 94], ['fàn diàn', 54, 911, 156, 48, 89], ['dì zhi', 887, 911, 138, 48, 89], ['饭 店', 47, 959, 164, 62, 98], ['n.', 363, 951, 62, 47, 98], ['restaurant', 490, 954, 220, 36, 98], ['地 址', 870, 959, 158, 62, 98], ['n.', 1213, 951, 66, 49, 98], ['address', 1357, 944, 177, 50, 98]]
  .map(([t, x, y, w, h, c]) => ({ t, c, b: { x0: x, y0: y, x1: x + w, y1: y + h } }));
// A synthetic row: pinyin above, hanzi, part of speech, English (like a PDF text layer).
const box = (t, x0, y0, x1, y1, c = 100) => ({ t, c, b: { x0, y0, x1, y1 } });
const row = (y, h, pinyin, gloss, c = 100) => [box(h.split('').join(' '), 40, y, 40 + 60 * h.length, y + 50, c), box(pinyin, 40, y - 32, 40 + 60 * h.length, y - 6), box('n.', 300, y + 10, 330, y + 40), box(gloss, 400, y + 10, 600, y + 40)];

describe('import', () => {
  it('reads every row of a real two-column page, in book order, all ticked', () => {
    const rows = findWords(dict, [PAGE2]);
    expect(rows.map((r) => r.word.h)).toEqual(['生日', '打开', '结束', '特别', '蛋糕', '饭店', '礼物', '聚会', '感觉', '开心', '厉害', '地址']);
    expect(rows.every((r) => r.sure)).toBe(true);
  });
  it('keeps English in its own column and drops parts of speech (n. / v. / adj.)', () => {
    const e = entries(PAGE2);
    expect(e.find((x) => x.h === '特别').gloss).toBe('special');
    expect(e.find((x) => x.h === '厉害').gloss).toContain('mazing (people)'); // OCR: "a mazing"
    expect(e.find((x) => x.h === '生日').pinyin).toEqual(['sheng', 'ri']);
  });
  it('reads only "Key Vocabulary" pages and skips the "Study Boost" box', () => {
    const vocab = [box('Key Vocabulary', 40, 0, 300, 30), ...row(100, '吃药', 'chī yào', 'to take medicine'), box('Study Boost', 40, 300, 300, 330), ...row(400, '下', 'xià', 'next')];
    const dialogue = row(100, '单子', 'dān zi', 'list');
    expect(vocabulary([dialogue, vocab]).flat().some((b) => b.t === 'Study Boost')).toBe(false);
    expect(findWords(dict, [dialogue, vocab]).map((r) => r.word.h)).toEqual(['吃药']);
  });
  it('offers a phrase that is not in the dictionary as dictionary parts (also 和…比)', () => {
    const [a, b] = findWords(dict, [[...row(100, '药单子', 'yào dān zi', 'prescription'), ...row(300, '和…比', 'hé bǐ', 'compare with')]]);
    expect([a.word, a.phrase.map((w) => w.h)]).toEqual([null, ['药', '单子']]);
    expect([b.h, b.phrase.map((w) => w.h)]).toEqual(['和…比', ['和', '比']]);
  });
  it('a lone character needs its translation or pinyin; ticked only when they agree', () => {
    expect(findWords(dict, [[box('下', 40, 100, 90, 150)]])).toEqual([]);
    const [r] = findWords(dict, [row(100, '下', 'xià', 'next')]);
    expect([r.word.h, r.sure]).toEqual(['下', true]);
  });
  it('fixes a misread character using pinyin and English, but asks for a check', () => {
    const [r] = findWords(dict, [row(100, '蛋羔', 'dàn gāo', 'cake', 70)]);
    expect([r.word.h, r.sure]).toEqual(['蛋糕', false]);
  });
  it('lists each word once', () => {
    expect(findWords(dict, [row(100, '开心', 'kāi xīn', 'happy'), row(100, '开心', 'kāi xīn', 'happy')])).toHaveLength(1);
  });
  it('splits text into dictionary words', () => {
    expect(segment(dict, '吃药单子').map((w) => w.h)).toEqual(['吃药', '单子']);
    expect(segment(dict, '吃X')).toBe(null);
  });
});
