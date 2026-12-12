<script>
  import { db, activeLessons, libraryIds, setSetting } from '../lib/store.svelte.js';
  import { SKILLS } from '../lib/quiz.js';
  import Icon from './Icon.svelte';
  import { app, startPractice } from '../lib/app.svelte.js';
  import { DRILLS } from '../lib/drills.js';
  /** Custom session sheet (koncepcja §6.6): mode (Smart Mix with chosen question types), drills, lessons, length. */
  const MODES = [
    { id: 'mix', icon: 'mix', name: 'Smart Mix', desc: 'All skills, unlocked in order' },
    { id: 'recognize', icon: 'recognize', name: 'Recognize', desc: 'Meaning + Pinyin' },
    { id: 'listen', icon: 'listen', name: 'Listen', desc: 'Hear it, find the hanzi' },
    { id: 'recall', icon: 'recall', name: 'Recall', desc: 'From English to hanzi' },
    { id: 'write', icon: 'write', name: 'Write', desc: 'Draw the hanzi from memory' },
    { id: 'fix', icon: 'fix', name: 'Fix Mistakes', desc: 'Weak, rusty and due words only' },
  ];
  let mode = $state('mix');
  let picked = $state(new Set()); // empty = all lessons
  let n = $state(db.settings.sessionLen);
  // Smart Mix question types; remembered (Settings `mixSkills`, null = all) and used by Quick start too.
  const types = $derived(db.settings.mixSkills ?? SKILLS.map((s) => s.id));
  function toggleType(id) {
    const next = types.includes(id) ? types.filter((x) => x !== id) : SKILLS.map((s) => s.id).filter((x) => x === id || types.includes(x));
    if (next.length) setSetting('mixSkills', next.length === SKILLS.length ? null : next);
  }

  function toggle(id) {
    const s = new Set(picked);
    s.has(id) ? s.delete(id) : s.add(id);
    picked = s;
  }
  function start() {
    const words = picked.size ? [...new Set(activeLessons().filter((l) => picked.has(l.id)).flatMap((l) => l.words))] : libraryIds();
    if (DRILLS.some((d) => d.id === mode)) { app.modes = false; app.drill = { type: mode, words, n, key: Date.now() }; }
    else startPractice({ words, mode, n });
  }
</script>

<div class="modes">
  {#each MODES as m}
    <button class="mode" class:on={mode === m.id} onclick={() => (mode = m.id)} aria-expanded={m.id === 'mix' ? mode === 'mix' : undefined}>
      <span class="ic"><Icon name={m.icon} size={24} /></span>
      <span><b>{m.name}</b><br /><small class="muted">{m.id === 'mix' && types.length < SKILLS.length ? `${types.length} of ${SKILLS.length} question types` : m.desc}</small></span>
    </button>
    {#if m.id === 'mix' && mode === 'mix'}
      <div class="types" role="group" aria-label="Question types in Smart Mix">
        {#each SKILLS as s}
          {@const on = types.includes(s.id)}
          <button class="type" class:on onclick={() => toggleType(s.id)} aria-pressed={on} disabled={on && types.length === 1}>
            <span class="el" style="--c: var(--{s.el}-c)">{s.zh}</span><span>{s.name}</span><span class="tick"><Icon name={on ? 'check' : 'plus'} size={16} /></span>
          </button>
        {/each}
        <small class="muted">Untick the types you want to skip. Quick start uses the same choice.</small>
      </div>
    {/if}
  {/each}

  <h3>Drills <small>· XP, no elements</small></h3>
  {#each DRILLS as m}
    <button class="mode" class:on={mode === m.id} onclick={() => (mode = m.id)}>
      <span class="ic"><Icon name={m.icon} size={24} /></span>
      <span><b>{m.name}</b><br /><small class="muted">{m.desc}</small></span>
    </button>
  {/each}

  <h3>Lessons</h3>
  <div class="chips">
    <button class="chip" class:on={!picked.size} onclick={() => (picked = new Set())}>All lessons</button>
    {#each activeLessons() as l}
      <button class="chip" class:on={picked.has(l.id)} onclick={() => toggle(l.id)}>{l.title}</button>
    {/each}
  </div>

  {#if mode !== 'speed'}<h3>Length</h3>
  <div class="chips">
    {#each [10, 15, 20, 30] as x}
      <button class="chip" class:on={n === x} onclick={() => (n = x)}>{x}</button>
    {/each}
  </div>{/if}

  <button class="btn big start" onclick={start}>Start</button>
</div>

<style>
  .modes { display: flex; flex-direction: column; gap: 8px; }
  .mode { display: flex; gap: 14px; align-items: center; text-align: left; padding: 12px 14px; border-radius: var(--r); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
  .mode.on { box-shadow: inset 0 0 0 2px var(--ink); }
  .ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--surface-2); }
  h3 { margin: 14px 0 2px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .start { margin-top: 16px; }
  .types { display: flex; flex-direction: column; gap: 6px; padding: 4px 0 8px 18px; margin-left: 20px; border-left: 1px solid var(--line); }
  .type { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: var(--r); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink-2); text-align: left; }
  .type.on { color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
  .type .el { font-family: var(--font-hanzi-display); font-size: 1.1rem; color: var(--c); opacity: 0.45; }
  .type.on .el { opacity: 1; }
  .type .tick { margin-left: auto; display: grid; place-items: center; }
  .type:disabled { opacity: 1; }
  .types small { font-size: 0.75rem; }
</style>
