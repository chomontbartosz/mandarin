<script>
  import { mark, TONES } from '../lib/pinyin.js';
  import Icon from './Icon.svelte';
  /**
   * Suggestion rows of PinyinInput (koncepcja §6.4): "Tone for" + 5 tones + Check (pinyin mode),
   * or reading row + hanzi candidates (word / hanzi modes). Pure view: all state lives in PinyinInput.
   */
  let {
    mode, syl = [], at = 0, cur = null, preview = '', readingRow = [], cands = [], tone = null, added = new Set(), disabled = false, check = true,
    onsyl, ontone, onreading, onpick, onsubmit,
  } = $props();
</script>

{#if mode === 'pinyin' && cur}
  {#if syl.length > 1}
    <div class="row which">
      <span class="cap">Tone for</span>
      {#each syl as s, i}
        <button class="syl" class:on={i === at} onclick={() => onsyl(i)} {disabled}>{(s.tone === 5 ? '·' : '') + mark(s.base, s.tone ?? 5)}</button>
      {/each}
    </div>
  {/if}
  <div class="row tones">
    {#each TONES as { t }}
      <button class="chip tone" class:on={cur.tone === t} onclick={() => ontone(t)} {disabled} title={t === 5 ? 'neutral tone' : `tone ${t}`}>
        {t === 5 ? '·' + mark(cur.base, 5) : mark(cur.base, t)}
      </button>
    {/each}
  </div>
  {#if check}<button class="btn check" onclick={onsubmit} {disabled}>Check<span class="ans keep-case">{preview}</span></button>{/if}
{:else}
  {#if readingRow.length}
    <div class="row tones">
      {#each readingRow as r}
        <button class="chip tone" class:on={tone === r} onclick={() => onreading(r)}>{r}</button>
      {/each}
    </div>
  {/if}
  {#if cands.length}
    <div class="row">
      {#each cands as w (w.id)}
        {@const has = added.has(w.id)}
        <button class="cand" class:has class:big={mode === 'hanzi'} onclick={() => !has && onpick(w)} {disabled}>
          <span class="h zh">{w.h}</span>
          {#if mode === 'word'}
            <span class="p">{w.p}</span>
            <span class="m">{#if has}<Icon name="check" size={12} stroke={2.2} /> added{:else}{w.m[0]}{/if}</span>
          {/if}
        </button>
      {/each}
    </div>
  {/if}
{/if}

<style>
  .row { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; align-items: center; }
  .row + .row, .row + .check { margin-top: 8px; }
  .cap { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); margin-right: 4px; flex: none; }
  .syl { flex: none; min-width: 48px; padding: 6px 12px; border-radius: var(--r-sm); font-size: 1.05rem; color: var(--ink-2); }
  .syl.on { color: var(--ink); background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--ink); }
  .tone { font-size: 1.05rem; flex: none; min-width: 58px; justify-content: center; }
  .check { width: 100%; gap: 10px; }
  .ans { font-weight: 400; opacity: 0.75; }
  .cand {
    flex: none; display: flex; flex-direction: column; align-items: center; min-width: 64px; max-width: 140px;
    padding: 8px 10px; border-radius: var(--r-sm); background: var(--surface); box-shadow: var(--shadow);
  }
  .cand.big { min-width: 56px; padding: 10px 14px; }
  .cand .h { font-size: 1.5rem; line-height: 1.2; }
  .cand.big .h { font-size: 1.7rem; }
  .cand .p { font-size: 0.8rem; color: var(--ink-2); }
  .cand .m { display: flex; align-items: center; gap: 3px; font-size: 0.72rem; color: var(--ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px; }
  .cand.has { opacity: 0.45; }
</style>
