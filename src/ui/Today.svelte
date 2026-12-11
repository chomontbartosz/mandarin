<script>
  import { db, libraryIds } from '../lib/store.svelte.js';
  import { app, setLast, startPractice } from '../lib/app.svelte.js';
  import { today, greeting, verdict } from '../lib/stats.js';
  import Notice from './Notice.svelte';
  /** Home header: greeting, invitation + progress line, one notice at a time (koncepcja §6.2). */
  const NUDGE = 'mandarin-banner'; // date the account nudge was last dismissed

  const now = Date.now();
  const hello = greeting(new Date().getHours());
  const t = $derived(today(libraryIds(), db, now));

  const invite = $derived(t.due ? `${t.due} word${t.due > 1 ? 's' : ''} waiting for review — tap Practice now.` : t.fresh ? 'Ready to learn? Tap Practice now or add a new lesson.' : 'All caught up — add a new lesson to keep growing.');
  const parts = $derived([
    t.fresh && `${t.fresh} new word${t.fresh > 1 ? 's' : ''} to learn`,
    `${t.learned} already learned`,
  ].filter(Boolean));

  const v = $derived(app.last ? verdict(app.last) : null);
  const MODE = { fix: 'Fix mistakes', recognize: 'Recognize' };

  const day = () => new Date().toLocaleDateString('sv');
  let nudgeOff = $state(localStorage.getItem(NUDGE) === day());
  const nudge = $derived(!app.account && !nudgeOff && Object.keys(db.days).length > 0);
  const closeNudge = () => { nudgeOff = true; localStorage.setItem(NUDGE, day()); };
</script>

<section class="today">
  <h1 class="accent">{hello}</h1>
  <p class="invite">{invite}</p>
  <p class="line">{parts.join(' · ')}</p>
</section>

{#if app.last && v}
  <Notice eyebrow="Last session" title="{v.title} · {app.last.ok} / {app.last.n} correct" text={v.text} onclose={() => setLast(null)}>
    {#if v.action}<button class="chip on" onclick={() => { setLast(null); startPractice({ mode: v.action }); }}>{MODE[v.action]}</button>{/if}
  </Notice>
{:else if nudge}
  <Notice text="Create an account to save your progress across devices." onclose={closeNudge}>
    <button class="chip on" onclick={() => (app.settings = true)}>Create account</button>
  </Notice>
{/if}

<style>
  .today { margin: 4px 2px 14px; }
  h1 { margin: 0; font-size: 1.55rem; line-height: 1.2; }
  .invite { margin: 4px 0 0; font-size: 0.95rem; }
  .line { margin: 2px 0 0; font-size: 0.85rem; color: var(--ink-2); }
</style>
