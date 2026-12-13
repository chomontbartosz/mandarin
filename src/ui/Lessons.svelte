<script>
  import { slide } from 'svelte/transition';
  import { MOTION } from '../styles/motion.js';
  import Icon from './Icon.svelte';
  import { db, orderedLessons, addLesson, updateLesson, saveLayout } from '../lib/store.svelte.js';
  import { app, startPractice } from '../lib/app.svelte.js';
  import { activeLesson, splitList } from '../lib/lessons.js';
  import Sheet from './Sheet.svelte';
  import AddWords from './AddWords.svelte';
  import Today from './Today.svelte';
  import LessonCard from './LessonCard.svelte';
  import LessonReorder from './LessonReorder.svelte';
  /**
   * Home screen (koncepcja §6.2): greeting, start buttons, lessons. The active lesson is expanded on top,
   * a few more are collapsed under it, the rest wait behind "Show all". Hold a lesson to reorder.
   */

  const ordered = $derived(orderedLessons());
  const active = $derived(activeLesson(ordered, db.layout));
  const list = $derived(splitList(ordered, active?.id));

  let showAll = $state(false);
  let reorder = $state(false);
  let addTo = $state(null); // Add words sheet
  let form = $state({ id: null, title: '', zh: '' }); // new lesson / rename
  let formOpen = $state(false);

  const openForm = (l = null) => { form = { id: l?.id ?? null, title: l?.title ?? '', zh: l?.zh ?? '' }; formOpen = true; };
  function saveForm() {
    if (form.id) updateLesson(form.id, { title: form.title.trim() || 'Lesson', zh: form.zh.trim() });
    else addTo = addLesson(form.title, form.zh);
    formOpen = false;
  }
  function startReorder() { reorder = true; scrollTo({ top: 0 }); }
  function save(order, activeId) { saveLayout(order, activeId); reorder = false; scrollTo({ top: 0 }); }
</script>

{#if reorder}
  <LessonReorder lessons={ordered} activeId={active?.id} onsave={save} oncancel={() => (reorder = false)} />
{:else}
  <Today />

  <section class="top">
    <button class="btn big" onclick={() => startPractice()}>QUICK START</button>
    <button class="btn big ghost" onclick={() => (app.modes = true)}>CUSTOM SESSION</button>
  </section>

  <div class="section-head">
    <h2>Lessons</h2>
    <button class="icon-btn" aria-label="New lesson" onclick={() => openForm()}><Icon name="plus" size={22} /></button>
  </div>

  {#snippet card(l, expanded)}
    <LessonCard lesson={l} active={l.id === active?.id} {expanded} onrename={openForm} onaddwords={(id) => (addTo = id)} onreorder={startReorder} />
  {/snippet}

  {#if list.active}{#key list.active.id}{@render card(list.active, true)}{/key}{/if}
  {#each list.shown as l (l.id)}{@render card(l, false)}{/each}
  {#if list.hidden.length}
    {#if showAll}
      <div transition:slide={{ duration: MOTION.base }}>
        {#each list.hidden as l (l.id)}{@render card(l, false)}{/each}
      </div>
    {/if}
    <button class="more" onclick={() => (showAll = !showAll)}>
      {showAll ? 'Show less' : `Show all lessons (${list.hidden.length} more)`}
      <span class:up={showAll}><Icon name="chevron" size={18} /></span>
    </button>
  {/if}
  {#if ordered.length > 1}<p class="hint muted">Press and hold a lesson to reorder or choose the active one.</p>{/if}

  <button class="new-lesson" onclick={() => openForm()}>+ New lesson</button>
{/if}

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
  .more { width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 12px; margin: 0 0 4px; color: var(--ink-2); font-weight: 600; font-size: 0.9rem; }
  .more span { transition: transform var(--t-base); }
  .more span.up { transform: rotate(180deg); }
  .hint { text-align: center; font-size: 0.78rem; margin: 4px 0 16px; }
  .new-lesson { width: 100%; padding: 22px; border-radius: var(--r); border: 1.5px dashed var(--platinum); color: var(--ink-2); font-weight: 600; }
  .form { display: flex; flex-direction: column; gap: 10px; }
</style>
