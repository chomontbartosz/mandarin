<script>
  import { readFile, findWords } from '../lib/import.js';
  import { app, toast } from '../lib/app.svelte.js';
  import { addWord, lessonById } from '../lib/store.svelte.js';
  import { reportIfSilent } from '../lib/report.js';
  import Hanzi from './Hanzi.svelte';
  import Icon from './Icon.svelte';
  /**
   * Import words from a photo, screenshot or PDF (koncepcja §6.3); all reading and matching lives in lib/import.js.
   * Review screen: every row found is listed — "To check" first (not sure / not in the dictionary), then "Ready" (ticked).
   */
  let { lessonId, oncombine, onsearch } = $props();

  let input;
  let busy = $state(false), status = $state(''), err = $state('');
  let rows = $state([]);
  const chosen = $derived(rows.filter((r) => r.on && r.word));
  const check = $derived(rows.filter((r) => r.check));
  const ready = $derived(rows.filter((r) => !r.check));
  const inLesson = $derived(new Set(lessonById(lessonId)?.words ?? []));

  async function go(file) {
    if (!file) return;
    busy = true; err = ''; rows = [];
    try {
      const pages = await readFile(file, (t) => (status = t));
      status = 'Matching words…';
      for (let i = 0; i < 50 && !app.dict.full; i++) await new Promise((r) => setTimeout(r, 200));
      // check is fixed once: a row picked by hand stays where it is.
      rows = findWords(app.dict, pages).map((r) => ({ ...r, check: !r.sure || !r.word, on: r.sure && !!r.word && !inLesson.has(r.word.id) }));
      if (!rows.length) err = 'No vocabulary found in this file.';
    } catch (e) {
      console.error(e);
      err = navigator.onLine ? 'Could not read this file. Try a sharper photo or a PDF.' : 'The first photo import needs an internet connection.';
    }
    busy = false;
    input.value = '';
  }

  function addAll() {
    for (const r of chosen) { addWord(lessonId, r.word.id); reportIfSilent(r.word); }
    toast(`${chosen.length} word${chosen.length === 1 ? '' : 's'} added`);
    rows = [];
  }
  const choose = (r, w) => { r.word = w; r.on = true; };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
</script>

{#snippet row(r)}
  <div class="row" class:off={!r.on}>
    {#if r.word}
      <label class="pick">
        <input type="checkbox" bind:checked={r.on} />
        <span class="w"><Hanzi h={r.word.h} p={r.word.p} always /></span>
        <span class="m">{r.word.m[0]}{#if inLesson.has(r.word.id)} <em class="muted">· in lesson</em>{/if}</span>
      </label>
      {#if r.check && r.alts.length}
        <p class="seen muted">Read as {r.h}{r.gloss ? ` · “${r.gloss}”` : ''}. Or: {#each r.alts as a}<button class="chip sm" onclick={() => choose(r, a)}>{a.h}</button>{/each}</p>
      {/if}
    {:else}
      <p class="seen"><b class="h">{r.h}</b>{r.pinyin.length ? ` ${r.pinyin.join(' ')}` : ''}{r.gloss ? ` · “${r.gloss}”` : ''} <span class="muted">— not in the dictionary</span></p>
      <div class="alts">
        {#if r.phrase}<button class="chip sm" onclick={() => oncombine(r.phrase, r.gloss)}><Icon name="link" size={14} /> Combine {r.phrase.map((w) => w.h).join(' + ')}</button>{/if}
        {#each r.alts as a}<button class="chip sm" onclick={() => choose(r, a)}>{a.h} <span class="muted">{a.m[0]}</span></button>{/each}
        <button class="chip sm" onclick={() => onsearch(r.pinyin.join('') || r.h)}><Icon name="search" size={14} /> Search</button>
      </div>
    {/if}
  </div>
{/snippet}

<div class="imp">
  <input bind:this={input} type="file" accept="image/*,application/pdf" hidden onchange={(e) => go(e.currentTarget.files[0])} />
  <button class="btn ghost big" disabled={busy} onclick={() => input.click()}><Icon name="file" /> {busy ? status : rows.length ? 'Choose another file' : 'Choose a photo or PDF'}</button>
  {#if !rows.length}
    <p class="muted hint">A vocabulary page from your book or class: a screenshot, a photo or a PDF. A whole textbook PDF works too — only the “Key Vocabulary” pages are read.</p>
  {/if}
  {#if err}<p class="err">{err}</p>{/if}

  {#if rows.length}
    <p class="sum"><b>{plural(rows.length, 'word')} found</b> · {check.length ? `${check.length} to check` : 'all matched'}</p>
    {#if check.length}
      <h3 class="cap">To check</h3>
      {#each check as r, i (i)}{@render row(r)}{/each}
    {/if}
    {#if ready.length}
      <h3 class="cap">Ready</h3>
      {#each ready as r, i (i)}{@render row(r)}{/each}
    {/if}
    <div class="bar"><button class="btn big" disabled={!chosen.length} onclick={addAll}>Add {plural(chosen.length, 'word')}</button></div>
  {/if}
</div>

<style>
  .imp { display: flex; flex-direction: column; gap: 10px; }
  .imp .btn :global(svg) { margin-right: 8px; }
  .hint, .err, .sum { margin: 0; font-size: 0.85rem; }
  .err { color: var(--err); }
  .sum { font-size: 0.95rem; }
  .cap { margin: 8px 0 0; }
  .row { padding: 10px 12px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); transition: opacity var(--t-base); }
  .row.off { opacity: 0.6; }
  .pick { display: flex; align-items: center; gap: 12px; min-height: 44px; cursor: pointer; }
  .pick input { width: 20px; height: 20px; accent-color: var(--ink); flex: none; }
  .w { font-size: 1.3rem; flex: none; }
  .m { font-size: 0.9rem; color: var(--ink-2); text-align: left; }
  .h { font-family: var(--font-hanzi); font-size: 1.1rem; }
  .seen { margin: 6px 0 0; font-size: 0.8rem; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .alts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .sm { min-height: 36px; font-size: 0.85rem; padding: 4px 10px; gap: 4px; }
  .bar { position: sticky; bottom: 0; padding: 10px 0 4px; background: linear-gradient(transparent, var(--bg) 30%); }
</style>
