<script>
  import { badge, BADGE_DEFS } from '../styles/icons.js';
  import { SKILLS, STREAK_TO_UNLOCK } from '../lib/quiz.js';
  import { elementsLine, elementTip } from '../lib/messages.js';
  /**
   * Five element shapes under the greeting (koncepcja §6.2): badges (badge() in icons.js: emerald, diamond, drop,
   * flame, mountain), only their outline until that element is unlocked on any word today, then the full badge. The line below counts them; tapping a shape explains it in that line.
   */
  let { earned = [] } = $props();
  let tip = $state(null); // skill id whose explanation replaces the line

  const line = $derived(tip ? elementTip(SKILLS.find((s) => s.id === tip), earned.includes(tip), STREAK_TO_UNLOCK) : elementsLine(earned, SKILLS));
</script>

<svg class="defs" width="0" height="0" aria-hidden="true">{@html BADGE_DEFS}</svg>
<div class="shapes" role="group" aria-label="Elements earned today">
  {#each SKILLS as s}
    <button
      class="shape"
      class:on={earned.includes(s.id)}
      class:picked={tip === s.id}
      style="--c: var(--{s.el}-c)"
      aria-label="{s.elName} · {s.name}{earned.includes(s.id) ? ' — earned today' : ''}"
      aria-pressed={tip === s.id}
      onclick={() => (tip = tip === s.id ? null : s.id)}
    ><svg class="gem" viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">{@html badge(s.el)}</svg></button>
  {/each}
</div>
<p class="line" aria-live="polite">{line}</p>

<style>
  .shapes { display: flex; gap: 0; margin: 18px 0 0 -6px; }
  .shape { width: 44px; height: 44px; display: grid; place-items: center; border-radius: var(--r-md); transition: background var(--t-fast); }
  /* empty: the badge's outline in its colour around a pale body, no facets */
  .gem :global(path) { fill: none; stroke: none; transition: fill var(--t-slow); }
  .gem :global(.g-body) { fill: var(--shape-empty); }
  .gem :global(.g-line) { stroke: var(--c); stroke-width: 1.5; stroke-linejoin: round; }
  /* earned: faceted body in tones of the element colour, white glints, deep outline */
  .on .gem { animation: shape-pop var(--t-slow) var(--ease-back); }
  .on .gem :global(.g-body), .on .gem :global(.g-m) { fill: var(--c); }
  .on .gem :global(.g-s) { fill: color-mix(in oklab, var(--c) 62%, var(--gem-ink)); }
  .on .gem :global(.g-d) { fill: color-mix(in oklab, var(--c) 80%, var(--gem-ink)); }
  .on .gem :global(.g-l) { fill: color-mix(in oklch, var(--c) 66%, var(--gem-glint)); }
  .on .gem :global(.g-h) { fill: color-mix(in oklch, var(--c) 38%, var(--gem-glint)); }
  .on .gem :global(.g-c) { fill: color-mix(in oklch, var(--c) 14%, var(--gem-glint)); }
  .on .gem :global(.g-w) { fill: var(--gem-glint); }
  .on .gem :global(.g-shade) { fill: url(#gem-shade); }
  .on .gem :global(.g-shine) { fill: url(#gem-shine); }
  .defs :global(.g-stop-glint) { stop-color: var(--gem-glint); }
  .defs :global(.g-stop-ink) { stop-color: var(--gem-ink); }
  .defs { position: absolute; }
  .on .gem :global(.g-line) { stroke: color-mix(in oklab, var(--c) 60%, var(--gem-ink)); stroke-width: 0.9; }
  .shape.picked { background: var(--shape-empty); }
  .line { margin: 8px 0 0; font-size: 0.92rem; line-height: 1.4; min-height: 2.8em; }
</style>
