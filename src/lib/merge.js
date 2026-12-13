// Merging two user states (local ↔ server, or an imported backup). Plan §14.
// Everything carries a timestamp `t`; the newer one wins.

const newer = (a, b) => ((b?.t ?? 0) > (a?.t ?? 0) ? b : a);

function byKeyNewer(a = {}, b = {}) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = k in out ? newer(out[k], v) : v;
  return out;
}

export function merge(local, remote) {
  if (!remote) return local;
  if (!local) return remote;
  const lessons = new Map(local.lessons.map((l) => [l.id, l]));
  for (const l of remote.lessons ?? []) lessons.set(l.id, lessons.has(l.id) ? newer(lessons.get(l.id), l) : l);

  const progress = { ...local.progress };
  for (const [w, skills] of Object.entries(remote.progress ?? {})) progress[w] = byKeyNewer(progress[w], skills);

  const days = { ...local.days };
  for (const [d, r] of Object.entries(remote.days ?? {})) {
    const l = days[d] ?? {};
    days[d] = Object.fromEntries([...new Set([...Object.keys(l), ...Object.keys(r)])].map((k) => [k, Math.max(l[k] ?? 0, r[k] ?? 0)]));
  }
  const maxMap = (a = {}, b = {}) => {
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
    return out;
  };
  return {
    v: 1,
    lessons: [...lessons.values()],
    progress,
    seen: maxMap(local.seen, remote.seen),
    lookups: maxMap(local.lookups, remote.lookups),
    texts: byKeyNewer(local.texts, remote.texts),
    custom: byKeyNewer(local.custom, remote.custom),
    seals: maxMap(local.seals, remote.seals),
    days,
    settings: newer(local.settings, remote.settings),
    layout: newer(local.layout, remote.layout),
  };
}

/** Stable comparison to decide whether a push is needed. */
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
