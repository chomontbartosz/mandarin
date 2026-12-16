<script>
  import { MOTION } from '../styles/motion.js';
  import { untrack } from 'svelte';
  import Icon from './Icon.svelte';
  import { fly, fade } from 'svelte/transition';
  import { db, snapshot, recordAnswer, markSeen, earnSeals } from '../lib/store.svelte.js';
  import { newSeals, sessionSeals, badgesToday } from '../lib/game.js';
  import { celebrate, sealsWon, revealSteps } from '../lib/rewards.js';
  import { TEXTS } from '../lib/texts.js';
  import { W, setLast, startPractice } from '../lib/app.svelte.js';
  import { SKILL, STREAK_TO_UNLOCK } from '../lib/quiz.js';
  import { buildSession } from '../lib/session-build.js';
  import { dotNote } from '../lib/messages.js';
  import { createRun, current, total, done, formFor, answerMode, advance, summary, reviewLength } from '../lib/session.js';
  import { preload } from '../lib/audio.js';
  import Question from './Question.svelte';
  import WordCard from './WordCard.svelte';
  import Summary from './Summary.svelte';
  import RevealElements from './RevealElements.svelte';
  import RevealMastery from './RevealMastery.svelte';
  /** Full-screen practice session (koncepcja §6.5, §8). */
  let { config, onclose } = $props();

  const started = Date.now();
  const sess = 's' + started.toString(36);
  const s0 = snapshot();
  const cfg = untrack(() => ({ ...config })); // a session is built once, from its starting config
  const words = cfg.words.filter((id) => W(id));
  let run = $state(createRun(buildSession({ words, progress: s0.progress, seen: s0.seen, lookups: s0.lookups, mode: cfg.mode, only: cfg.only, n: cfg.n, now: started }), cfg.mode, cfg.only));

  let unlocks = $state([]);     // [{ w, skill }]
  let mastered = $state([]);    // word ids
  let last = null;              // result of the current question
  let note = $state(null);      // what happened to the element's dots (shown under the answer)
  let step = $state(0);         // re-keys the question view
  const badges0 = badgesToday(s0.progress, started); // daily badges before this session
  let badgesNew = $state([]);   // daily badges collected in this session
  let steps = $state([]);       // end-of-session reveal (rewards.js revealSteps)
  let shown = $state(0);        // index of the reveal screen on stage; steps.length = summary
  let replay = false;           // a summary tile re-opened one screen: go back after it
  let won = [];                 // seals 印 earned, toasted once the summary shows
  let ended = $state(false);    // results saved, reveal + summary can show
  let endT = $state(0);         // end time: picks the same verdict here and on the home screen

  const item = $derived(run.items[run.i] ?? null);
  const n = $derived(total(run));
  // The form is fixed when the question is shown (not re-evaluated after answering).
  const formNow = () => { const it = run.items[run.i]; return it?.type === 'q' ? formFor(it, db.progress[it.w], Date.now()) : null; };
  let form = $state(formNow());

  // Remember the result for the home screen once the summary shows.
  let saved = false;
  $effect(() => {
    if (saved || item || !run.items.length) return;
    saved = true;
    const r = summary(run);
    untrack(() => {
      endT = Date.now();
      setLast({ ok: r.ok, n: r.n, unlocks: unlocks.length, mastered: mastered.length, t: endT });
      won = earnSeals([...sessionSeals(r, new Date().getHours()), ...newSeals(snapshot(), Object.keys(TEXTS).length)]);
      badgesNew = badgesToday(db.progress).filter((id) => !badges0.includes(id));
      steps = revealSteps(unlocks, mastered);
      if (!steps.length) sealsWon(won);
      ended = true;
    });
  });

  // Preload the next recording.
  $effect(() => { const next = run.items[run.i + 1]; if (next) preload(W(next.w)); });

  function onanswer({ correct, hintUsed, dontKnow }) {
    const m = answerMode(item, form, hintUsed, db.progress[item.w], Date.now());
    const ev = recordAnswer(item.w, item.skill, { correct, assisted: m.assisted, full: m.full, sess });
    last = { correct, assisted: m.assisted, dontKnow };
    note = dotNote(SKILL[item.skill], ev, STREAK_TO_UNLOCK);
    if (ev.unlocked) unlocks.push({ w: item.w, skill: item.skill });
    if (ev.mastered) mastered.push(item.w);
    celebrate(ev);
  }

  function next() {
    if (item?.type === 'new') markSeen(item.w);
    advance(run, last ?? {});
    last = null;
    note = null;
    form = formNow();
    step++;
  }

  function quit() {
    if (!item || done(run) === 0 || confirm('End session? Answers so far are saved.')) onclose();
  }

  // Reveal → next screen; after the last one (or Skip) the summary shows and the seals are toasted.
  function nextReveal(skip = false) {
    if (replay) { replay = false; shown = steps.length; return; }
    shown = skip ? steps.length : shown + 1;
    if (shown >= steps.length) sealsWon(won);
  }
  const reopen = (i) => { replay = true; shown = i; };

  function again(ids) {
    startPractice({ words: ids, n: reviewLength(ids.length), title: 'Review' });
  }
</script>

<div class="practice" transition:fly={{ y: 40, duration: MOTION.base }}>
  <header>
    <button class="icon-btn" aria-label="End session" onclick={quit}><Icon name="close" size={22} /></button>
    <div class="bar"><i style:width="{n ? (done(run) / n) * 100 : 0}%"></i></div>
    <span class="count">{Math.min(done(run) + (item?.type === 'q' ? 1 : 0), n)} / {n}</span>
  </header>

  <div class="stage">
    {#if !run.items.length}
      <div class="empty" in:fade>
        <p class="zh-display big">{config.mode === 'fix' ? '静' : '空'}</p>
        <p>{config.mode === 'fix' ? 'Nothing to fix — all calm.' : 'Add some words to a lesson first.'}</p>
        <button class="btn" onclick={onclose}>Back</button>
      </div>
    {:else if !item}
      {#if !ended}
        <!-- results are being saved -->
      {:else if shown < steps.length}
        {#key shown}
          {#if steps[shown].kind === 'elements'}
            <RevealElements step={steps[shown]} t={started} onnext={() => nextReveal()} />
          {:else}
            <RevealMastery step={steps[shown]} t={started} onnext={() => nextReveal()} onskip={() => nextReveal(true)} />
          {/if}
        {/key}
      {:else}
        <Summary result={summary(run)} {steps} badges={badgesNew} t={endT} onreopen={reopen} onagain={again} ondone={onclose} />
      {/if}
    {:else}
      {#key step}
        <div in:fly={{ x: 30, duration: MOTION.base }}>
          {#if item.type === 'new'}
            <WordCard id={item.w} ongot={next} />
          {:else}
            <Question {item} {form} {note} {onanswer} onnext={next} />
          {/if}
        </div>
      {/key}
    {/if}
  </div>
</div>

<style>
  .practice {
    position: fixed; inset: 0; z-index: 20; background: var(--bg); overflow-y: auto;
    padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom);
  }
  header { max-width: 560px; margin: 0 auto; display: flex; align-items: center; gap: 12px; padding: 8px 16px; }
  .bar { flex: 1; height: 4px; border-radius: var(--pill); background: var(--surface-2); overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--ink); border-radius: var(--pill); transition: width var(--t-slow) ease; }
  .count { font-variant-numeric: tabular-nums; font-size: 0.9rem; color: var(--ink-2); min-width: 48px; text-align: right; }
  .stage { max-width: 560px; margin: 0 auto; padding: 12px 20px calc(120px + var(--kb-h, 0px)); }
  .empty { text-align: center; margin-top: 20vh; }
  .big { font-size: 3rem; margin: 0; }
</style>
