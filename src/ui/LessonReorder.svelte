<script>
  import Icon from './Icon.svelte';
  import { db } from '../lib/store.svelte.js';
  import { lessonScore } from '../lib/stats.js';
  import { move } from '../lib/lessons.js';
  import { vibrate } from '../lib/haptics.js';
  /**
   * Reorder mode (koncepcja §6.2): drag the handle to move a lesson, tap the circle to make it the
   * active lesson (only one). Nothing is saved until "Save order".
   */
  let { lessons, activeId, onsave, oncancel } = $props();

  let order = $state(lessons.map((l) => l.id));
  let active = $state(activeId);
  const byId = $derived(new Map(lessons.map((l) => [l.id, l])));

  // Dragging: the DOM order stays put while the finger moves; rows only shift visually, the move is applied on drop.
  let drag = $state(null); // { from, to, y0, s0, dy, h }
  let rows = $state([]);
  let lastY = 0, raf = 0;
  const EDGE = 90; // px from the screen edge where the list scrolls by itself

  function start(e, i) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = rows[i].getBoundingClientRect(), next = rows[i + 1] ?? rows[i - 1];
    const h = next ? Math.abs(next.getBoundingClientRect().top - r.top) : r.height;
    drag = { from: i, to: i, y0: e.clientY, s0: scrollY, dy: 0, h };
    lastY = e.clientY;
    vibrate(10);
    raf = requestAnimationFrame(tick);
  }
  function update() {
    drag.dy = lastY - drag.y0 + (scrollY - drag.s0);
    drag.to = Math.max(0, Math.min(order.length - 1, drag.from + Math.round(drag.dy / drag.h)));
  }
  function tick() {
    if (!drag) return;
    const v = lastY < EDGE ? -8 : lastY > innerHeight - EDGE - 80 ? 8 : 0; // 80 = the Save bar
    if (v) { scrollBy(0, v); update(); }
    raf = requestAnimationFrame(tick);
  }
  const moveTo = (e) => { if (drag) { lastY = e.clientY; update(); } };
  function end() {
    if (!drag) return;
    cancelAnimationFrame(raf);
    order = move(order, drag.from, drag.to);
    drag = null;
  }
  function shift(i) {
    if (!drag) return 0;
    const { from, to, h, dy } = drag;
    if (i === from) return dy;
    if (from < to && i > from && i <= to) return -h;
    if (to < from && i >= to && i < from) return h;
    return 0;
  }
</script>

<div class="mode">
  <h2>Reorder lessons</h2>
  <p class="muted">Drag <Icon name="grip" size={16} /> to move a lesson. Tap <Icon name="star" size={16} /> to choose the <b>active lesson</b> — it stays at the top of the home screen.</p>
</div>

<ol class="list" class:sorting={drag}>
  {#each order as id, i (id)}
    {@const l = byId.get(id)}
    <li bind:this={rows[i]} class="card item" class:lifted={drag?.from === i} style:transform="translateY({shift(i)}px)" style:--i={i}>
      <button class="pick" class:on={active === id} aria-label="Make {l.title} the active lesson" aria-pressed={active === id} onclick={() => (active = id)}><Icon name={active === id ? 'star-on' : 'star'} size={22} /></button>
      <span class="title">{l.title} <span class="zh muted">{l.zh}</span></span>
      <span class="pct">{Math.floor(lessonScore(l.words, db.progress) * 100)}%</span>
      <button class="grip" aria-label="Drag {l.title}" onpointerdown={(e) => start(e, i)} onpointermove={moveTo} onpointerup={end} onpointercancel={end}><Icon name="grip" size={22} /></button>
    </li>
  {/each}
</ol>

<div class="savebar">
  <button class="btn ghost" onclick={oncancel}>Cancel</button>
  <button class="btn" onclick={() => onsave(order, active)}>Save order</button>
</div>

<style>
  .mode { margin: 0 0 14px; }
  .mode h2 { font-size: 1.3rem; margin-bottom: 6px; }
  .mode p { margin: 0; font-size: 0.88rem; line-height: 1.5; }
  .mode p :global(.icon) { display: inline-block; vertical-align: -3px; }
  .list { list-style: none; margin: 0; padding: 0 0 120px; display: flex; flex-direction: column; gap: 8px; }
  .item {
    display: flex; align-items: center; gap: 10px; min-height: 60px; padding: 0 4px 0 10px;
    box-shadow: inset 0 0 0 1.5px var(--line); user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
    animation: jiggle var(--t-slow) ease-in-out infinite alternate; animation-delay: calc(var(--i) * var(--t-stagger) * -1); /* rows out of step, like iOS */
  }
  .sorting .item { animation: none; transition: transform var(--t-base); }
  .sorting .item.lifted { transition: none; z-index: 2; box-shadow: var(--shadow-lg), inset 0 0 0 1.5px var(--ink); scale: 1.02; }
  .pick { flex: none; width: 36px; height: 36px; display: grid; place-items: center; }
  .pick { color: var(--platinum); transition: color var(--t-fast); }
  .pick.on { color: var(--seal); }
  .title { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .title .zh { font-weight: 400; }
  .pct { font-size: 0.8rem; color: var(--ink-2); font-variant-numeric: tabular-nums; }
  .grip { flex: none; width: 48px; height: 56px; display: grid; place-items: center; color: var(--ink-2); touch-action: none; cursor: grab; }
  .savebar {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 7; display: flex; gap: 10px;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--bg); box-shadow: 0 -1px 0 var(--line);
  }
  .savebar .btn { flex: 1; }
  .savebar .btn:last-child { flex: 2; }
</style>
