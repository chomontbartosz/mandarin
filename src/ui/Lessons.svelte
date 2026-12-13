<script>
  import { MOTION } from '../lib/motion.js';
  import { slide } from 'svelte/transition';
  import Icon from './Icon.svelte';
  import { db, activeLessons, addLesson, updateLesson, deleteLesson, removeWord } from '../lib/store.svelte.js';
  import { app, W, startPractice } from '../lib/app.svelte.js';
  import { isMastered, isRusty } from '../lib/quiz.js';
  import { lessonScore } from '../lib/stats.js';
  import Hanzi from './Hanzi.svelte';
  import Elements from './Elements.svelte';
  import Sheet from './Sheet.svelte';
  import AddWords from './AddWords.svelte';
  import Today from './Today.svelte';

  let open = $state(null);      // expanded lesson
  let menu = $state(null);      // lesson with "…" menu open
  let editing = $state(null);   // lesson in "remove words" mode
  let addTo = $state(null);     // Add words sheet
  let form = $state({ id: null, title: '', zh: '' }); // new lesson / rename
  let formOpen = $state(false);


  const openForm = (l = null) => { form = { id: l?.id ?? null, title: l?.title ?? '', zh: l?.zh ?? '' }; formOpen = true; };

  function saveForm() {
    if (form.id) updateLesson(form.id, { title: form.title.trim() || 'Lesson', zh: form.zh.trim() });
    else { const id = addLesson(form.title, form.zh); open = id; addTo = id; }
    formOpen = false;
  }
  function remove(l) {
    if (confirm(`Delete lesson “${l.title}”? Word progress is kept.`)) deleteLesson(l.id);
    menu = null;
  }
</script>

<Today />

<section class="top">
  <button class="btn big" onclick={() => startPractice()}>QUICK START</button>
  <button class="btn big ghost" onclick={() => (app.modes = true)}>CUSTOM SESSION</button>
</section>

<div class="section-head">
  <h2>Lessons</h2>
  <button class="icon-btn" aria-label="New lesson" onclick={() => openForm()}><Icon name="plus" size={22} /></button>
</div>

{#each activeLessons() as l, i (l.id)}
  {@const p = lessonScore(l.words, db.progress)}
  <article class="card lesson">
    <button class="head" onclick={() => (open = open === l.id ? null : l.id)} aria-expanded={open === l.id}>
      <div class="titles">
        <span class="no">{String(i + 1).padStart(2, '0')}</span>
        <h3>{l.title} <span class="zh muted">{l.zh}</span></h3>
        {#if p === 1}<span class="seal small-seal">精</span>{:else}<span class="pct">{Math.floor(p * 100)}%</span>{/if}
      </div>
      <div class="bar"><i class:holo={p === 1} style:width="{Math.max(p * 100, 2)}%"></i></div>
    </button>

    {#if open !== l.id}
      <div class="chips">
        {#each l.words as id (id)}
          {@const w = W(id)}
          {#if w}
            {@const wp = db.progress[id]}
            <button class="wchip" class:mastered-box={isMastered(wp)} class:rusty={isMastered(wp) && isRusty(wp)} onclick={() => (app.word = id)}>
              <Hanzi h={w.h} p={w.p} /><Elements {wp} />
            </button>
          {/if}
        {:else}
          <span class="muted small">No words yet.</span>
        {/each}
      </div>
    {:else}
      <div transition:slide={{ duration: MOTION.base }}>
        <ul class="rows">
          {#each l.words as id (id)}
            {@const w = W(id)}
            {#if w}
              {@const wp = db.progress[id]}
              <li>
                <button class="row" class:mastered-box={isMastered(wp)} class:rusty={isMastered(wp) && isRusty(wp)} onclick={() => (app.word = id)}>
                  <span class="rh"><Hanzi h={w.h} p={w.p} /></span>
                  <span class="rm">{w.m[0]}</span>
                  <Elements {wp} />
                </button>
                {#if editing === l.id}<button class="icon-btn x" aria-label="Remove {w.h}" onclick={() => removeWord(l.id, id)}><Icon name="close" size={18} /></button>{/if}
              </li>
            {/if}
          {/each}
        </ul>
        <div class="actions">
          <button class="btn" disabled={!l.words.length} onclick={() => startPractice({ words: l.words, title: l.title })}>PRACTICE THIS LESSON</button>
          <button class="btn ghost" onclick={() => (addTo = l.id)}>+ Add words</button>
          <button class="icon-btn" aria-label="More" onclick={() => (menu = menu === l.id ? null : l.id)}><Icon name="more" size={22} /></button>
        </div>
        {#if editing === l.id}<button class="chip done" onclick={() => (editing = null)}>Done editing</button>{/if}
        {#if menu === l.id}
          <div class="menu" transition:slide={{ duration: MOTION.fast }}>
            <button onclick={() => { openForm(l); menu = null; }}>Rename</button>
            <button onclick={() => { editing = l.id; menu = null; }}>Remove words</button>
            <button class="danger" onclick={() => remove(l)}>Delete lesson</button>
          </div>
        {/if}
      </div>
    {/if}
  </article>
{/each}

<button class="new-lesson" onclick={() => openForm()}>+ New lesson</button>

<Sheet open={formOpen} onclose={() => (formOpen = false)} title={form.id ? 'Rename lesson' : 'New lesson'}>
  <form class="form" onsubmit={(e) => { e.preventDefault(); saveForm(); }}>
      <input class="field" bind:value={form.title} placeholder="Name (e.g. Travel)" />
      <input class="field zh" bind:value={form.zh} placeholder="中文 (optional)" />
      <button class="btn big" type="submit">{form.id ? 'Save' : 'Create & add words'}</button>
  </form>
</Sheet>

<Sheet open={!!addTo} onclose={() => (addTo = null)} title="Add words">
  {#if addTo}<AddWords lessonId={addTo} />{/if}
</Sheet>

<style>
  .top { display: flex; flex-direction: column; gap: 10px; margin: 0 0 24px; }
  .section-head { display: flex; align-items: center; justify-content: space-between; margin: 0 0 8px; }
  .lesson { margin-bottom: 12px; overflow: hidden; }
  .head { width: 100%; text-align: left; padding: 16px 16px 10px; display: flex; flex-direction: column; gap: 10px; }
  .titles { display: flex; align-items: baseline; gap: 10px; }
  .no { font-size: 0.72rem; font-weight: 600; letter-spacing: 0.06em; color: var(--platinum); font-variant-numeric: tabular-nums; }
  h3 { flex: 1; font-size: 1.1rem; margin: 0; }
  .pct { font-size: 0.85rem; font-weight: 600; color: var(--ink-2); font-variant-numeric: tabular-nums; }
  .small-seal { align-self: center; }
  h3 .zh { font-weight: 400; margin-left: 4px; }
  .small-seal { width: 26px; height: 26px; font-size: 0.95rem; transform: rotate(-6deg); }
  .bar { height: 4px; border-radius: 4px; background: var(--surface-2); overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--ink); border-radius: 4px; transition: width var(--t-fill) var(--ease-back); }
  .chips { display: flex; gap: 6px; overflow-x: auto; padding: 0 16px 16px; scrollbar-width: none; }
  .wchip { flex: none; display: flex; flex-direction: column; align-items: center; padding: 2px 10px 8px; border-radius: 12px; background: var(--bg); font-size: 1.25rem; }
  .wchip { border: 1.5px solid transparent; }
  .rows { list-style: none; margin: 0; padding: 0 8px; }
  .rows li { display: flex; align-items: center; border-top: 1px solid var(--line); }
  .row { flex: 1; display: flex; align-items: center; gap: 12px; padding: 6px 8px; margin: 3px 0; border: 1.5px solid transparent; border-radius: 12px; text-align: left; }
  .row.mastered-box .rm { color: var(--on-holo-2); }
  .rh { font-size: 1.35rem; min-width: 64px; }
  .rm { flex: 1; color: var(--ink-2); font-size: 0.9rem; }
  .x { color: var(--err); }
  .actions { display: flex; gap: 8px; padding: 12px 16px 16px; flex-wrap: wrap; align-items: center; }
  .actions .btn { flex: 1; min-width: 140px; font-size: 0.85rem; }
  .done { margin: 0 16px 12px; }
  .menu { display: flex; flex-direction: column; margin: 0 16px 16px; border-radius: var(--r-sm); background: var(--bg); }
  .menu button { padding: 12px 16px; text-align: left; border-top: 1px solid var(--line); }
  .menu button:first-child { border-top: 0; }
  .danger { color: var(--err); }
  .new-lesson { width: 100%; padding: 22px; border-radius: var(--r); border: 1.5px dashed var(--platinum); color: var(--ink-2); font-weight: 600; }
  .form { display: flex; flex-direction: column; gap: 10px; }
  .small { font-size: 0.85rem; }
</style>
