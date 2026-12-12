<script>
  import { play } from '../lib/audio.js';
  import { checkPinyin } from '../lib/pinyin.js';
  import Icon from './Icon.svelte';
  import PinyinInput from './PinyinInput.svelte';
  import Feedback from './Feedback.svelte';
  /** Dictation: hear a word (no hanzi shown), type its pinyin with tones. */
  let { item, onresult, ondone } = $props();

  let result = $state(null);
  $effect(() => { setTimeout(() => play(item.word), 250); });

  function submit(sylls) {
    const c = checkPinyin(sylls, item.word);
    result = { correct: c.ok, almost: c.almost, given: sylls };
    onresult(c.ok);
  }
</script>

<div class="dict">
  <div class="ears">
    <button class="listen" onclick={() => play(item.word)} aria-label="Listen again"><Icon name="speaker" size={34} /></button>
    <button class="slow" onclick={() => play(item.word, { slow: true })} aria-label="Listen slowly"><Icon name="slow" size={22} /></button>
  </div>
  <PinyinInput mode="pinyin" answer={item.word} onsubmit={submit} autofocus disabled={!!result} placeholder="Type what you hear, then tap the tones" />
  {#if result}<Feedback word={item.word} {result} skill="pinyin" onnext={ondone} />{/if}
</div>

<style>
  .dict { display: flex; flex-direction: column; gap: 18px; max-width: 560px; margin: 0 auto; width: 100%; }
  .ears { display: flex; justify-content: center; align-items: flex-end; gap: 12px; margin-top: 10px; }
  .listen { display: grid; place-items: center; width: 96px; height: 96px; border-radius: 50%; background: var(--surface); box-shadow: var(--shadow); color: var(--ink); }
  .slow { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: var(--surface); box-shadow: var(--shadow); color: var(--ink-2); }
</style>
