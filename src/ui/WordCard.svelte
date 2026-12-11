<script>
  import { db, lessonsOf } from '../lib/store.svelte.js';
  import AudioButtons from './AudioButtons.svelte';
  import { W, startPractice } from '../lib/app.svelte.js';
  import { isMastered, isRusty } from '../lib/quiz.js';
  import { play } from '../lib/audio.js';
  import { holoTrack } from '../lib/fx.js';
  import Hanzi from './Hanzi.svelte';
  import Strokes from './Strokes.svelte';
  import Elements from './Elements.svelte';
  import Report from './Report.svelte';
  import WordExtras from './WordExtras.svelte';
  /** Word card: full (LIBRARY sheet) or "new word" intro in Practice (ongot). */
  let { id, ongot = null } = $props();

  const w = $derived(W(id));
  const wp = $derived(db.progress[id]);
  const mastered = $derived(isMastered(wp));

  $effect(() => { if (w) setTimeout(() => play(w), 250); });
</script>

{#if w}
  <div class="word">
    {#if ongot}<p class="label muted">New word</p>{/if}
    <div class="hero" class:holo={mastered} class:matte={mastered && isRusty(wp)} use:holoTrack>
      <div class="glyph zh-display"><Hanzi h={w.h} p={w.p} always /></div>
      {#if mastered}<span class="seal stamp">精</span>{/if}
    </div>
    <div class="audio">
      <AudioButtons word={w} />
      {#if w.l}<span class="hsk">HSK {w.l}</span>{/if}
    </div>
    <p class="meaning">{w.m.slice(0, ongot ? 3 : 5).join('; ')}</p>
    <Strokes h={w.h} size={[...w.h].length > 2 ? 84 : 110} />

    {#if ongot}
      <button class="btn big" onclick={ongot}>Got it</button>
    {:else}
      <Elements {wp} badges />
      <WordExtras word={w} />
      {#if lessonsOf(id).length}
        <p class="muted small">In: {lessonsOf(id).map((l) => l.title).join(' · ')}</p>
      {/if}
      <button class="btn big" onclick={() => startPractice({ words: [id], n: 5, title: w.h })}>Practice this word</button>
      <Report word={w} />
    {/if}
  </div>
{/if}

<style>
  .word { display: flex; flex-direction: column; gap: 16px; text-align: center; padding-bottom: 8px; }
  .label { margin: 0; text-transform: uppercase; letter-spacing: 0.12em; font-size: 0.75rem; }
  .hero {
    position: relative; border-radius: var(--r); padding: 18px 12px 8px; background: var(--surface); box-shadow: var(--shadow);
  }
  .glyph { font-size: clamp(3.2rem, 17vw, 5rem); line-height: 1; }
  .glyph :global(.hz) { font-family: var(--font-hanzi-display); }
  .stamp { position: absolute; top: 10px; right: 10px; width: 30px; height: 30px; font-size: 1.1rem; transform: rotate(-6deg); }
  .audio { display: flex; justify-content: center; align-items: center; gap: 10px; flex-wrap: wrap; }
  .hsk { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.08em; color: var(--ink-2); padding: 4px 10px; border-radius: var(--pill); box-shadow: inset 0 0 0 1px var(--line); }
  .meaning { margin: 0; font-size: 1.1rem; }
  .small { font-size: 0.85rem; margin: 0; }
</style>
