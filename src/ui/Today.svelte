<script>
  import Icon from './Icon.svelte';
  import { db } from '../lib/store.svelte.js';
  import { app, setLast, startPractice, dismissNudge } from '../lib/app.svelte.js';
  import { MODES } from '../lib/quiz.js';
  import { dayKey, elementsToday, goalStreak, nudgeDue } from '../lib/game.js';
  import { greeting, verdict, nudge as nudgeText } from '../lib/messages.js';
  import Notice from './Notice.svelte';
  import DayElements from './DayElements.svelte';
  /**
   * Home header (koncepcja §6.2): a sky for the time of day behind the greeting, the five element shapes,
   * one notice at a time (last session · account nudge) and the start buttons.
   */

  const hello = greeting(new Date().getHours());
  const night = hello.sky === 'night';
  $effect(() => { app.sky = hello.sky; return () => (app.sky = null); });

  const today = dayKey(Date.now());
  const earned = $derived(elementsToday(db.progress));
  const last = $derived(app.last && dayKey(app.last.t) === today ? app.last : null); // the result stays for the rest of the day
  const v = $derived(last ? verdict(last) : null);
  const streak = $derived(goalStreak(db.days, db.settings.goal).n);
  const nudge = $derived(!app.account && app.nudgeDismissed !== today && nudgeDue(db.days)); // once a day, only with progress to protect
</script>

<section class="hero" class:night>
  <div class="sky" style="background: var(--sky-{hello.sky})" aria-hidden="true">
    {#if night}<i class="stars"></i>{/if}
    <i class="orb {hello.sky}"></i>
  </div>

  <div class="head">
    <p class="zh">{hello.zh}</p>
    <h1 class="accent">{hello.en}</h1>
    <DayElements {earned} />
  </div>

  {#if last && v}
    <Notice eyebrow="Last session" title="{v.title} · {last.ok} / {last.n} correct" text={v.text} onclose={() => setLast(null)}>
      {#if v.action}<button class="chip on" onclick={() => { setLast(null); startPractice({ mode: v.action }); }}>{MODES[v.action].name}</button>{/if}
    </Notice>
  {:else if nudge}
    <Notice text={nudgeText(streak)} onclose={() => dismissNudge(today)}>
      <button class="chip on" onclick={() => (app.settings = true)}>Create account</button>
    </Notice>
  {/if}

  <div class="start">
    <button class="btn big" onclick={() => startPractice()}>REVIEW NOW</button>
    <button class="round" aria-label="Custom session" title="Custom session" onclick={() => (app.modes = true)}><Icon name="custom" size={22} /></button>
  </div>
</section>

<style>
  /* The sky reaches up under the (then transparent) header and fades into the page at the bottom of the hero. */
  .hero { position: relative; isolation: isolate; padding: 30px 2px 0; margin-bottom: 28px; }
  .sky { position: absolute; z-index: -1; left: -16px; right: -16px; bottom: -12px; top: calc(-1 * (env(safe-area-inset-top) + 76px)); overflow: hidden; pointer-events: none; }
  .orb { position: absolute; width: 120px; height: 120px; right: 6px; top: calc(env(safe-area-inset-top) + 74px); border-radius: 50%; }
  .orb.dawn { background: var(--orb-dawn); }
  .orb.day { background: var(--orb-day); top: calc(env(safe-area-inset-top) + 56px); }
  .orb.dusk { background: var(--orb-dusk); top: calc(env(safe-area-inset-top) + 96px); }
  /* Moon: the disc and its glow share one centre */
  .orb.night { background: var(--moon-glow); }
  .orb.night::before { content: ''; position: absolute; left: 50%; top: 50%; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; background: var(--moon); }
  .stars {
    position: absolute; inset: 0 0 45% 0; animation: twinkle 4s ease-in-out infinite alternate;
    background-image:
      radial-gradient(1.2px 1.2px at 18% 22%, var(--star), transparent), radial-gradient(1px 1px at 42% 34%, var(--star), transparent),
      radial-gradient(1.4px 1.4px at 64% 14%, var(--star), transparent), radial-gradient(1px 1px at 10% 48%, var(--star), transparent),
      radial-gradient(1px 1px at 54% 52%, var(--star), transparent), radial-gradient(1.2px 1.2px at 30% 10%, var(--star), transparent),
      radial-gradient(1px 1px at 88% 62%, var(--star), transparent), radial-gradient(1.1px 1.1px at 74% 40%, var(--star), transparent);
  }
  .night .head { --ink: var(--on-sky-night); --shape-empty: var(--shape-empty-night); color: var(--ink); }
  .zh { margin: 0; font-size: 0.95rem; letter-spacing: 0.08em; opacity: 0.75; }
  h1 { margin: 2px 0 0; font-size: 2.4rem; line-height: 1.05; }
  .head { margin-bottom: 16px; }
  .start { display: flex; gap: 10px; align-items: center; }
  .start .btn { flex: 1; }
  .round {
    flex: none; width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center;
    background: var(--surface); color: var(--ink); box-shadow: inset 0 0 0 1px var(--line), var(--shadow);
  }
</style>
