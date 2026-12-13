<script>
  import { onDestroy } from 'svelte';
  import { playLine, stopAudio } from '../lib/audio.js';
  import { lineText } from '../lib/texts.js';
  import Icon from './Icon.svelte';
  import Hanzi from './Hanzi.svelte';
  /** LISTEN → story: the whole dialogue plays line by line, the current line lights up (karaoke). */
  let { id, text, onback } = $props();

  let at = $state(-1);            // line playing (-1 = stopped)
  let playing = $state(false);
  let showText = $state(true);    // off = ears only: a line appears after it was heard
  let pinyin = $state(true), en = $state(false), slow = $state(false);
  let heard = $state(0);          // lines heard so far (ears-only mode reveals these)
  let lines = $state([]);
  let timer;

  function go(i) {
    clearTimeout(timer);
    if (i >= text.lines.length) { playing = false; at = -1; return; }
    at = i; playing = true;
    lines[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    playLine(id, i, lineText(text.lines[i]), { slow, onend: () => { heard = Math.max(heard, i + 1); timer = setTimeout(() => go(i + 1), 650); } });
  }
  function toggle() {
    if (playing) { stopAudio(); clearTimeout(timer); playing = false; }
    else go(at < 0 ? 0 : at);
  }
  onDestroy(() => { stopAudio(); clearTimeout(timer); });
</script>

<div class="story">
  <div class="top">
    <button class="icon-btn" aria-label="Back" onclick={onback}><Icon name="back" size={22} /></button>
    <div class="t"><b>{text.title}</b><span class="zh muted">{text.zh}</span></div>
  </div>
  <div class="chips">
    <button class="chip" class:on={showText} onclick={() => (showText = !showText)}>Text</button>
    <button class="chip" class:on={pinyin} onclick={() => (pinyin = !pinyin)}>Pinyin</button>
    <button class="chip" class:on={en} onclick={() => (en = !en)}>Translation</button>
    <button class="chip" class:on={slow} onclick={() => (slow = !slow)}>Slow</button>
  </div>

  <div class="lines">
    {#each text.lines as line, i}
      {@const visible = showText || i < heard || i === at}
      <button class="line" class:now={i === at} class:past={at >= 0 && i < at} bind:this={lines[i]} onclick={() => go(i)}>
        {#if visible}
          <span class="who muted">{line.who[0]}</span>
          <span class="zh">{#each line.seg as s}{#if s.length === 1}{s[0]}{:else}<Hanzi h={s[0]} p={s[1]} always={pinyin} hide={!pinyin} />{/if}{/each}</span>
          {#if en}<span class="en muted">{line.en}</span>{/if}
        {:else}
          <span class="hidden" aria-label="Line {i + 1}, not heard yet">· · ·</span>
        {/if}
      </button>
    {/each}
  </div>

  <div class="player">
    <button class="play" onclick={toggle} aria-label={playing ? 'Pause' : 'Play'}><Icon name={playing ? 'pause' : 'play'} size={30} /></button>
  </div>
</div>

<style>
  .story { display: flex; flex-direction: column; gap: 10px; padding-bottom: 110px; }
  .top { display: flex; align-items: center; gap: 8px; }
  .t { display: flex; flex-direction: column; }
  .chips { display: flex; gap: 6px; flex-wrap: wrap; }
  .lines { display: flex; flex-direction: column; gap: 6px; }
  .line { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; padding: 10px 12px; border-radius: var(--r); color: var(--ink); transition: background var(--t-slow), opacity var(--t-slow); }
  .line.now { background: var(--surface); box-shadow: var(--shadow); }
  .line.past { opacity: 0.55; }
  .who { font-size: 0.8rem; }
  .zh { font-size: 1.45rem; line-height: 2; }
  .en { font-size: 0.92rem; }
  .hidden { letter-spacing: 0.3em; color: var(--ink-2); padding: 6px 0; }
  .player { position: fixed; left: 0; right: 0; bottom: calc(env(safe-area-inset-bottom) + 76px); display: flex; justify-content: center; pointer-events: none; }
  .play { pointer-events: auto; width: 68px; height: 68px; border-radius: 50%; background: var(--ink); color: var(--bg); box-shadow: var(--shadow); display: grid; place-items: center; }
</style>
