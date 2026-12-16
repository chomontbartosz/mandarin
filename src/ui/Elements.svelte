<script>
  import { MOTION } from '../styles/motion.js';
  import { SKILLS, DAY, STREAK_TO_UNLOCK, isMastered, isRusty } from '../lib/quiz.js';
  import { holoTrack } from '../lib/fx.js';
  import Icon from './Icon.svelte';
  /** Element dots (chips, rows) or big badges (word card). Plan §12. */
  let { wp = {}, badges = false } = $props();

  const due = (st) => {
    if (!st?.u) return '';
    if (st.rusty) return 'review now';
    const d = Math.ceil((st.due - Date.now()) / DAY);
    return d <= 0 ? 'review now' : `review in ${d}d`;
  };
  const fill = (st) => ((st?.s ?? 0) / STREAK_TO_UNLOCK) * 360;
  // Fully mastered & fresh → all five dots turn into diamonds (game "max level" detail).
  const diamond = $derived(isMastered(wp) && !isRusty(wp));
</script>

{#if badges}
  <div class="badges">
    {#each SKILLS as sk}
      {@const st = wp?.[sk.id]}
      <div class="badge" style="--holo-bg: var(--{sk.el}); --c: var(--{sk.el}-c)">
        <div class="disc zh-display" class:holo={st?.u && !st?.rusty} class:rust={st?.rusty} use:holoTrack>
          <span class="glyph">{sk.zh}</span>
          {#if st?.rusty}<span class="crack" aria-hidden="true"><Icon name="crack" size={52} stroke={0.75} /></span>{/if}
        </div>
        <div class="pips">
          {#each { length: STREAK_TO_UNLOCK } as _, i}<i class:on={st?.u || (st?.s ?? 0) > i}></i>{/each}
        </div>
        <small><b>{sk.name}</b><br /><span class="muted" class:due-now={st?.rusty}>{st?.u ? due(st) : `${st?.s ?? 0}/3`}</span></small>
      </div>
    {/each}
  </div>
{:else}
  <span class="dots" class:diamond aria-label={diamond ? 'mastered' : 'progress'}>
    {#each SKILLS as sk, i}
      {@const st = wp?.[sk.id]}
      <i
        class:gem={st?.u}
        class:rusty={st?.rusty}
        style:animation-delay="{i * MOTION.stagger}ms"
        style="--holo-bg: var(--{sk.el}); --c: var(--{sk.el}-c); --deg: {fill(st)}deg"
        title="{sk.elName} · {sk.name}"
      ></i>
    {/each}
  </span>
{/if}

<style>
  /* Progress dots: crisp, saturated gems — never blurred. */
  .dots { display: inline-flex; gap: 4px; vertical-align: middle; padding: 2px 0; }
  .dots i {
    width: 9px; height: 9px; border-radius: 50%;
    background: conic-gradient(var(--c) var(--deg), transparent 0);
    box-shadow: inset 0 0 0 1.5px var(--dot-ring);
  }
  .dots i.gem {
    background: radial-gradient(circle at 34% 30%, var(--gem-shine) 0 16%, transparent 34%), var(--holo-bg);
    box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--c) 70%, var(--gem-ink));
  }
  /* Rust: the element colour turns to patina (still recognisable, clearly aged) */
  .dots i.rusty { background: color-mix(in srgb, var(--c) 45%, var(--rust-tint)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 30%, var(--rust-tint)); }
  /* Max level: five diamonds with a travelling glint */
  .dots.diamond i {
    transform: rotate(45deg) scale(0.9); border-radius: var(--r-tiny);
    background: var(--diamond); box-shadow: inset 0 0 0 1px var(--diamond-edge), 0 1px 3px var(--glow); position: relative;
  }
  /* The glint is an overlay that only changes opacity — cheap for the GPU, so word rows still scroll smoothly */
  .dots.diamond i::after {
    content: ''; position: absolute; inset: 0; border-radius: inherit; background: var(--shine); opacity: 0;
    animation: glint 3.2s ease-in-out infinite; animation-delay: inherit;
  }
  .badges { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; text-align: center; }
  .badge { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .disc {
    width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; font-size: 1.4rem;
    background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--line); color: var(--ink-2);
  }
  .disc .glyph { position: relative; z-index: 1; } /* above the holo overlays, never washed out */
  .disc.holo { --holo-dodge: 0; color: var(--on-gem); font-weight: 600; text-shadow: 0 1px 2px color-mix(in oklab, var(--c) 50%, var(--gem-ink));
    box-shadow: 0 6px 16px color-mix(in srgb, var(--c) 40%, transparent), inset 0 0 0 1.5px color-mix(in oklab, var(--c) 60%, var(--gem-ink)); }
  /* Rusty skill: patina instead of holo and a crack through the seal until it is reviewed */
  .disc.rust {
    position: relative; overflow: hidden; color: color-mix(in srgb, var(--c) 55%, var(--rust-tint)); font-weight: 600;
    background: color-mix(in srgb, var(--c) 14%, var(--surface)); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c) 45%, var(--rust-tint));
  }
  .crack { position: absolute; inset: 0; z-index: 2; display: grid; place-items: center; color: var(--surface); animation: crack-in var(--t-slow) ease-out; }
  .crack :global(.icon) { filter: drop-shadow(0.7px 0.7px 0 color-mix(in srgb, var(--c) 45%, var(--rust-tint))); }
  .due-now { color: var(--warn); font-weight: 600; }
  .pips { display: flex; gap: 4px; }
  .pips i { width: 8px; height: 8px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--dot-ring); }
  .pips i.on { background: var(--c); box-shadow: none; }
  small { font-size: 0.72rem; line-height: 1.3; }
</style>
