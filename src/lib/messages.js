// Home-screen texts (koncepcja §6.2) — ONE place for every message: greeting, invitation, account nudge and the
// "Last session" notice. Edit or add texts here; each score band has several variants so they don't repeat.

export const greeting = (hour) => (hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 18 ? 'Good afternoon' : 'Good evening');

/** Invitation under the greeting. t = { due, fresh } from stats.today(). */
export function invite({ due, fresh }) {
  if (due) return `${due} word${due > 1 ? 's' : ''} waiting for review — tap Quick start.`;
  if (fresh) return 'Ready to learn? Tap Quick start or add a new lesson.';
  return 'All caught up — add a new lesson to keep growing.';
}

export const NUDGE = 'Create an account to save your progress across devices.';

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
