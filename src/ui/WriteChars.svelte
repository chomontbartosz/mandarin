<script>
  import { untrack } from 'svelte';
  import HanziWriter from 'hanzi-writer';
  import { WRITE_MAX_MISTAKES } from '../lib/quiz.js';
  /**
   * Draw a word by hand, character by character (Hanzi Writer quiz: stroke order and direction are checked).
   * outline = trace mode (grey character shown). onresult({ correct, mistakes[] }) after the last character.
   */
  let { h, outline = false, size = 150, onresult, disabled = false } = $props();

  const chars = [...h].filter((c) => /\p{Script=Han}/u.test(c));
  let at = $state(0);
  let mistakes = $state(chars.map(() => 0));
  let boxes = [];
  let writers = [];
  const color = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  function finish() {
    onresult?.({ correct: mistakes.every((m) => m <= WRITE_MAX_MISTAKES), mistakes: [...mistakes] });
  }
  function quiz(i) {
    at = i;
    if (i >= chars.length) return finish();
    writers[i].quiz({
      showHintAfterMisses: WRITE_MAX_MISTAKES, leniency: 1.15, highlightOnComplete: true,
      onMistake: () => mistakes[i]++,
      onComplete: () => setTimeout(() => quiz(i + 1), 250),
    });
  }

  // Created once: later changes of `outline` / `disabled` must not rebuild (and wipe) the drawing.
  $effect(() => untrack(() => {
    writers = chars.map((c, i) => HanziWriter.create(boxes[i], c, {
      width: size, height: size, padding: 8, showOutline: outline, showCharacter: false,
      strokeColor: color('--ink'), outlineColor: color('--line'), drawingColor: color('--ink'),
      highlightColor: color('--earth-c'), drawingWidth: 18,
      onLoadCharDataError: () => { mistakes[i] = 0; if (at === i) quiz(i + 1); },
    }));
    if (!disabled) quiz(0);
    return () => writers.forEach((w) => w.cancelQuiz?.());
  }));
  // Hint mid-way: show the outline on every character.
  $effect(() => { for (const w of writers) outline ? w.showOutline() : w.hideOutline(); });
  /** Stop drawing (e.g. "I don't know") and show the answer. */
  export function reveal() { writers.forEach((w) => { w.cancelQuiz(); w.showCharacter(); }); }
</script>

<div class="chars" style="--s: {size}px">
  {#each chars as c, i}
    <div class="grid" class:cur={i === at && !disabled} class:off={i > at && !disabled} bind:this={boxes[i]} aria-label="Write {i + 1} of {chars.length}"></div>
  {/each}
</div>

<style>
  .chars { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
  /* 田字格: border, centre cross and diagonals (dashed), like a practice sheet */
  .grid {
    width: var(--s); height: var(--s); border-radius: 10px; touch-action: none; background:
      repeating-linear-gradient(90deg, var(--line) 0 4px, transparent 4px 8px) center / 100% 1px no-repeat,
      repeating-linear-gradient(0deg, var(--line) 0 4px, transparent 4px 8px) center / 1px 100% no-repeat,
      linear-gradient(45deg, transparent calc(50% - 0.5px), color-mix(in srgb, var(--line) 60%, transparent) 50%, transparent calc(50% + 0.5px)),
      linear-gradient(-45deg, transparent calc(50% - 0.5px), color-mix(in srgb, var(--line) 60%, transparent) 50%, transparent calc(50% + 0.5px)),
      var(--surface);
    box-shadow: inset 0 0 0 1px var(--line); transition: box-shadow 0.2s, opacity 0.2s;
  }
  .grid.cur { box-shadow: inset 0 0 0 2px var(--earth-c); }
  .grid.off { opacity: 0.55; }
</style>
