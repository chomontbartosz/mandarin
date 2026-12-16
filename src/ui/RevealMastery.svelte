<script>
  import { MOTION } from '../styles/motion.js';
  import { W } from '../lib/app.svelte.js';
  import { feel, holoTrack, reducedMotion } from '../lib/fx.js';
  import { cheer, masteredLine } from '../lib/messages.js';
  import Hanzi from './Hanzi.svelte';
  import Diamonds from './Diamonds.svelte';
  /**
   * End-of-session reveal, screen 2 (koncepcja §12.2): one mastered word at a time on the night stage — the
   * biggest reward, shown last. The iridescent card pops up, the 精 seal lands. First tap finishes the animation,
   * the next one moves on; with several words "Skip" jumps to the summary.
   */
  let { step, t = 0, onnext, onskip } = $props();
  const w = $derived(W(step.id));

  let settled = $state(false);
  $effect(() => {
    if (reducedMotion()) { feel.mastery(); settled = true; return; }
    const a = setTimeout(() => feel.mastery(), MOTION.base + MOTION.fast);
    const b = setTimeout(() => (settled = true), MOTION.base + MOTION.fill + MOTION.slow);
    return () => { clearTimeout(a); clearTimeout(b); };
  });
  const tap = () => (settled ? onnext() : (settled = true));
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
</script>

<div class="stage" class:settled onclick={tap} role="presentation">
  <div class="top">
    {#if step.of > 1}<span class="count">{step.i + 1} / {step.of}</span>{/if}
    {#if step.of > 1 && step.i < step.of - 1}<button class="skip" onclick={stop(onskip)}>Skip</button>{/if}
  </div>
  <p class="kicker">Unlocked</p>
  <h2 class="accent">Mastery</h2>
  <p class="sub">{masteredLine(1)}</p>

  <div class="spot">
    <div class="card holo" use:holoTrack style="animation-delay: {MOTION.base}ms, 0ms">
      <span class="seal stamp">精</span>
      <span class="h zh-display"><Hanzi h={w.h} p={w.p} always /></span>
      <span class="m">{w.m[0]}</span>
      <Diamonds size={11} />
    </div>
  </div>

  <p class="cheer">{cheer('mastery', t, step.i)}</p>
  <button class="btn big light" onclick={stop(onnext)}>Continue</button>
</div>

<style>
  .stage {
    position: fixed; inset: 0; z-index: 30; background: var(--stage-night); color: var(--on-stage-night); text-align: center;
    display: flex; flex-direction: column; align-items: center; overflow-y: auto; /* short phones scroll, nothing is cut */
    padding: calc(env(safe-area-inset-top) + clamp(28px, 7vh, 56px)) 24px calc(env(safe-area-inset-bottom) + 24px);
  }
  .top { position: absolute; top: calc(env(safe-area-inset-top) + 14px); left: 20px; right: 12px; display: flex; align-items: center; }
  .count { font-size: 0.85rem; font-variant-numeric: tabular-nums; color: var(--on-stage-night-2); }
  .skip { margin-left: auto; padding: 10px 12px; font-size: 0.85rem; color: var(--on-stage-night-2); }
  .kicker { margin: 0; font-size: 0.74rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--on-stage-night-2); animation: rise-in var(--t-slow) both; }
  h2 { margin: 6px 0 4px; font-size: 2.4rem; animation: rise-in var(--t-slow) both; }
  .sub { margin: 0; color: var(--on-stage-night-2); animation: rise-in var(--t-slow) both; }
  .spot { flex: none; margin: auto 0; padding: 24px 0; display: grid; place-items: center; }
  .card {
    width: 200px; min-height: 260px; padding: 30px 14px 22px; border-radius: var(--r-lg); color: var(--on-holo);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
    box-shadow: var(--stage-glow); animation: card-pop var(--t-fill) var(--ease-back) both, holo-spin 9s linear infinite;
  }
  .settled .card { animation: holo-spin 9s linear infinite; }
  .h { font-size: 3.6rem; line-height: 1.1; }
  .h :global(.hz) { font-family: var(--font-hanzi-display); }
  .m { font-size: 0.95rem; }
  .seal { position: absolute; top: 12px; right: 12px; width: 32px; height: 32px; font-size: 1.1rem; transform: rotate(-8deg); }
  .stamp { animation: stamp var(--t-slow) var(--ease-back) both; animation-delay: calc(var(--t-fill) + var(--t-base)); }
  .settled .stamp { animation: none; }
  .cheer { margin: 0 0 18px; font-size: 0.9rem; color: var(--on-stage-night-2); }
  .btn { max-width: 420px; flex: none; }
  .light { background: var(--on-stage-night); color: var(--gem-ink); }
</style>
