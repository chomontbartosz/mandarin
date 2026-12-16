<script>
  import Icon from './Icon.svelte';
  import { KEY_ROWS } from '../lib/keyboard.js';
  /**
   * Own pinyin keyboard (koncepcja §6.4), docked at the bottom. The suggestion rows (children) sit right above
   * the keys, so nothing can ever cover them. onkey(letter | 'space' | 'apos' | 'back'), onenter(), onclose().
   */
  let { onkey, onenter, onclose = null, enter = 'Done', height = $bindable(0), children } = $props();
  const keep = (e) => e.preventDefault();
</script>

<div class="kb" bind:clientHeight={height} onpointerdown={keep} onmousedown={keep} role="group" aria-label="Pinyin keyboard">
  {#if children}<div class="sugg">{@render children()}</div>{/if}
  <div class="keys">
    {#each KEY_ROWS as row, r}
      <div class="row" class:r2={r === 1}>
        {#each row as k}<button class="key" onclick={() => onkey(k)}>{k}</button>{/each}
        {#if r === 2}<button class="key wide" aria-label="Delete" onclick={() => onkey('back')}><Icon name="erase" size={22} /></button>{/if}
      </div>
    {/each}
    <div class="row">
      {#if onclose}<button class="key fn" aria-label="Hide keyboard" onclick={onclose}><Icon name="chevron" size={20} /></button>{/if}
      <button class="key fn" aria-label="Syllable break" onclick={() => onkey('apos')}>'</button>
      <button class="key space" onclick={() => onkey('space')}>space</button>
      <button class="key go" onclick={onenter}>{enter}</button>
    </div>
  </div>
</div>

<style>
  .kb {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 55; margin: 0 auto; max-width: 560px;
    padding: 8px 4px calc(6px + env(safe-area-inset-bottom)); background: var(--surface-2);
    border-top: 1px solid var(--line); box-shadow: var(--shadow-lg); touch-action: manipulation; user-select: none; -webkit-user-select: none;
  }
  .sugg { padding: 0 4px 8px; }
  .keys { display: flex; flex-direction: column; gap: 8px; }
  .row { display: flex; gap: 5px; justify-content: center; }
  .row.r2 { padding: 0 5%; }
  .key {
    flex: 1; height: 44px; max-width: 52px; border-radius: var(--r-xs); background: var(--surface); color: var(--ink);
    font: 500 1.15rem var(--font-ui); box-shadow: 0 1px 0 var(--line); display: grid; place-items: center;
  }
  .key:active { background: var(--line); }
  .wide, .fn { max-width: 64px; color: var(--ink-2); }
  .space { max-width: none; flex: 4; font-size: 0.9rem; color: var(--ink-2); }
  .go { max-width: 96px; flex: 2; background: var(--ink); color: var(--bg); font-size: var(--btn-size); font-weight: 600; letter-spacing: var(--btn-track); text-transform: uppercase; }
</style>
