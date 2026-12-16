<script>
  import { MOTION } from '../styles/motion.js';
  import { W } from '../lib/app.svelte.js';
  import { SKILL } from '../lib/quiz.js';
  import { feel, reducedMotion } from '../lib/fx.js';
  import { cheer, unlockedLine } from '../lib/messages.js';
  /**
   * End-of-session reveal, screen 1 (koncepcja §12.2): the elements unlocked in this session pop onto a light
   * stage, grouped by element ("Fire ×2"): up to 3 fanned out, 4–5 in a grid. First tap finishes the animation, the next one moves on.
   */
  let { step, t = 0, onnext } = $props();
  const FAN_MAX = 3;
  const WORDS_SHOWN = 2; // more words → "+N" (the summary tile lists them too)

  const k = $derived(step.groups.length);
  const grid = $derived(k > FAN_MAX); // up to 3 cards fan out, 4–5 sit in a grid so every card stays readable
  const place = (j) => {
    if (grid) return 'none';
    const d = j - (k - 1) / 2, spread = Math.min(100, innerWidth / 2 - 76); // outer cards stay on narrow phones
    return `translate(${d * spread}px, ${d * d * 6}px) rotate(${d * 7}deg)`;
  };
  // the middle card lands last and on top, the outer ones first
  const order = $derived(step.groups.map((_, j) => j).sort((a, b) => Math.abs(b - (k - 1) / 2) - Math.abs(a - (k - 1) / 2)));
  const delayOf = (j) => MOTION.base + order.indexOf(j) * MOTION.reveal;

  let settled = $state(false);
  let cards = [];
  $effect(() => {
    if (reducedMotion()) { feel.unlock(); settled = true; return; }
    const timers = step.groups.map((_, j) => setTimeout(() => feel.unlock(cards[j]), delayOf(j) + MOTION.fast));
    const done = setTimeout(() => (settled = true), delayOf(order.at(-1) ?? 0) + MOTION.slow);
    return () => { timers.forEach(clearTimeout); clearTimeout(done); };
  });
  const tap = () => (settled ? onnext() : (settled = true));
</script>

<div class="stage" class:settled onclick={tap} role="presentation">
  <p class="kicker">Unlocked</p>
  <h2 class="accent">Elements</h2>
  <p class="sub">{unlockedLine(step.n)}</p>

  <div class="fan" class:grid>
    {#each step.groups as g, j}
      {@const sk = SKILL[g.skill]}
      <div
        class="card holo"
        bind:this={cards[j]}
        style="--at: {place(j)}; --holo-bg: var(--{sk.el}); --c: var(--{sk.el}-c); z-index: {10 - Math.abs(j - (k - 1) / 2) * 2}; animation-delay: {delayOf(j)}ms"
      >
        <span class="el zh-display">{sk.zh}</span>
        <b>{sk.elName}{#if g.words.length > 1}<span class="x">&nbsp;×{g.words.length}</span>{/if}</b>
        <small>{sk.name}</small>
        <span class="words zh">{#each g.words.slice(0, WORDS_SHOWN) as id, n}{n ? ' · ' : ''}<span class="w">{W(id)?.h}</span>{/each}{#if g.words.length > WORDS_SHOWN}<span class="w">&nbsp;+{g.words.length - WORDS_SHOWN}</span>{/if}</span>
      </div>
    {/each}
  </div>

  <p class="cheer">{cheer('elements', t)}</p>
  <button class="btn big" onclick={(e) => { e.stopPropagation(); onnext(); }}>Continue</button>
</div>

<style>
  .stage {
    position: fixed; inset: 0; z-index: 30; background: var(--stage-day); color: var(--ink); text-align: center;
    display: flex; flex-direction: column; align-items: center; overflow-y: auto; /* short phones scroll, nothing is cut */
    padding: calc(env(safe-area-inset-top) + clamp(28px, 7vh, 56px)) 24px calc(env(safe-area-inset-bottom) + 24px);
  }
  .kicker { margin: 0; font-size: 0.74rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--ink-2); animation: rise-in var(--t-slow) both; }
  h2 { margin: 6px 0 4px; font-size: 2.4rem; animation: rise-in var(--t-slow) both; }
  .sub { margin: 0; color: var(--ink-2); animation: rise-in var(--t-slow) both; }
  .fan { position: relative; flex: none; width: 100%; max-width: 360px; height: 230px; margin: auto 0; }
  .grid { height: auto; padding: 20px 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  .grid .card { position: relative; left: auto; top: auto; margin: 0; width: min(96px, calc((100vw - 68px) / 3)); height: 140px; }
  .card {
    position: absolute; left: 50%; top: 24px; width: 112px; height: 158px; margin-left: -56px; padding: 14px 6px 12px;
    border-radius: var(--r-lg); --holo-dodge: 0; color: var(--on-gem); transform: var(--at);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    text-shadow: 0 1px 2px color-mix(in oklab, var(--c) 50%, var(--gem-ink));
    box-shadow: 0 14px 34px color-mix(in srgb, var(--c) 34%, transparent), inset 0 0 0 1px color-mix(in oklab, var(--c) 60%, var(--gem-ink));
    animation: card-pop var(--t-slow) var(--ease-back) both;
  }
  .settled .card { animation: none; }
  .el { font-size: 2.6rem; line-height: 1.1; font-weight: 700; }
  b { font-size: 0.95rem; letter-spacing: 0.02em; }
  .x { font-weight: 800; }
  small { font-size: 0.64rem; text-transform: uppercase; letter-spacing: 0.1em; opacity: 0.9; }
  .words { margin-top: 6px; font-size: 0.85rem; opacity: 0.95; line-height: 1.35; }
  .w { white-space: nowrap; } /* a word never breaks between its characters */
  .cheer { margin: 0 0 18px; font-size: 0.9rem; color: var(--ink-2); }
  .btn { max-width: 420px; flex: none; }
</style>
