import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/games/distant-tuesday/logic.js';
import { rng } from '../src/shared/rng.js';
const N = 1500, mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
export function play(seed, plan) { const s = L.create(seed); for (;;) { const p = plan(s); for (const t of p) if (!s.done) { const k = Math.max(s.step + 1, Math.min(L.STEPS, Math.round(t))); if (k <= L.STEPS) L.wait(s, k); } while (!s.done) L.wait(s, Math.min(L.STEPS, s.step + 1)) || (s.done = true, s.total += L.points(s)); if (!L.next(s)) return s.total; } }
const steps = (s, cards) => L.fewest(cards).map((t) => Math.floor(L.stepAt(s.trip, t)));

test('events: bounds in order, finite, texts short', () => { assert.equal(new Set(L.EVENTS.map((e) => e.id)).size, L.EVENTS.length); for (const e of L.EVENTS) { assert.ok(Number.isFinite(e.lo) && e.lo < e.hi && e.hi < 110, e.id); assert.ok(e.after.length <= 40 && e.before.length <= 44 && e.fact.length <= 92, e.id); assert.ok(/about|perhaps|roughly|over|just under|or much more/.test(e.fact), e.fact); } });
test('no card has an answer inside the uncertainty', () => { assert.ok(L.PAIRS.length > 100); for (const c of L.PAIRS) { const [p, q] = L.sure(c); assert.ok(q - p >= L.NARROW - 1e-9); assert.equal(L.seen(c, p), 'sharp'); assert.equal(L.seen(c, q), 'sharp'); assert.ok(L.E[c.a].hi < L.E[c.b].lo); assert.notEqual(L.seen(c, p - 0.001), 'sharp'); assert.equal(L.seen(c, 0), 'early'); assert.equal(L.seen(c, 111), 'late'); } });
test('dial: forwards only, reversible, reaches both ends', () => { for (const t of [0, 1, 2]) { let was = -1; for (let i = 0; i <= L.STEPS; i++) { const v = L.timeAt(t, i); assert.ok(v > was && Number.isFinite(v)); was = v; assert.ok(Math.abs(L.stepAt(t, v) - i) < 1e-6); } } });
test('every deal can be photographed in full, needs every alarm, and each window is wide enough to hit', () => {
  const seenPairs = new Set(), kinds = new Set(); let slim = 99;
  for (let i = 0; i < N; i++) for (const t of [0, 1, 2]) { const d = L.deal(i, t); assert.ok(d, `seed ${i} trip ${t}`); assert.equal(d.length, L.TRIPS[t].cards); assert.equal(L.fewest(d).length, L.TRIPS[t].alarms); for (const c of d) { seenPairs.add(c.a + c.b); kinds.add(c.a).add(c.b); slim = Math.min(slim, L.stepAt(t, L.sure(c)[1]) - L.stepAt(t, L.sure(c)[0])); } }
  console.log(`${seenPairs.size} different cards, ${kinds.size} of ${L.EVENTS.length} events, thinnest window ${slim.toFixed(1)} of ${L.STEPS}`); assert.equal(kinds.size, L.EVENTS.length); assert.ok(slim > 12);
});
test('knowing the dates wins; guessing does not', () => {
  const all = (f) => Array.from({ length: 600 }, (_, i) => play(i, (s) => f(s, rng(`bot${i}:${s.trip}`))));
  const best = all((s) => steps(s, s.cards)), random = all((s, r) => Array.from({ length: s.left }, () => r.int(5, L.STEPS)).sort((a, b) => a - b)), even = all((s) => Array.from({ length: s.left }, (_, i) => L.STEPS * (i + 1) / (s.left + 1)));
  const fuzzy = (k) => all((s, r) => { const off = {}, o = (id) => (off[id] ??= r.range(-k, k)), c = s.cards.map((x) => [L.sure(x)[0] + o(x.a), L.sure(x)[1] + o(x.b)]).map(([p, q]) => [Math.min(p, q), Math.max(p, q)]), out = []; for (const [p, q] of c.sort((x, y) => x[1] - y[1])) if (!out.length || out.at(-1)[1] < p) out.push([p, q]); else out.at(-1)[0] = Math.max(out.at(-1)[0], p); return out.map(([p, q]) => L.stepAt(s.trip, (p + q) / 2)).slice(0, s.left); });
  const f3 = fuzzy(0.3), f8 = fuzzy(0.8); console.log(`knows ${mean(best)}, within a factor of 2 ${mean(f3).toFixed(0)}, within a factor of 6 ${mean(f8).toFixed(0)}, even steps ${mean(even).toFixed(0)}, random ${mean(random).toFixed(0)}, full ${L.FULL}`);
  assert.equal(Math.min(...best), L.FULL); assert.ok(mean(f3) > mean(f8) && mean(f8) > mean(random) + 80 && mean(random) < L.FULL * 0.6);
});
test('rules: time only moves on, look-ups run out, blurry can become sharp', () => { const s = L.create(5); assert.equal(L.wait(s, 0), null); assert.ok(L.look(s, 0)); assert.equal(L.look(s, 0), false); assert.ok(L.look(s, 1)); assert.equal(L.look(s, 2), false); assert.ok(L.wait(s, 50)); assert.equal(L.wait(s, 50), null); assert.equal(L.next(s), false); assert.ok(L.wait(s, 400)); assert.ok(s.done && L.next(s) && s.trip === 1 && s.step === 0); });
test('save: played again to the same place; bad ones refused', () => { for (let i = 0; i < 100; i++) { const s = L.create(i); L.look(s, 2); L.wait(s, 120); if (!s.done) L.wait(s, 300); if (s.done) L.next(s); if (s.trip) L.wait(s, 90); assert.deepEqual(L.unpack(JSON.parse(JSON.stringify(L.pack(s)))), s); } for (const d of [null, {}, { v: 1, seed: 1, log: [0] }, { v: 1, seed: 1, log: [500] }, { v: 1, seed: 1, log: [90, 80] }, { v: 1, seed: -1, log: [] }, { v: 1, seed: 1, log: ['9'] }]) assert.equal(L.unpack(d), null); });
test('years in words', () => { for (const [n, t] of [[2e5, '200,000'], [1.35e6, '1.4 million'], [9.96e8, '1 billion'], [1.2e13, '12 trillion'], [1e19, '10¹⁹'], [4e4, '40,000']]) assert.equal(L.years(Math.log10(n)), t); assert.equal(L.between(6, 7), '1 to 10 million'); });

test('the ending matches the time on the clock', () => {
  const at = (log) => L.ending({ trip: 2, step: Math.round(L.stepAt(2, log)) });
  assert.equal(at(11).stars, 'Some'); assert.equal(at(13.5).stars, 'Perhaps a few'); assert.equal(at(18).stars, 'None'); assert.equal(at(100).stars, 'None');
  assert.match(at(18).time, /^10[⁰¹²³⁴⁵⁶⁷⁸⁹]+ years$/); assert.match(at(11).time, /billion years$/);
});
