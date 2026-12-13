<script>
  import HanziWriter from 'hanzi-writer';
  /** Stroke-order animation (Hanzi Writer), characters one after another. Tap replays. */
  let { h, size = 110 } = $props();

  let box;
  let writers = [];

  const color = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  async function animate() {
    for (const w of writers) w.hideCharacter();
    for (const w of writers) await new Promise((done) => w.animateCharacter({ onComplete: done }));
  }

  $effect(() => {
    box.innerHTML = '';
    writers = [...h].filter((c) => /\p{Script=Han}/u.test(c)).map((c) => {
      const el = document.createElement('div');
      box.appendChild(el);
      return HanziWriter.create(el, c, {
        width: size, height: size, padding: 6, showOutline: true, showCharacter: false,
        strokeColor: color('--ink'), outlineColor: color('--line'), radicalColor: color('--seal'),
        strokeAnimationSpeed: 1.4, delayBetweenStrokes: 120, onLoadCharDataError: () => {},
      });
    });
    const t = setTimeout(animate, 350);
    return () => clearTimeout(t);
  });
</script>

<button class="strokes" bind:this={box} onclick={animate} aria-label="Replay stroke order"></button>

<style>
  .strokes { display: flex; justify-content: center; gap: 6px; flex-wrap: wrap; min-height: 60px; }
  .strokes :global(div) {
    border-radius: var(--r-md); background:
      linear-gradient(var(--line), var(--line)) center / 100% 1px no-repeat,
      linear-gradient(var(--line), var(--line)) center / 1px 100% no-repeat, var(--surface);
  }
</style>
