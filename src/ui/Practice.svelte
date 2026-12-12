<script>
  import { untrack } from 'svelte';
  import Icon from './Icon.svelte';
  import { fly, fade } from 'svelte/transition';
  import { db, snapshot, recordAnswer, markSeen, earnSeals } from '../lib/store.svelte.js';
  import { newSeals, sessionSeals, SEALS } from '../lib/game.js';
  import { TEXTS } from '../lib/texts.js';
  import { app, W, toast, setLast } from '../lib/app.svelte.js';
  import { buildSession, SKILL } from '../lib/quiz.js';
  import { createRun, current, total, done, formFor, answerMode, advance, summary } from '../lib/session.js';
  import { preload } from '../lib/audio.js';
  import { feel } from '../lib/fx.js';
  import Question from './Question.svelte';
  import WordCard from './WordCard.svelte';
  import Summary from './Summary.svelte';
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
  let step = $state(0);         // re-keys the question view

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
      setLast({ ok: r.ok, n: r.n, unlocks: unlocks.length, mastered: mastered.length, t: Date.now() });
      const won = earnSeals([...sessionSeals(r, new Date().getHours()), ...newSeals(snapshot(), Object.keys(TEXTS).length)]);
      won.forEach((id, i) => { const s = SEALS.find((x) => x.id === id); setTimeout(() => { toast(`印 ${s.zh} · ${s.name}`, { holo: true, ms: 3200 }); feel.unlock(); }, 900 + i * 1400); });
    });
  });

  // Preload the next recording.
  $effect(() => { const next = run.items[run.i + 1]; if (next) preload(W(next.w)); });

  function onanswer({ correct, hintUsed, dontKnow }) {
    const m = answerMode(item, form, hintUsed, db.progress[item.w], Date.now());
    const ev = recordAnswer(item.w, item.skill, { correct, assisted: m.assisted, full: m.full, sess });
    last = { correct, assisted: m.assisted, dontKnow };
    if (ev.unlocked) {
      const sk = SKILL[item.skill];
      unlocks.push({ w: item.w, skill: item.skill });
      setTimeout(() => { toast(`${sk.zh} ${sk.elName} unlocked`, { holo: true }); feel.unlock(); }, 350);
    }
    if (ev.mastered) { mastered.push(item.w); setTimeout(() => (app.mastery = item.w), 600); }
    if (ev.goal) setTimeout(() => { toast(`Daily goal reached · ${db.settings.goal ?? 20} XP`, { holo: true }); feel.unlock(); }, ev.unlocked ? 1800 : 400);
  }

  function next() {
    if (item?.type === 'new') markSeen(item.w);
    advance(run, last ?? {});
    last = null;
    form = formNow();
    step++;
  }

  function quit() {
    if (!item || done(run) === 0 || confirm('End session? Answers so far are saved.')) onclose();
  }

  function again(ids) {
    app.practice = { words: ids, mode: 'mix', n: Math.min(10, Math.max(5, ids.length * 2)), title: 'Review', key: Date.now() };
  }
</script>

<div class="practice" transition:fly={{ y: 40, duration: 250 }}>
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
      <Summary result={summary(run)} {unlocks} {mastered} onagain={again} ondone={onclose} />
    {:else}
      {#key step}
        <div in:fly={{ x: 30, duration: 220 }}>
          {#if item.type === 'new'}
            <WordCard id={item.w} ongot={next} />
          {:else}
            <Question {item} {form} {onanswer} onnext={next} />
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
  .bar { flex: 1; height: 4px; border-radius: 4px; background: var(--surface-2); overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--ink); border-radius: 4px; transition: width 0.4s ease; }
  .count { font-variant-numeric: tabular-nums; font-size: 0.9rem; color: var(--ink-2); min-width: 48px; text-align: right; }
  .stage { max-width: 560px; margin: 0 auto; padding: 12px 20px calc(120px + var(--kb-h, 0px)); }
  .empty { text-align: center; margin-top: 20vh; }
  .big { font-size: 3rem; margin: 0; }
</style>
