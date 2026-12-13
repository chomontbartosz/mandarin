<script>
  import { MOTION } from '../styles/motion.js';
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';
  import { fade } from 'svelte/transition';
  import { computePosition, offset, flip, shift } from '@floating-ui/dom';
  import { db, lookup } from '../lib/store.svelte.js';
  import { isMastered } from '../lib/quiz.js';
  import { playLine } from '../lib/audio.js';
  import { lineText } from '../lib/texts.js';
  import Hanzi from './Hanzi.svelte';
  import TextQuiz from './TextQuiz.svelte';
  /** Text reader: ruby pinyin, tap → tooltip with pinyin + meaning (koncepcja §6.7). */
  let { id, text, byHanzi, onback } = $props();

  let pinyin = $state(true);
  let translations = $state(false);
  let shown = $state(new Set());    // lines with translation revealed
  let active = $state(null);        // { key, seg }
  let tip = $state();

  async function tap(e, seg, key) {
    if (active?.key === key) return (active = null);
    const anchor = e.currentTarget;
    active = { key, seg };
    const wid = byHanzi.get(seg[0]);
    if (wid) lookup(wid);
    await tick();
    const { x, y } = await computePosition(anchor, tip, { strategy: 'fixed', placement: 'top', middleware: [offset(8), flip(), shift({ padding: 10 })] });
    Object.assign(tip.style, { left: x + 'px', top: y + 'px' });
  }

  const cls = (h) => {
    const wid = byHanzi.get(h);
    if (!wid) return '';
    return isMastered(db.progress[wid]) ? 'lw master' : 'lw';
  };
  /** Glue punctuation to the word before it, so it never starts a line. */
  function groups(seg) {
    const out = [];
    seg.forEach((x, j) => {
      if (x.length === 1 && out.length) out.at(-1).punct.push(x[0]);
      else out.push({ seg: x, j, punct: [] });
    });
    return out;
  }
  const speakLine = (i) => playLine(id, i, lineText(text.lines[i]));
  const toggleLine = (i) => { const s = new Set(shown); s.has(i) ? s.delete(i) : s.add(i); shown = s; };
  const close = (e) => { if (active && !e.target.closest?.('.seg, .tip')) active = null; };
</script>

{#snippet segView(seg, key)}
  {#if seg.length === 1}<span class="punct">{seg[0]}</span>{:else}<span class="seg {cls(seg[0])}" class:on={active?.key === key}><Hanzi h={seg[0]} p={seg[1]} always={pinyin} hide={!pinyin} onclick={(e) => tap(e, seg, key)} /></span>{/if}
{/snippet}

<svelte:window onscrollcapture={() => (active = null)} onpointerdown={close} />

<div class="reader">
  <div class="top">
    <button class="icon-btn" aria-label="Back" onclick={onback}><Icon name="back" size={22} /></button>
    <div class="t"><b>{text.title}</b><span class="zh muted">{text.zh}</span></div>
  </div>
  <div class="toggles">
    <button class="chip" class:on={pinyin} onclick={() => (pinyin = !pinyin)}>Pinyin</button>
    <button class="chip" class:on={translations} onclick={() => (translations = !translations)}>Translations</button>
  </div>

  <div class="lines">
    {#each text.lines as line, i}
      <div class="line">
        <div class="zhline">
          <span class="who">{@render segView(line.who, `${i}w`)}<span class="punct">：</span></span>
          {#each groups(line.seg) as g}<span class="grp">{@render segView(g.seg, `${i}-${g.j}`)}{#each g.punct as p}<span class="punct">{p}</span>{/each}</span>{/each}
        </div>
        <div class="tools">
          <button class="icon-btn sm" aria-label="Read line aloud" onclick={() => speakLine(i)}><Icon name="speaker" size={18} /></button>
          <button class="icon-btn sm" aria-label="Show translation" onclick={() => toggleLine(i)}><Icon name="eye" size={18} /></button>
        </div>
        {#if translations || shown.has(i)}<p class="en" transition:fade={{ duration: MOTION.fast }}>{line.en}</p>{/if}
      </div>
    {/each}
  </div>

  <TextQuiz {id} {text} />
</div>

{#if active}
  <div class="tip" bind:this={tip} transition:fade={{ duration: MOTION.fast }}>
    <b>{active.seg[1]}</b><span>{active.seg[2]}</span>
  </div>
{/if}

<style>
  .top { display: flex; align-items: center; gap: 6px; margin: 4px 0 8px -8px; }
  .t { display: flex; flex-direction: column; }
  .toggles { display: flex; gap: 8px; margin-bottom: 16px; }
  .line { position: relative; padding: 10px 0 12px; border-bottom: 1px solid var(--line); }
  .zhline { font-size: 1.5rem; line-height: 2.1; padding-right: 72px; }
  .who { color: var(--ink-2); }
  .punct { font-family: var(--font-hanzi); }
  .grp { display: inline-block; white-space: nowrap; }
  .seg { display: inline-block; border-radius: var(--r-xs); }
  .seg.on { background: var(--surface-2); }
  .seg.lw :global(ruby) { text-decoration: underline dotted var(--platinum) 2px; text-underline-offset: 6px; }
  .seg.master :global(ruby) { text-decoration-color: var(--water-c); text-decoration-style: solid; }
  .tools { position: absolute; top: 14px; right: 0; display: flex; }
  .sm { width: 36px; height: 36px; color: var(--ink-2); }
  .en { margin: 2px 0 0; color: var(--ink-2); font-size: 0.95rem; }
  .tip {
    position: fixed; z-index: 40; max-width: 240px; padding: 8px 12px; border-radius: var(--r-md);
    background: var(--ink); color: var(--bg); display: flex; flex-direction: column; gap: 2px; box-shadow: var(--shadow-lg);
    font-size: 0.9rem; pointer-events: none;
  }
  .tip b { font-size: 1.05rem; }
</style>
