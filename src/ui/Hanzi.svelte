<script>
  /**
   * Hanzi with pinyin over each character via native <ruby> (koncepcja §6.10).
   * always = pinyin visible even in expert mode; hide = never show pinyin (would give the answer away).
   */
  let { h, p = '', always = false, hide = false, onclick = null, cls = '', title = undefined } = $props();

  const pairs = $derived.by(() => {
    const chars = [...h];
    const syl = p ? p.trim().split(/\s+/) : [];
    if (syl.length === chars.length) return chars.map((c, i) => [c, syl[i]]);
    return [[h, p]]; // erhua etc.: pinyin over the whole word
  });
</script>

<svelte:element
  this={onclick ? 'button' : 'span'}
  class="hz {cls}"
  class:always
  class:no-pinyin={hide || !p}
  {onclick}
  {title}
  role={onclick ? 'button' : undefined}
><ruby>{#each pairs as [c, s]}{c}<rt>{s}</rt>{/each}</ruby></svelte:element>

<style>
  .hz { font-family: var(--font-hanzi); display: inline-block; line-height: 1.9; color: inherit; }
  button.hz { padding: 0; border-radius: var(--r-xs); transition: background var(--t-fast); }
  ruby { ruby-align: center; }
</style>
