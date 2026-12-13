<script>
  import { MOTION } from '../styles/motion.js';
  import { slide } from 'svelte/transition';
  import Icon from './Icon.svelte';
  /** Small dismissible card above the home buttons (last session, account nudge). */
  let { eyebrow = '', title = '', text, onclose, children } = $props();
</script>

<div class="notice card" transition:slide={{ duration: MOTION.base }}>
  <div class="body">
    {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
    {#if title}<p class="title">{title}</p>{/if}
    <p class="text">{text}</p>
    {#if children}<div class="actions">{@render children()}</div>{/if}
  </div>
  <button class="icon-btn x" aria-label="Dismiss" onclick={onclose}><Icon name="close" size={18} /></button>
</div>

<style>
  .notice { display: flex; align-items: flex-start; gap: 4px; padding: 12px 6px 12px 16px; margin-bottom: 10px; }
  .body { flex: 1; min-width: 0; }
  .eyebrow { margin: 2px 0 2px; font-size: 0.68rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-2); }
  .title { margin: 2px 0 2px; font-weight: 600; font-size: 0.95rem; }
  .text { margin: 0; font-size: 0.88rem; color: var(--ink-2); line-height: 1.4; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  .x { width: 36px; height: 36px; color: var(--ink-2); flex: none; }
</style>
