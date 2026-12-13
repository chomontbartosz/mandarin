// Pure pinyin helpers: tone marks ↔ numbers, syllable splitting, answer checking.

const MARKS = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
const UNMARK = {};
for (const [v, marks] of Object.entries(MARKS)) [...marks].forEach((m, i) => (UNMARK[m] = [v, i + 1]));

// All valid toneless syllables (v = ü), plus erhua "r".
const TABLE = 'a ai an ang ao ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ca cai can cang cao ce cei cen ceng cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo e ei en eng er fa fan fang fei fen feng fo fou fu ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ka kai kan kang kao ke kei ken keng kong kou ku kua kuai kuan kuang kui kun kuo la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu lo long lou lu luan lun luo lv lve ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nuan nun nuo nv nve o ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ta tai tan tang tao te tei teng ti tian tiao tie ting tong tou tu tuan tui tun tuo wa wai wan wang wei wen weng wo wu xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ya yan yang yao ye yi yin ying yong you yu yuan yue yun za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo r';
export const SYLLABLES = new Set(TABLE.split(' '));
const MAX_LEN = 6;
/** The tones: number used when typing (5 = neutral), English and Chinese name. */
export const TONES = [
  { t: 1, name: '1st', zh: '第一声' }, { t: 2, name: '2nd', zh: '第二声' },
  { t: 3, name: '3rd', zh: '第三声' }, { t: 4, name: '4th', zh: '第四声' }, { t: 5, name: 'Neutral', zh: '轻声' },
];

/** 'hǎo' → { base: 'hao', tone: 3 }; neutral tone = 5. Base uses v for ü. */
export function parse(syl) {
  let tone = 5, base = '';
  for (const ch of syl.toLowerCase()) {
    if (UNMARK[ch]) { base += UNMARK[ch][0]; tone = UNMARK[ch][1]; }
    else if (/[1-5]/.test(ch)) tone = Number(ch);
    else base += ch;
  }
  return { base: base.replace(/u:|ü/g, 'v'), tone };
}

/** ('hao', 3) → 'hǎo'. Rule: a/e take the mark, "ou" → o, otherwise the last vowel. */
export function mark(base, tone) {
  const b = base.toLowerCase().replace(/u:|v/g, 'ü');
  if (tone < 1 || tone > 4) return b;
  const i = /[ae]/.test(b) ? b.search(/[ae]/) : b.includes('ou') ? b.indexOf('o') : lastVowel(b);
  return i < 0 ? b : b.slice(0, i) + MARKS[b[i]][tone - 1] + b.slice(i + 1);
}
const lastVowel = (b) => Math.max(...[...'aeiouü'].map((v) => b.lastIndexOf(v)));

export const toneOf = (syl) => parse(syl).tone;
export const numbered = (syl) => { const { base, tone } = parse(syl); return base + tone; };
export const stripTones = (s) => s.split(' ').map((x) => parse(x).base).join(' ');

/** Dictionary pinyin → lowercase syllables, e.g. 'Běi jīng' → ['běi','jīng']. */
export const syllablesOf = (p) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Search key: lowercase, no tones/spaces/apostrophes, ü → v. */
export const keyOf = (s) => s.toLowerCase().replace(/['’\s\d]/g, '').split('').map((c) => (UNMARK[c] ? UNMARK[c][0] : c)).join('').replace(/u:|ü/g, 'v');

/**
 * Split a toneless key into syllables. With `count`, finds a split with exactly that
 * many parts (longest syllables first); without, the greedy longest split.
 * Returns null when impossible.
 */
export function split(key, count) {
  const k = keyOf(key);
  const memo = new Map();
  const go = (i, left) => {
    if (i === k.length) return left === 0 || left == null ? [] : null;
    if (left === 0) return null;
    const id = i + ':' + left;
    if (memo.has(id)) return memo.get(id);
    let res = null;
    for (let len = Math.min(MAX_LEN, k.length - i); len > 0 && !res; len--) {
      const s = k.slice(i, i + len);
      if (!SYLLABLES.has(s)) continue;
      const rest = go(i + len, left == null ? null : left - 1);
      if (rest) res = [s, ...rest];
    }
    memo.set(id, res);
    return res;
  };
  return go(0, count ?? null);
}

/** Longest-first split that tolerates an unfinished last syllable ('zh' while typing). */
function greedy(k) {
  const whole = split(k);
  if (whole) return whole;
  const out = [];
  for (let i = 0; i < k.length; ) {
    let len = Math.min(MAX_LEN, k.length - i);
    while (len > 0 && !SYLLABLES.has(k.slice(i, i + len))) len--;
    if (!len) { out.push(k.slice(i)); break; }
    out.push(k.slice(i, i + len));
    i += len;
  }
  return out;
}

/**
 * Parse the pinyin answer field into syllables with tones (null = not chosen yet).
 * Spaces/apostrophes split syllables, a digit sets the tone of the syllable before it,
 * tone marks are kept: 'er2zi' / 'ér zi' → [{ base: 'er', tone: 2 }, { base: 'zi', tone: null }].
 * Never forces a syllable count while typing (so 'er' stays one syllable, not e + r).
 */
export function parseInput(q) {
  const out = [];
  // '·zi' = explicit neutral tone (dictionary convention) → 'zi5'
  const text = q.toLowerCase().replace(/u:/g, 'v').replace(/·\s*([^\s\d·'’]+)/g, ' $15 ');
  for (const chunk of text.split(/[\s'’]+/)) {
    for (const [, letters, digit] of chunk.matchAll(/([^0-9]*)([0-9]?)/g)) {
      if (!letters && !digit) continue;
      let base = '';
      const tones = [];
      for (const ch of letters) {
        if (UNMARK[ch]) { base += UNMARK[ch][0]; tones[base.length - 1] = UNMARK[ch][1]; }
        else if (/[a-zü]/.test(ch)) base += ch;
      }
      base = base.replace(/ü/g, 'v');
      let at = 0;
      for (const p of base ? greedy(base) : []) {
        out.push({ base: p, tone: tones.slice(at, at + p.length).find(Boolean) ?? null });
        at += p.length;
      }
      if (digit && out.length) out[out.length - 1].tone = Number(digit) % 5 || 5;
    }
  }
  return out;
}

/** Which syllable the tone row sets: the one tapped, else the first without a tone, else the last. */
export function toneTarget(syls, picked = null) {
  if (!syls.length) return -1;
  const open = syls.findIndex((s) => s.tone == null);
  return Math.min(picked ?? (open > -1 ? open : syls.length - 1), syls.length - 1);
}

/** Syllables → what the input field shows: 'ér ·zi' ('·' = neutral tone chosen, bare = no tone yet). */
export const formatInput = (syls) => syls.map((s) => (s.tone === 5 ? '·' : '') + mark(s.base, s.tone ?? 5)).join(' ');

/**
 * Final answer as marked syllables. If the typed split doesn't match the expected count
 * (e.g. 'xian' for 西安), re-split to `n` syllables, keeping tones that start at the same letter.
 */
export function answerSyllables(syls, n) {
  let s = syls;
  if (n && s.length !== n) {
    const forced = split(s.map((x) => x.base).join(''), n);
    if (forced) {
      const toneAt = new Map();
      let o = 0;
      for (const x of s) { toneAt.set(o, x.tone); o += x.base.length; }
      let p = 0;
      s = forced.map((base) => { const tone = toneAt.get(p) ?? null; p += base.length; return { base, tone }; });
    }
  }
  return s.map((x) => mark(x.base, x.tone ?? 5));
}

/**
 * Normalize free pinyin input: 'Ni3 hao3' / "nǐ'hǎo" → 'nǐhǎo'.
 * Digits become tone marks on the syllable before them; 5/0 = neutral.
 */
export function normalize(input) {
  const s = input.toLowerCase().replace(/u:|v/g, 'ü').replace(/['’\s]/g, '');
  return s.replace(/([a-zü]+?)([0-5])/g, (_, syl, d) => mark(syl, Number(d) || 5));
}

const SANDHI = { '一': ['yī', 'yí', 'yì'], '不': ['bù', 'bú'] };

/**
 * Compare a pinyin answer (array of marked syllables, or a string) with the word.
 * → { ok, almost }  (almost = right syllables, wrong tone)
 */
export function checkPinyin(answer, word) {
  const want = syllablesOf(word.p);
  const got = Array.isArray(answer) ? answer.map((s) => s.toLowerCase()) : null;
  const flat = (arr) => normalize(arr.join(''));
  const given = got ? flat(got) : normalize(answer);
  if (given === flat(want)) return { ok: true, almost: false };
  // Tone sandhi forms of 一 / 不 are accepted too.
  const chars = [...word.h];
  if (got && got.length === want.length && chars.length === want.length) {
    const fine = want.every((w, i) => got[i] === w || (SANDHI[chars[i]] || []).includes(got[i]));
    if (fine) return { ok: true, almost: false };
  }
  return { ok: false, almost: keyOf(given) === keyOf(want.join('')) };
}

/** Diff syllables for the "you: hǎo · correct: hào" line. */
export function diffSyllables(answer, word) {
  const want = syllablesOf(word.p);
  return want.map((w, i) => ({ want: w, got: answer[i] ?? '', same: answer[i] === w }));
}
