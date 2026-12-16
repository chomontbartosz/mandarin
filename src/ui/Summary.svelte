<script>
  import { MOTION } from '../styles/motion.js';
  import { W } from '../lib/app.svelte.js';
  import { SKILL } from '../lib/quiz.js';
  import { verdict, badgesWon } from '../lib/messages.js';
  import { db } from '../lib/store.svelte.js';
  import { XP, dayXP, dayKey, goalStreak } from '../lib/game.js';
  import Hanzi from './Hanzi.svelte';
  import Diamonds from './Diamonds.svelte';
  import BadgeIcon from './BadgeIcon.svelte';
  /**
   * End of session (koncepcja §12.2): score ring with a verdict, XP and the daily goal, daily badges collected,
   * then a short recap of what the reveal screens celebrated (tap one to see it again) and the words to review.
   * steps = revealSteps() from rewards.js; badges = daily badge skill ids collected in this session.
   */
  let { result, steps = [], badges = [], t = 0, onreopen, onagain, ondone } = $props();

  const elIdx = $derived(steps.findIndex((s) => s.kind === 'elements'));
  const groups = $derived(steps[elIdx]?.groups ?? []);
  const unlockN = $derived(steps[elIdx]?.n ?? 0);
  const masteries = $derived(steps.map((s, i) => ({ ...s, at: i })).filter((s) => s.kind === 'mastery'));
  const v = $derived(verdict({ ok: result.ok, n: result.n, unlocks: unlockN, mastered: masteries.length, t }));
  const earned = $derived(result.ok * XP.ok + unlockN * XP.unlocks + masteries.length * XP.mastered);
  const goal = $derived(db.settings.goal);
  const todayXP = $derived(dayXP(db.days[dayKey(Date.now())]));
  const goalNow = $derived(todayXP >= goal && todayXP - earned < goal);
  const streak = $derived(goalStreak(db.days, goal).n);

  // the ring fills after the screen lands
  let fill = $state(0);
  $effect(() => { const id = setTimeout(() => (fill = result.n ? result.ok / result.n : 0), MOTION.base); return () => clearTimeout(id); });
  const words = (ids) => ids.slice(0, 3).map((id) => W(id)?.h).join(' · ') + (ids.length > 3 ? ` +${ids.length - 3}` : '');
</script>

<div class="sum">
  <div class="head">
    <div class="ring" class:full={result.ok === result.n} style="--score: {fill}">
      <b>{result.ok}<small>/{result.n}</small></b>
    </div>
    <div class="verdict"><h3>{v.title}</h3><p class="muted">{v.text}</p></div>
  </div>

  <div class="xp"><b>+{earned} XP</b><span class="muted">Today’s goal: {todayXP} / {goal}</span></div>
  <div class="goalbar" class:holo={todayXP >= goal}><i style="width: {Math.min(100, (100 * todayXP) / goal)}%"></i></div>
  {#if goalNow}<p class="goal">Daily goal reached{streak > 1 ? ` · ${streak}-day streak` : ''}</p>{/if}

  {#if badges.length}
    <div class="badges">
      {#each badges as id}<BadgeIcon el={SKILL[id].el} on size={24} />{/each}
      <span>{badgesWon(badges.map((id) => SKILL[id]))}</span>
    </div>
  {/if}

  {#if groups.length}
    <h4>Unlocked</h4>
    <div class="tiles">
      {#each groups as g}
        {@const sk = SKILL[g.skill]}
        <button class="tile" onclick={() => onreopen(elIdx)} aria-label="See the unlocked elements again">
          <span class="gem zh-display" style="--holo-bg: var(--{sk.el}); --c: var(--{sk.el}-c)">{sk.zh}</span>
          <span class="txt"><b>{sk.elName}{g.words.length > 1 ? ` ×${g.words.length}` : ''}</b><small>{sk.name} · <span class="zh">{words(g.words)}</span></small></span>
        </button>
      {/each}
    </div>
  {/if}

  {#if masteries.length}
    <h4>Mastered <span class="seal mini">精</span></h4>
    {#each masteries as m}
      {@const w = W(m.id)}
      <button class="mast mastered-box" onclick={() => onreopen(m.at)} aria-label="See {w.h} mastered again">
        <span class="zh-display h">{w.h}</span>
        <span class="txt"><b>{w.p}</b><small>{w.m[0]}</small><Diamonds size={9} /></span>
      </button>
    {/each}
  {/if}

  {#if result.review.length}
    <h4>To review</h4>
    <ul>
      {#each result.review as id}
        {@const w = W(id)}
        {@const n = result.misses?.[id] ?? 1}
        <li><span class="rh"><Hanzi h={w.h} p={w.p} always /></span><span class="muted">{w.m[0]}</span><span class="miss">{n} miss{n > 1 ? 'es' : ''}</span></li>
      {/each}
    </ul>
  {/if}

  <div class="actions">
    {#if result.review.length}<button class="btn ghost" onclick={() => onagain(result.review)}>Practice these</button>{/if}
    <button class="btn" onclick={ondone}>Done</button>
  </div>
</div>

<style>
  .sum { padding-top: 12px; animation: rise-in var(--t-slow) both; }
  .head { display: flex; align-items: center; gap: 18px; }
  .ring { --arc: var(--ink); position: relative; flex: none; width: 96px; height: 96px; display: grid; place-items: center; transition: --score var(--t-fill) var(--ease-back); }
  .ring.full { --arc: var(--ok); }
  /* the arc: a conic fill masked to a 7px ring; --score (motion.css) animates from 0 to the score */
  .ring::before {
    content: ''; position: absolute; inset: 0; border-radius: 50%;
    background: conic-gradient(var(--arc) calc(var(--score) * 1turn), var(--line) 0);
    mask: radial-gradient(farthest-side, transparent calc(100% - 7px), black calc(100% - 6px));
  }
  .ring b { position: relative; }
  .ring b { font-size: 1.7rem; font-variant-numeric: tabular-nums; }
  .ring small { font-size: 0.9rem; color: var(--ink-2); font-weight: 500; }
  h3 { margin: 0 0 4px; font-size: 1.35rem; }
  .verdict p { margin: 0; font-size: 0.92rem; line-height: 1.4; }
  .xp { display: flex; justify-content: space-between; align-items: baseline; margin: 22px 0 8px; }
  .goalbar { height: 6px; border-radius: var(--pill); background: var(--line); overflow: hidden; }
  .goalbar i { display: block; height: 100%; background: var(--ink); border-radius: var(--pill); transition: width var(--t-fill); }
  .goalbar.holo i { background: transparent; }
  .goal { margin: 10px 0 0; font-size: 0.9rem; font-weight: 600; }
  .badges { display: flex; align-items: center; gap: 2px; margin-top: 14px; font-size: 0.9rem; }
  .badges span { margin-left: 8px; }
  h4 { margin: 26px 0 10px; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.12em; color: var(--ink-2); display: flex; align-items: center; gap: 8px; }
  .mini { width: 20px; height: 20px; font-size: 0.75rem; }
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } /* minmax: long word lists can't widen a column */
  .tile, .mast { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 10px; border-radius: var(--r); text-align: left; background: var(--surface); box-shadow: var(--shadow); }
  .gem {
    flex: none; width: 36px; height: 36px; border-radius: var(--r-md); display: grid; place-items: center; font-size: 1.3rem;
    background: var(--holo-bg); color: var(--on-gem); text-shadow: 0 1px 2px color-mix(in oklab, var(--c) 50%, var(--gem-ink));
    box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--c) 60%, var(--gem-ink));
  }
  .txt { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .txt b { font-size: 0.95rem; white-space: nowrap; }
  .txt small { font-size: 0.78rem; color: var(--ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mast { width: 100%; }
  .mast + .mast { margin-top: 10px; }
  .mast .h { font-size: 1.8rem; min-width: 56px; text-align: center; }
  ul { list-style: none; padding: 0; margin: 0; }
  li { display: flex; align-items: center; gap: 14px; padding: 6px 4px; border-top: 1px solid var(--line); }
  .rh { font-size: 1.4rem; min-width: 64px; }
  .miss { margin-left: auto; font-size: 0.8rem; color: var(--err); white-space: nowrap; }
  .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 30px; }
  .actions .btn { flex: 1 1 auto; white-space: nowrap; } /* narrow phones: the buttons stack instead of breaking a label */
</style>
