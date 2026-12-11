<script>
  import { app } from '../lib/app.svelte.js';
  import { search, readings, hanziCandidates } from '../lib/dict.js';
  import { mark, parseInput, formatInput, answerSyllables, syllablesOf } from '../lib/pinyin.js';
  import Icon from './Icon.svelte';
  /**
   * QWERTY → pinyin → hanzi (plan §6.4).
   * mode 'word'   → onpick(word): tone row + hanzi with pinyin & meaning
   * mode 'pinyin' → onsubmit(syllables[]): the field shows tones live ('ér zi'),
   *                 5 tone variants for the chosen syllable, one Check for the whole answer
   * mode 'hanzi'  → onpick(word): IME-like hanzi only (answer guaranteed visible)
   */
  let {
    mode = 'word', within = null, added = new Set(), answer = null,
    onpick = null, onsubmit = null, placeholder = 'Type pinyin…', autofocus = false, disabled = false,
  } = $props();

  let q = $state('');
  let tone = $state(null);   // chosen reading (word / hanzi mode)
  let active = $state(0);    // syllable whose tone the row sets (pinyin mode)
  let input;

  const dict = $derived(app.dict);
  const n = $derived(answer ? syllablesOf(answer.p).length : 0);

  // ── pinyin mode: everything is derived from the text in the field
  const syl = $derived(mode === 'pinyin' ? parseInput(q) : []);
  const at = $derived(Math.min(active, syl.length - 1));
  const cur = $derived(syl[at]);
  const preview = $derived(formatInput(syl)); // exactly what was typed — never hint the syllable count

  function setTone(t) {
    const next = syl.map((s, i) => (i === at ? { ...s, tone: t } : s));
    q = formatInput(next) + ' ';
    active = Math.min(at + 1, next.length - 1);
    input?.focus();
  }

  // ── word / hanzi modes
  const readingRow = $derived(mode !== 'pinyin' && q.trim() ? readings(dict, q, within) : []);
  const cands = $derived.by(() => {
    if (!q.trim() || mode === 'pinyin') return [];
    if (mode === 'word') return search(dict, q, { tone, within, english: !!within });
    return hanziCandidates(dict, q, { tone, answer });
  });

  function oninput() {
    tone = null;
    if (mode !== 'pinyin') return;
    if (/\d/.test(q)) q = formatInput(parseInput(q)) + (/\d$/.test(q) ? ' ' : ''); // digits → tone marks
    active = Math.max(0, parseInput(q).length - 1);
  }

  function pick(w) {
    onpick?.(w);
    if (mode === 'word') { q = ''; tone = null; input?.focus(); }
  }

  function submit() {
    if (mode === 'pinyin' && syl.length) onsubmit?.(answerSyllables(syl, n));
    else if (cands.length && mode === 'hanzi') pick(cands[0]);
  }

  // Keep the suggestion bar right above the phone keyboard (VisualViewport API).
  let kb = $state(0);
  let focused = $state(false);
  $effect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const f = () => (kb = Math.max(0, innerHeight - vv.height - vv.offsetTop));
    vv.addEventListener('resize', f);
    vv.addEventListener('scroll', f);
    f();
    return () => { vv.removeEventListener('resize', f); vv.removeEventListener('scroll', f); };
  });
  $effect(() => { if (autofocus) setTimeout(() => input?.focus(), 300); });
  const keep = (e) => e.preventDefault(); // tapping the bar must not close the keyboard
</script>

<div class="pi">
  <input
    class="field" bind:this={input} bind:value={q} {oninput} {placeholder} {disabled}
    autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="done"
    onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), submit())}
    onfocus={() => (focused = true)} onblur={() => (focused = false)}
  />

  {#if (mode === 'pinyin' && cur) || readingRow.length || cands.length}
    <div class="bar" class:float={focused && kb > 80} style:bottom="{kb}px" onpointerdown={keep} role="toolbar" tabindex="-1">
      {#if mode === 'pinyin' && cur}
        {#if syl.length > 1}
          <div class="row which">
            <span class="cap">Tone for</span>
            {#each syl as s, i}
              <button class="syl" class:on={i === at} onclick={() => (active = i)} {disabled}>{mark(s.base, s.tone ?? 5)}</button>
            {/each}
          </div>
        {/if}
        <div class="row tones">
          {#each [1, 2, 3, 4, 5] as t}
            <button class="chip tone" class:on={cur.tone === t} onclick={() => setTone(t)} {disabled} title={t === 5 ? 'neutral tone' : `tone ${t}`}>
              {t === 5 ? '·' + mark(cur.base, 5) : mark(cur.base, t)}
            </button>
          {/each}
        </div>
        <button class="btn check" onclick={submit} {disabled}>Check<span class="ans">{preview}</span></button>
      {:else}
        {#if readingRow.length}
          <div class="row tones">
            {#each readingRow as r}
              <button class="chip tone" class:on={tone === r} onclick={() => { tone = tone === r ? null : r; input?.focus(); }}>{r}</button>
            {/each}
          </div>
        {/if}
        {#if cands.length}
          <div class="row">
            {#each cands as w (w.id)}
              {@const has = added.has(w.id)}
              <button class="cand" class:has class:big={mode === 'hanzi'} onclick={() => !has && pick(w)} {disabled}>
                <span class="h zh">{w.h}</span>
                {#if mode === 'word'}
                  <span class="p">{w.p}</span>
                  <span class="m">{#if has}<Icon name="check" size={12} stroke={2.2} /> added{:else}{w.m[0]}{/if}</span>
                {/if}
              </button>
            {/each}
          </div>
        {/if}
      {/if}
    </div>
  {/if}
</div>

<style>
  .pi { display: flex; flex-direction: column; gap: 10px; }
  .field { font-size: 1.2rem; letter-spacing: 0.02em; }
  .bar { display: flex; flex-direction: column; gap: 8px; }
  .bar.float {
    position: fixed; left: 0; right: 0; z-index: 50; padding: 8px 10px;
    background: color-mix(in srgb, var(--bg) 94%, transparent); backdrop-filter: blur(10px); border-top: 1px solid var(--line);
  }
  .row { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; align-items: center; }
  .cap { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); margin-right: 4px; flex: none; }
  .syl { flex: none; min-width: 48px; padding: 6px 12px; border-radius: var(--r-sm); font-size: 1.05rem; color: var(--ink-2); }
  .syl.on { color: var(--ink); background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--ink); }
  .tone { font-size: 1.05rem; flex: none; min-width: 58px; justify-content: center; }
  .check { width: 100%; gap: 10px; }
  .ans { font-weight: 400; opacity: 0.75; }
  .cand {
    flex: none; display: flex; flex-direction: column; align-items: center; min-width: 64px; max-width: 140px;
    padding: 8px 10px; border-radius: var(--r-sm); background: var(--surface); box-shadow: var(--shadow);
  }
  .cand.big { min-width: 56px; padding: 10px 14px; }
  .cand .h { font-size: 1.5rem; line-height: 1.2; }
  .cand.big .h { font-size: 1.7rem; }
  .cand .p { font-size: 0.8rem; color: var(--ink-2); }
  .cand .m { display: flex; align-items: center; gap: 3px; font-size: 0.72rem; color: var(--ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px; }
  .cand.has { opacity: 0.45; }
</style>
