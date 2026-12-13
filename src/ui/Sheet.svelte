<script>
  import { MOTION } from '../styles/motion.js';
  import { fly, fade } from 'svelte/transition';
  import Icon from './Icon.svelte';
  /** Bottom sheet (koncepcja §6.1). */
  let { open = false, onclose, title = '', children } = $props();

  const key = (e) => e.key === 'Escape' && open && onclose?.();
</script>

<svelte:window onkeydown={key} />

{#if open}
  <div class="backdrop" transition:fade={{ duration: MOTION.fast }} onclick={onclose} aria-hidden="true"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-label={title} transition:fly={{ y: 500, duration: MOTION.base, opacity: 1 }}>
    <div class="grip"></div>
    <div class="head">
      {#if title}<h2>{title}</h2>{:else}<span></span>{/if}
      <button class="icon-btn" aria-label="Close" onclick={onclose}><Icon name="close" size={22} /></button>
    </div>
    <div class="body">{@render children?.()}</div>
  </div>
{/if}

<style>
  .backdrop { position: fixed; inset: 0; z-index: 30; background: var(--scrim); }
  .sheet {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto;
    max-height: 92dvh; display: flex; flex-direction: column;
    background: var(--bg); border-radius: var(--r-lg) var(--r-lg) 0 0; box-shadow: var(--shadow-lg);
  }
  .grip { width: 40px; height: 4px; border-radius: var(--pill); background: var(--line); margin: 8px auto 0; }
  .head { display: flex; align-items: center; justify-content: space-between; padding: 4px 8px 0 20px; }
  .body { overflow-y: auto; padding: 8px 20px calc(24px + env(safe-area-inset-bottom) + var(--kb-h, 0px)); overscroll-behavior: contain; }
</style>
