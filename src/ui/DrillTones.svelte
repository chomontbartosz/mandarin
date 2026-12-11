<script>
  import { play } from '../lib/audio.js';
  import { mark, syllablesOf, parse } from '../lib/pinyin.js';
  import Icon from './Icon.svelte';
  /** Tones: hear the word, pick the tone of each syllable (contour icons = Chao pitch). */
  let { item, onresult, ondone } = $props();

  const syl = syllablesOf(item.word.p).map((s) => parse(s).base);
  let picks = $state(syl.map(() => null));
  let at = $state(0), checked = $state(false);
  const correct = $derived(picks.every((t, i) => t === item.tones[i]));
  const TONES = [
    { t: 1, name: '1st', zh: '第一声' }, { t: 2, name: '2nd', zh: '第二声' },
    { t: 3, name: '3rd', zh: '第三声' }, { t: 4, name: '4th', zh: '第四声' }, { t: 5, name: 'Neutral', zh: '轻声' },
  ];
  const cur = $derived(syl[Math.min(at, syl.length - 1)]);
  const key = (e) => { if (e.key >= '1' && e.key <= '5') pick(+e.key); };
  $effect(() => { setTimeout(() => play(item.word), 300); });

  function pick(t) {
    if (checked) return;
    picks[at] = t;
    if (at < syl.length - 1) { at++; return; }
    checked = true;
    onresult(correct);
    setTimeout(ondone, correct ? 900 : 2200);
  }
</script>

<svelte:window onkeydown={key} />
<div class="tones">
  <button class="listen" onclick={() => play(item.word)} aria-label="Listen again"><Icon name="speaker" size={34} /></button>
  <p class="syl">
    {#each syl as b, i}
      <span class:cur={i === at && !checked} class:ok={checked && picks[i] === item.tones[i]} class:bad={checked && picks[i] !== item.tones[i]}>{picks[i] ? mark(b, picks[i]) : b}</span>
    {/each}
  </p>
  {#if checked}<p class="ans"><b class="zh">{item.word.h}</b> {item.word.p} · <span class="muted">{item.word.m[0]}</span></p>{/if}
  <div class="grid">
    {#each TONES as o}
      <button class="tone" class:neutral={o.t === 5} onclick={() => pick(o.t)} disabled={checked} aria-label="{o.name} tone">
        <span class="contour" aria-hidden="true"><span class="staff"><Icon name="staff" size={40} stroke={1} /></span><Icon name="tone{o.t}" size={40} stroke={2.1} /></span>
        <span class="txt"><b>{o.t === 5 ? cur : mark(cur, o.t)}</b><small>{o.name} · {o.zh}</small></span>
        <kbd aria-hidden="true">{o.t}</kbd>
      </button>
    {/each}
  </div>
</div>

<style>
  .tones { display: flex; flex-direction: column; align-items: center; gap: 18px; max-width: 560px; margin: 0 auto; width: 100%; }
  .listen { display: grid; place-items: center; width: 96px; height: 96px; border-radius: 50%; background: var(--surface); box-shadow: var(--shadow); color: var(--ink); margin-top: 16px; }
  .syl { display: flex; gap: 14px; font-size: 2rem; margin: 0; min-height: 2.6rem; }
  .syl span { padding: 0 4px; border-bottom: 2px solid transparent; color: var(--ink-2); }
  .syl .cur { border-color: var(--ink); color: var(--ink); }
  .syl .ok { color: var(--ok); }
  .syl .bad { color: var(--err); text-decoration: line-through; }
  .ans { margin: 0; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; }
  .tone { position: relative; display: flex; align-items: center; gap: 12px; padding: 14px 12px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); color: var(--ink); text-align: left; transition: transform 0.15s; }
  .tone:active:not(:disabled) { transform: scale(0.97); }
  .tone.neutral { grid-column: 1 / -1; padding-block: 10px; }
  .contour { position: relative; display: grid; flex: none; }
  .contour > :global(*) { grid-area: 1 / 1; }
  .staff { color: var(--line); }
  .txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .txt b { font-size: 1.35rem; font-weight: 500; line-height: 1.1; }
  .txt small { font-size: 0.74rem; color: var(--ink-2); white-space: nowrap; }
  kbd { position: absolute; top: 8px; right: 10px; font: inherit; font-size: 0.68rem; color: var(--ink-2); opacity: 0.6; }
</style>
