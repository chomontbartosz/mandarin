<script>
  import { fly, fade } from 'svelte/transition';
  import Icon from './ui/Icon.svelte';
  import { db, snapshot, earnSeals } from './lib/store.svelte.js';
  import { app } from './lib/app.svelte.js';
  import { loadDict, loadMore } from './lib/dict.js';
  import { flushReports } from './lib/report.js';
  import { setAudioDict } from './lib/audio.js';
  import { initSync } from './lib/sync.js';
  import Lessons from './ui/Lessons.svelte';
  import Read from './ui/Read.svelte';
  import Listen from './ui/Listen.svelte';
  import Write from './ui/Write.svelte';
  import Library from './ui/Library.svelte';
  import Practice from './ui/Practice.svelte';
  import Modes from './ui/Modes.svelte';
  import { newSeals } from './lib/game.js';
  import { TEXTS } from './lib/texts.js';
  import Drill from './ui/Drill.svelte';
  import GoalBadge from './ui/GoalBadge.svelte';
  import Progress from './ui/Progress.svelte';
  import Settings from './ui/Settings.svelte';
  import WordCard from './ui/WordCard.svelte';
  import Sheet from './ui/Sheet.svelte';
  import Mastery from './ui/Mastery.svelte';

  let error = $state('');
  loadDict()
    .then((d) => {
      app.dict = d; setAudioDict(d); initSync(); flushReports();
      earnSeals(newSeals(snapshot(), Object.keys(TEXTS).length)); // seals already deserved by past progress, silently
      // Full CC-CEDICT a moment later, without blocking the first screen.
      setTimeout(() => loadMore(d).then((full) => { app.dict = full; setAudioDict(full); }).catch(() => {}), 800);
    })
    .catch(() => (error = 'Could not load the dictionary. Check your connection and reload.'));

  const TABS = [
    { id: 'lessons', zh: '课', label: 'Lessons' },
    { id: 'read', zh: '读', label: 'Read' },
    { id: 'listen', zh: '听', label: 'Listen' },
    { id: 'write', zh: '写', label: 'Write' },
    { id: 'library', zh: '字', label: 'Library' },
  ];

  // Theme + expert mode live on <html>/<body> so plain CSS can react.
  const dark = matchMedia('(prefers-color-scheme: dark)');
  let systemDark = $state(dark.matches);
  dark.addEventListener('change', (e) => (systemDark = e.matches));
  $effect(() => {
    const t = db.settings.theme;
    document.documentElement.dataset.theme = t === 'obsidian' || (t === 'auto' && systemDark) ? 'dark' : 'light';
  });
  $effect(() => document.body.classList.toggle('expert', db.settings.expert));
  $effect(() => document.documentElement.classList.toggle('no-hx', !db.settings.haptics));

  // Home sky: the header turns transparent at the top of the home screen so the sky (Today.svelte) shows through it.
  let atTop = $state(scrollY < 8);
  addEventListener('scroll', () => (atTop = scrollY < 8), { passive: true });
  const clear = $derived(!!app.sky && atTop);
</script>

<div class="shell">
  <header class:clear class:night={clear && app.sky === 'night'}>
    <span class="logo accent">Mandarin v{__APP_VERSION__.split('.').slice(0, 2).join('.')}</span>
    {#if app.account}
      <span class="sync {app.sync}" title={app.sync === 'ok' ? 'Synced' : app.sync === 'wait' ? 'Syncing…' : 'Offline'}>
        <Icon name="cloud" size={20} /><i></i>
      </span>
    {/if}
    <GoalBadge />
    <button class="icon-btn gear" aria-label={app.update ? 'Settings — update available' : 'Settings'} onclick={() => (app.settings = true)}><Icon name="settings" size={24} />{#if app.update}<i class="dot" aria-hidden="true"></i>{/if}</button>
  </header>

  <main>
    {#if error}
      <p class="muted center">{error}</p>
    {:else if !app.dict}
      <p class="muted center zh-display loading">学</p>
    {:else if app.tab === 'lessons'}
      <Lessons />
    {:else if app.tab === 'read'}
      <Read />
    {:else if app.tab === 'listen'}
      <Listen />
    {:else if app.tab === 'write'}
      <Write />
    {:else}
      <Library />
    {/if}
  </main>

  <nav>
    {#each TABS as t}
      <button class:on={app.tab === t.id} onclick={() => (app.tab = t.id)}>
        <span class="zh-display">{t.zh}</span>
        <small>{t.label}</small>
      </button>
    {/each}
  </nav>
</div>

{#if app.dict}
  <Sheet open={app.modes} onclose={() => (app.modes = false)} title="Custom session"><Modes /></Sheet>
  <Sheet open={app.settings} onclose={() => (app.settings = false)} title="Settings"><Settings /></Sheet>
  <Sheet open={app.progress} onclose={() => (app.progress = false)} title="Progress">{#if app.progress}<Progress />{/if}</Sheet>
  <Sheet open={!!app.word} onclose={() => (app.word = null)}>
    {#if app.word}<WordCard id={app.word} />{/if}
  </Sheet>
  {#if app.drill}
    {#key app.drill.key}<Drill config={app.drill} onclose={() => (app.drill = null)} />{/key}
  {/if}
  {#if app.practice}
    {#key app.practice.key}<Practice config={app.practice} onclose={() => (app.practice = null)} />{/key}
  {/if}
  {#if app.mastery}<Mastery id={app.mastery} />{/if}
{/if}

<div class="toasts">
  {#each app.toasts as t (t.id)}
    <div class="toast" class:holo={t.holo} in:fly={{ y: -16 }} out:fade>{t.text}</div>
  {/each}
</div>

<style>
  .shell { max-width: 560px; margin: 0 auto; min-height: 100dvh; display: flex; flex-direction: column; overflow-x: clip; }
  header {
    position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 10px;
    padding: calc(env(safe-area-inset-top) + 8px) 12px 8px 20px; background: color-mix(in srgb, var(--bg) 88%, transparent);
    backdrop-filter: blur(12px);
  }
  header { transition: background var(--t-base), backdrop-filter var(--t-base); }
  header.clear { background: transparent; backdrop-filter: none; }
  header.night { --ink: var(--on-sky-night); --bg: transparent; color: var(--ink); }
  .logo { font-size: 1.7rem; flex: 1; }
  /* Sync status (only with an account): cloud + small state dot */
  .sync { position: relative; color: var(--ink-2); padding: 0 4px; }
  .sync i { position: absolute; right: 2px; bottom: 1px; width: 7px; height: 7px; border-radius: 50%; background: var(--platinum); box-shadow: 0 0 0 2px var(--bg); }
  .sync.ok i { background: var(--ok); }
  .sync.wait i { background: var(--warn); }
  main { flex: 1; padding: 8px 16px calc(96px + env(safe-area-inset-bottom)); }
  .center { text-align: center; margin-top: 30vh; }
  .loading { font-size: 3rem; animation: breathe 1.6s ease-in-out infinite; }
  nav {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 6; display: flex; justify-content: center; gap: 8px;
    padding: 8px 16px calc(8px + env(safe-area-inset-bottom));
    background: color-mix(in srgb, var(--bg) 90%, transparent); backdrop-filter: blur(14px);
    border-top: 1px solid var(--line);
  }
  nav button {
    flex: 1; max-width: 150px; display: flex; flex-direction: column; align-items: center; padding: 6px 0;
    border-radius: var(--r); color: var(--ink-2); transition: color var(--t-base), background var(--t-base);
  }
  nav button span { font-size: 1.45rem; line-height: 1.2; }
  nav button small { font-size: 0.7rem; letter-spacing: 0.08em; text-transform: uppercase; }
  nav button.on { color: var(--ink); background: var(--surface); box-shadow: var(--shadow); }
  .toasts {
    position: fixed; top: calc(env(safe-area-inset-top) + 12px); left: 0; right: 0; z-index: 60;
    display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none;
  }
  .toast {
    padding: 10px 18px; border-radius: var(--pill); background: var(--ink); color: var(--bg);
    font-weight: 600; box-shadow: var(--shadow-lg);
  }
  .gear { position: relative; }
  .gear .dot { position: absolute; top: 9px; right: 9px; width: 8px; height: 8px; border-radius: 50%; background: var(--seal); box-shadow: 0 0 0 2px var(--bg); }
  .toast.holo { color: var(--on-holo); } /* dark text + hanzi on the iridescent fill (readability) */
</style>
