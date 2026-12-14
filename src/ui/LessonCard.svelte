<script>
  import { MOTION } from '../styles/motion.js';
  import { slide } from 'svelte/transition';
  import Icon from './Icon.svelte';
  import Hanzi from './Hanzi.svelte';
  import Elements from './Elements.svelte';
  import { db, deleteLesson, removeWord } from '../lib/store.svelte.js';
  import { app, W, startPractice } from '../lib/app.svelte.js';
  import { isMastered, isRusty } from '../lib/quiz.js';
  import { lessonScore, today } from '../lib/stats.js';
  import { LESSON_LIST } from '../lib/lessons.js';
  import { hold } from '../lib/press.js';
  /**
   * One lesson on the home screen (koncepcja §6.2). Three levels: collapsed (title + bar),
   * expanded (word chips), details (word rows + actions). Hold to start reordering.
   */
  let { lesson: l, active = false, expanded = false, onrename, onaddwords, onreorder } = $props();

  let level = $state(expanded ? 1 : 0); // 0 collapsed · 1 chips · 2 details
  let menu = $state(false);
  let editing = $state(false);
  const p = $derived(lessonScore(l.words, db.progress));
  const t = $derived(today(l.words, db)); // { due, fresh } for the footer line
  const review = () => startPractice({ words: l.words, title: l.title });
  const tapHead = () => (level = level === 1 ? 2 : 1);
  const toggle = () => (level = level ? 0 : 1);
  function remove() {
    if (confirm(`Delete lesson “${l.title}”? Word progress is kept.`)) deleteLesson(l.id);
    menu = false;
  }
</script>

{#snippet chip(id, row)}
  {@const w = W(id)}
  {#if w}
    {@const wp = db.progress[id]}
    <button class={row ? 'row' : 'wchip'} class:mastered-box={isMastered(wp)} class:rusty={isMastered(wp) && isRusty(wp)} onclick={() => (app.word = id)}>
      {#if row}<span class="rh"><Hanzi h={w.h} p={w.p} /></span><span class="rm">{w.m[0]}</span>{:else}<Hanzi h={w.h} p={w.p} />{/if}
      <Elements {wp} />
    </button>
  {/if}
{/snippet}

<article class="card lesson" class:active use:hold={{ ms: LESSON_LIST.holdMs, onhold: onreorder }}>
  <div class="top">
    <button class="head" onclick={tapHead} aria-expanded={level === 2}>
      <div class="titles">
        {#if active}<span class="star" title="Active lesson"><Icon name="star-on" size={16} label="Active lesson" /></span>{/if}
        <h3>{l.title} <span class="zh muted">{l.zh}</span></h3>
        {#if p === 1}<span class="seal small-seal">精</span>{:else}<span class="pct">{Math.floor(p * 100)}%</span>{/if}
      </div>
      <div class="bar"><i class:holo={p === 1} style:width="{Math.max(p * 100, 2)}%"></i></div>
    </button>
    <button class="icon-btn fold" class:up={level > 0} aria-label={level ? 'Collapse' : 'Expand'} onclick={toggle}><Icon name="chevron" size={20} /></button>
  </div>

  {#if level === 1}
    <div class="chips" transition:slide={{ duration: MOTION.base }}>
      {#each l.words as id (id)}{@render chip(id, false)}{:else}<span class="muted small">No words yet.</span>{/each}
    </div>
    {#if l.words.length}
      <div class="foot" transition:slide={{ duration: MOTION.base }}>
        <span class="meta">{l.words.length} words{#if t.due} · <b>{t.due} to review</b>{:else if t.fresh} · {t.fresh} new{/if}</span>
        <button class="review" onclick={review}>Review lesson <Icon name="play" size={12} /></button>
      </div>
    {/if}
  {:else if level === 2}
    <div transition:slide={{ duration: MOTION.base }}>
      <ul class="rows">
        {#each l.words as id (id)}
          <li>
            {@render chip(id, true)}
            {#if editing}<button class="icon-btn x" aria-label="Remove {W(id)?.h}" onclick={() => removeWord(l.id, id)}><Icon name="close" size={18} /></button>{/if}
          </li>
        {/each}
      </ul>
      <div class="actions">
        <button class="btn" disabled={!l.words.length} onclick={review}>REVIEW THIS LESSON</button>
        <button class="btn ghost" onclick={() => onaddwords(l.id)}>+ Add words</button>
        <button class="icon-btn" aria-label="More" onclick={() => (menu = !menu)}><Icon name="more" size={22} /></button>
      </div>
      {#if editing}<button class="chip done" onclick={() => (editing = false)}>Done editing</button>{/if}
      {#if menu}
        <div class="menu" transition:slide={{ duration: MOTION.fast }}>
          <button onclick={() => { onrename(l); menu = false; }}>Rename</button>
          <button onclick={() => { editing = true; menu = false; }}>Remove words</button>
          <button onclick={() => { onreorder(); menu = false; }}>Reorder lessons</button>
          <button class="danger" onclick={remove}>Delete lesson</button>
        </div>
      {/if}
    </div>
  {/if}
</article>

<style>
  .lesson { position: relative; margin-bottom: 12px; overflow: hidden; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
  /* Hold feedback: the card sinks a little and a line fills along the bottom while the finger stays down */
  .lesson { transition: transform var(--t-fast); }
  .lesson::after { content: ''; position: absolute; left: 0; bottom: 0; height: 2px; width: 0; background: var(--seal); }
  .lesson:global(.holding) { transform: scale(0.985); transition: transform var(--hold) linear; }
  .lesson:global(.holding)::after { width: 100%; transition: width var(--hold) linear; }
  .top { display: flex; align-items: flex-start; }
  .head { flex: 1; min-width: 0; text-align: left; padding: 16px 4px 12px 16px; display: flex; flex-direction: column; gap: 10px; }
  .fold { margin: 6px 6px 0 0; color: var(--ink-2); transition: transform var(--t-base); }
  .fold.up { transform: rotate(180deg); }
  .titles { display: flex; align-items: baseline; gap: 10px; }
  .star { align-self: center; color: var(--seal); margin-right: -4px; }
  h3 { flex: 1; min-width: 0; font-size: 1.1rem; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  h3 .zh { font-weight: 400; margin-left: 4px; }
  .pct { font-size: 0.85rem; font-weight: 600; color: var(--ink-2); font-variant-numeric: tabular-nums; }
  .small-seal { align-self: center; width: 26px; height: 26px; font-size: 0.95rem; transform: rotate(-6deg); }
  .bar { height: 4px; border-radius: var(--pill); background: var(--surface-2); overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--ink); border-radius: var(--pill); transition: width var(--t-fill) var(--ease-back); }
  .chips { display: flex; gap: 6px; overflow-x: auto; padding: 0 16px 14px; scrollbar-width: none; overscroll-behavior-x: contain; }
  /* Footer of the expanded card: what waits here + a quiet way to review just this lesson */
  .foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 16px; padding: 10px 0 14px; border-top: 1px solid var(--line); }
  .meta { font-size: 0.8rem; color: var(--ink-2); }
  .meta b { color: var(--ink); font-weight: 600; }
  .review {
    display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px 8px 16px; border-radius: var(--pill);
    background: var(--accent); color: var(--on-accent); font-size: 0.74rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
  }
  .chips :global(.wchip) { flex: none; display: flex; flex-direction: column; align-items: center; padding: 2px 10px 8px; border-radius: var(--r-md); background: var(--bg); font-size: 1.25rem; border: 1.5px solid transparent; }
  .rows { list-style: none; margin: 0; padding: 0 8px; }
  .rows li { display: flex; align-items: center; border-top: 1px solid var(--line); }
  .rows :global(.row) { flex: 1; display: flex; align-items: center; gap: 12px; padding: 6px 8px; margin: 3px 0; border: 1.5px solid transparent; border-radius: var(--r-md); text-align: left; }
  .rows :global(.row.mastered-box .rm) { color: var(--on-holo-2); }
  .rows :global(.rh) { font-size: 1.35rem; min-width: 64px; }
  .rows :global(.rm) { flex: 1; color: var(--ink-2); font-size: 0.9rem; }
  .x { color: var(--err); }
  .actions { display: flex; gap: 8px; padding: 12px 16px 16px; flex-wrap: wrap; align-items: center; }
  .actions .btn { flex: 1; min-width: 140px; font-size: 0.85rem; }
  .done { margin: 0 16px 12px; }
  .menu { display: flex; flex-direction: column; margin: 0 16px 16px; border-radius: var(--r-sm); background: var(--bg); }
  .menu button { padding: 12px 16px; text-align: left; border-top: 1px solid var(--line); }
  .menu button:first-child { border-top: 0; }
  .danger { color: var(--err); }
  .small { font-size: 0.85rem; }
</style>
