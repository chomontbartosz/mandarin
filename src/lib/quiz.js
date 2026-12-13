// Learning algorithm (koncepcja §8): skills, streaks, unlocks, rust and session building.

export const STREAK_TO_UNLOCK = 3;
export const NEW_PER_SESSION = 3;
export const INTERVALS = [1, 3, 7, 14, 30, 60];
export const RETRY_GAP = 3;
export const WEAK = 2;
export const WRITE_MISTAKE_SHARE = 0.5; // Writing: a character passes with slips on up to half of its strokes (min. 2) — thumbs are thick
export const WRITE_HINT_AFTER = 3; // Writing: misses on one stroke before Hanzi Writer flashes that stroke
export const writeAllowance = (strokes) => Math.max(2, Math.ceil(strokes * WRITE_MISTAKE_SHARE));
export const DAY = 86400000; // ms
const LAPSE_HALF_LIFE = 14; // days for lapse to fade by half

/** Single source of truth for skills (koncepcja §7). `typed` = has a full typing form. */
export const SKILLS = [
  { id: 'meaning', el: 'wood', zh: '木', name: 'Meaning', elName: 'Wood', typed: false },
  { id: 'pinyin', el: 'metal', zh: '金', name: 'Pinyin', elName: 'Metal', typed: true },
  { id: 'listening', el: 'water', zh: '水', name: 'Listening', elName: 'Water', typed: true },
  { id: 'recall', el: 'fire', zh: '火', name: 'Recall', elName: 'Fire', typed: true },
  { id: 'writing', el: 'earth', zh: '土', name: 'Writing', elName: 'Earth', typed: false },
];
export const SKILL = Object.fromEntries(SKILLS.map((s, i) => [s.id, { ...s, order: i }]));
const ALL = SKILLS.map((s) => s.id);
/** Learning modes (koncepcja §6.6): skills practised + label (icon = id). Order = order in Custom session. */
export const MODES = {
  mix: { skills: ALL, name: 'Smart Mix', desc: 'All skills, unlocked in order' },
  recognize: { skills: ['meaning', 'pinyin'], name: 'Recognize', desc: 'Meaning + Pinyin' },
  listen: { skills: ['listening'], name: 'Listen', desc: 'Hear it, find the hanzi' },
  recall: { skills: ['recall'], name: 'Recall', desc: 'From English to hanzi' },
  write: { skills: ['writing'], name: 'Write', desc: 'Draw the hanzi from memory' },
  fix: { skills: ALL, name: 'Fix Mistakes', desc: 'Weak, rusty and due words only' },
};
/** Skills of a mode, narrowed to the question types chosen in Custom session (empty/null = all). */
export const modeSkills = (mode, only) => (only?.length ? MODES[mode].skills.filter((s) => only.includes(s)) : MODES[mode].skills);

export const emptySkill = () => ({ s: 0, u: null, box: 0, due: 0, ok: 0, bad: 0, lapse: 0, sess: null, rusty: false, t: 0 });

/** Lapse fades with time since the last answer. */
export const lapseNow = (st, now) => (st?.lapse ? st.lapse * 0.5 ** ((now - st.t) / DAY / LAPSE_HALF_LIFE) : 0);

export const isWeak = (wordProgress, now) => SKILLS.some((s) => lapseNow(wordProgress?.[s.id], now) >= WEAK);
export const unlockedCount = (wp) => SKILLS.filter((s) => wp?.[s.id]?.u).length;
export const isMastered = (wp) => unlockedCount(wp) === SKILLS.length;
export const isRusty = (wp) => SKILLS.some((s) => wp?.[s.id]?.rusty);
export const isDue = (st, now) => !!st?.u && (st.rusty || st.due <= now);

/** Apply one answer to a (word, skill) state. Pure: returns a new state and events. opts: { correct, assisted, full, sess, now } */
export function applyAnswer(prev, { correct, assisted = false, full = true, sess, now }) {
  const st = { ...emptySkill(), ...prev };
  st.lapse = lapseNow(prev, now);
  const ev = { streak: false, unlocked: false, rusted: false };
  if (!correct) {
    st.s = 0; st.lapse += 1; st.bad++;
    if (st.u) {
      ev.rusted = !st.rusty;
      st.rusty = true; st.box = Math.max(0, st.box - 2); st.due = now + DAY;
    }
  } else if (assisted) {
    st.ok++; st.lapse *= 0.7;
  } else {
    st.ok++; st.lapse *= 0.5;
    if (st.u) {
      if (isDue(st, now)) {
        st.box = Math.min(INTERVALS.length - 1, st.box + 1);
        st.due = now + INTERVALS[st.box] * DAY;
        st.rusty = false;
      }
    } else if (st.sess !== sess && !(st.s === STREAK_TO_UNLOCK - 1 && !full)) {
      st.s++; st.sess = sess; ev.streak = true;
      if (st.s >= STREAK_TO_UNLOCK) { st.u = now; st.box = 0; st.due = now + INTERVALS[0] * DAY; ev.unlocked = true; }
    }
  }
  st.t = now;
  return { st, ev };
}

/** Skills of a word available in this mode (Smart Mix gates by order). */
export function availableSkills(wp, mode, only) {
  const ids = modeSkills(mode, only);
  if (mode !== 'mix') return ids;
  const out = [ids[0]];
  for (let i = 1; i < ids.length && (wp?.[ids[i - 1]]?.ok ?? 0) > 0; i++) out.push(ids[i]);
  return out;
}

/** Candidate pairs with priorities (koncepcja §8.4 table). */
export function candidates({ words, progress = {}, seen = {}, lookups = {}, mode = 'mix', only, now }) {
  const pool = [], fresh = [];
  for (const w of words) {
    const wp = progress[w];
    const skills = availableSkills(wp, mode, only);
    if (!seen[w] && mode !== 'fix') { fresh.push({ w, skill: skills[0], pr: 1.5, bucket: 'D' }); continue; }
    for (const skill of skills) {
      const st = wp?.[skill];
      const lapse = lapseNow(st, now);
      let pr = 0, bucket = '';
      if (isDue(st, now)) { bucket = 'A'; pr = 3 + 0.3 * Math.min(7, Math.max(0, (now - st.due) / DAY)); }
      else if (!st?.u && lapse >= 1) { bucket = 'B'; pr = 2.5 + lapse; }
      else if (mode === 'fix') continue;
      else if (!st?.u) { bucket = 'C'; pr = 2 + 0.3 * (st?.s ?? 0); }
      else { bucket = 'E'; pr = 0.2; }
      if (skill === 'meaning' && lookups[w]) pr += 0.5;
      pool.push({ w, skill, pr, bucket });
    }
  }
  return { pool, fresh };
}

/** Weighted sample without replacement. */
export function weightedTake(items, n, rng = Math.random) {
  const left = [...items], out = [];
  while (out.length < n && left.length) {
    const total = left.reduce((a, x) => a + x.pr, 0);
    let r = rng() * total, i = 0;
    while (i < left.length - 1 && (r -= left[i].pr) > 0) i++;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}

/**
 * Build a session: an ordered list of items { type: 'new'|'q', w, skill }.
 * The number of 'q' items is n (or fewer if there is nothing to practise at all).
 */
export function buildSession({ words, progress = {}, seen = {}, lookups = {}, mode = 'mix', only, n = 15, now = Date.now(), rng = Math.random }) {
  const { pool, fresh } = candidates({ words, progress, seen, lookups, mode, only, now });
  const newOnes = weightedTake(fresh, NEW_PER_SESSION, rng);
  const main = pool.filter((x) => x.bucket !== 'E').concat(newOnes);
  let picked = weightedTake(main, n, rng);
  if (picked.length < n) picked = picked.concat(weightedTake(pool.filter((x) => x.bucket === 'E'), n - picked.length, rng));
  // Pool smaller than N: repeat words, cycling through the easier skills (Smart Mix).
  const ids = modeSkills(mode, only);
  const base = [...picked];
  for (let r = 0; picked.length < n && base.length; r++) {
    const x = base[r % base.length];
    const times = picked.filter((y) => y.w === x.w).length;
    const cycle = Math.min(3, ids.length);
    picked.push({ ...x, skill: ids[(ids.indexOf(x.skill) + times) % cycle] ?? x.skill });
  }

  // Scaffolding: weak words often get an easier skill instead.
  picked = picked.map((x) => {
    const i = ids.indexOf(x.skill);
    if (i > 0 && isWeak(progress[x.w], now) && rng() < 0.6) return { ...x, skill: ids[i - 1] };
    return x;
  });
  const newSet = new Set(newOnes.map((x) => x.w));
  return order(picked, newSet, rng);
}

/** Order: no word twice in a row, easy→hard per word, new card → 1–2 others → its question, easy last. */
export function order(picked, newSet = new Set(), rng = Math.random) {
  const byWord = new Map();
  for (const x of picked) (byWord.get(x.w) ?? byWord.set(x.w, []).get(x.w)).push(x);
  for (const list of byWord.values()) list.sort((a, b) => SKILL[a.skill].order - SKILL[b.skill].order);

  const out = [], wait = new Map(); // word → items to wait before its first question
  let last = null;
  while ([...byWord.values()].some((l) => l.length)) {
    const left = [...byWord.entries()].filter(([, l]) => l.length);
    const fresh = ([w]) => newSet.has(w) && !wait.has(w);
    const afterCard = out.at(-1)?.type === 'new';
    // Prefer: ready words (no new card right after a card) → introduced words → anything but the last.
    let pick = left.filter(([w]) => w !== last && !(wait.get(w) > 0)).filter((e) => !(afterCard && fresh(e)));
    if (!pick.length) pick = left.filter((e) => e[0] !== last && !fresh(e));
    if (!pick.length) pick = left.filter(([w]) => w !== last);
    if (!pick.length) pick = left;
    // Prefer words with more items left, so they can still be spread out.
    pick.sort((a, b) => b[1].length - a[1].length || rng() - 0.5);
    const [w, list] = pick[0];
    if (newSet.has(w) && !wait.has(w)) {
      for (const k of wait.keys()) wait.set(k, wait.get(k) - 1);
      out.push({ type: 'new', w });
      wait.set(w, 1 + Math.floor(rng() * 2));
      last = w;
      continue;
    }
    for (const k of wait.keys()) if (k !== w) wait.set(k, wait.get(k) - 1);
    out.push({ type: 'q', w, skill: list.shift().skill });
    last = w;
  }
  return easyLast(out);
}

function easyLast(items) {
  const end = items[items.length - 1];
  if (!end || end.skill === 'meaning') return items;
  const count = (w) => items.filter((y) => y.w === w).length;
  for (let i = items.length - 2; i >= 0; i--) {
    const x = items[i];
    // An easy, standalone question: Meaning of a word that has no other item here.
    if (x.type !== 'q' || x.skill !== 'meaning' || count(x.w) !== 1) continue;
    const out = items.filter((_, j) => j !== i);
    if (out[i - 1] && out[i] && out[i - 1].w === out[i].w) continue;
    out.push(x);
    return out;
  }
  return items;
}
