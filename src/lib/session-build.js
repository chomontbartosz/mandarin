// Building a practice session (koncepcja §8.4): which (word, skill) pairs, how many new words, in what order.
import { NEW_PER_SESSION, DAY, SKILL, modeSkills, isDue, isWeak, lapseNow } from './quiz.js';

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
