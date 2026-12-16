<script>
  import { MOTION } from '../styles/motion.js';
  import { scale } from 'svelte/transition';
  import { W } from '../lib/app.svelte.js';
  import { SKILL } from '../lib/quiz.js';
  import { holoTrack } from '../lib/fx.js';
  import Hanzi from './Hanzi.svelte';
  import { db } from '../lib/store.svelte.js';
  import { XP, dayXP, dayKey } from '../lib/game.js';
  /** End of session: score, XP, unlocked elements, mastered words, words to review. */
  let { result, unlocks = [], mastered = [], onagain, ondone } = $props();
  const earned = $derived(result.ok * XP.ok + unlocks.length * XP.unlocks + mastered.length * XP.mastered);
  const goal = $derived(db.settings.goal);
  const todayXP = $derived(dayXP(db.days[dayKey(Date.now())]));
</script>

<div class="sum">
  <p class="accent title">{result.ok >= result.n * 0.8 ? 'Well done' : result.ok >= result.n * 0.5 ? 'Good effort' : 'Keep going'}</p>
  <p class="score"><b>{result.ok}</b><span class="muted"> / {result.n}</span></p>
  <p class="xp"><b>+{earned} XP</b> <span class="muted">· today {todayXP} / {goal}</span></p>
  <div class="goalbar" class:holo={todayXP >= goal}><i style="width: {Math.min(100, (100 * todayXP) / goal)}%"></i></div>

  {#if unlocks.length}
    <h3>Unlocked</h3>
    <div class="grid">
      {#each unlocks as u, i}
        {@const sk = SKILL[u.skill]}
        {@const w = W(u.w)}
        <div class="unlock holo gem" style="--holo-bg: var(--{sk.el}); --c: var(--{sk.el}-c)" use:holoTrack in:scale={{ delay: MOTION.stagger * i, start: 0.6, duration: MOTION.slow }}>
          <span class="zh-display el">{sk.zh}</span>
          <Hanzi h={w.h} p={w.p} always />
          <small>{sk.name}</small>
        </div>
      {/each}
    </div>
  {/if}

  {#if mastered.length}
    <h3>Mastered <span class="seal mini">精</span></h3>
    <div class="grid">
      {#each mastered as id}
        {@const w = W(id)}
        <div class="unlock holo" use:holoTrack><Hanzi h={w.h} p={w.p} always /></div>
      {/each}
    </div>
  {/if}

  {#if result.review.length}
    <h3>To review</h3>
    <ul>
      {#each result.review as id}
        {@const w = W(id)}
        <li><span class="h"><Hanzi h={w.h} p={w.p} always /></span><span class="muted">{w.m[0]}</span></li>
      {/each}
    </ul>
  {/if}

  <div class="actions">
    {#if result.review.length}<button class="btn ghost" onclick={() => onagain(result.review)}>Practice these</button>{/if}
    <button class="btn" onclick={ondone}>Done</button>
  </div>
</div>

<style>
  .sum { text-align: center; }
  .title { font-size: 2.2rem; margin: 20px 0 0; }
  .score { font-size: 3.4rem; margin: 0 0 16px; font-variant-numeric: tabular-nums; }
  .score span { font-size: 1.6rem; }
  .xp { margin: -8px 0 8px; font-size: 1rem; }
  .goalbar { height: 6px; border-radius: var(--pill); background: var(--line); overflow: hidden; max-width: 220px; margin: 0 auto 20px; }
  .goalbar i { display: block; height: 100%; background: var(--ink); border-radius: var(--pill); transition: width var(--t-fill); }
  .goalbar.holo i { background: transparent; }
  h3 { margin: 22px 0 10px; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); display: flex; justify-content: center; align-items: center; gap: 8px; }
  .mini { width: 22px; height: 22px; font-size: 0.8rem; }
  .grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  .unlock { width: 104px; padding: 10px 6px; border-radius: var(--r); color: var(--on-holo); display: flex; flex-direction: column; align-items: center; font-size: 1.4rem; }
  .unlock :global(rt) { color: var(--on-holo-2); }
  /* Element unlock: the element's gem gradient, white text (koncepcja §11) */
  .unlock.gem { --holo-dodge: 0; color: var(--on-gem); text-shadow: 0 1px 2px color-mix(in oklab, var(--c) 50%, var(--gem-ink));
    box-shadow: 0 8px 20px color-mix(in srgb, var(--c) 28%, transparent), inset 0 0 0 1px color-mix(in oklab, var(--c) 60%, var(--gem-ink)); }
  .unlock.gem :global(rt) { color: var(--on-gem); opacity: 0.9; }
  .unlock.gem .el { opacity: 0.95; }
  .el { font-size: 0.9rem; opacity: 0.7; }
  small { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em; }
  ul { list-style: none; padding: 0; margin: 0; text-align: left; }
  li { display: flex; align-items: center; gap: 14px; padding: 4px 8px; border-top: 1px solid var(--line); }
  .h { font-size: 1.4rem; min-width: 70px; }
  .actions { display: flex; gap: 10px; justify-content: center; margin-top: 28px; }
  .actions .btn { flex: 1; max-width: 220px; }
</style>
