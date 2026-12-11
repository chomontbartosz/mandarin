<script>
  import { db } from '../lib/store.svelte.js';
  import { goalStreak, weekDays, weekStats, counters, totalXP, SEALS } from '../lib/game.js';
  import { SKILLS } from '../lib/quiz.js';
  import { holoTrack } from '../lib/fx.js';
  import GoalBadge from './GoalBadge.svelte';
  import Icon from './Icon.svelte';
  /** Progress sheet (koncepcja §12.1): today's goal, streak + freeze, THIS week (resets every Monday), all-time totals, seals 印. */
  const goal = $derived(db.settings.goal ?? 20);
  const st = $derived(goalStreak(db.days, goal));
  const week = $derived(weekDays(db.days, goal));
  const ws = $derived(weekStats(db));
  const c = $derived(counters(db));
  const xp = $derived(totalXP(db.days));
  const fmt = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en', { day: 'numeric', month: 'short' });
  const dow = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en', { weekday: 'narrow' });
</script>

<div class="prog">
  <div class="top">
    <GoalBadge size={124} big />
    <div class="streak">
      <p class="n"><Icon name="flame" size={22} /> <b>{st.n}</b> day{st.n === 1 ? '' : 's'}</p>
      <p class="muted small">{st.todayDone ? 'Goal reached today' : 'Reach your goal to extend the streak'}</p>
      <p class="muted small"><Icon name="snow" size={14} /> {st.freezeLeft ? '1 freeze left this week' : 'Freeze used this week'}</p>
    </div>
  </div>

  <section>
    <h3 class="cap">This week · {fmt(week[0].key)} – {fmt(week[6].key)}</h3>
    <div class="week" role="img" aria-label="Daily XP this week">
      {#each week as d}
        <div class="day" aria-hidden="true">
          <i class="l{d.level}" class:future={d.future} class:today={d.today} class:frozen={st.frozen.includes(d.key)} title="{fmt(d.key)}: {d.xp} XP"></i>
          <small class:on={d.today}>{dow(d.key)}</small>
        </div>
      {/each}
    </div>
    <div class="nums">
      <div><b>{ws.xp}</b><small>XP</small></div>
      <div><b>{ws.seen}</b><small>words seen</small></div>
      <div><b>{ws.elements}</b><small>elements</small></div>
      <div><b>{ws.mastered}</b><small>mastered</small></div>
    </div>
  </section>

  <section>
    <h3 class="cap">Accuracy this week</h3>
    {#each SKILLS as s}
      {@const a = ws.acc[s.id]}
      <div class="acc" style="--c: var(--{s.el}-c)"><span class="el">{s.zh}</span><span class="name">{s.name}</span>
        <span class="bar"><i style="width: {a.pct ?? 0}%"></i></span><span class="pct">{a.pct == null ? '—' : a.pct + '%'}</span></div>
    {/each}
  </section>

  <section>
    <h3 class="cap">All time</h3>
    <div class="nums">
      <div><b>{xp}</b><small>XP total</small></div>
      <div><b>{c.learned}</b><small>words learned</small></div>
      <div><b>{c.elements}</b><small>elements</small></div>
      <div><b>{c.mastered}</b><small>mastered</small></div>
    </div>
  </section>

  <section>
    <h3 class="cap">Seals 印 · {Object.keys(db.seals ?? {}).length} / {SEALS.length}</h3>
    <div class="seals">
      {#each SEALS as s}
        {@const got = db.seals?.[s.id]}
        <div class="seal-card" class:got title={s.text}>
          <span class="stamp-big" class:holo={got} use:holoTrack>{s.zh}</span>
          <b>{s.name}</b><small class="muted">{got ? fmt(new Date(got).toLocaleDateString('sv')) : s.text}</small>
        </div>
      {/each}
    </div>
  </section>
</div>

<style>
  .prog { display: flex; flex-direction: column; gap: 24px; }
  .top { display: flex; align-items: center; gap: 18px; }
  .streak p { margin: 0 0 4px; display: flex; align-items: center; gap: 6px; }
  .n { font-size: 1.15rem; }
  .n b { font-size: 1.6rem; }
  .small { font-size: 0.82rem; }
  section { display: flex; flex-direction: column; gap: 10px; }
  .cap { margin: 0; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-2); }
  .week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
  .day { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .day i { width: 100%; aspect-ratio: 1; border-radius: 8px; background: var(--line); }
  .day i.l1 { background: color-mix(in srgb, var(--ink) 22%, var(--line)); }
  .day i.l2 { background: color-mix(in srgb, var(--ink) 45%, var(--line)); }
  .day i.l3 { background: color-mix(in srgb, var(--ink) 72%, var(--line)); }
  .day i.l4 { background: var(--holo); }
  .day i.future { opacity: 0.35; }
  .day i.today { outline: 1px solid var(--ink-2); outline-offset: 2px; }
  .day i.frozen { box-shadow: inset 0 0 0 1.5px var(--water-c); }
  .day small { font-size: 0.7rem; color: var(--ink-2); }
  .day small.on { color: var(--ink); font-weight: 600; }
  .nums { display: flex; justify-content: space-between; text-align: center; }
  .nums div { display: flex; flex-direction: column; flex: 1; }
  .nums b { font-size: 1.4rem; font-variant-numeric: tabular-nums; }
  .nums small { font-size: 0.72rem; color: var(--ink-2); }
  .acc { display: grid; grid-template-columns: 22px 78px 1fr 42px; align-items: center; gap: 8px; font-size: 0.9rem; }
  .el { font-family: var(--font-hanzi-display); font-size: 1.1rem; color: var(--c); }
  .bar { height: 6px; border-radius: 3px; background: var(--line); overflow: hidden; }
  /* One even fade of the element colour across the filled part (the pastel element gradients wash out at 6px). */
  .bar i { display: block; height: 100%; border-radius: 3px; background: linear-gradient(90deg, color-mix(in srgb, var(--c) 45%, transparent), var(--c)); }
  .pct { text-align: right; font-variant-numeric: tabular-nums; color: var(--ink-2); }
  .seals { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .seal-card { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; padding: 12px 6px; border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); opacity: 0.55; }
  .seal-card.got { opacity: 1; }
  .seal-card b { font-size: 0.8rem; }
  .seal-card small { font-size: 0.68rem; line-height: 1.25; }
  .stamp-big { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 10px; font-family: var(--font-hanzi-display); font-size: 1.15rem; color: var(--ink-2); box-shadow: inset 0 0 0 1.5px var(--line); }
  .stamp-big.holo { color: var(--on-holo); box-shadow: none; transform: rotate(-4deg); }
</style>
