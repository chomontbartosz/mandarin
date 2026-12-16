import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { applyAnswer, emptySkill, isMastered, INTERVALS, DAY, MODES, SKILLS } from '../src/lib/quiz.js';
import { buildSession, availableSkills } from '../src/lib/session-build.js';
import { createRun, advance, current, total, formFor, answerMode } from '../src/lib/session.js';
import { meaningOptions, hanziOptions, pinyinOptions } from '../src/lib/distractors.js';
import { indexDict, search, hanziCandidates, readings } from '../src/lib/dict.js';

const NOW = Date.UTC(2026, 11, 11);
const dict = indexDict(JSON.parse(readFileSync(new URL('../public/data/dict.json', import.meta.url))));
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

describe('applyAnswer', () => {
  const ok = (st, sess, extra = {}) => applyAnswer(st, { correct: true, sess, now: NOW, ...extra });
  it('gives at most one streak point per session', () => {
    let { st } = ok(emptySkill(), 's1');
    ({ st } = ok(st, 's1'));
    expect(st.s).toBe(1);
    expect(st.ok).toBe(2);
  });
  it('unlocks after 3 sessions in a row', () => {
    let st = emptySkill(), ev;
    for (const s of ['a', 'b', 'c']) ({ st, ev } = ok(st, s));
    expect(ev.unlocked).toBe(true);
    expect(st.u).toBe(NOW);
    expect(st.due).toBe(NOW + INTERVALS[0] * DAY);
  });
  it('third point needs the full form', () => {
    let st = { ...emptySkill(), s: 2 };
    ({ st } = ok(st, 'x', { full: false }));
    expect(st.s).toBe(2);
    expect(st.u).toBe(null);
    ({ st } = ok(st, 'y', { full: true }));
    expect(st.u).toBe(NOW);
  });
  it('assisted answers keep the streak unchanged', () => {
    const { st } = ok({ ...emptySkill(), s: 1 }, 'x', { assisted: true });
    expect(st.s).toBe(1);
    expect(st.ok).toBe(1);
  });
  it('says why a correct answer added no dot', () => {
    expect(ok({ ...emptySkill(), s: 1, sess: 'x' }, 'x').ev).toMatchObject({ streak: false, why: 'session', s: 1 });
    expect(ok({ ...emptySkill(), s: 1 }, 'x', { assisted: true }).ev.why).toBe('assisted');
    expect(ok({ ...emptySkill(), s: 2 }, 'x', { full: false }).ev.why).toBe('typed');
    expect(ok({ ...emptySkill(), s: 1 }, 'y').ev).toMatchObject({ streak: true, s: 2 });
    expect(applyAnswer({ ...emptySkill(), s: 2 }, { correct: false, sess: 'x', now: NOW }).ev.reset).toBe(true);
  });
  it('a miss resets the streak; unlocked skills rust but stay unlocked', () => {
    const { st: a } = applyAnswer({ ...emptySkill(), s: 2 }, { correct: false, sess: 'x', now: NOW });
    expect(a).toMatchObject({ s: 0, lapse: 1, bad: 1 });
    const { st, ev } = applyAnswer({ ...emptySkill(), s: 3, u: 1, box: 3, t: NOW }, { correct: false, sess: 'x', now: NOW });
    expect(ev.rusted).toBe(true);
    expect(st).toMatchObject({ u: 1, rusty: true, box: 1, due: NOW + DAY });
  });
  it('reviews move up the Leitner boxes and clear rust', () => {
    const { st } = ok({ ...emptySkill(), s: 3, u: 1, box: 1, due: NOW - DAY, rusty: true }, 'x');
    expect(st).toMatchObject({ box: 2, rusty: false, due: NOW + INTERVALS[2] * DAY });
  });
});

describe('buildSession', () => {
  const words = ['你|nǐ', '我|wǒ', '他|tā', '她|tā', '好|hǎo', '是|shì', '叫|jiào', '什么|shén me', '名字|míng zi', '谢谢|xiè xie'];
  it('gates Smart Mix skills by order', () => {
    expect(availableSkills({}, 'mix')).toEqual(['meaning']);
    expect(availableSkills({ meaning: { ok: 1 } }, 'mix')).toEqual(['meaning', 'pinyin']);
    expect(availableSkills({}, 'recall')).toEqual(['recall']);
  });
  it('fresh start: N questions, max 3 new words, card before first question, no repeats in a row', () => {
    const items = buildSession({ words, n: 15, now: NOW, rng: seeded(7) });
    const qs = items.filter((x) => x.type === 'q');
    expect(qs.length).toBe(15);
    const news = items.filter((x) => x.type === 'new');
    expect(news.length).toBeLessThanOrEqual(3);
    for (const c of news) expect(items.findIndex((x) => x.type === 'q' && x.w === c.w)).toBeGreaterThan(items.indexOf(c));
    const seq = items.map((x) => x.w);
    const repeats = seq.filter((w, i) => i && w === seq[i - 1]).length;
    expect(repeats).toBe(0);
  });
  it('Custom session: Smart Mix narrowed to chosen question types', () => {
    expect(availableSkills({}, 'mix', ['pinyin', 'recall'])).toEqual(['pinyin']);
    const seen = Object.fromEntries(words.map((w) => [w, 1]));
    const progress = Object.fromEntries(words.map((w) => [w, { pinyin: { ok: 1 } }]));
    const qs = buildSession({ words, seen, progress, only: ['pinyin', 'recall'], n: 15, now: NOW, rng: seeded(3) }).filter((x) => x.type === 'q');
    expect(qs.length).toBe(15);
    expect(qs.every((x) => x.skill === 'pinyin' || x.skill === 'recall')).toBe(true);
  });
  it('Fix Mistakes is empty when there is nothing to fix', () => {
    const seen = Object.fromEntries(words.map((w) => [w, 1]));
    expect(buildSession({ words, seen, mode: 'fix', now: NOW })).toEqual([]);
  });
  it('mastery = all five skills unlocked (Earth / Writing included)', () => {
    const u = { u: 1 };
    expect(isMastered({ meaning: u, pinyin: u, listening: u, recall: u, writing: u })).toBe(true);
    expect(isMastered({ meaning: u, pinyin: u, listening: u, recall: u })).toBe(false);
  });
});

describe('session run', () => {
  const items = ['a', 'b', 'c', 'd', 'e', 'f'].map((w) => ({ type: 'q', w, skill: 'pinyin' }));
  it('retries a miss after RETRY_GAP in easy form, keeping N', () => {
    const run = createRun(items, 'recognize');
    advance(run, { correct: false });
    expect(total(run)).toBe(6);
    const retry = run.items.findIndex((x) => x.retry);
    expect(retry).toBe(4);
    expect(run.items[retry]).toMatchObject({ w: 'a', easy: true });
    expect(formFor(run.items[retry], {}, NOW)).toBe('choice');
  });
  it('second miss adds an easier skill of the word', () => {
    const run = createRun(items, 'recognize');
    advance(run, { correct: false });
    while (!current(run).retry) advance(run, { correct: true });
    const { second } = advance(run, { correct: false });
    expect(second).toBe(true);
    expect(run.items.some((x) => x.w === 'a' && x.skill === 'meaning')).toBe(true);
  });
  it('choice answers on typed skills are not full', () => {
    expect(answerMode({ skill: 'pinyin' }, 'choice', false, {}, NOW)).toEqual({ assisted: false, full: false });
    expect(answerMode({ skill: 'meaning' }, 'choice', false, {}, NOW)).toEqual({ assisted: false, full: true });
    expect(answerMode({ skill: 'recall', easy: true }, 'choice', false, {}, NOW).assisted).toBe(true);
  });
});

describe('dictionary & options', () => {
  const hao = dict.get('好|hǎo');
  it('searches pinyin, initials and tones', () => {
    expect(search(dict, 'hao')[0].h).toBe('好');
    expect(search(dict, 'nh').map((w) => w.h)).toContain('你好');
    expect(search(dict, 'hao', { tone: 'hào' }).every((w) => w.p.toLowerCase().startsWith('hào'))).toBe(true);
    expect(readings(dict, 'hao').slice(0, 2)).toContain('hǎo');
  });
  it('guarantees the answer among hanzi candidates', () => {
    const rare = dict.byKey.get('shi').at(-1);
    const c = hanziCandidates(dict, 'shi', { answer: rare, rng: seeded(3) });
    expect(c.length).toBe(8);
    expect(c.some((w) => w.h === rare.h)).toBe(true);
  });
  it('builds 4 distinct options including the answer', () => {
    for (const fn of [meaningOptions, hanziOptions]) {
      const opts = fn(hao, { dict, rng: seeded(5) });
      expect(new Set(opts.map((w) => w.h)).size).toBe(4);
      expect(opts).toContain(hao);
    }
    const p = pinyinOptions(dict.get('你好|nǐ hǎo'), { dict, rng: seeded(9) });
    expect(new Set(p).size).toBe(4);
    expect(p).toContain('nǐ hǎo');
  });
  it('never offers descriptive glosses ("used in 上声", "abbr. for …") as wrong meanings', () => {
    const rice = dict.words.find((w) => w.h === '米饭');
    for (let seed = 1; seed < 40; seed++) {
      const wrong = meaningOptions(rice, { dict, rng: seeded(seed) }).filter((w) => w !== rice);
      for (const w of wrong) expect(w.m[0]).not.toMatch(/^(used in|abbr\. for)|[\u4e00-\u9fff]/);
    }
  });
});

describe('modes', () => {
  it('every mode names real skills and has a label', () => {
    const ids = SKILLS.map((s) => s.id);
    for (const m of Object.values(MODES)) {
      expect(m.name && m.desc).toBeTruthy();
      expect(m.skills.every((s) => ids.includes(s))).toBe(true);
    }
    expect(MODES.mix.skills).toEqual(ids);
  });
});
