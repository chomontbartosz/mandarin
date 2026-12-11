<script>
  import { fly } from 'svelte/transition';
  import AudioButtons from './AudioButtons.svelte';
  import { diffSyllables } from '../lib/pinyin.js';
  import { play } from '../lib/audio.js';
  import Hanzi from './Hanzi.svelte';
  /** After an answer: 对/错 stamp, full word, audio; auto-continue when correct (koncepcja §6.5). */
  let { word, result, skill, onnext } = $props();

  let left = false;
  let el;
  const go = () => { if (!left) { left = true; onnext(); } };

  $effect(() => {
    play(word);
    setTimeout(() => el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    if (result.correct) { const t = setTimeout(go, 1100); return () => clearTimeout(t); }
  });

  // The Enter that submitted the answer is still bubbling when this mounts — only later key presses continue.
  const born = performance.now();
  const key = (e) => { if (e.key === 'Enter' && e.timeStamp > born) { e.preventDefault(); go(); } };
</script>

<svelte:window onkeydown={key} />

<div class="fb" bind:this={el} class:ok={result.correct} in:fly={{ y: 24, duration: 220 }} onclick={() => result.correct && go()} role="presentation">
  <span class="stamp seal" class:ok={result.correct}>{result.correct ? '对' : '错'}</span>
  <div class="word">
    <span class="h"><Hanzi h={word.h} p={word.p} always /></span>
    <AudioButtons {word} size="sm" />
  </div>
  <p class="m">{word.m.slice(0, 3).join('; ')}</p>

  {#if !result.correct && skill === 'pinyin' && result.given}
    {#if result.almost}<p class="note">Almost — check the tone.</p>{/if}
    <p class="diff">
      you: {#each diffSyllables(result.given, word) as d}<b class:bad={!d.same}>{d.got || '·'}</b> {/each}
      · correct: <b>{word.p}</b>
    </p>
  {/if}
  {#if result.other}
    <p class="note">You picked <span class="zh">{result.other.h}</span> ({result.other.p}) — “{result.other.m[0]}”.</p>
  {/if}

  {#if !result.correct}
    <button class="btn big" onclick={go}>Continue</button>
  {/if}
</div>

<style>
  .fb { position: relative; padding: 18px 18px 16px; border-radius: var(--r); background: var(--err-soft); display: flex; flex-direction: column; gap: 6px; }
  .fb.ok { background: var(--ok-soft); }
  .stamp {
    position: absolute; top: -14px; right: 14px; width: 44px; height: 44px; font-size: 1.5rem;
    transform: rotate(-8deg); animation: stamp 0.35s var(--ease-back);
  }
  .stamp.ok { background: var(--ok); }
  @keyframes stamp { from { transform: scale(1.8) rotate(-8deg); opacity: 0; } }
  .word { display: flex; align-items: center; gap: 8px; }
  .h { font-size: 2rem; }
  .m { margin: 0; color: var(--ink-2); }
  .note { margin: 4px 0 0; font-size: 0.92rem; }
  .diff { margin: 0; font-size: 0.95rem; }
  .diff .bad { color: var(--err); text-decoration: underline; }
  .btn { margin-top: 10px; }
</style>
