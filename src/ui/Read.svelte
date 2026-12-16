<script>
  import { db, libraryIds, lessonById } from '../lib/store.svelte.js';
  import { W } from '../lib/app.svelte.js';
  import { TEXTS } from '../lib/texts.js';
  import { textKnown } from '../lib/stats.js';
  import { holoTrack } from '../lib/fx.js';
  import Reader from './Reader.svelte';
  import ModeTile from './ModeTile.svelte';
  /** READ: list of texts with "you know X%" and the 懂 seal (koncepcja §6.7). */
  let open = $state(null);

  /** hanzi → library word id (for highlighting and "known" stats). */
  const byHanzi = $derived(new Map(libraryIds().map((id) => [W(id)?.h, id])));

  const known = (t) => textKnown(t, (h) => !!db.progress[byHanzi.get(h)]?.meaning?.u);
</script>

{#if open}
  <Reader id={open} text={TEXTS[open]} {byHanzi} onback={() => (open = null)} />
{:else}
  <h2 class="head">Read</h2>
  <p class="muted intro">Short dialogues built from your lessons. Tap any word.</p>
  <ModeTile mode="recognize" />
  <h3>Texts</h3>
  {#each Object.entries(TEXTS) as [id, t]}
    {@const doneText = db.texts[id]?.done}
    <button class="card text" class:holo={doneText} use:holoTrack onclick={() => (open = id)}>
      <div class="titles">
        <b>{t.title}</b>
        <span class="zh">{t.zh}</span>
        <small class="muted">Lesson: {lessonById(t.lesson)?.title ?? '—'}</small>
      </div>
      <div class="right">
        {#if doneText}<span class="seal dong">懂</span>{/if}
        <small class="known">You know {known(t)}% of words</small>
      </div>
    </button>
  {/each}
{/if}

<style>
  .head { margin: 8px 0 4px; }
  .intro { margin: 0 0 16px; font-size: 0.92rem; }
  h3 { margin: 22px 0 8px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); }
  .text { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 16px; margin-bottom: 12px; text-align: left; }
  .text.holo .muted { color: var(--on-holo-2); }
  .titles { display: flex; flex-direction: column; gap: 2px; }
  .zh { font-size: 1.15rem; }
  .right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
  .dong { width: 38px; height: 38px; font-size: 1.3rem; transform: rotate(-8deg); }
  .known { font-size: 0.78rem; white-space: nowrap; }
</style>
