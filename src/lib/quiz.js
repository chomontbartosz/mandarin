// Learning algorithm (koncepcja §8): skills, streaks, unlocks and rust. Building a session: session-build.js.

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

/**
 * Apply one answer to a (word, skill) state. Pure: returns a new state and events. opts: { correct, assisted, full, sess, now }
 * The one rule for dots — its source is koncepcja §8.3 (change it there first) — the same in every session: a correct answer without help adds a dot once per
 * session; the last dot of a typed skill needs a typed answer; a wrong answer starts the dots again. 3 dots unlock.
 * ev.why says why a correct answer added no dot: 'assisted' | 'session' | 'typed'. ev.reset: dots lost. ev.s: dots now.
 */
export function applyAnswer(prev, { correct, assisted = false, full = true, sess, now }) {
  const st = { ...emptySkill(), ...prev };
  st.lapse = lapseNow(prev, now);
  const ev = { streak: false, unlocked: false, rusted: false };
  if (!correct) {
    if (!st.u && st.s > 0) ev.reset = true;
    st.s = 0; st.lapse += 1; st.bad++;
    if (st.u) {
      ev.rusted = !st.rusty;
      st.rusty = true; st.box = Math.max(0, st.box - 2); st.due = now + DAY;
    }
  } else if (assisted) {
    st.ok++; st.lapse *= 0.7;
    if (!st.u) ev.why = 'assisted';
  } else {
    st.ok++; st.lapse *= 0.5;
    if (st.u) {
      if (isDue(st, now)) {
        st.box = Math.min(INTERVALS.length - 1, st.box + 1);
        st.due = now + INTERVALS[st.box] * DAY;
        st.rusty = false;
      }
    } else if (st.sess === sess) ev.why = 'session';
    else if (st.s === STREAK_TO_UNLOCK - 1 && !full) ev.why = 'typed';
    else {
      st.s++; st.sess = sess; ev.streak = true;
      if (st.s >= STREAK_TO_UNLOCK) { st.u = now; st.box = 0; st.due = now + INTERVALS[0] * DAY; ev.unlocked = true; }
    }
  }
  ev.s = st.s;
  st.t = now;
  return { st, ev };
}
