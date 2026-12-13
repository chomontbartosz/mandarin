<script>
  import { readFile, findWords } from '../lib/import.js';
  import { app, toast } from '../lib/app.svelte.js';
  import { addWord, lessonById } from '../lib/store.svelte.js';
  import { reportIfSilent } from '../lib/report.js';
  import Hanzi from './Hanzi.svelte';
  import Icon from './Icon.svelte';
  /** Import words from a photo, screenshot or PDF of lesson notes; all logic lives in lib/import.js (koncepcja §6.3). */
  let { lessonId, oncombine } = $props();

  let input;
  let busy = $state(false), status = $state(''), err = $state('');
  let rows = $state([]);
  const chosen = $derived(rows.filter((r) => r.on && r.word));
  const inLesson = $derived(new Set(lessonById(lessonId)?.words ?? []));

  async function go(file) {
    if (!file) return;
    busy = true; err = ''; rows = [];
    try {
      const passes = await readFile(file, (t) => (status = t));
      status = 'Matching words…';
      for (let i = 0; i < 50 && !app.dict.full; i++) await new Promise((r) => setTimeout(r, 200));
      rows = findWords(app.dict, passes).map((r) => ({ ...r, on: r.sure && !!r.word && !inLesson.has(r.word.id) }));
      if (!rows.length) err = 'No Chinese words found in this file.';
    } catch (e) {
      console.error(e);
      err = navigator.onLine ? 'Could not read this file. Try a sharper photo or a PDF.' : 'Reading photos needs an internet connection.';
    }
    busy = false;
    input.value = '';
  }

  function addAll() {
    for (const r of chosen) { addWord(lessonId, r.word.id); reportIfSilent(r.word); }
    toast(`${chosen.length} word${chosen.length === 1 ? '' : 's'} added`);
    rows = rows.filter((r) => !r.on || !r.word);
  }
  const choose = (r, w) => { r.word = w; r.on = true; };
</script>

<div class="imp">
  <input bind:this={input} type="file" accept="image/*,application/pdf" hidden onchange={(e) => go(e.currentTarget.files[0])} />
  <button class="btn ghost big" disabled={busy} onclick={() => input.click()}><Icon name="file" /> {busy ? status : 'Choose a photo or PDF'}</button>
  <p class="muted hint">Vocabulary lists, screenshots and PDFs from class. PDFs are read exactly; photos are read by text recognition — check the words before adding.</p>
  {#if err}<p class="err">{err}</p>{/if}

  {#each rows as r, i (i)}
    <div class="row" class:off={!r.on}>
      {#if r.word}
        <label class="pick">
          <input type="checkbox" bind:checked={r.on} />
          <span class="w"><Hanzi h={r.word.h} p={r.word.p} always /></span>
          <span class="m">{r.word.m[0]}{#if inLesson.has(r.word.id)} <em class="muted">· in lesson</em>{/if}</span>
        </label>
        {#if !r.sure}
          <p class="seen muted">Read as {r.h}{r.gloss ? ` · “${r.gloss}”` : ''} — not sure.
            {#each r.alts as a}<button class="chip sm" onclick={() => choose(r, a)}>{a.h}</button>{/each}</p>
        {/if}
      {:else}
        <p class="seen">Not in the dictionary: <b>{r.h}</b>{r.gloss ? ` · “${r.gloss}”` : ''}</p>
        <div class="alts">
          {#each r.alts as a}<button class="chip sm" onclick={() => choose(r, a)}>{a.h} <span class="muted">{a.m[0]}</span></button>{/each}
          <button class="chip sm" onclick={() => oncombine(r.phrase ?? [], r.gloss)}><Icon name="link" size={14} /> Combine{r.phrase ? ' ' + r.phrase.map((w) => w.h).join(' + ') : '…'}</button>
        </div>
      {/if}
    </div>
  {/each}

  {#if rows.length}
    <button class="btn big" disabled={!chosen.length} onclick={addAll}>Add {chosen.length} word{chosen.length === 1 ? '' : 's'}</button>
  {/if}
</div>

<style>
  .imp { display: flex; flex-direction: column; gap: 12px; }
  .imp .btn :global(svg) { margin-right: 8px; }
  .hint, .err { margin: 0; font-size: 0.85rem; }
  .err { color: var(--err); }
  .row { padding: 10px 12px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); transition: opacity var(--t-base); }
  .row.off { opacity: 0.6; }
  .pick { display: flex; align-items: center; gap: 12px; min-height: 44px; cursor: pointer; }
  .pick input { width: 20px; height: 20px; accent-color: var(--ink); flex: none; }
  .w { font-size: 1.3rem; flex: none; }
  .m { font-size: 0.9rem; color: var(--ink-2); text-align: left; }
  .seen { margin: 6px 0 0; font-size: 0.8rem; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .alts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .sm { min-height: 36px; font-size: 0.85rem; padding: 4px 10px; gap: 4px; }
</style>
