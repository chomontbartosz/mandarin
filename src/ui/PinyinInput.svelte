<script>
  import { untrack } from 'svelte';
  import { app } from '../lib/app.svelte.js';
  import { db } from '../lib/store.svelte.js';
  import { search, readings, hanziCandidates } from '../lib/dict.js';
  import { parseInput, formatInput, answerSyllables, syllablesOf, toneTarget } from '../lib/pinyin.js';
  import { ownKeyboard, applyKey } from '../lib/keyboard.js';
  import Suggestions from './Suggestions.svelte';
  import Keyboard from './Keyboard.svelte';
  /**
   * QWERTY → pinyin → hanzi (koncepcja §6.4).
   * mode 'word'   → onpick(word): tone row + hanzi with pinyin & meaning
   * mode 'pinyin' → onsubmit(syllables[]): the field shows tones live ('ér ·zi'), one Check for the whole answer
   * mode 'hanzi'  → onpick(word): IME-like hanzi only (answer guaranteed visible)
   * Keyboard: own (installed app) — suggestions docked above our keys; system — suggestions right under the field.
   */
  let {
    mode = 'word', within = null, added = new Set(), answer = null,
    onpick = null, onsubmit = null, placeholder = 'Type pinyin…', autofocus = false, disabled = false, start = '',
  } = $props();

  let q = $state(untrack(() => start)); // start: text to search for (e.g. a row from Import), set once
  let tone = $state(null);   // chosen reading (word / hanzi mode)
  let picked = $state(null); // syllable tapped in "Tone for" (pinyin mode); null = first one without a tone
  let input, wrap;
  const own = ownKeyboard(db.settings.keyboard);
  let open = $state(false);  // own keyboard visible
  let typing = $state(false); // system keyboard: field focused on a touch screen
  let kbH = $state(0);

  const dict = $derived(app.dict);
  const n = $derived(answer ? syllablesOf(answer.p).length : 0);

  // ── pinyin mode: everything is derived from the text in the field
  const syl = $derived(mode === 'pinyin' ? parseInput(q) : []);
  const at = $derived(toneTarget(syl, picked));
  const cur = $derived(syl[at]);
  const preview = $derived(formatInput(syl)); // exactly what was typed — never hint the syllable count

  // ── word / hanzi modes
  const readingRow = $derived(mode !== 'pinyin' && q.trim() ? readings(dict, q, within) : []);
  const cands = $derived.by(() => {
    if (!q.trim() || mode === 'pinyin') return [];
    if (mode === 'word') return search(dict, q, { tone, within, english: !!within && !own });
    return hanziCandidates(dict, q, { tone, answer });
  });
  const any = $derived((mode === 'pinyin' && !!cur) || readingRow.length > 0 || cands.length > 0);

  function changed() {
    tone = null;
    picked = null;
    if (mode === 'pinyin' && /\d/.test(q)) q = formatInput(parseInput(q)) + (/\d$/.test(q) ? ' ' : ''); // digits → tone marks
  }
  const press = (k) => { q = applyKey(q, k); changed(); };

  // Taps on suggestions never move focus: an open system keyboard stays open, a closed one stays closed.
  const setTone = (t) => { q = formatInput(syl.map((s, i) => (i === at ? { ...s, tone: t } : s))) + ' '; picked = null; };
  const setReading = (r) => (tone = tone === r ? null : r);
  function pick(w) {
    onpick?.(w);
    if (mode === 'word') { q = ''; tone = null; }
  }
  function submit() {
    if (mode === 'pinyin' && syl.length) onsubmit?.(answerSyllables(syl, n));
    else if (cands.length && mode === 'hanzi') pick(cands[0]);
    else if (mode === 'word') open = false;
  }

  // System keyboard: scroll only as much as needed so the field AND its suggestions sit just above the keyboard
  // (the visual viewport) — the question above stays in view (the old "field to the top" hid it).
  function lift() {
    if (!matchMedia('(pointer: coarse)').matches) return;
    typing = true;
    setTimeout(fit, 350);
  }
  function fit() {
    const vv = window.visualViewport;
    if (!typing || !wrap || !vv) return;
    const r = wrap.getBoundingClientRect(), top = r.top - vv.offsetTop, bottom = r.bottom - vv.offsetTop;
    let dy = Math.max(0, bottom - (vv.height - 12));
    if (top - dy < 12) dy = top - 12;
    if (Math.abs(dy) < 4) return;
    let el = wrap.parentElement;
    while (el && !(el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement;
    (el ?? document.scrollingElement).scrollBy({ top: dy, behavior: 'smooth' });
  }
  $effect(() => {
    if (!typing) return;
    any; cands.length; // the suggestion bar grew or shrank → refit
    const t = setTimeout(fit, 60);
    window.visualViewport?.addEventListener('resize', fit);
    return () => { clearTimeout(t); window.visualViewport?.removeEventListener('resize', fit); };
  });
  $effect(() => {
    if (!autofocus || disabled) return;
    if (own) open = true;
    else setTimeout(() => input?.focus(), 300);
  });
  // Physical keyboard while our keyboard is in use (desktop testing, iPad with a keyboard).
  function hardKey(e) {
    if (!own || !open || disabled || e.metaKey || e.ctrlKey) return;
    if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toLowerCase());
    else if (/^[0-5]$/.test(e.key)) { q += e.key; changed(); }
    else if (e.key === 'Backspace') press('back');
    else if (e.key === ' ') press('space');
    else if (e.key === 'Enter') submit();
    else return;
    e.preventDefault();
  }
  // Scrolling areas (practice, sheets) pad their bottom by --kb-h so nothing hides under our keyboard.
  $effect(() => {
    // own keyboard: its real height; system keyboard: room to scroll the field up to the top.
    const h = own && open && !disabled ? kbH + 'px' : typing && !disabled ? '60vh' : '0px';
    document.documentElement.style.setProperty('--kb-h', h);
    return () => document.documentElement.style.setProperty('--kb-h', '0px');
  });
  const keep = (e) => e.preventDefault();
  const sugg = { onsyl: (i) => (picked = i), ontone: setTone, onreading: setReading, onpick: pick, onsubmit: submit };
</script>

<svelte:window onkeydown={hardKey} />

<div class="pi" bind:this={wrap}>
  {#if own}
    <button class="field fake" class:empty={!q} class:on={open && !disabled} onclick={() => (open = true)} {disabled} data-nohx>
      {#if !q && open && !disabled}<i class="caret"></i>{/if}<span>{q || placeholder}</span>{#if q && open && !disabled}<i class="caret"></i>{/if}
    </button>
  {:else}
    <input
      class="field" bind:this={input} bind:value={q} oninput={changed} onfocus={lift} onblur={() => (typing = false)} {placeholder} {disabled}
      autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="done"
      onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), submit())}
    />
    {#if any}
      <div class="bar" onpointerdown={keep} onmousedown={keep} role="toolbar" tabindex="-1">
        <Suggestions {mode} {syl} {at} {cur} {preview} {readingRow} {cands} {tone} {added} {disabled} {...sugg} />
      </div>
    {/if}
  {/if}
</div>

{#if own && open && !disabled}
  <Keyboard onkey={press} onenter={submit} enter={mode === 'pinyin' ? 'Check' : mode === 'hanzi' ? 'Pick' : 'Done'}
    onclose={mode === 'word' ? () => (open = false) : null} bind:height={kbH}>
    {#if any}
      <Suggestions {mode} {syl} {at} {cur} {preview} {readingRow} {cands} {tone} {added} {disabled} check={false} {...sugg} />
    {:else}
      <p class="idle">{placeholder}</p>
    {/if}
  </Keyboard>
{/if}

<style>
  .pi { display: flex; flex-direction: column; gap: 10px; scroll-margin-top: 12px; }
  .field { font-size: 1.2rem; letter-spacing: 0.02em; }
  .fake { display: flex; align-items: center; text-align: left; min-height: 52px; }
  .fake.empty span { color: var(--ink-2); }
  .fake.on { box-shadow: inset 0 0 0 1.5px var(--ink); }
  .caret { flex: none; width: 2px; height: 1.3em; margin: 0 1px; background: var(--ink); animation: caret-blink 1s steps(1) infinite; }
  .bar { display: flex; flex-direction: column; }
  .idle { margin: 6px 4px; font-size: 0.85rem; color: var(--ink-2); }
</style>
