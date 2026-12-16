// Home-screen texts (koncepcja §6.2) — ONE place for every message: greeting, invitation, account nudge and the
// "Last session" notice. Edit or add texts here; each score band has several variants so they don't repeat.

/** Greeting by the hour: English title, small Chinese line above it and the sky of the header (dawn · day · dusk · night). */
export function greeting(hour) {
  if (hour >= 5 && hour < 12) return { en: 'Good morning', zh: '早上好', sky: 'dawn' };
  if (hour >= 12 && hour < 18) return { en: 'Good afternoon', zh: '下午好', sky: 'day' };
  if (hour >= 18 && hour < 23) return { en: 'Good evening', zh: '晚上好', sky: 'dusk' };
  return { en: 'Still up?', zh: '还没睡？', sky: 'night' };
}

const label = (s) => `${s.zh} ${s.name}`;
const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);

/** Line under the daily badges. earned = skill ids unlocked today; skills = SKILLS (order of the shapes). */
export function badgesLine(earned, skills) {
  const got = skills.filter((s) => earned.includes(s.id)).map(label);
  const left = skills.filter((s) => !earned.includes(s.id)).map(label);
  const n = got.length, of = `${n} of ${skills.length} daily badges collected today`;
  if (n === 0) return `${of}. Each skill you unlock today unlocks its badge — tap one to see how.`;
  if (n === 1) return `${of}: ${got[0]} is yours. ${left.length} more to go.`;
  if (n === skills.length) return `Congratulations! You’ve collected all ${n} daily badges today.`;
  if (left.length === 1) return `${of}. Only ${left[0]} is missing.`;
  if (n * 2 > skills.length) return `${of} — past halfway. ${list(left)} left.`;
  return `${of}. Next up: ${left[0]}.`;
}

/** Explanation shown in place of the line after tapping a shape. */
export const badgeTip = (s, earned, streak) => earned
  ? `${s.elName} represents ${s.name}. Badge earned today. Come back tomorrow!`
  : `${s.elName} represents ${s.name}. Answer a word's ${s.name.toLowerCase()} question right, without a hint, in ${streak} separate sessions to unlock it and earn this badge.`;

/** Under the answer: what happened to the element's dots (rule: koncepcja §8.3 pt 7; null = nothing to say). */
export function dotNote(s, ev, streak) {
  const el = `${s.zh} ${s.elName}`;
  if (ev.mastered) return `${el} unlocked — and the word is mastered! See it at the end of the session.`;
  if (ev.unlocked) return `${el} unlocked · ${streak} of ${streak} dots.`;
  if (ev.streak) return `${el} · ${ev.s} of ${streak} dots. The next dot comes in your next session.`;
  if (ev.why === 'assisted') return `${el} · No dot this time — answers with a hint or on a retry don't count.`;
  if (ev.why === 'session') return `${el} · Already counted in this session. The next dot comes in your next session.`;
  if (ev.why === 'typed') return `${el} · Type the answer (don't pick it) to earn the last dot.`;
  if (ev.reset) return `${el} · The dots start again: ${streak} correct sessions in a row unlock it.`;
  return null;
}

/** End-of-session reveal (koncepcja §12.2): headline and the small line under the cards, from a pool. */
const CHEERS = {
  elements: ['Congratulations!', 'Well earned!', 'Nicely done!', 'Shining work!', 'Keep collecting!', 'Great progress!', 'That’s how it sticks!'],
  mastery: ['Miraculous!', 'It’s yours for good.', 'Five out of five.', 'Pure mastery.', 'Etched in memory.', 'Legendary!', 'Brilliant!'],
};
/** kind = 'elements' | 'mastery'; t = session start (stable for one session), i = card index (varies per word). */
export const cheer = (kind, t = 0, i = 0) => CHEERS[kind][(Math.abs(Math.floor(t / 1000)) + i) % CHEERS[kind].length];
export const unlockedLine = (n) => `You’ve unlocked ${n} new element${n > 1 ? 's' : ''}`;
export const masteredLine = (n) => (n > 1 ? `${n} new words mastered` : 'New word mastered');

/** Summary line for the daily badges collected in this session (one per element a day, so it names them). */
export const badgesWon = (skills) => `Daily badge${skills.length > 1 ? 's' : ''} earned: ${list(skills.map((s) => s.elName))}`;

/** Account nudge: only when there is progress worth protecting (see nudgeDue in app.svelte.js). */
export const nudge = (streak) => (streak >= 2
  ? `Protect your ${streak}-day streak — create an account to keep your progress on every device.`
  : 'Create an account to keep your progress on every device.');

/**
 * "Last session" notice, by score band. `won` = " 2 elements unlocked." (or ''), `n` = number of questions.
 * action: a practice mode suggested by a button (null = none).
 */
const BANDS = [
  { min: 1, action: null, texts: [
    ['Flawless', (won) => `Every single answer right.${won} That is how it sticks.`],
    ['Perfect round', (won, n) => `${n} out of ${n}. Nothing to fix today.${won}`],
    ['Spotless', (won) => `Not one slip.${won} Tomorrow's review will feel easy.`],
    ['Clean sweep', (won) => `A perfect session.${won} Sleep on it — memory does the rest overnight.`],
  ] },
  { min: 0.9, action: null, texts: [
    ['Excellent', (won) => `Just a slip or two.${won} Come back tomorrow to keep it fresh.`],
    ['Sharp', (won) => `Nearly every answer right.${won} The slips will return as quick reviews.`],
    ['Great focus', (won) => `You're in the zone.${won} A short round tomorrow keeps you there.`],
  ] },
  { min: 0.7, action: null, texts: [
    ['Keep it up', (won) => `Solid work.${won} One more short round locks it in.`],
    ['Getting there', (won) => `Most of it is sticking.${won} The tricky words will come back soon.`],
    ['Good rhythm', (won) => `Steady progress.${won} Repetition does the heavy lifting.`],
  ] },
  { min: 0.5, action: 'fix', texts: [
    ['Good effort', (won) => `Your mistakes are the best next step.${won}`],
    ['Halfway there', (won) => `Half of it already sticks — a quick Fix round sorts the rest.${won}`],
    ['Worth it', (won) => `Every miss today is a word you'll remember better tomorrow.${won}`],
  ] },
  { min: 0, action: 'recognize', texts: [
    ['Slow and steady', () => 'Tough round — easier questions will help it stick.'],
    ['New words are hard', () => "That's normal. Recognize mode builds the base first."],
    ['Warm-up done', () => 'Start with easier questions, then come back to this set.'],
  ] },
];

/** → { title, text, action }. last = { ok, n, unlocks, mastered, t }; t picks the variant (stable for one session). */
export function verdict({ ok, n, unlocks = 0, mastered = 0, t = 0 }) {
  const r = n ? ok / n : 0;
  const won = mastered ? ` ${mastered} word${mastered > 1 ? 's' : ''} mastered.` : unlocks ? ` ${unlocks} element${unlocks > 1 ? 's' : ''} unlocked.` : '';
  const band = BANDS.find((b) => r >= b.min);
  const [title, text] = band.texts[Math.abs(Math.floor(t / 1000)) % band.texts.length];
  return { title, text: text(won, n), action: band.action };
}
