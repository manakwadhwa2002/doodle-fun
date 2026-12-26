// All times are log10 of years from now, so nothing overflows. lo and hi bracket every published estimate we found, and then some.
import { rng } from '../../shared/rng.js';
const L = Math.log10, ev = (id, lo, hi, after, before, fact) => ({ id, lo: L(lo), hi: L(hi), after, before, fact });
export const EVENTS = [
  ev('voyager', 3.8e4, 4.6e4, 'Voyager 1 has met another star', '', 'Voyager 1 passes the star Gliese 445 in about 40,000 years, at a polite distance.'),
  ev('plough', 5e4, 2e5, 'The Plough has lost its shape', '', 'The seven stars of the Plough drift out of shape in about 50,000 to 100,000 years.'),
  ev('hawaii', 1e4, 2e5, 'Hawaii has a new island', '', 'The next Hawaiian volcano reaches the surface in perhaps 10,000 to 200,000 years.'),
  ev('niagara', 4e4, 3.5e5, 'Niagara Falls has worn away', '', 'Niagara Falls wears back to its lake in roughly 50,000 years, or longer if it is slow.'),
  ev('betelgeuse', 1e2, 1e6, 'Betelgeuse has blown up', '', 'Betelgeuse explodes in about 100,000 years. Some say sooner. Nobody is standing near it.'),
  ev('gliese', 1.23e6, 1.35e6, 'Gliese 710 has been and gone', 'Gliese 710 is still on its way', 'The star Gliese 710 brushes past the Sun in about 1.3 million years.'),
  ev('africa', 1e6, 5e7, 'East Africa is an island', 'East Africa is still attached', 'East Africa splits off in perhaps 1 to 20 million years. Some say 50.'),
  ev('cities', 1e7, 3e7, 'Los Angeles is level with San Francisco', 'Los Angeles is still south of San Francisco', 'Los Angeles slides level with San Francisco in about 15 to 25 million years.'),
  ev('phobos', 1e7, 7.5e7, 'Mars has lost a moon', 'Mars still has two moons', 'The Martian moon Phobos breaks up in about 20 to 70 million years.'),
  ev('rings', 3e7, 3.2e8, 'Saturn has lost its rings', 'Saturn still has its rings', 'Saturn’s rings rain away in perhaps 100 to 300 million years.'),
  ev('day', 1.5e8, 2.6e8, 'A day lasts 25 hours', 'A day is still under 25 hours', 'The day reaches 25 hours in about 200 million years. It will not help.'),
  ev('lap', 2.1e8, 2.55e8, 'The Sun has lapped the galaxy', 'The Sun has not finished its lap', 'The Sun takes about 220 to 250 million years to go round the galaxy.'),
  ev('super', 2e8, 3e8, 'The continents have joined up', 'The continents are still apart', 'The next supercontinent forms in about 200 to 300 million years.'),
  ev('eclipse', 6e8, 3e9, 'Total eclipses are over', 'There are still total eclipses', 'Total eclipses stop in perhaps 600 million to 1.2 billion years, as the Moon backs away.'),
  ev('plants', 6e8, 1.9e9, 'No plants are left on land', 'There are still plants on land', 'Land plants last perhaps another 1 to 1.9 billion years.'),
  ev('oxygen', 6.6e8, 1.5e9, 'The oxygen has gone', 'There is still oxygen', 'Air with oxygen lasts about another billion years, give or take.'),
  ev('seas', 6.5e8, 4e9, 'The seas have dried up', 'There is still sea on Earth', 'The seas boil off in perhaps 1 to 2 billion years.'),
  ev('sun', 5e9, 6.5e9, 'The Sun has left middle age', 'The Sun is still in middle age', 'The Sun stops being an ordinary star in about 5.4 billion years.'),
  ev('mercury', 7.5e9, 7.7e9, 'The Sun has swallowed Mercury', 'Mercury is still there', 'The swollen Sun swallows Mercury in about 7.6 billion years. Earth, probably, too.'),
  ev('dwarf', 7.7e9, 8.3e9, 'The Sun is a white dwarf', 'The Sun is not a white dwarf yet', 'The Sun shrinks to a white dwarf in just under 8 billion years.'),
  ev('group', 1e11, 1e12, 'Our local galaxies are one', 'Our local galaxies are still several', 'Our local galaxies merge into one in about 100 billion to a trillion years.'),
  ev('far', 1e11, 1e13, 'Far galaxies are out of sight', 'Far galaxies are still in view', 'Space stretches the far galaxies out of sight after 100 billion years or much more.'),
  ev('births', 1e12, 1.2e14, 'No new stars are being born', 'New stars are still being born', 'Stars stop being born in about 1 to 100 trillion years.'),
  ev('stars', 1.1e13, 2e14, 'The last ordinary star is out', 'An ordinary star still shines', 'The smallest stars last over 10 trillion years. The last goes out at about 100 trillion.'),
  ev('galaxy', 1e18, 1e21, 'Our galaxy has come apart', 'Our galaxy still holds together', 'The galaxy loses its dead stars in about 10¹⁹ to 10²⁰ years.'),
  ev('small', 1e64, 1e74, 'The small black holes are gone', 'The small black holes remain', 'A black hole as heavy as a star evaporates in about 10⁶⁵ years or more.'),
  ev('big', 1e95, 1e108, 'The last black hole has gone', 'A big black hole remains', 'The biggest black holes evaporate in about 10¹⁰⁰ years.'),
];
export const E = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
export const NARROW = 0.28; // no window is thinner than this, about a factor of two
// Each trip has its own dial: [log years, place on the dial].
export const TRIPS = [
  { name: 'A short sit', alarms: 2, cards: 4, dial: [[4, 0], [9.3, 1]] },
  { name: 'A proper sit', alarms: 3, cards: 6, dial: [[5.4, 0], [13.6, 1]] },
  { name: 'The long sit', alarms: 3, cards: 6, dial: [[9, 0], [13.6, 0.4], [22, 0.58], [66, 0.77], [112, 1]] },
];
export const STEPS = 400;
const bend = (k, v, i, j) => { let n = 0; while (n < k.length - 2 && v > k[n + 1][i]) n++; const p = k[n], q = k[n + 1]; return p[j] + (v - p[i]) / (q[i] - p[i]) * (q[j] - p[j]); };
export const timeAt = (trip, step) => bend(TRIPS[trip].dial, step / STEPS, 1, 0);
export const stepAt = (trip, log) => Math.max(0, Math.min(STEPS, bend(TRIPS[trip].dial, log, 0, 1) * STEPS));

const pairs = []; for (const a of EVENTS) for (const b of EVENTS) if (b.before && b.lo - a.hi >= NARROW) pairs.push({ a: a.id, b: b.id });
export const PAIRS = pairs;
export const sure = (c) => [E[c.a].hi, E[c.b].lo], maybe = (c) => [E[c.a].lo, E[c.b].hi];
export function seen(c, log) { const [p, q] = sure(c), [m, n] = maybe(c); return log >= p && log <= q ? 'sharp' : log < m ? 'early' : log > n ? 'late' : 'blurry'; }
// Fewest alarms that catch every card: always wake at the earliest closing time left.
export function fewest(cards) { const out = []; for (const c of [...cards].sort((x, y) => sure(x)[1] - sure(y)[1])) if (!out.some((t) => t >= sure(c)[0])) out.push(sure(c)[1]); return out; }

export function deal(seed, trip) { // picks the good waking times first, then cards that need every one of them
  const r = rng(`${seed}:trip${trip}`), { alarms, cards: count, dial } = TRIPS[trip], from = dial[0][0], to = dial.at(-1)[0];
  const span = (c) => stepAt(trip, sure(c)[1]) - stepAt(trip, sure(c)[0]), pool = PAIRS.filter((c) => { const [p, q] = sure(c); return p > from + 0.2 && q < to && E[c.a].hi < to && span(c) < STEPS * 0.42 && span(c) > 13; });
  const thin = pool.filter((c) => !pool.some((d) => d !== c && sure(d)[0] >= sure(c)[0] && sure(d)[1] <= sure(c)[1] && (sure(d)[0] > sure(c)[0] || sure(d)[1] < sure(c)[1])));
  for (let n = 0; n < 600; n++) {
    const base = [], used = {}; const add = (c, list) => { used[c.a] = (used[c.a] || 0) + 1; used[c.b] = (used[c.b] || 0) + 1; list.push(c); };
    for (const c of r.shuffle(thin)) if (base.length < alarms && base.every((d) => sure(d)[1] < sure(c)[0] || sure(c)[1] < sure(d)[0])) add(c, base);
    if (base.length < alarms) continue;
    const stops = base.map((c) => r.range(...sure(c))), list = [...base];
    for (const c of r.shuffle(pool)) { if (list.length === count) break; if ((used[c.a] || 0) > (n > 300 ? 2 : 1) || used[c.b] > (n > 300 ? 2 : 1) || list.some((d) => d.a === c.a && d.b === c.b) || !stops.some((t) => t >= sure(c)[0] && t <= sure(c)[1])) continue; add(c, list); }
    if (list.length === count && fewest(list).length === alarms) return r.shuffle(list);
  }
  return null;
}
export const LOOKS = 2;
const open = (s) => { s.cards = deal(s.seed, s.trip).map((c) => ({ ...c, got: '', known: false })); s.step = 0; s.left = TRIPS[s.trip].alarms; s.looks = LOOKS; s.done = false; s.woke = []; };
export function create(seed) { const s = { seed, trip: 0, total: 0, log: [] }; open(s); return s; }
const worth = { sharp: 100, blurry: 50 };
export const points = (s) => s.cards.reduce((n, c) => n + (worth[c.got] || 0), 0);
export const FULL = TRIPS.reduce((n, t) => n + t.cards * 100, 0);
export function wait(s, step) { // null if the clock would not move forwards
  if (s.done || !Number.isInteger(step) || step <= s.step || step > STEPS) return null;
  s.step = step; s.left--; const log = timeAt(s.trip, step), news = s.cards.map((c) => { const now = seen(c, log); if (c.got === 'sharp' || c.got === 'late') return ''; if (now === 'sharp' || (now === 'blurry' && !c.got) || (now === 'late' && !c.got)) { c.got = now; return now; } return now === 'early' ? 'early' : ''; });
  s.woke.push(step); if (!s.left || s.cards.every((c) => c.got === 'sharp' || c.got === 'late' || (c.got && log > sure(c)[1]))) { s.done = true; s.total += points(s); } s.log.push(step); return news;
}
export function look(s, i) { if (s.done || !s.looks || !s.cards[i] || s.cards[i].known) return false; s.cards[i].known = true; s.looks--; s.log.push(-1 - i); return true; }
export function next(s) { if (!s.done || s.trip === TRIPS.length - 1) return false; s.trip++; open(s); s.log.push(0); return true; }
export const over = (s) => s.done && s.trip === TRIPS.length - 1;
export const pack = (s) => ({ v: 1, seed: s.seed, log: s.log });
export function unpack(d) { // plays the moves again
  if (d?.v !== 1 || !Number.isInteger(d.seed) || d.seed < 0 || d.seed >= 2 ** 32 || !Array.isArray(d.log) || d.log.length > 40) return null;
  const s = create(d.seed); for (const m of d.log) if (!Number.isInteger(m) || !(m > 0 ? wait(s, m) : m < 0 ? look(s, -1 - m) : next(s))) return null; return over(s) ? null : s;
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export function years(log) { // '3.2 million', '10¹⁹'
  if (log >= 15) return `10${[...String(Math.round(log))].map((d) => SUP[d]).join('')}`;
  let n = Number((10 ** log).toPrecision(2)); if (n >= 1e15) return '10¹⁵'; const unit = n >= 1e12 ? [1e12, ' trillion'] : n >= 1e9 ? [1e9, ' billion'] : n >= 1e6 ? [1e6, ' million'] : [1, ''];
  return `${Math.round(n / unit[0] * 10) / 10}`.replace(/\B(?=(\d{3})+$)/g, ',') + unit[1];
}
export function between(p, q) { const a = years(p), b = years(q), u = b.split(' ')[1]; return `${u && a.endsWith(` ${u}`) ? a.split(' ')[0] : a} to ${b}`; }
// What is true when the player stops: the last alarm often rings long before the stars go out.
export function ending(s) {
  const log = timeAt(s.trip, s.step), { lo, hi } = E.stars;
  return { stars: log > hi ? 'None' : log >= lo ? 'Perhaps a few' : 'Some', time: `${years(log)} years` };
}
