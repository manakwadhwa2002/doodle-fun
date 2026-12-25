import { PEOPLE, THINGS, ITEMS } from './data.js';
import { rng } from '../../shared/rng.js';
export { PEOPLE, THINGS, ITEMS };
export const NOW = 2027, get = (id) => ITEMS.find((i) => i.id === id);
// Years as decimals; there was no year 0, so 63 BC is -62.
export const when = ([y, m, d]) => (y < 0 ? y + 1 : y) + (m - 1) / 12 + (d - 1) / 372;
export const start = (i) => when(i.from), end = (i) => (i.to ? when(i.to) : NOW);
export const shared = (...l) => Math.min(...l.map(end)) - Math.max(...l.map(start)); // below 0: the gap in years
export const together = (...l) => shared(...l) > 0;
export const yearText = (v) => (v < 1 ? `${1 - Math.floor(v)} BC` : v < 1000 ? `AD ${Math.floor(v)}` : String(Math.floor(v)));
export const spanText = (i) => `${yearText(start(i))} to ${i.to ? yearText(end(i)) : 'now'}`;
export const years = (n) => { const w = Math.floor(Math.abs(n)); return w < 1 ? 'less than a year' : w === 1 ? 'a year' : `${w} years`; };
// The biggest group among `list` that was all alive at one moment.
export function best(list) { let top = []; for (const i of list) { const at = start(i), g = list.filter((k) => start(k) <= at && end(k) > at); if (g.length > top.length) top = g; } return top; }
export const PLAN = ['pair', 'pair', 'party', 'pair', 'pair', 'party', 'pair', 'pair', 'party'], ROUNDS = PLAN.length, PAIR = 50, PARTY = 150, FULL = 750, TABLES = [6, 8, 8];
export const CLEAR = 0.95; // closer calls than this are never asked, so old and new calendars cannot change an answer
const middle = (i) => (start(i) + end(i)) / 2;
const PAIRS = (() => { const yes = [], no = [];
  for (const [n, a] of PEOPLE.entries()) {
    for (const b of PEOPLE.slice(n + 1)) { const s = shared(a, b); if (s >= CLEAR && Math.abs(middle(a) - middle(b)) > 24) yes.push([a, b]); if (s <= -CLEAR && s > -70) no.push([a, b]); }
    for (const b of THINGS) { const s = shared(a, b); if (s >= CLEAR && (s < 45 || (b.to && end(a) > end(b) - 60))) yes.push([a, b]); if (s <= -CLEAR && s > -70) no.push([a, b]); }
  } return { yes, no }; })();
export { PAIRS };
export function makeRun(seed) {
  const r = rng(`soup:${seed}`), used = new Set(), answers = r.shuffle([true, true, true, false, false, r() < 0.5]); let p = 0, t = 0;
  return PLAN.map((kind) => {
    if (kind === 'pair') {
      const yes = answers[p], thing = p++ % 2 === 1, list = PAIRS[yes ? 'yes' : 'no'].filter(([, b]) => b.person !== thing), fresh = list.filter((q) => q.every((i) => !used.has(i.id))), q = r.pick(fresh.length ? fresh : list); q.forEach((i) => used.add(i.id)); return { kind, items: q[1].person && r() < 0.5 ? [q[1], q[0]] : q, yes };
    }
    const size = TABLES[t++], want = size === 6 ? 3 : 4; // at least `want` can meet, but never everybody
    for (let k = 0; ; k++) { const pool = PEOPLE.filter((i) => k > 200 || !used.has(i.id)), host = r.pick(pool), near = r.shuffle(pool.filter((i) => i !== host && Math.abs(middle(i) - middle(host)) < 95)); if (near.length < size - 1) continue; const list = r.shuffle([host, ...near.slice(0, size - 1)]), b = best(list); if (b.length < want || b.length > size - 2 || !list.every((x, i) => list.every((y, j) => j <= i || Math.abs(shared(x, y)) >= CLEAR))) continue; list.forEach((i) => used.add(i.id)); return { kind, items: list, most: b.length }; }
  });
}
export function judge(q, a) {
  if (q.kind === 'pair') { const s = shared(...q.items); return { right: a === q.yes, points: a === q.yes ? PAIR : 0, shared: s }; }
  const list = a.map(get), ok = list.length > 1 && together(...list), group = ok ? list : best(list), full = Math.max(0, group.length - 1) / (q.most - 1) * PARTY; // one wrong guest spoils it: a third of the largest group that works
  return { right: ok && list.length === q.most, ok, points: Math.round(ok ? full : full / 3), group, shared: shared(...group), out: list.filter((i) => !group.includes(i)) };
}
export const RANKS = [[680, 'Head chef of history'], [540, 'Time-honoured guest'], [400, 'Regular at the table'], [240, 'Late for lunch'], [0, 'From another era']];
export const rank = (n) => RANKS.find((x) => n >= x[0])[1];
