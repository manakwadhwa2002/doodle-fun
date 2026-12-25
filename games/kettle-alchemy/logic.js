import { STARTERS, WORLD } from './world.js';
import { ORDERS, NOTHING, TWICE, WRONG } from './orders.js';
import { hash } from '../../shared/rng.js';
export const KINDS = { F: 'Food', H: 'Home', W: 'Work', P: 'People', N: 'Nature', M: 'Machines', I: 'Ideas', L: 'Places' };
export const PER_DAY = 12, DAYS = ORDERS.length / PER_DAY;
export const key = (a, b) => (a < b ? `${a}+${b}` : `${b}+${a}`);
export const THINGS = {}, PAIRS = new Map(), USES = {};
for (const line of WORLD.trim().split('\n')) { const [name, kind, pic, from, note] = line.split('|'); THINGS[name] = { name, kind, pic, note, from: from ? from.split(', ').map((p) => p.split('+')) : [] }; USES[name] = []; }
for (const t of Object.values(THINGS)) for (const [a, b] of t.from) { PAIRS.set(key(a, b), t.name); USES[a]?.push(t.name); if (b !== a) USES[b]?.push(t.name); }
export const NAMES = Object.keys(THINGS), TOTAL = NAMES.length;

export const create = () => ({ have: new Set(STARTERS), day: 0, order: 0, pours: 0, hints: 0, wrong: 0 });
export const orderOf = (s) => (s.order < PER_DAY ? ORDERS[(s.day % DAYS) * PER_DAY + s.order] : null); // null once the day is done
export const spent = (s, name) => USES[name].every((n) => s.have.has(n)); // nothing new left in it
export function mix(s, a, b) {
  if (!s.have.has(a) || !s.have.has(b)) return null;
  s.pours++; const made = PAIRS.get(key(a, b)); if (!made) { const list = a === b ? TWICE : NOTHING; return { made: null, text: list[hash(key(a, b)) % list.length] }; }
  const fresh = !s.have.has(made); s.have.add(made); return { made, fresh, text: THINGS[made].note };
}
export function serve(s, name) {
  const o = orderOf(s); if (!o || !s.have.has(name)) return null;
  if (!o.ok.includes(name)) return { ok: false, text: WRONG[s.wrong++ % WRONG.length] };
  s.order++; return { ok: true, text: o.thanks, done: s.order === PER_DAY };
}
export function nextDay(s) { s.day++; s.order = 0; s.hints = 0; }
// Fewest pours from what you own to each thing, counted as a tree; `via` is the pair to use.
export function routes(have) {
  const cost = {}, via = {}; for (const n of have) cost[n] = 0;
  for (let more = true; more;) { more = false; for (const t of Object.values(THINGS)) for (const [a, b] of t.from) { const c = cost[a] + cost[b] + 1; if (c < (cost[t.name] ?? Infinity)) { cost[t.name] = c; via[t.name] = [a, b]; more = true; } } }
  return { cost, via };
}
// The next useful pair for a list of wanted things, or the wanted thing itself when it is already on the shelf.
export function hint(s, want = orderOf(s)?.ok || NAMES.filter((n) => !s.have.has(n))) {
  const { cost, via } = routes(s.have), goal = [...want].sort((a, b) => cost[a] - cost[b])[0]; if (!goal) return null; if (!cost[goal]) return { own: goal };
  let at = goal; for (;;) { const next = via[at].find((n) => cost[n] > 0); if (!next) return { pair: via[at], makes: at, goal }; at = next; }
}
export const pack = (s) => ({ v: 1, have: [...s.have], day: s.day, order: s.order, pours: s.pours, hints: s.hints });
export function unpack(d) { // rebuilt find by find, so an impossible shelf is refused
  const n = (v, max) => Number.isInteger(v) && v >= 0 && v <= max; if (d?.v !== 1 || !Array.isArray(d.have) || d.have.length > TOTAL || !n(d.day, 1e6) || !n(d.order, PER_DAY - 1) || !n(d.pours, 1e9) || !n(d.hints, 1e9)) return null;
  const s = create(); for (const name of d.have) { if (s.have.has(name)) continue; if (typeof name !== 'string' || !Object.hasOwn(THINGS, name) || !THINGS[name].from.some(([a, b]) => s.have.has(a) && s.have.has(b))) return null; s.have.add(name); }
  return Object.assign(s, { day: d.day, order: d.order, pours: d.pours, hints: d.hints });
}
