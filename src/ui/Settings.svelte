<script>
  import { GOALS } from '../lib/game.js';
  import { db, setSetting, exportJSON, importJSON, resetProgress } from '../lib/store.svelte.js';
  import { app, toast } from '../lib/app.svelte.js';
  import { register, login, logout, syncNow } from '../lib/sync.js';
  import { installUpdate } from '../lib/update.js';
  /** Settings (koncepcja §6.9). */
  let email = $state('');
  let password = $state('');
  let busy = $state(false);
  let err = $state('');
  let about = $state(false);

  async function auth(fn) {
    busy = true; err = '';
    try { await fn(email.trim(), password); password = ''; toast('Signed in — progress synced'); }
    catch (e) { err = e.message; }
    busy = false;
  }

  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportJSON()], { type: 'application/json' }));
    a.download = `mandarin-backup-${new Date().toLocaleDateString('sv')}.json`;
    a.click();
  }
  async function upload(e) {
    const f = e.currentTarget.files[0];
    if (!f) return;
    try { importJSON(await f.text()); toast('Backup imported'); } catch (x) { toast(x.message); }
  }
  function reset() {
    if (confirm('Reset all progress? Lessons stay, everything you learned is cleared. This cannot be undone.')) resetProgress();
  }
  const when = (t) => (t ? new Date(t).toLocaleString() : 'never');
</script>

<div class="set">
  {#if app.update}
    <div class="row update"><span><i class="dot" aria-hidden="true"></i>New version available</span>
      <button class="chip on" disabled={app.update === 'installing'} onclick={installUpdate}>{app.update === 'installing' ? 'Updating…' : 'Update now'}</button></div>
  {/if}
  <label class="row"><span>Expert mode <small class="muted">hide pinyin</small></span>
    <input type="checkbox" checked={db.settings.expert} onchange={(e) => setSetting('expert', e.currentTarget.checked)} /></label>

  <div class="block"><span>Default session length</span>
    <div class="chips">{#each [10, 15, 20, 30] as n}<button class="chip" class:on={db.settings.sessionLen === n} onclick={() => setSetting('sessionLen', n)}>{n}</button>{/each}</div></div>
  <div class="block"><span>Daily goal <small class="muted">XP per day · 1 XP per correct answer</small></span>
    <div class="chips">{#each GOALS as n}<button class="chip" class:on={(db.settings.goal ?? 20) === n} onclick={() => setSetting('goal', n)}>{n}</button>{/each}</div></div>

  <div class="block"><span>Theme</span>
    <div class="chips">{#each [['auto', 'Auto'], ['pearl', 'Pearl'], ['obsidian', 'Obsidian']] as [v, l]}<button class="chip" class:on={db.settings.theme === v} onclick={() => setSetting('theme', v)}>{l}</button>{/each}</div></div>

  <div class="block"><span>Keyboard <small class="muted">for pinyin answers</small></span>
    <div class="chips">{#each [['auto', 'Auto'], ['mandarin', 'Mandarin'], ['system', 'System']] as [v, l]}<button class="chip" class:on={db.settings.keyboard === v} onclick={() => setSetting('keyboard', v)}>{l}</button>{/each}</div>
    <small class="muted">Auto: Mandarin keyboard in the installed app, your phone's keyboard in the browser.</small></div>

  <label class="row"><span>Sounds</span><input type="checkbox" checked={db.settings.sfx} onchange={(e) => setSetting('sfx', e.currentTarget.checked)} /></label>
  <label class="row"><span>Haptics</span><input type="checkbox" checked={db.settings.haptics} onchange={(e) => setSetting('haptics', e.currentTarget.checked)} /></label>
  <label class="block"><span>Voice speed <small class="muted">{db.settings.rate.toFixed(2)}×</small></span>
    <input type="range" min="0.7" max="1" step="0.05" value={db.settings.rate} oninput={(e) => setSetting('rate', Number(e.currentTarget.value))} /></label>

  <div class="block account">
    <span>Account</span>
    {#if app.account}
      <p class="muted">{app.account.email} · last sync {when(app.account.last)}</p>
      <div class="chips"><button class="chip" onclick={syncNow}>Sync now</button><button class="chip" onclick={logout}>Log out</button></div>
    {:else}
      <p class="muted">Guest — progress is saved on this device only.</p>
      <input class="field" type="email" bind:value={email} placeholder="Email" autocomplete="email" />
      <input class="field" type="password" bind:value={password} placeholder="Password (min. 8 characters)" autocomplete="current-password" />
      {#if err}<p class="err">{err}</p>{/if}
      <div class="chips">
        <button class="chip on" disabled={busy} onclick={() => auth(register)}>Create account</button>
        <button class="chip" disabled={busy} onclick={() => auth(login)}>Log in</button>
      </div>
    {/if}
  </div>

  <div class="block"><span>Backup</span>
    <div class="chips">
      <button class="chip" onclick={download}>Export JSON</button>
      <label class="chip">Import JSON<input type="file" accept="application/json,.json" hidden onchange={upload} /></label>
    </div></div>

  <button class="link" onclick={() => (about = !about)}>About & licenses</button>
  {#if about}
    <div class="about muted">
      <p><b>Mandarin</b> — a calm place to learn Chinese.</p>
      <p>Dictionary: <i>complete-hsk-vocabulary</i> by drkameleon (MIT), based on CC-CEDICT (CC BY-SA 4.0).</p>
      <p>Audio: <i>audio-cmn</i> by Hugo Lopez et al. (CC BY-SA). Stroke data: Make Me a Hanzi (Arphic Public License) via Hanzi Writer (MIT).</p>
      <p>Libraries: Svelte, Floating UI, canvas-confetti (MIT/ISC).</p>
    </div>
  {/if}
  <button class="link danger" onclick={reset}>Reset progress</button>
  <p class="ver muted">Version {__APP_VERSION__}{app.update ? '' : ' · up to date'}</p>
</div>

<style>
  .set { display: flex; flex-direction: column; gap: 4px; }
  .row { display: flex; align-items: center; justify-content: space-between; min-height: 52px; border-bottom: 1px solid var(--line); }
  .block { display: flex; flex-direction: column; gap: 8px; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .chips { display: flex; gap: 6px; flex-wrap: wrap; }
  input[type='checkbox'] { width: 22px; height: 22px; accent-color: var(--ink); }
  input[type='range'] { accent-color: var(--ink); }
  .account p { margin: 0; font-size: 0.9rem; }
  .err { color: var(--err) !important; }
  .link { text-align: left; padding: 14px 0; color: var(--ink-2); }
  .danger { color: var(--err); }
  .about { font-size: 0.85rem; }
  .about p { margin: 0 0 8px; }
  .update span { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
  .update .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--seal); }
  .ver { margin: 0; padding: 4px 0 12px; font-size: 0.78rem; }
</style>
