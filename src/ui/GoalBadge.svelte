<script>
  import { db } from '../lib/store.svelte.js';
  import { app } from '../lib/app.svelte.js';
  import { dayXP, dayKey } from '../lib/game.js';
  import { holoTrack } from '../lib/fx.js';
  /** Daily-goal badge: a gem that fills with iridescent colour as today's XP grows and turns fully holo at the goal. Tap → Progress (koncepcja §12.1). */
  let { size = 30, big = false } = $props();

  const goal = $derived(db.settings.goal);
  const xp = $derived(dayXP(db.days[dayKey(Date.now())]));
  const done = $derived(xp >= goal);
</script>

{#snippet gem()}
  <span class="badge" class:big class:done style="--s: {size}px; --p: {Math.min(1, xp / goal) * 100}%">
    <i class="gem" class:holo={done} use:holoTrack aria-hidden="true"></i>
    {#if big}<span class="num"><b>{xp}</b><small>/ {goal} XP</small></span>{/if}
  </span>
{/snippet}

{#if big}
  {@render gem()}
{:else}
  <button class="goal" onclick={() => (app.progress = true)} aria-label="Today {xp} of {goal} XP. Open progress">{@render gem()}</button>
{/if}

<style>
  .goal { display: inline-grid; place-items: center; min-width: 44px; min-height: 44px; border-radius: var(--pill); }
  .badge { position: relative; display: inline-grid; place-items: center; width: var(--s); height: var(--s); }
  /* A square turned 45° whose diagonal equals the badge size; the ink rises from the bottom vertex. */
  .gem {
    position: absolute; width: calc(var(--s) * 0.68); aspect-ratio: 1; transform: rotate(45deg);
    border-radius: calc(var(--s) * 0.09); border: 1px solid color-mix(in srgb, var(--ink) 55%, transparent);
  }
  /* the rising part: the iridescent gradient, cut at today's share of the goal */
  .gem::before {
    content: ''; position: absolute; inset: 0; border-radius: inherit; background: var(--iri-strong);
    -webkit-mask-image: linear-gradient(-45deg, black var(--p), transparent var(--p)); mask-image: linear-gradient(-45deg, black var(--p), transparent var(--p));
  }
  .gem.holo::before { display: none; }
  .big .gem { border-width: 1.25px; }
  .big .gem::before { opacity: 0.55; }
  .gem.holo { border-color: transparent; }
  .num { position: relative; display: flex; flex-direction: column; align-items: center; line-height: 1.1; }
  .num b { font-size: 1.7rem; font-variant-numeric: tabular-nums; }
  .num small { font-size: 0.72rem; color: var(--ink-2); }
  .done .num, .done .num small { color: var(--on-holo); }
</style>
