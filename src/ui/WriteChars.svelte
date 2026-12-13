<script>
  import { untrack } from 'svelte';
  import HanziWriter from 'hanzi-writer';
  import { WRITE_HINT_AFTER, writeAllowance, SKILL } from '../lib/quiz.js';
  /**
   * Draw a word by hand, character by character (Hanzi Writer quiz: stroke order and direction are checked).
   * outline = trace mode (grey character shown). onresult({ correct, mistakes[] }) after the last character.
   * A character passes with slips on up to half of its strokes (writeAllowance); the counter shows how many are left.
   */
  let { h, outline = false, size = 150, onresult, disabled = false } = $props();

  const chars = [...h].filter((c) => /\p{Script=Han}/u.test(c));
  let at = $state(0);
  let mistakes = $state(chars.map(() => 0));
  let allow = $state(chars.map(() => 2)); // slips allowed per character, set once its stroke data loads
  let boxes = [];
  let writers = [];
  const color = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  function finish() {
    onresult?.({ correct: mistakes.every((m, i) => m <= allow[i]), mistakes: [...mistakes] });
  }
  function quiz(i) {
    at = i;
    if (i >= chars.length) return finish();
    writers[i].getCharacterData().then((c) => (allow[i] = writeAllowance(c.strokes.length))).catch(() => {});
    writers[i].quiz({
      showHintAfterMisses: WRITE_HINT_AFTER, leniency: 1.5, highlightOnComplete: true,
      onMistake: () => mistakes[i]++,
      onComplete: () => setTimeout(() => quiz(i + 1), 250),
    });
  }

  // Created once: later changes of `outline` / `disabled` must not rebuild (and wipe) the drawing.
  $effect(() => untrack(() => {
    writers = chars.map((c, i) => HanziWriter.create(boxes[i], c, {
      width: size, height: size, padding: 8, showOutline: outline, showCharacter: false,
      strokeColor: color('--ink'), outlineColor: color('--line'), drawingColor: color('--ink'),
      highlightColor: color(`--${SKILL.writing.el}-c`), drawingWidth: 18,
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
    <div class="cell">
      <div class="grid" class:cur={i === at && !disabled} class:off={i > at && !disabled} bind:this={boxes[i]} aria-label="Write {i + 1} of {chars.length}"></div>
      {#if !disabled && i <= at}<small class="slips" class:over={mistakes[i] > allow[i]}>{mistakes[i] > allow[i] ? 'Too many slips' : `Slips ${mistakes[i]} / ${allow[i]}`}</small>{/if}
    </div>
  {/each}
</div>

<style>
  .chars { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
  /* 田字格: border, centre cross and diagonals (dashed), like a practice sheet */
  .grid {
    width: var(--s); height: var(--s); border-radius: var(--r-sm); touch-action: none; background:
      repeating-linear-gradient(90deg, var(--line) 0 4px, transparent 4px 8px) center / 100% 1px no-repeat,
      repeating-linear-gradient(0deg, var(--line) 0 4px, transparent 4px 8px) center / 1px 100% no-repeat,
      linear-gradient(45deg, transparent calc(50% - 0.5px), color-mix(in srgb, var(--line) 60%, transparent) 50%, transparent calc(50% + 0.5px)),
      linear-gradient(-45deg, transparent calc(50% - 0.5px), color-mix(in srgb, var(--line) 60%, transparent) 50%, transparent calc(50% + 0.5px)),
      var(--surface);
    box-shadow: inset 0 0 0 1px var(--line); transition: box-shadow var(--t-base), opacity var(--t-base);
  }
  .grid.cur { box-shadow: inset 0 0 0 2px var(--earth-c); }
  .grid.off { opacity: 0.55; }
  .cell { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .slips { font-size: 0.72rem; color: var(--ink-2); font-variant-numeric: tabular-nums; }
  .slips.over { color: var(--err); }
</style>
