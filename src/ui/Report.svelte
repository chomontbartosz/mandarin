<script>
  import { report, REPORT_KINDS } from '../lib/report.js';
  import { toast } from '../lib/app.svelte.js';
  import Icon from './Icon.svelte';
  /** "Report a problem" with a word: missing audio, wrong pinyin or meaning (koncepcja §6.8). */
  let { word } = $props();
  let open = $state(false), kind = $state(null), note = $state('');

  function send() {
    report(word, kind, note);
    toast('Thanks — reported');
    open = false; kind = null; note = '';
  }
</script>

{#if !open}
  <button class="link muted" onclick={() => (open = true)}><Icon name="flag" size={16} /> Report a problem</button>
{:else}
  <div class="rep">
    <div class="chips">
      {#each REPORT_KINDS as k}<button class="chip" class:on={kind === k.id} onclick={() => (kind = k.id)}>{k.label}</button>{/each}
    </div>
    <input class="field" bind:value={note} maxlength="300" placeholder="Details (optional)" aria-label="Details" />
    <div class="row">
      <button class="btn ghost" onclick={() => (open = false)}>Cancel</button>
      <button class="btn" disabled={!kind} onclick={send}>Send</button>
    </div>
  </div>
{/if}

<style>
  .link { display: inline-flex; align-items: center; gap: 6px; align-self: center; background: none; border: 0; font-size: 0.85rem; min-height: 44px; padding: 0 8px; cursor: pointer; }
  .rep { display: flex; flex-direction: column; gap: 10px; text-align: left; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .row { display: flex; gap: 8px; }
  .row .btn { flex: 1; }
</style>
