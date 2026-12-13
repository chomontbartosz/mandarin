<script>
  import { speak } from '../lib/audio.js';
  import Hanzi from './Hanzi.svelte';
  /** Build the sentence: tap the word tiles in order. */
  let { item, onresult, ondone } = $props();

  let ids = $state([]);   // tile ids in the order tapped (ids, not objects: $state wraps objects in proxies)
  let checked = $state(false);
  const chosen = $derived(ids.map((id) => item.tiles.find((t) => t.id === id)));
  const rest = $derived(item.tiles.filter((t) => !ids.includes(t.id)));
  const correct = $derived(chosen.map((t) => t.h).join('') === item.answer);

  function add(t) {
    if (checked) return;
    ids = [...ids, t.id];
    if (ids.length === item.tiles.length) {
      checked = true;
      onresult(correct);
      speak(item.answer);
      setTimeout(ondone, correct ? 1400 : 2600);
    }
  }
  const remove = (t) => { if (!checked) ids = ids.filter((x) => x !== t.id); };
</script>

<div class="order">
  <p class="en">{item.en}</p>
  <div class="line" class:ok={checked && correct} class:bad={checked && !correct}>
    {#each chosen as t (t.id)}<button class="tile" onclick={() => remove(t)}><Hanzi h={t.h} p={t.p} /></button>{/each}
  </div>
  {#if checked && !correct}<p class="ans zh">{item.answer}</p>{/if}
  <div class="pool">
    {#each rest as t (t.id)}<button class="tile" onclick={() => add(t)}><Hanzi h={t.h} p={t.p} /></button>{/each}
  </div>
</div>

<style>
  .order { display: flex; flex-direction: column; gap: 16px; max-width: 560px; margin: 0 auto; width: 100%; text-align: center; }
  .en { font-size: 1.1rem; margin: 12px 0 0; }
  .line { min-height: 72px; display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; padding: 10px; border-radius: var(--r); border: 1.5px dashed var(--line); }
  .line.ok { border: 2px solid var(--ok); background: var(--ok-soft); }
  .line.bad { border: 2px solid var(--err); background: var(--err-soft); }
  .pool { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .tile { min-height: 52px; padding: 6px 12px; border-radius: var(--r-md); background: var(--surface); box-shadow: var(--shadow); font-size: 1.3rem; color: var(--ink); }
  .ans { font-size: 1.3rem; margin: 0; color: var(--ok); }
</style>
