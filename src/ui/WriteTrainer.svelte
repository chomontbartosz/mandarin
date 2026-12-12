<script>
  import { addXP, recordAnswer, libraryIds } from '../lib/store.svelte.js';
  import { toast, W } from '../lib/app.svelte.js';
  import { dayKey } from '../lib/game.js';
  import { SKILL } from '../lib/quiz.js';
  import { play } from '../lib/audio.js';
  import { feel } from '../lib/fx.js';
  import Icon from './Icon.svelte';
  import Strokes from './Strokes.svelte';
  import WriteChars from './WriteChars.svelte';
  /**
   * Stroke trainer for one character: watch → trace → from memory (+1 XP). Writing it from memory also counts
   * as a correct Writing answer for one-character words of the library (土 Earth; max. 1 streak point per day, like a session).
   */
  let { char, word, onback, onnext } = $props();

  const STEPS = ['Watch', 'Trace', 'From memory'];
  let step = $state(0), result = $state(null), round = $state(0);

  const words = libraryIds().filter((id) => W(id)?.h === char); // one-character words = this character
  function done(r) {
    result = r;
    if (step === 2 && r.correct) { // practice ground: only successes count, a failed try does not rust the element
      for (const id of words) {
        const ev = recordAnswer(id, 'writing', { correct: true, sess: 'trainer-' + dayKey(Date.now()) });
        if (ev.unlocked) toast(`${SKILL.writing.zh} ${SKILL.writing.elName} unlocked · ${char}`, { holo: true });
      }
    }
    if (step === 2 && r.correct) { feel.correct(); if (addXP(1)) toast('Daily goal reached', { holo: true }); }
    else if (!r.correct) feel.wrong();
  }
  const go = (s) => { step = s; result = null; round++; };
</script>

<div class="trainer">
  <div class="top">
    <button class="icon-btn" aria-label="Back" onclick={onback}><Icon name="back" size={22} /></button>
    <b class="zh">{char}</b>
    {#if word}<button class="w muted" onclick={() => play(word)}>{word.h} · {word.p} · {word.m[0]}</button>{/if}
  </div>
  <div class="steps">
    {#each STEPS as s, i}<button class="chip" class:on={step === i} onclick={() => go(i)}>{i + 1}. {s}</button>{/each}
  </div>

  <div class="stage">
    {#key round}
      {#if step === 0}
        <Strokes h={char} size={200} />
        <p class="muted">Tap to replay. Note the order and direction.</p>
      {:else}
        <WriteChars h={char} outline={step === 1} size={220} onresult={done} />
        <p class="muted">{step === 1 ? 'Trace over the grey strokes.' : 'Now without help — the order counts.'}</p>
      {/if}
    {/key}
  </div>

  {#if step === 0}
    <button class="btn big" onclick={() => go(1)}>Trace it</button>
  {:else if result}
    <p class="res" class:ok={result.correct}>{result.correct ? (step === 2 ? `Written! +1 XP${words.length ? ` · counts for ${SKILL.writing.zh} Earth` : ''}` : 'Good.') : 'Too many slips — try again.'}</p>
    <div class="row">
      <button class="btn ghost" onclick={() => go(step)}>Again</button>
      {#if step === 1}<button class="btn" onclick={() => go(2)}>From memory</button>
      {:else}<button class="btn" onclick={onnext}>Next character</button>{/if}
    </div>
  {/if}
</div>

<style>
  .trainer { display: flex; flex-direction: column; gap: 14px; }
  .top { display: flex; align-items: center; gap: 10px; }
  .top .zh { font-size: 1.6rem; }
  .w { font-size: 0.88rem; text-align: left; }
  .steps { display: flex; gap: 6px; flex-wrap: wrap; }
  .stage { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; min-height: 260px; }
  .stage p { margin: 0; font-size: 0.9rem; }
  .res { text-align: center; margin: 0; color: var(--err); font-weight: 600; }
  .res.ok { color: var(--ok); }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
