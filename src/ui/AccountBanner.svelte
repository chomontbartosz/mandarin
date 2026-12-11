<script>
  import { slide } from 'svelte/transition';
  import { db } from '../lib/store.svelte.js';
  import { app } from '../lib/app.svelte.js';
  /** Gentle nudge after the first finished session (plan §14). */
  let dismissed = $state(localStorage.getItem('mandarin-banner') === '1');
  const show = $derived(!app.account && !dismissed && Object.keys(db.days).length > 0);
  const close = () => { dismissed = true; localStorage.setItem('mandarin-banner', '1'); };
</script>

{#if show}
  <div class="banner card" transition:slide>
    <p>Create an account to save your progress across devices.</p>
    <div class="row">
      <button class="chip on" onclick={() => (app.settings = true)}>Create account</button>
      <button class="chip" onclick={close}>Not now</button>
    </div>
  </div>
{/if}

<style>
  .banner { padding: 14px 16px; margin-bottom: 20px; }
  p { margin: 0 0 10px; font-size: 0.92rem; }
  .row { display: flex; gap: 8px; }
</style>
