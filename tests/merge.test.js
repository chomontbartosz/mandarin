import { describe, it, expect } from 'vitest';
import { merge } from '../src/lib/merge.js';

const base = () => ({ v: 1, lessons: [], progress: {}, seen: {}, lookups: {}, texts: {}, days: {}, settings: { expert: false, t: 0 } });

describe('merge (sync)', () => {
  it('keeps the newer lesson, including deletions', () => {
    const a = { ...base(), lessons: [{ id: 'l1', title: 'Old', t: 1 }, { id: 'l2', title: 'Kept', t: 5 }] };
    const b = { ...base(), lessons: [{ id: 'l1', title: 'New', t: 2 }, { id: 'l2', del: true, t: 3 }, { id: 'l3', title: 'Remote', t: 1 }] };
    const m = merge(a, b);
    expect(m.lessons.find((l) => l.id === 'l1').title).toBe('New');
    expect(m.lessons.find((l) => l.id === 'l2').del).toBeUndefined();
    expect(m.lessons.map((l) => l.id).sort()).toEqual(['l1', 'l2', 'l3']);
  });
  it('keeps the newer lesson order and active lesson; older saves without one keep the other side', () => {
    const a = { ...base(), layout: { order: ['s1', 's2'], active: 's2', t: 5 } };
    const b = { ...base(), layout: { order: ['s2', 's1'], active: 's1', t: 9 } };
    expect(merge(a, b).layout.active).toBe('s1');
    expect(merge(a, base()).layout.order).toEqual(['s1', 's2']);
  });
  it('merges progress per word and skill by timestamp', () => {
    const a = { ...base(), progress: { w: { meaning: { s: 2, t: 10 }, pinyin: { s: 1, t: 1 } } } };
    const b = { ...base(), progress: { w: { meaning: { s: 1, t: 5 }, pinyin: { s: 3, t: 20 } }, x: { recall: { s: 1, t: 1 } } } };
    const m = merge(a, b);
    expect(m.progress.w.meaning.s).toBe(2);
    expect(m.progress.w.pinyin.s).toBe(3);
    expect(m.progress.x.recall.s).toBe(1);
  });
  it('takes the max of daily counters and the newer settings', () => {
    const a = { ...base(), days: { d: { ok: 5, bad: 1 } }, settings: { expert: true, t: 9 } };
    const b = { ...base(), days: { d: { ok: 3, bad: 4, texts: 1 } }, settings: { expert: false, t: 2 } };
    const m = merge(a, b);
    expect(m.days.d).toEqual({ ok: 5, bad: 4, texts: 1 });
    expect(m.settings.expert).toBe(true);
  });
});
