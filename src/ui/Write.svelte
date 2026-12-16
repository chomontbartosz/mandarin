<script>
  import { libraryIds } from '../lib/store.svelte.js';
  import { W } from '../lib/app.svelte.js';
  import ModeTile from './ModeTile.svelte';
  import WriteTrainer from './WriteTrainer.svelte';
  /** WRITE tab (koncepcja §6.7.2): write from memory (ModeTile, the writing element) + stroke trainer for every character (XP only). */
  let open = $state(null); // index into chars

  // Unique characters of the library, in library order, each with the first word that contains it.
  const chars = $derived.by(() => {
    const seen = new Map();
    for (const id of libraryIds()) {
      const w = W(id);
      for (const c of [...(w?.h ?? '')]) if (/\p{Script=Han}/u.test(c) && !seen.has(c)) seen.set(c, w);
    }
    return [...seen].map(([c, w]) => ({ c, w }));
  });
</script>

{#if open !== null && chars[open]}
  {#key open}<WriteTrainer char={chars[open].c} word={chars[open].w} onback={() => (open = null)} onnext={() => (open = (open + 1) % chars.length)} />{/key}
{:else}
  <h2 class="head">Write</h2>
  <p class="muted intro">Draw with your finger. Stroke order and direction are checked.</p>

  <ModeTile mode="write" />

  <h3>Stroke trainer · {chars.length} characters</h3>
  <div class="grid">
    {#each chars as x, i}
      <button class="ch zh" onclick={() => (open = i)} aria-label="Practise {x.c}">{x.c}</button>
    {/each}
  </div>
{/if}

<style>
  .head { margin: 8px 0 4px; }
  .intro { margin: 0 0 16px; font-size: 0.92rem; }
  h3 { margin: 22px 0 8px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(54px, 1fr)); gap: 8px; }
  .ch { aspect-ratio: 1; border-radius: var(--r-md); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); font-size: 1.6rem; color: var(--ink); }
</style>
