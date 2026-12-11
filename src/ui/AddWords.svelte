<script>
  import { scale } from 'svelte/transition';
  import Icon from './Icon.svelte';
  import { lessonById, addWord } from '../lib/store.svelte.js';
  import { W } from '../lib/app.svelte.js';
  import PinyinInput from './PinyinInput.svelte';
  import Hanzi from './Hanzi.svelte';
  /** Add words to a lesson: type pinyin, tap a candidate (plan §6.3). */
  let { lessonId } = $props();

  const lesson = $derived(lessonById(lessonId));
  const added = $derived(new Set(lesson?.words ?? []));
  let recent = $state([]);

  function pick(w) {
    addWord(lessonId, w.id);
    recent = [w.id, ...recent.filter((x) => x !== w.id)].slice(0, 12);
  }
</script>

<div class="add">
  <p class="muted hint">Type pinyin like <b>hao</b>, pick a tone, then tap the word. Initials work too: <b>nh</b> → 你好.</p>
  <PinyinInput mode="word" {added} onpick={pick} autofocus placeholder="hao, nihao, nh…" />
  {#if recent.length}
    <div class="recent">
      {#each recent as id (id)}
        {@const w = W(id)}
        <span class="chip" in:scale={{ start: 0.6, duration: 250 }}><span class="ok"><Icon name="check" size={16} stroke={2.2} /></span><Hanzi h={w.h} p={w.p} /></span>
      {/each}
    </div>
  {/if}
  <p class="muted small">{lesson?.words.length ?? 0} word{lesson?.words.length === 1 ? '' : 's'} in “{lesson?.title}”</p>
</div>

<style>
  .add { display: flex; flex-direction: column; gap: 14px; min-height: 40dvh; }
  .hint { margin: 0; font-size: 0.9rem; }
  .recent { display: flex; flex-wrap: wrap; gap: 6px; }
  .recent .chip { min-height: 44px; }
  .ok { color: var(--ok); font-weight: 700; }
  .small { font-size: 0.85rem; margin: 0; }
</style>
