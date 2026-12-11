<script>
  import { db, libraryIds, lessonsOf, activeLessons } from '../lib/store.svelte.js';
  import { app, W } from '../lib/app.svelte.js';
  import { search, readings } from '../lib/dict.js';
  import { SKILLS, isMastered, isRusty, isDue, isWeak, unlockedCount, lapseNow } from '../lib/quiz.js';
  import Hanzi from './Hanzi.svelte';
  import Elements from './Elements.svelte';
  /** LIBRARY: words from your lessons, search, sort, filter (koncepcja §6.8). */
  let q = $state('');
  let tone = $state(null);
  let sort = $state('weak');
  let filter = $state('all');

  const now = Date.now();
  const ids = $derived(libraryIds().filter((id) => W(id)));
  const within = $derived(new Set(ids));
  const review = (id) => { const wp = db.progress[id]; return isWeak(wp, now) || SKILLS.some((s) => isDue(wp?.[s.id], now)); };
  const isNew = (id) => !db.seen[id];

  const stats = $derived({
    n: ids.length,
    mastered: ids.filter((id) => isMastered(db.progress[id])).length,
    review: ids.filter(review).length,
  });

  /** Lower = weaker. */
  const strength = (id) => {
    const wp = db.progress[id];
    return unlockedCount(wp) + SKILLS.reduce((a, s) => a + (wp?.[s.id]?.s ?? 0) / 12 - lapseNow(wp?.[s.id], now) / 4, 0) - (isRusty(wp) ? 1 : 0);
  };

  const list = $derived.by(() => {
    let out = q.trim() ? search(app.dict, q, { within, english: true, tone, limit: 9999 }).map((w) => w.id) : [...ids];
    if (filter === 'mastered') out = out.filter((id) => isMastered(db.progress[id]));
    if (filter === 'review') out = out.filter(review);
    if (filter === 'new') out = out.filter(isNew);
    if (q.trim()) return [{ head: '', ids: out }];
    if (sort === 'weak') return [{ head: '', ids: out.sort((a, b) => strength(a) - strength(b)) }];
    if (sort === 'strong') return [{ head: '', ids: out.sort((a, b) => strength(b) - strength(a)) }];
    if (sort === 'az') return [{ head: '', ids: out.sort((a, b) => W(a).k.localeCompare(W(b).k)) }];
    if (sort === 'hsk') {
      const lv = [...new Set(out.map((id) => W(id).l || 7))].sort();
      return lv.map((l) => ({ head: l === 7 ? 'Beyond HSK 6' : `HSK ${l}`, ids: out.filter((id) => (W(id).l || 7) === l) }));
    }
    const set = new Set(out);
    return activeLessons().map((l) => ({ head: l.title, ids: l.words.filter((id) => set.has(id)) })).filter((g) => g.ids.length);
  });

  const tones = $derived(q.trim() ? readings(app.dict, q, within) : []);
</script>

<h2 class="head">Library</h2>
<p class="muted stats">{stats.n} words · {stats.mastered} mastered · {stats.review} to review</p>

<input class="field" bind:value={q} oninput={() => (tone = null)} placeholder="Search pinyin, hanzi or English"
  autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="search" />
{#if tones.length > 1}
  <div class="chips tones">
    {#each tones as t}<button class="chip" class:on={tone === t} onclick={() => (tone = tone === t ? null : t)}>{t}</button>{/each}
  </div>
{/if}

<div class="chips">
  {#each [['weak', 'Weakest first'], ['strong', 'Strongest first'], ['lesson', 'Lesson'], ['hsk', 'HSK'], ['az', 'A–Z']] as [id, label]}
    <button class="chip" class:on={sort === id} onclick={() => (sort = id)}>{label}</button>
  {/each}
</div>
<div class="chips">
  {#each [['all', 'All'], ['mastered', 'Mastered'], ['review', 'To review'], ['new', 'New']] as [id, label]}
    <button class="chip" class:on={filter === id} onclick={() => (filter = id)}>{label}</button>
  {/each}
</div>

{#each list as g}
  {#if g.head}<h3>{g.head}</h3>{/if}
  <ul>
    {#each g.ids as id (id)}
      {@const w = W(id)}
      {@const wp = db.progress[id]}
      <li>
        <button class="row" class:mastered-box={isMastered(wp)} class:rusty={isMastered(wp) && isRusty(wp)} onclick={() => (app.word = id)}>
          <span class="h"><Hanzi h={w.h} p={w.p} /></span>
          <span class="mid">
            <span class="m">{w.m[0]}</span>
            <span class="tags">{#each lessonsOf(id) as l}<small>{l.title}</small>{/each}</span>
          </span>
          <Elements {wp} />
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <p class="muted">No words here yet.</p>
{/each}
{#if list.every((g) => !g.ids.length) && list.length}<p class="muted">Nothing matches.</p>{/if}

<style>
  .head { margin: 8px 0 2px; }
  .stats { margin: 0 0 12px; font-size: 0.9rem; }
  .chips { display: flex; gap: 6px; overflow-x: auto; margin-top: 10px; scrollbar-width: none; }
  .chips .chip { flex: none; }
  h3 { margin: 20px 0 6px; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-2); }
  ul { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .row { width: 100%; display: flex; align-items: center; gap: 12px; padding: 6px 14px; border-radius: 14px; background: var(--surface); border: 1.5px solid transparent; text-align: left; }
  .h { font-size: 1.45rem; min-width: 70px; }
  .mid { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .m { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.92rem; }
  .tags { display: flex; gap: 4px; }
  .tags small { font-size: 0.68rem; color: var(--ink-2); background: var(--surface-2); padding: 1px 6px; border-radius: 6px; }
</style>
