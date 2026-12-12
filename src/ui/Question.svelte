<script>
  import { app, W } from '../lib/app.svelte.js';
  import Icon from './Icon.svelte';
  import AudioButtons from './AudioButtons.svelte';
  import { lessonsOf } from '../lib/store.svelte.js';
  import { SKILL } from '../lib/quiz.js';
  import { checkPinyin, syllablesOf } from '../lib/pinyin.js';
  import { meaningOptions, hanziOptions, pinyinOptions } from '../lib/distractors.js';
  import { play } from '../lib/audio.js';
  import { feel } from '../lib/fx.js';
  import Hanzi from './Hanzi.svelte';
  import PinyinInput from './PinyinInput.svelte';
  import Feedback from './Feedback.svelte';
  import WriteChars from './WriteChars.svelte';
  /** One question card (koncepcja §6.5). onanswer(result) → events; onnext() moves on. */
  let { item, form, onanswer, onnext } = $props();

  const word = $derived(W(item.w));
  const sk = $derived(SKILL[item.skill]);
  const lesson = $derived(lessonsOf(item.w).flatMap((l) => l.words));
  const ctx = $derived({ dict: app.dict, lesson });

  // Options are built once per question.
  const options = $derived.by(() => {
    if (form !== 'choice' || item.skill === 'writing') return [];
    if (item.skill === 'meaning') return meaningOptions(word, ctx).map((w) => ({ key: w.id, label: w.m.slice(0, 2).join('; '), ok: w.id === word.id, w }));
    if (item.skill === 'pinyin') { const right = syllablesOf(word.p).join(' '); return pinyinOptions(word, ctx).map((p) => ({ key: p, label: p, ok: p === right })); }
    return hanziOptions(word, ctx).map((w) => ({ key: w.id, label: w.h, p: w.p, ok: w.h === word.h, w }));
  });

  let result = $state(null);   // { correct, pick, given, almost, other }
  let hint = $state(0);        // hint level (0 = none); any hint makes the answer "assisted"
  let peek = $state(null);     // after answering: another option tapped to see what it is
  let shaking = $state(false);

  const PROMPT = { meaning: 'What does it mean?', pinyin: 'How is it read?', listening: 'What did you hear?', recall: 'Write it in Chinese', writing: 'Draw it — stroke by stroke' };
  let writer = $state();

  $effect(() => { if (item.skill === 'listening' || item.skill === 'writing') setTimeout(() => play(word), 200); });

  function finish(r) {
    if (result) return;
    result = r;
    onanswer({ correct: r.correct, hintUsed: hint > 0, dontKnow: !!r.dontKnow });
    if (r.correct) feel.correct();
    else { feel.wrong(); if (!r.dontKnow) { shaking = true; setTimeout(() => (shaking = false), 260); } }
  }

  const choose = (o) => finish({ correct: o.ok, pick: o.key, other: o.ok ? null : o.w });
  const submitPinyin = (sylls) => { const c = checkPinyin(sylls, word); finish({ correct: c.ok, almost: c.almost, given: sylls }); };
  const pickHanzi = (w) => finish({ correct: w.h === word.h, other: w.h === word.h ? null : w });

  function useHint() {
    hint++;
    if (item.skill === 'pinyin') play(word);
  }
  // Listening hint, step by step: the meaning first, then the pinyin letter by letter, without tones.
  const plain = $derived(syllablesOf(word.p).map((s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join(' '));
  const letters = $derived(plain.replace(/ /g, '').length);
  function shown(level) {
    let left = level - 1, out = '';
    for (const c of plain) { if (c !== ' ' && left-- <= 0) break; out += c; }
    return out.trimEnd() + ' …';
  }

  function key(e) {
    if (e.target.tagName === 'INPUT') return;
    if (!result && form === 'choice' && /^[1-4]$/.test(e.key)) choose(options[Number(e.key) - 1]);
  }
</script>

<svelte:window onkeydown={key} />

<div class="q" class:shake={shaking}>
  <p class="label"><span class="el zh-display" style="--c: var(--{sk.el}-c)">{sk.zh}</span> {sk.name}</p>
  <p class="prompt muted">{PROMPT[item.skill]}</p>

  <div class="stim">
    {#if item.skill === 'meaning'}
      <div class="big"><Hanzi h={word.h} p={word.p} /></div>
    {:else if item.skill === 'pinyin'}
      <div class="big"><Hanzi h={word.h} p={word.p} hide /></div>
    {:else if item.skill === 'listening'}
      <AudioButtons {word} size="lg" />
      {#if hint}<p class="hint">{word.m[0]}</p>{/if}
      {#if hint > 1}<p class="hint letters">{shown(hint)}</p>{/if}
    {:else if item.skill === 'writing'}
      <p class="en sm">{word.m.slice(0, 2).join('; ')}</p>
      <p class="hint">{word.p} <AudioButtons {word} size="sm" /></p>
    {:else}
      <p class="en">{word.m.slice(0, 2).join('; ')}</p>
      {#if hint}<p class="hint">{syllablesOf(word.p)[0]} …</p>{/if}
    {/if}
  </div>

  {#if item.skill === 'writing'}
    <WriteChars bind:this={writer} h={word.h} outline={hint > 0} disabled={!!result} size={[...word.h].length > 2 ? 110 : 150} onresult={(r) => finish({ correct: r.correct })} />
  {:else if form === 'choice'}
    <div class="options" class:wide={item.skill === 'meaning'}>
      {#each options as o, i (o.key)}
        {@const state = result ? (o.ok ? 'right' : o.key === result.pick ? 'wrong' : 'dim') : ''}
        <button class="opt {state}" class:zh={item.skill !== 'meaning' && item.skill !== 'pinyin'} class:peek={!!peek && o.w?.id === peek.id} disabled={!!result && !o.w}
          onclick={() => (result ? (peek = o.w) : choose(o))}>
          {#if o.p !== undefined}
            <Hanzi h={o.label} p={item.easy && item.skill === 'recall' ? o.p : ''} />
          {:else}{o.label}{/if}
          <kbd>{i + 1}</kbd>
        </button>
      {/each}
    </div>
    {#if result && peek}
      <p class="peeked"><b class="zh">{peek.h}</b> {peek.p} · <span class="muted">{peek.m.slice(0, 2).join('; ')}</span></p>
    {:else if result && options.some((o) => o.w)}
      <p class="peeked muted">Tap any option to see what it means.</p>
    {/if}
  {:else if item.skill === 'pinyin'}
    <PinyinInput mode="pinyin" answer={word} onsubmit={submitPinyin} autofocus disabled={!!result} placeholder="Type pinyin, then tap the tone" />
  {:else}
    <PinyinInput mode="hanzi" answer={word} onpick={pickHanzi} autofocus disabled={!!result} placeholder="Type pinyin, pick the hanzi" />
  {/if}

  {#if !result}
    <div class="helpers">
      {#if item.skill === 'pinyin' && hint}
        <button class="chip" onclick={useHint}><Icon name="speaker" size={17} /> Listen again</button>
      {:else if item.skill !== 'meaning'}
        {@const more = item.skill === 'listening' && hint && hint <= letters - 1}
        <button class="chip" disabled={hint && !more} onclick={useHint}><Icon name="hint" size={17} /> {more ? 'More' : 'Hint'}</button>
      {/if}
      <button class="chip" onclick={() => { writer?.reveal(); finish({ correct: false, dontKnow: true }); }}>I don't know</button>
    </div>
  {:else}
    <Feedback {word} {result} skill={item.skill} {onnext} />
  {/if}
</div>

<style>
  .q { display: flex; flex-direction: column; gap: 14px; }
  .label { margin: 0; display: flex; align-items: center; gap: 8px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); }
  .el { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 30%, transparent); color: var(--ink); font-size: 0.9rem; }
  .prompt { margin: 0; }
  .stim { min-height: 130px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .big { font-size: clamp(3rem, 16vw, 4.6rem); line-height: 1.1; }
  .big :global(.hz) { font-family: var(--font-hanzi-display); }
  .en { font-family: var(--font-accent); font-style: italic; font-size: 2rem; margin: 0; line-height: 1.2; }
  .hint { margin: 6px 0 0; color: var(--ink-2); font-size: 1.1rem; display: flex; align-items: center; justify-content: center; gap: 6px; }
  .en.sm { font-size: 1.5rem; }
  .options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .options.wide { grid-template-columns: 1fr; }
  .opt {
    position: relative; min-height: 64px; padding: 10px 14px; border-radius: var(--r); background: var(--surface);
    box-shadow: var(--shadow); font-size: 1rem; transition: background 0.3s, box-shadow 0.3s, opacity 0.3s;
  }
  .opt.zh { font-size: 1.9rem; font-family: var(--font-hanzi); }
  .opt.right { background: var(--ok-soft); box-shadow: inset 0 0 0 2px var(--ok); }
  .opt.right::after {
    content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
    background: linear-gradient(110deg, transparent 30%, color-mix(in srgb, var(--water-c) 35%, transparent) 45%, color-mix(in srgb, var(--wood-c) 35%, transparent) 55%, transparent 70%);
    background-size: 250% 100%; animation: sweep 0.5s ease-out forwards;
  }
  .opt.wrong { box-shadow: inset 0 0 0 2px var(--err); background: var(--err-soft); }
  .opt.dim { opacity: 0.45; }
  @keyframes sweep { from { background-position: 120% 0; } to { background-position: -20% 0; opacity: 0; } }
  kbd { position: absolute; top: 6px; right: 9px; font: 500 0.65rem var(--font-ui); color: var(--platinum); }
  @media (pointer: coarse) { kbd { display: none; } }
  .helpers { display: flex; justify-content: center; gap: 8px; margin-top: 4px; }
  .letters { font-family: var(--font-ui); letter-spacing: 0.08em; }
  .opt.peek { box-shadow: inset 0 0 0 2px var(--ink); opacity: 1; }
  .peeked { margin: 0; text-align: center; font-size: 0.95rem; }
  .peeked .zh { font-size: 1.3rem; }
</style>
