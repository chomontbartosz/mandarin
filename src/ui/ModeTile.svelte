<script>
  import { db, libraryIds } from '../lib/store.svelte.js';
  import { startPractice } from '../lib/app.svelte.js';
  import { MODES, SKILL } from '../lib/quiz.js';
  /**
   * The main box at the top of WRITE, LISTEN and READ (koncepcja §6.7): a practice session of one mode, the elements
   * it unlocks and how many library words have them. One look for all three tabs.
   */
  let { mode } = $props();

  const TEXT = {
    write: { title: 'Write from memory', desc: 'Hear it, see the meaning, draw it' },
    listen: { title: 'Listen and recognize', desc: 'Hear a word, find its hanzi' },
    recognize: { title: 'Recognize words', desc: 'See the hanzi, pick meaning and reading' },
  };
  const skills = $derived(MODES[mode].skills.map((id) => SKILL[id]));
  const ids = $derived(libraryIds());
  const have = (s) => ids.filter((id) => db.progress[id]?.[s.id]?.u).length;
</script>

<button class="tile" onclick={() => startPractice({ words: ids, mode, n: db.settings.sessionLen })}>
  <span class="ics">
    {#each skills as s}<span class="ic zh-display" style="--c: var(--{s.el}-c)">{s.zh}</span>{/each}
  </span>
  <span>
    <b>{TEXT[mode].title}</b><br />
    <small class="muted">{TEXT[mode].desc}</small><br />
    <small class="muted">Unlocks {#each skills as s, i}{i ? ' + ' : ''}<span class="nw">{s.zh} {s.elName}</span>{/each}</small><br />
    <small class="count">{skills.length === 1 ? `${have(skills[0])} of ${ids.length} words have ${skills[0].elName}` : `${skills.map((s) => `${s.elName} ${have(s)}`).join(' · ')} of ${ids.length} words`}</small>
  </span>
</button>

<style>
  .tile { width: 100%; display: flex; gap: 14px; align-items: center; text-align: left; padding: 14px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); color: var(--ink); }
  .ics { display: flex; flex: none; }
  .ic { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; font-size: 1.3rem; background: color-mix(in srgb, var(--c) 28%, var(--surface)); }
  .nw { white-space: nowrap; }
  .count { display: inline-block; margin-top: 4px; font-size: 0.78rem; color: var(--ink-2); }
  .ic + .ic { margin-left: -12px; box-shadow: 0 0 0 2px var(--surface); }
</style>
