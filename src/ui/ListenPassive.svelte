<script>
  import { onDestroy } from 'svelte';
  import { db, libraryIds } from '../lib/store.svelte.js';
  import { W } from '../lib/app.svelte.js';
  import { play, stopAudio } from '../lib/audio.js';
  import { shuffle } from '../lib/distractors.js';
  import { wordScore } from '../lib/stats.js';
  import Icon from './Icon.svelte';
  import Hanzi from './Hanzi.svelte';
  /** Passive listening: library words on a loop — word, pause, word again, meaning. Weakest words first. */
  let { onback } = $props();

  const queue = shuffle(libraryIds()).map(W).filter(Boolean).sort((a, b) => wordScore(db.progress[a.id]) - wordScore(db.progress[b.id]));
  let i = $state(0), playing = $state(false), reveal = $state(false), timer;
  const word = $derived(queue[i % queue.length]);

  const wait = (ms, fn) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  function cycle() {
    if (!playing) return;
    reveal = false;
    play(word, { onend: () => wait(1400, () => {
      reveal = true;
      play(word, { slow: true, onend: () => wait(2200, () => { i++; cycle(); }) });
    }) });
  }
  function toggle() {
    playing = !playing;
    if (playing) cycle(); else { stopAudio(); clearTimeout(timer); }
  }
  const skip = () => { stopAudio(); clearTimeout(timer); i++; if (playing) cycle(); else reveal = false; };
  onDestroy(() => { stopAudio(); clearTimeout(timer); });
</script>

<div class="passive">
  <div class="top">
    <button class="icon-btn" aria-label="Back" onclick={onback}><Icon name="back" size={22} /></button>
    <b>Passive listening</b>
  </div>
  {#if !queue.length}
    <p class="muted">Add words to your library first.</p>
  {:else}
    <p class="muted hint">Words from your library, weakest first. Say each one aloud after the voice.</p>
    <div class="stage">
      <p class="count muted">{(i % queue.length) + 1} / {queue.length}</p>
      <p class="h zh-display"><Hanzi h={word.h} p={word.p} always={reveal} hide={!reveal} /></p>
      <p class="m" class:on={reveal}>{reveal ? word.m.slice(0, 2).join('; ') : ' '}</p>
    </div>
    <div class="controls">
      <button class="play" onclick={toggle} aria-label={playing ? 'Pause' : 'Play'}><Icon name={playing ? 'pause' : 'play'} size={30} /></button>
      <button class="icon-btn skip" onclick={skip} aria-label="Next word"><Icon name="skip" size={26} /></button>
    </div>
  {/if}
</div>

<style>
  .passive { display: flex; flex-direction: column; gap: 12px; }
  .top { display: flex; align-items: center; gap: 8px; }
  .hint { margin: 0; font-size: 0.92rem; }
  .stage { text-align: center; padding: 28px 0 12px; }
  .count { margin: 0; font-variant-numeric: tabular-nums; }
  .h { font-size: clamp(3.2rem, 18vw, 5rem); margin: 18px 0 8px; }
  .m { min-height: 1.5em; margin: 0; color: var(--ink-2); opacity: 0; transition: opacity var(--t-slow); }
  .m.on { opacity: 1; }
  .controls { display: flex; justify-content: center; align-items: center; gap: 18px; }
  .play { width: 72px; height: 72px; border-radius: 50%; background: var(--ink); color: var(--bg); box-shadow: var(--shadow); display: grid; place-items: center; }
  .skip { color: var(--ink-2); }
</style>
