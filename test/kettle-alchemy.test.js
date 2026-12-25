import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, STARTERS } from '../src/games/kettle-alchemy/world.js';
import { ORDERS, NOTHING, WRONG, TWICE } from '../src/games/kettle-alchemy/orders.js';
import { THINGS, NAMES, TOTAL, KINDS, PER_DAY, DAYS, PAIRS, key, create, mix, serve, orderOf, nextDay, routes, hint, spent, pack, unpack } from '../src/games/kettle-alchemy/logic.js';
import { C, shapes, extras } from '../src/games/kettle-alchemy/art.js';
const lines = WORLD.trim().split('\n').map((l) => l.split('|'));

test('at least 250 things, each named once, with a drawer, a remark and its own picture', () => {
  assert.ok(TOTAL >= 250); assert.equal(TOTAL, lines.length); assert.equal(new Set(lines.map((l) => l[2])).size, TOTAL);
  for (const [name, kind, pic, , note, extra] of lines) { const [shape, color, badge] = pic.split(' '); assert.ok(KINDS[kind] && note && extra === undefined && name.length <= 20 && note.length <= 64, name); assert.ok(shapes.includes(shape) && C[color] && (!badge || extras.includes(badge)), `${name}: ${pic}`); }
});
test('no pair is defined twice and every ingredient exists', () => {
  const seen = new Map();
  for (const t of Object.values(THINGS)) for (const p of t.from) { assert.equal(p.length, 2, t.name); for (const n of p) assert.ok(THINGS[n], `${t.name} needs ${n}`); const k = key(...p); assert.ok(!seen.has(k), `${k}: ${t.name} and ${seen.get(k)}`); seen.set(k, t.name); assert.ok(!p.includes(t.name), `${t.name} makes itself`); }
  assert.equal(seen.size, PAIRS.size);
});
test('every thing can be reached from the starting six', () => {
  const { cost } = routes(new Set(STARTERS)); assert.deepEqual(NAMES.filter((n) => cost[n] === undefined), []);
  assert.deepEqual(NAMES.filter((n) => !THINGS[n].from.length), STARTERS);
});
test('every pair of starters makes something, so the first minute never fails', () => { for (const a of STARTERS) for (const b of STARTERS) assert.ok(PAIRS.has(key(a, b)), `${a}+${b}`); });
test('mixing: order does not matter, unknown things are refused, empty pairs answer kindly and always the same', () => {
  const s = create(); assert.equal(mix(s, 'Tea', 'Egg').made, 'Breakfast'); const again = mix(s, 'Egg', 'Tea'); assert.equal(again.made, 'Breakfast'); assert.equal(again.fresh, false);
  assert.equal(mix(s, 'Tea', 'Moon'), null); const e = mix(s, 'Breakfast', 'Pebble'); assert.equal(e.made, null); assert.equal(e.text, mix(s, 'Pebble', 'Breakfast').text); assert.ok(NOTHING.includes(e.text)); assert.ok(TWICE.includes(mix(s, 'Breakfast', 'Breakfast').text)); assert.equal(s.have.size, 7);
});
test('orders: real answers, three full days, and none already answered by the starters', () => {
  assert.ok(Number.isInteger(DAYS)); for (const o of ORDERS) { assert.ok(o.ok.length && o.thanks && o.ask.length <= 62 && o.thanks.length <= 62, o.who); for (const n of o.ok) assert.ok(THINGS[n] && !STARTERS.includes(n), `${o.who}: ${n}`); }
  const s = create(); assert.deepEqual(serve(s, 'Tea'), { ok: false, text: WRONG[0] }); assert.equal(serve(s, 'Coffee'), null); assert.equal(s.order, 0);
});
test('hints alone finish all three days, then the whole collection', () => {
  const s = create();
  for (let d = 0; d < DAYS; d++) { let pours = 0; while (orderOf(s)) { const h = hint(s); if (h.own) { assert.ok(serve(s, h.own).ok); continue; } const r = mix(s, ...h.pair); assert.ok(r.fresh); assert.equal(r.made, h.makes); assert.ok(++pours < 90); } assert.equal(s.order, PER_DAY); console.log(`day ${d + 1}: ${pours} pours, ${s.have.size} things`); nextDay(s); }
  const all = () => NAMES.filter((n) => !s.have.has(n)); while (all().length) assert.ok(mix(s, ...hint(s, all()).pair).fresh); assert.equal(s.have.size, TOTAL); assert.ok(NAMES.every((n) => spent(s, n))); assert.equal(hint(s, all()), null);
});
test('a save returns the same shelf; damaged or impossible ones are refused', () => {
  const s = create(); for (let i = 0; i < 40; i++) { const h = hint(s); h.own ? serve(s, h.own) : mix(s, ...h.pair); } const d = JSON.parse(JSON.stringify(pack(s))); assert.deepEqual(pack(unpack(d)), d);
  for (const bad of [null, {}, { ...d, v: 2 }, { ...d, have: ['Moon'] }, { ...d, have: [3] }, { ...d, have: ['toString'] }, { ...d, order: 12 }, { ...d, day: -1 }, { ...d, pours: 'x' }, { ...d, have: 'Tea' }]) assert.equal(unpack(bad), null);
});
