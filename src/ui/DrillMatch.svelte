<script>
  import { onDestroy } from 'svelte';
  import { play } from '../lib/audio.js';
  import Hanzi from './Hanzi.svelte';
  /** Match pairs: tap a hanzi, then its meaning (or the other way round). */
  let { round, onresult, ondone } = $props();

  let sel = $state(null);            // { side: 'l' | 'r', w }
  let matched = $state(new Set());   // hanzi
  let bad = $state(null);            // hanzi pair flashing red
  let sec = $state(0);
  const t = setInterval(() => sec++, 1000);
  onDestroy(() => clearInterval(t));

  function tap(side, w) {
    if (matched.has(w.h)) return;
    if (side === 'l') play(w);
    if (!sel || sel.side === side) { sel = { side, w }; return; }
    const correct = sel.w.h === w.h;
    onresult(correct);
    if (correct) {
      matched = new Set([...matched, w.h]);
      if (matched.size === round.left.length) { clearInterval(t); setTimeout(ondone, 500); }
    } else {
      bad = [sel.w.h, w.h];
      setTimeout(() => (bad = null), 450);
    }
    sel = null;
  }
  const cls = (side, w) => ({ on: sel?.side === side && sel.w === w, done: matched.has(w.h), bad: bad?.includes(w.h) });
</script>

<p class="muted time">{sec}s</p>
<div class="cols">
  <div class="col">
    {#each round.left as w}
      <button class="card zh" class:on={cls('l', w).on} class:done={cls('l', w).done} class:bad={cls('l', w).bad} onclick={() => tap('l', w)}><Hanzi h={w.h} p={w.p} /></button>
    {/each}
  </div>
  <div class="col">
    {#each round.right as w}
      <button class="card en" class:on={cls('r', w).on} class:done={cls('r', w).done} class:bad={cls('r', w).bad} onclick={() => tap('r', w)}>{w.m[0]}</button>
    {/each}
  </div>
</div>

<style>
  .time { text-align: center; margin: 0 0 10px; font-variant-numeric: tabular-nums; }
  .cols { display: grid; grid-template-columns: 1fr 1.3fr; gap: 10px; max-width: 560px; margin: 0 auto; width: 100%; }
  .col { display: flex; flex-direction: column; gap: 10px; }
  .card { min-height: 64px; padding: 8px 10px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); color: var(--ink); transition: opacity 0.3s, transform 0.2s, box-shadow 0.2s; }
  .card.zh { font-size: 1.5rem; }
  .card.en { font-size: 0.9rem; line-height: 1.25; }
  .card.on { box-shadow: inset 0 0 0 2px var(--ink); transform: scale(1.02); }
  .card.done { opacity: 0.25; box-shadow: inset 0 0 0 2px var(--ok); pointer-events: none; }
  .card.bad { box-shadow: inset 0 0 0 2px var(--err); animation: shake 0.25s; }
  @keyframes shake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
</style>
