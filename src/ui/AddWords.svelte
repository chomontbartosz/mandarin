<script>
  import { MOTION } from '../styles/motion.js';
  import { scale } from 'svelte/transition';
  import Icon from './Icon.svelte';
  import { lessonById, addWord } from '../lib/store.svelte.js';
  import { W } from '../lib/app.svelte.js';
  import PinyinInput from './PinyinInput.svelte';
  import Hanzi from './Hanzi.svelte';
  import Combine from './Combine.svelte';
  import ImportWords from './ImportWords.svelte';
  import { reportIfSilent } from '../lib/report.js';
  /** Add words to a lesson (koncepcja §6.3): Type (pinyin → word), Combine (own phrase), Import (photo / PDF). */
  let { lessonId } = $props();

  const lesson = $derived(lessonById(lessonId));
  const added = $derived(new Set(lesson?.words ?? []));
  let recent = $state([]);
  let tab = $state('type');
  let combo = $state({ start: [], meaning: '', key: 0 });
  let typed = $state({ q: '', key: 0 });

  function pick(w) {
    addWord(lessonId, w.id);
    reportIfSilent(w);
    recent = [w.id, ...recent.filter((x) => x !== w.id)].slice(0, 12);
  }
  const done = (id) => (recent = [id, ...recent].slice(0, 12));
  const oncombine = (start, meaning) => { combo = { start, meaning, key: combo.key + 1 }; tab = 'combine'; };
  const onsearch = (q) => { typed = { q, key: typed.key + 1 }; tab = 'type'; };
</script>

<div class="add">
  <div class="chips tabs" role="tablist">
    {#each [['type', 'Type'], ['combine', 'Combine'], ['import', 'Import']] as [v, l]}
      <button class="chip" role="tab" aria-selected={tab === v} class:on={tab === v} onclick={() => (tab = v)}>{l}</button>
    {/each}
  </div>
  {#if tab === 'type'}
    <p class="muted hint">Type pinyin like <b>hao</b>, pick a tone, then tap the word. Initials work too: <b>nh</b> → 你好.</p>
    {#key typed.key}<PinyinInput mode="word" {added} onpick={pick} autofocus start={typed.q} placeholder="hao, nihao, nh…" />{/key}
  {:else if tab === 'combine'}
    {#key combo.key}<Combine {lessonId} start={combo.start} meaning={combo.meaning} ondone={done} />{/key}
  {/if}
  <!-- Kept alive while you Search / Combine from its review list, so the list is still there when you come back. -->
  <div hidden={tab !== 'import'}><ImportWords {lessonId} {oncombine} {onsearch} /></div>
  {#if recent.length}
    <div class="recent">
      {#each recent as id (id)}
        {@const w = W(id)}
        <span class="chip" in:scale={{ start: 0.6, duration: MOTION.base }}><span class="ok"><Icon name="check" size={16} stroke={2.2} /></span><Hanzi h={w.h} p={w.p} /></span>
      {/each}
    </div>
  {/if}
  <p class="muted small">{lesson?.words.length ?? 0} word{lesson?.words.length === 1 ? '' : 's'} in “{lesson?.title}”</p>
</div>

<style>
  .add { display: flex; flex-direction: column; gap: 14px; min-height: 40dvh; }
  .tabs { display: flex; gap: 6px; }
  .tabs .chip { flex: 1; justify-content: center; }
  .hint { margin: 0; font-size: 0.9rem; }
  .recent { display: flex; flex-wrap: wrap; gap: 6px; }
  .recent .chip { min-height: 44px; }
  .ok { color: var(--ok); font-weight: 700; }
  .small { font-size: 0.85rem; margin: 0; }
</style>
