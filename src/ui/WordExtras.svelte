<script>
  import { loadExtras, components, sentences, withPinyin, charMeaning } from '../lib/extras.js';
  import { app } from '../lib/app.svelte.js';
  import { speak } from '../lib/audio.js';
  import Hanzi from './Hanzi.svelte';
  import Icon from './Icon.svelte';
  /** Word card, outside practice only (koncepcja §6.8): measure words, how the characters are built, example sentences. */
  let { word } = $props();

  let ex = $state.raw(null);
  $effect(() => { loadExtras().then((x) => (ex = x)); });
  const parts = $derived(ex ? [...new Set(word.h)].map((ch) => components(ex, ch)).filter(Boolean) : []);
  const examples = $derived(ex ? sentences(ex, word.h) : []);
</script>

{#if word.c?.length}
  <section>
    <h3 class="cap">Measure word</h3>
    <p class="cl">{#each word.c as c}{@const [h, p] = c.split(' ')}<span class="chip"><Hanzi {h} {p} /></span>{/each}</p>
  </section>
{/if}

{#if parts.length}
  <section>
    <h3 class="cap">Characters</h3>
    {#each parts as c}
      <div class="char">
        <span class="big zh">{c.char}</span>
        <span class="eq">=</span>
        {#each c.parts as p, i}
          {#if i}<span class="eq">+</span>{/if}
          <span class="part"><span class="zh">{p}</span><small>{charMeaning(app.dict, p)}</small></span>
        {/each}
      </div>
      {#if c.hint}<p class="hint muted">{c.hint}</p>{/if}
    {/each}
  </section>
{/if}

{#if examples.length}
  <section>
    <h3 class="cap">Examples</h3>
    {#each examples as [zh, en]}
      <button class="ex" onclick={() => speak(zh)} aria-label="Listen: {zh}">
        <span class="zh line">{#each withPinyin(app.dict, zh) as [h, p]}<Hanzi {h} {p} />{/each}</span>
        <span class="en muted">{en}</span>
        <span class="play"><Icon name="speaker" size={18} /></span>
      </button>
    {/each}
    <p class="src muted">Sentences: Tatoeba (CC BY 2.0 FR)</p>
  </section>
{/if}

<style>
  section { display: flex; flex-direction: column; gap: 8px; text-align: left; }
  .cap { margin: 0; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-2); }
  .cl { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; }
  .char { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
  .big { font-size: 1.8rem; font-family: var(--font-hanzi-display); }
  .eq { color: var(--ink-2); }
  .part { display: inline-flex; flex-direction: column; align-items: center; line-height: 1.1; }
  .part .zh { font-size: 1.3rem; }
  .part small { font-size: 0.7rem; color: var(--ink-2); max-width: 7em; text-align: center; }
  .hint { margin: -2px 0 4px; font-size: 0.85rem; }
  .ex { position: relative; display: flex; flex-direction: column; gap: 4px; text-align: left; padding: 12px 40px 12px 14px; border: 0; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); color: var(--ink); cursor: pointer; }
  .line { font-size: 1.15rem; }
  .en { font-size: 0.85rem; }
  .play { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: var(--ink-2); }
  .src { font-size: 0.7rem; margin: 0; }
</style>
