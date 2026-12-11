<script>
  import { onDestroy } from 'svelte';
  import { fly } from 'svelte/transition';
  import { app, W } from '../lib/app.svelte.js';
  import { db, addXP } from '../lib/store.svelte.js';
  import { DRILLS, SPEED_SECONDS, matchRounds, toneItems, gapItems, orderItems, speedItem, dictationItems } from '../lib/drills.js';
  import { loadExtras } from '../lib/extras.js';
  import { feel } from '../lib/fx.js';
  import { play } from '../lib/audio.js';
  import { toast } from '../lib/app.svelte.js';
  import Icon from './Icon.svelte';
  import Hanzi from './Hanzi.svelte';
  import DrillMatch from './DrillMatch.svelte';
  import DrillTones from './DrillTones.svelte';
  import DrillOrder from './DrillOrder.svelte';
  import DrillDictation from './DrillDictation.svelte';
  /** Drill screen (koncepcja §6.6.1): shell, choice questions (gap, speed) and the result. XP only, no elements. */
  let { config, onclose } = $props();

  const def = DRILLS.find((d) => d.id === config.type);
  const words = config.words.map(W).filter(Boolean);
  let items = $state.raw(null), i = $state(0), ok = $state(0), total = $state(0), xp = $state(0), done = $state(false);
  let picked = $state(null), left = $state(SPEED_SECONDS), timer;

  async function init() {
    const ex = ['gap', 'order'].includes(def.id) ? await loadExtras() : null;
    const n = config.n;
    items = def.id === 'match' ? matchRounds(words) : def.id === 'tones' ? toneItems(words, n)
      : def.id === 'dictation' ? dictationItems(words, db.progress, n)
      : def.id === 'gap' ? gapItems(words, { ex, dict: app.dict, n }) : def.id === 'order' ? orderItems(words, { ex, dict: app.dict, n })
      : [speedItem(words, app.dict)];
    if (!items.length) done = true;
    if (def.id === 'speed') timer = setInterval(() => { if (--left <= 0) { clearInterval(timer); done = true; } }, 1000);
  }
  init();
  onDestroy(() => clearInterval(timer));

  /** Every answer: XP for correct ones (the daily goal toast comes from the store). */
  function result(correct) {
    total++;
    if (!correct) return feel.wrong();
    ok++; xp += def.xp; feel.correct();
    if (addXP(def.xp)) toast('Daily goal reached', { holo: true });
  }
  function next() {
    picked = null;
    if (def.id === 'speed') { items = [speedItem(words, app.dict)]; return; }
    if (++i >= items.length) done = true;
  }
  function choose(w) {
    if (picked) return;
    picked = w;
    const item = items[i];
    result(w.h === item.word.h);
    if (def.id === 'gap') play(item.word);
    setTimeout(next, def.id === 'speed' ? (w.h === item.word.h ? 250 : 900) : 1300);
  }
  const progress = $derived(def.id === 'speed' ? left / SPEED_SECONDS : items?.length ? i / items.length : 0);
</script>

<div class="drill" in:fly={{ y: 40, duration: 250 }}>
  <header>
    <button class="icon-btn" aria-label="Close" onclick={onclose}><Icon name="close" /></button>
    <span class="bar"><i style="width: {progress * 100}%"></i></span>
    <span class="count">{def.id === 'speed' ? `${left}s` : items ? `${Math.min(i + 1, items.length)} / ${items.length}` : ''}</span>
  </header>

  {#if done}
    <div class="end">
      <p class="accent title">{def.name}</p>
      {#if !total}<p class="muted">Not enough material yet — add more words{def.id === 'gap' || def.id === 'order' ? ' (sentences are found for common words)' : ''}.</p>
      {:else}
        <p class="score"><b>{ok}</b><span class="muted"> / {total}</span></p>
        <p class="xp"><b>+{xp} XP</b></p>
      {/if}
      <button class="btn big" onclick={onclose}>Done</button>
    </div>
  {:else if items}
    <p class="label muted"><Icon name={def.icon} size={16} /> {def.name}</p>
    {#key def.id === 'speed' ? total : i}
      {#if def.id === 'match'}
        <DrillMatch round={items[i]} onresult={result} ondone={next} />
      {:else if def.id === 'tones'}
        <DrillTones item={items[i]} onresult={result} ondone={next} />
      {:else if def.id === 'dictation'}
        <DrillDictation item={items[i]} onresult={result} ondone={next} />
      {:else if def.id === 'order'}
        <DrillOrder item={items[i]} onresult={result} ondone={next} />
      {:else}
        {@const item = items[def.id === 'speed' ? 0 : i]}
        <div class="q" in:fly={{ x: 30, duration: 200 }}>
          {#if def.id === 'gap'}
            <p class="sent zh">{item.before}<span class="blank">{picked ? picked.h : '＿＿'}</span>{item.after}</p>
            <p class="muted">{item.en}</p>
          {:else}
            <p class="big zh-display"><Hanzi h={item.word.h} p={item.word.p} /></p>
          {/if}
          <div class="opts">
            {#each item.options as o}
              <button class="opt" class:right={picked && o.h === item.word.h} class:wrong={picked === o && o.h !== item.word.h} onclick={() => choose(o)}>
                {#if def.id === 'gap'}<Hanzi h={o.h} p={o.p} />{:else}{o.m[0]}{/if}
              </button>
            {/each}
          </div>
        </div>
      {/if}
    {/key}
  {/if}
</div>

<style>
  .drill { position: fixed; inset: 0; z-index: 40; background: var(--bg); display: flex; flex-direction: column; padding: calc(env(safe-area-inset-top) + 8px) 16px calc(env(safe-area-inset-bottom) + 16px); overflow-y: auto; }
  header { display: flex; align-items: center; gap: 12px; max-width: 560px; width: 100%; margin: 0 auto 12px; }
  .bar { flex: 1; height: 4px; border-radius: 2px; background: var(--line); overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--ink); transition: width 0.4s; }
  .count { font-variant-numeric: tabular-nums; color: var(--ink-2); font-size: 0.9rem; min-width: 3.5em; text-align: right; }
  .label { display: flex; align-items: center; gap: 6px; justify-content: center; font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; margin: 0 0 12px; }
  .q, .end { max-width: 560px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; text-align: center; }
  .sent { font-size: 1.6rem; line-height: 1.6; margin: 20px 0 0; }
  .blank { display: inline-block; min-width: 2.2em; border-bottom: 2px solid var(--ink); margin: 0 4px; }
  .big { font-size: clamp(3rem, 16vw, 4.4rem); margin: 24px 0 10px; }
  .opts { display: grid; gap: 10px; }
  .opt { min-height: 56px; padding: 10px 14px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); font-size: 1.05rem; color: var(--ink); }
  .opt.right { box-shadow: inset 0 0 0 2px var(--ok); background: var(--ok-soft); }
  .opt.wrong { box-shadow: inset 0 0 0 2px var(--err); background: var(--err-soft); animation: shake 0.25s; }
  @keyframes shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
  .title { font-size: 2rem; margin: 30px 0 0; }
  .score { font-size: 3rem; margin: 0; font-variant-numeric: tabular-nums; }
  .score span { font-size: 1.5rem; }
  .xp { margin: 0 0 20px; }
</style>
