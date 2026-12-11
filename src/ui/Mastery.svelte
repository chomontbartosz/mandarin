<script>
  import { fade } from 'svelte/transition';
  import { app, W } from '../lib/app.svelte.js';
  import { feel, holoTrack } from '../lib/fx.js';
  import Hanzi from './Hanzi.svelte';
  /** Full mastery moment (~1.8 s): card rises, rainbow halo, holo, 精 seal drops (koncepcja §12). */
  let { id } = $props();
  const w = $derived(W(id));

  $effect(() => {
    feel.mastery();
    const t = setTimeout(() => (app.mastery = null), 3200);
    return () => clearTimeout(t);
  });
</script>

<!-- SVG ink texture for the seal -->
<svg width="0" height="0" aria-hidden="true">
  <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
</svg>

<div class="moment" transition:fade={{ duration: 250 }} onclick={() => (app.mastery = null)} role="presentation">
  <div class="halo"></div>
  <div class="wrap">
    <div class="card holo" use:holoTrack>
      <span class="h zh-display"><Hanzi h={w.h} p={w.p} always /></span>
      <span class="m">{w.m[0]}</span>
    </div>
    <span class="seal drop">精</span>
  </div>
  <p class="caption accent">Mastered</p>
</div>

<style>
  .moment {
    position: fixed; inset: 0; z-index: 70; display: grid; place-items: center; align-content: center; gap: 22px;
    background: color-mix(in srgb, var(--bg) 70%, transparent); backdrop-filter: blur(8px);
    animation: bend 0.6s 1.2s ease-out;
  }
  .halo {
    position: absolute; width: 60vmin; height: 60vmin; border-radius: 50%; background: var(--holo); filter: blur(40px);
    opacity: 0.8; animation: grow 1.4s ease-out forwards, holo-spin 9s linear infinite;
  }
  .wrap { position: relative; animation: rise 0.7s var(--ease-back) both; }
  .card {
    width: 220px; padding: 26px 16px 20px; border-radius: 22px; color: var(--on-holo);
    display: flex; flex-direction: column; align-items: center; box-shadow: var(--shadow-lg);
  }
  .card :global(rt) { color: var(--on-holo-2); }
  .h { font-size: 4rem; line-height: 1.1; }
  .h :global(.hz) { font-family: var(--font-hanzi-display); }
  .m { font-size: 0.95rem; }
  .drop {
    position: absolute; right: -10px; bottom: -12px; width: 54px; height: 54px; font-size: 1.9rem; filter: url(#ink);
    animation: drop 0.45s 1.15s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .caption { position: relative; font-size: 2rem; margin: 0; animation: rise 0.6s 0.4s both; }
  @keyframes grow { from { transform: scale(0.2); opacity: 0; } to { transform: scale(1.6); opacity: 0.75; } }
  @keyframes rise { from { transform: translateY(60px) scale(0.85); opacity: 0; } }
  @keyframes drop { from { transform: scale(1.8) rotate(-6deg); opacity: 0; } to { transform: scale(1) rotate(-6deg); opacity: 1; } }
  @keyframes bend { 40% { transform: scale(0.985); } }
</style>
