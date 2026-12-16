<script>
  import BadgeIcon from './BadgeIcon.svelte';
  import { SKILLS, STREAK_TO_UNLOCK } from '../lib/quiz.js';
  import { badgesLine, badgeTip } from '../lib/messages.js';
  /**
   * Daily badges under the greeting (koncepcja §6.2): five BadgeIcons, only their outline until that element is
   * unlocked on any word today, then the full badge. The line below counts them; tapping a badge explains it in that line.
   */
  let { earned = [] } = $props();
  let tip = $state(null); // skill id whose explanation replaces the line

  const line = $derived(tip ? badgeTip(SKILLS.find((s) => s.id === tip), earned.includes(tip), STREAK_TO_UNLOCK) : badgesLine(earned, SKILLS));
</script>

<div class="shapes" role="group" aria-label="Daily badges">
  {#each SKILLS as s}
    <button
      class="shape"
      class:picked={tip === s.id}
      aria-label="{s.elName} · {s.name}{earned.includes(s.id) ? ' — earned today' : ''}"
      aria-pressed={tip === s.id}
      onclick={() => (tip = tip === s.id ? null : s.id)}
    ><BadgeIcon el={s.el} on={earned.includes(s.id)} /></button>
  {/each}
</div>
<p class="line" aria-live="polite">{line}</p>

<style>
  .shapes { display: flex; gap: 0; margin: 18px 0 0 -6px; }
  .shape { width: 44px; height: 44px; display: grid; place-items: center; border-radius: var(--r-md); transition: background var(--t-fast); }
  .shape.picked { background: var(--shape-empty); }
  .line { margin: 8px 0 0; font-size: 0.92rem; line-height: 1.4; min-height: 2.8em; }
</style>
