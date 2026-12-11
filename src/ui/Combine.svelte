<script>
  import { addCustom, addWord } from '../lib/store.svelte.js';
  import { W } from '../lib/app.svelte.js';
  import { reportIfSilent } from '../lib/report.js';
  import PinyinInput from './PinyinInput.svelte';
  import Hanzi from './Hanzi.svelte';
  import Icon from './Icon.svelte';
  /** "Combine words": an own phrase from dictionary words, e.g. 药 + 单子 → 药单子 (koncepcja §6.3). */
  let { lessonId, start = [], meaning: m0 = '', ondone = () => {} } = $props();

  let parts = $state([...start]);
  let meaning = $state(m0);
  const h = $derived(parts.map((w) => w.h).join(''));
  const p = $derived(parts.map((w) => w.p).join(' '));

  function add() {
    const id = addCustom(parts, meaning);
    addWord(lessonId, id);
    reportIfSilent(W(id));
    ondone(id);
    parts = []; meaning = '';
  }
</script>

<div class="combine">
  <p class="muted hint">For phrases the dictionary doesn't have. Add its words in order — <b>yao</b> → 药, then <b>danzi</b> → 单子.</p>
  <PinyinInput mode="word" onpick={(w) => (parts = [...parts, w])} placeholder="yao, danzi…" />
  {#if parts.length}
    <div class="parts">
      {#each parts as w, i (i)}
        <button class="chip" onclick={() => (parts = parts.filter((_, j) => j !== i))} aria-label="Remove {w.h}">
          <Hanzi h={w.h} p={w.p} /><Icon name="close" size={14} />
        </button>
        {#if i < parts.length - 1}<span class="muted">+</span>{/if}
      {/each}
    </div>
    {#if parts.length > 1}
      <div class="preview"><span class="zh">{h}</span><span class="py">{p}</span></div>
      <input class="field" bind:value={meaning} placeholder="Meaning, e.g. {parts.map((w) => w.m[0]).join(' + ')}" aria-label="Meaning" />
      <button class="btn big" onclick={add}>Add {h} to the lesson</button>
    {/if}
  {/if}
</div>

<style>
  .combine { display: flex; flex-direction: column; gap: 14px; }
  .hint { margin: 0; font-size: 0.9rem; }
  .parts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .parts .chip { min-height: 44px; gap: 6px; }
  .preview { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 14px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); }
  .zh { font-size: 2rem; font-family: var(--font-hanzi-display); }
  .py { color: var(--ink-2); }
</style>
