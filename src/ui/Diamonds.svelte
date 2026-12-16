<script>
  import { SKILLS } from '../lib/quiz.js';
  /** Mastery mark (koncepcja §12): five diamonds — all five elements — that glint one after another. */
  let { size = 10 } = $props();
</script>

<span class="dia" style="--s: {size}px" role="img" aria-label="All {SKILLS.length} elements">
  {#each SKILLS as s, i}<i style="animation-delay: {i * 0.28}s"></i>{/each}
</span>

<style>
  .dia { display: inline-flex; gap: calc(var(--s) * 0.55); padding: 2px; }
  i {
    width: var(--s); height: var(--s); transform: rotate(45deg) scale(0.86); border-radius: var(--r-tiny); position: relative;
    background: var(--diamond); box-shadow: inset 0 0 0 1px var(--diamond-edge), 0 1px 4px var(--glow);
  }
  /* the glint is an opacity-only overlay, so it costs the GPU almost nothing */
  i::after {
    content: ''; position: absolute; inset: 0; border-radius: inherit; background: var(--shine); opacity: 0;
    animation: glint 2.8s ease-in-out infinite; animation-delay: inherit;
  }
</style>
