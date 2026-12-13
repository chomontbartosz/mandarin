<script>
  import { play } from '../lib/audio.js';
  import Icon from './Icon.svelte';
  /**
   * The one audio control used everywhere: Listen + Slow, same shape and rhythm.
   * size 'lg' = big round play button with a small round slow button (listening questions)
   * size 'md' = one segmented capsule "Listen | Slow" (word cards)
   * size 'sm' = two small round icon buttons (feedback, rows)
   */
  let { word, size = 'md' } = $props();
</script>

<div class="audio {size}">
  <button class="main" onclick={(e) => { e.stopPropagation(); play(word); }} aria-label="Listen">
    <Icon name="speaker" size={size === 'lg' ? 34 : size === 'md' ? 19 : 18} />
    {#if size === 'md'}<span>Listen</span>{/if}
  </button>
  <button class="slow" onclick={(e) => { e.stopPropagation(); play(word, { slow: true }); }} aria-label="Listen slowly">
    <Icon name="slow" size={size === 'lg' ? 26 : size === 'md' ? 20 : 19} />
    {#if size === 'md'}<span>Slow</span>{/if}
  </button>
</div>

<style>
  .audio { display: inline-flex; align-items: center; gap: 10px; }
  button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; color: var(--ink); transition: transform var(--t-fast), background var(--t-fast); }
  button:active { transform: scale(0.95); }

  /* md: one capsule split in two equal halves */
  .md { gap: 0; height: 44px; border-radius: var(--pill); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
  .md button { height: 100%; min-width: 108px; padding: 0 18px; font-size: 0.92rem; font-weight: 500; }
  .md .main { border-radius: var(--pill) 0 0 var(--pill); }
  .md .slow { border-radius: 0 var(--pill) var(--pill) 0; box-shadow: inset 1px 0 0 var(--line); color: var(--ink-2); }
  .md button:active { background: var(--surface-2); }

  /* lg: big play + small slow, both perfect circles */
  .lg { gap: 14px; }
  .lg .main { width: 96px; height: 96px; border-radius: 50%; background: var(--surface); box-shadow: var(--shadow); }
  .lg .slow { width: 48px; height: 48px; border-radius: 50%; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink-2); }

  /* sm: two quiet round icon buttons */
  .sm { gap: 4px; }
  .sm button { width: 36px; height: 36px; border-radius: 50%; color: var(--ink-2); }
  .sm button:active { background: var(--surface-2); }
</style>
