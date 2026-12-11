<script>
  import { app } from '../lib/app.svelte.js';
  import { libraryIds } from '../lib/store.svelte.js';
  import { DRILLS } from '../lib/drills.js';
  import { TEXTS } from '../lib/texts.js';
  import Icon from './Icon.svelte';
  import ListenStory from './ListenStory.svelte';
  import ListenPassive from './ListenPassive.svelte';
  /** LISTEN tab (koncepcja §6.8): passive listening, dictation, tones, stories read aloud (karaoke). */
  let view = $state(null); // null | 'passive' | text id

  const drill = (type) => { app.drill = { type, words: libraryIds(), n: 10, key: Date.now() }; };
  const d = (id) => DRILLS.find((x) => x.id === id);
</script>

{#if view === 'passive'}
  <ListenPassive onback={() => (view = null)} />
{:else if view}
  <ListenStory id={view} text={TEXTS[view]} onback={() => (view = null)} />
{:else}
  <h2 class="head">Listen</h2>
  <p class="muted intro">Train your ear: words, tones and whole dialogues.</p>

  <div class="tiles">
    <button class="tile" onclick={() => (view = 'passive')}>
      <span class="ic"><Icon name="passive" size={24} /></span>
      <span><b>Passive listening</b><br /><small class="muted">Your words on a loop, hands-free</small></span>
    </button>
    {#each ['dictation', 'tones'] as id}
      <button class="tile" onclick={() => drill(id)}>
        <span class="ic"><Icon name={d(id).icon} size={24} /></span>
        <span><b>{d(id).name}</b><br /><small class="muted">{d(id).desc} · +{d(id).xp} XP each</small></span>
      </button>
    {/each}
  </div>

  <h3>Stories</h3>
  {#each Object.entries(TEXTS) as [id, t]}
    <button class="tile story" onclick={() => (view = id)}>
      <span class="ic"><Icon name="play" size={18} /></span>
      <span><b>{t.title}</b> <span class="zh muted">{t.zh}</span><br /><small class="muted">{t.lines.length} lines · read aloud</small></span>
    </button>
  {/each}
{/if}

<style>
  .head { margin: 8px 0 4px; }
  .intro { margin: 0 0 16px; font-size: 0.92rem; }
  .tiles { display: flex; flex-direction: column; gap: 8px; }
  .tile { width: 100%; display: flex; gap: 14px; align-items: center; text-align: left; padding: 12px 14px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); color: var(--ink); }
  .story { margin-bottom: 8px; }
  .ic { width: 40px; height: 40px; flex: none; border-radius: 12px; display: grid; place-items: center; background: var(--surface-2); }
  h3 { margin: 22px 0 8px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); }
</style>
