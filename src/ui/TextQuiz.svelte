<script>
  import { untrack } from 'svelte';
  import { db, textDone } from '../lib/store.svelte.js';
  import { feel } from '../lib/fx.js';
  /** "Check understanding": all correct → text unlocked with the 懂 stamp (koncepcja §6.7). */
  let { id, text } = $props();

  const quiz = untrack(() => text.quiz); // the reader is keyed per text
  let answers = $state(quiz.map(() => null));
  let checked = $state(false);
  let stampEl = $state(null);
  const done = $derived(!!db.texts[id]?.done);
  const allRight = $derived(text.quiz.every((q, i) => answers[i] === q.a));

  // Shuffle options once, remembering the original index.
  const opts = quiz.map((q) => q.options.map((o, i) => ({ o, i })).sort(() => Math.random() - 0.5));

  function check() {
    checked = true;
    if (allRight && textDone(id)) setTimeout(() => feel.stamp(stampEl), 300);
  }
  function choose(qi, i) {
    answers[qi] = i;
    checked = false;
  }
</script>

<section class="quiz card">
  <h3>Check understanding</h3>
  {#each text.quiz as q, qi}
    <div class="q">
      <p>{qi + 1}. {q.q}</p>
      <div class="opts">
        {#each opts[qi] as { o, i }}
          {@const pickedHere = answers[qi] === i}
          <button
            class="chip"
            class:on={pickedHere && !checked}
            class:right={checked && pickedHere && i === q.a}
            class:wrong={checked && pickedHere && i !== q.a}
            onclick={() => choose(qi, i)}>{o}</button>
        {/each}
      </div>
      {#if checked && answers[qi] !== q.a}<small class="see">See line {q.line}</small>{/if}
    </div>
  {/each}

  {#if done && (allRight || !checked)}
    <div class="stamped" bind:this={stampEl}><span class="seal big">懂</span><span class="accent">Understood</span></div>
  {:else}
    <button class="btn" disabled={answers.some((a) => a === null)} onclick={check}>{checked ? 'Try again' : 'Check'}</button>
  {/if}
</section>

<style>
  .quiz { margin-top: 24px; padding: 18px; display: flex; flex-direction: column; gap: 14px; }
  h3 { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); }
  .q p { margin: 0 0 8px; }
  .opts { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip.right { background: var(--ok-soft); box-shadow: inset 0 0 0 2px var(--ok); }
  .chip.wrong { background: var(--err-soft); box-shadow: inset 0 0 0 2px var(--err); }
  .see { color: var(--err); display: block; margin-top: 4px; }
  .stamped { display: flex; align-items: center; gap: 14px; justify-content: center; font-size: 1.6rem; }
  .big { width: 64px; height: 64px; font-size: 2.2rem; transform: rotate(-8deg); animation: stamp 0.45s var(--ease-back); }
  @keyframes stamp { from { transform: scale(1.8) rotate(-8deg); opacity: 0; } }
</style>
