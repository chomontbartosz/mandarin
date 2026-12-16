<script>
  import { badge, BADGE_DEFS } from '../styles/icons.js';
  /**
   * One daily badge (koncepcja §6.2): badge() from icons.js — leaf, coin, drop, flame, hexagon. Empty = only its
   * outline around a pale body; on = the faceted badge in tones of the element colour. Used by DailyBadges
   * (home) and Summary (badges collected in this session).
   */
  let { el, on = false, size = 34 } = $props();
</script>

<svg class="gem" class:on style="--c: var(--{el}-c)" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{@html BADGE_DEFS}{@html badge(el)}</svg>

<style>
  .gem :global(path) { fill: none; stroke: none; transition: fill var(--t-slow); }
  .gem :global(.g-body) { fill: var(--shape-empty); }
  .gem :global(.g-line) { stroke: var(--c); stroke-width: 1.5; stroke-linejoin: round; }
  .on { animation: shape-pop var(--t-slow) var(--ease-back); }
  .on :global(.g-body), .on :global(.g-m) { fill: var(--c); }
  .on :global(.g-s) { fill: color-mix(in oklab, var(--c) 62%, var(--gem-ink)); }
  .on :global(.g-d) { fill: color-mix(in oklab, var(--c) 80%, var(--gem-ink)); }
  .on :global(.g-l) { fill: color-mix(in oklch, var(--c) 66%, var(--gem-glint)); }
  .on :global(.g-h) { fill: color-mix(in oklch, var(--c) 38%, var(--gem-glint)); }
  .on :global(.g-c) { fill: color-mix(in oklch, var(--c) 14%, var(--gem-glint)); }
  .on :global(.g-w) { fill: var(--gem-glint); }
  .on :global(.g-shade) { fill: url(#gem-shade); }
  .on :global(.g-shine) { fill: url(#gem-shine); }
  .gem :global(.g-stop-glint) { stop-color: var(--gem-glint); }
  .gem :global(.g-stop-ink) { stop-color: var(--gem-ink); }
  .on :global(.g-line) { stroke: color-mix(in oklab, var(--c) 60%, var(--gem-ink)); stroke-width: 0.9; }
</style>
