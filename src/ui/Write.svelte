<script>
  import { db, libraryIds } from '../lib/store.svelte.js';
  import { W, startPractice } from '../lib/app.svelte.js';
  import { SKILL } from '../lib/quiz.js';
  import Icon from './Icon.svelte';
  import WriteTrainer from './WriteTrainer.svelte';
  /** WRITE tab (koncepcja §6.7.2): write from memory (the writing element, SKILL.writing) + stroke trainer for every character. */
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
  const earth = $derived(libraryIds().filter((id) => db.progress[id]?.writing?.u).length);
</script>

{#if open !== null && chars[open]}
  {#key open}<WriteTrainer char={chars[open].c} word={chars[open].w} onback={() => (open = null)} onnext={() => (open = (open + 1) % chars.length)} />{/key}
{:else}
  <h2 class="head">Write</h2>
  <p class="muted intro">Draw with your finger. Stroke order and direction are checked.</p>

  <button class="tile main" onclick={() => startPractice({ words: libraryIds(), mode: 'write', n: db.settings.sessionLen })}>
    <span class="ic zh-display" style="--c: var(--{SKILL.writing.el}-c)">{SKILL.writing.zh}</span>
    <span><b>Write from memory</b><br /><small class="muted">Hear it, see the meaning, draw it · unlocks {SKILL.writing.zh} {SKILL.writing.elName}</small><br />
      <small class="muted">{earth} / {libraryIds().length} words with Earth</small></span>
  </button>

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
  .tile { width: 100%; display: flex; gap: 14px; align-items: center; text-align: left; padding: 14px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); color: var(--ink); }
  .ic { width: 44px; height: 44px; flex: none; border-radius: 50%; display: grid; place-items: center; font-size: 1.3rem; background: color-mix(in srgb, var(--c) 28%, transparent); }
  h3 { margin: 22px 0 8px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(54px, 1fr)); gap: 8px; }
  .ch { aspect-ratio: 1; border-radius: var(--r-md); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); font-size: 1.6rem; color: var(--ink); }
</style>
