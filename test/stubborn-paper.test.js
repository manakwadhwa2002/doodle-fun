import test from 'node:test'; import assert from 'node:assert/strict';
import { strip, GOALS, NOTES, MOON, LAST, SPLIT, IRONS, height, side, foldFor, create, needBet, placeBet, startFold, step, stop, iron, score, betPay, rank, lengthText, trouble, LY } from '../src/games/stubborn-paper/logic.js';
import { rng } from '../src/shared/rng.js';
// A stand-in player: sees the slide `lag` seconds late, with noise, and stops at `until`.
export function play(seed, { lag = 0.2, noise = 0.05, until = 42, guess = (g) => g.fold, steers = true, irons = true, gain = 2.2 } = {}) {
  const s = create(seed), r = rng(`p${seed}`), seen = []; let guard = 0, e = 0;
  while (!s.over && guard++ < 60 * 900) { if (needBet(s)) placeBet(s, guess(GOALS[s.goal], s)); if (!s.folding) { if (irons && s.damage > 55) iron(s); if (s.n >= until) { stop(s); break; } startFold(s); } seen.push(s.x); if (guard % 12 === 0) e = r.range(-noise, noise); const x = (seen[Math.max(0, seen.length - 1 - Math.round(lag * 60))] || 0) + e; step(s, 1 / 60, steers ? Math.max(-1, Math.min(1, -x * gain)) : 0); }
  return s;
}
test('heights double and goals are passed at the right fold', () => {
  assert.equal(height(0), 1e-4); for (let n = 1; n <= LAST; n++) assert.equal(height(n), height(n - 1) * 2);
  assert.deepEqual(GOALS.map((g) => [g.id, g.fold]), [['brick', 10], ['giraffe', 16], ['tree', 21], ['tower', 23], ['peak', 27], ['space', 30], ['earth', 37], ['moon', 42], ['sun', 51], ['neptune', 56], ['star', 69], ['andro', 88], ['all', 103]]);
  for (const g of GOALS) { assert.ok(height(g.fold) > g.m && height(g.fold - 1) <= g.m); if (g.id !== 'tower') { assert.equal(foldFor(g.m * 1.05), g.fold, g.id); assert.equal(foldFor(g.m * 0.95), g.fold, g.id); } } // small errors in a size change nothing
  assert.equal(Math.round(height(23) - 828), 11); assert.equal(LAST, GOALS.at(-1).fold); });
test('every note is true', () => {
  assert.equal(2 ** 9, 512); assert.ok(Math.abs(height(14) - 1.64) < 0.01); assert.ok(2 ** 20 > 1e6 && Math.abs(height(20) - 105) < 0.5); assert.ok(side(23) < 1e-4 && side(22) > 1e-4); assert.ok(height(28) > 12000); assert.ok(height(32) > 4.2e5 && height(31) < 4e5);
  assert.ok(side(34) < 2e-6 && side(33) > 2e-6); assert.ok(height(39) > 3.5786e7 && height(38) < 3.5786e7); assert.equal(height(40) / height(42), 0.25); assert.ok(height(44) > 1.3914e9 && height(43) < 1.3914e9); assert.ok(Math.abs(height(47) / 2.998e8 - 47) < 0.5); assert.ok(height(53) > 7.785e11 && height(52) < 7.785e11);
  assert.ok(Math.abs(height(58) / 2.998e8 / 86400 - 1.11) < 0.02); assert.ok(side(63) < 1.06e-10 && side(62) > 1.06e-10); assert.ok(height(67) > LY && height(66) < LY); assert.ok(Math.abs(height(75) / LY - 400) < 5); assert.ok(Math.abs(height(84) / LY / 1e5 - 2.04) < 0.05); assert.ok(height(95) / LY > 4e8 && height(95) / LY < 4.3e8);
  for (const [n, t] of Object.entries(NOTES)) { assert.ok(t.length <= 96, `${n}: ${t.length}`); assert.ok(!GOALS.some((g) => g.fold === Number(n)) || Number(n) === 23, n); } for (const g of GOALS) assert.ok(g.done.length <= 84, g.id); });
test('no folding without a bet, and bets cannot be changed', () => { const s = create(1); assert.equal(startFold(s), false); placeBet(s, 9); placeBet(s, 10); assert.equal(s.bet, 9); assert.ok(startFold(s)); assert.equal(stop(s), false); assert.deepEqual([0, 1, -1, 2, 3, 4].map(betPay), [100, 60, 60, 30, 15, 0]); });
test('a careful player reaches the Moon; doing nothing does not', () => {
  const end = (o) => { let moon = 0, n = 0, d = 0, t = 0, sc = 0; for (let i = 0; i < 100; i++) { const s = play(i, o); moon += s.n >= MOON; n += s.n / 100; d += s.damage / 100; t += s.clock / 100; sc += score(s) / 100; } return { moon, n: Math.round(n), d: Math.round(d), t: Math.round(t), sc: Math.round(sc) }; };
  const careful = end({}), far = end({ until: LAST }), slow = end({ lag: 0.3, noise: 0.16, gain: 1.5 }), none = end({ steers: false }); console.log({ careful, far, slow, none });
  assert.ok(careful.moon >= 95); assert.ok(slow.moon >= 35 && slow.moon <= 95, `slow ${slow.moon}`); assert.equal(none.moon, 0); assert.ok(none.n > 10); assert.ok(far.sc < careful.sc * 2.2); });
test('a split stack pays only the bets; stopping pays both', () => { const a = play(3, { steers: false }), b = play(3, { until: 12 }); assert.equal(a.why, 'split'); assert.equal(a.damage, SPLIT); assert.equal(score(a), a.sure); assert.ok(a.pot > 0); assert.equal(b.why, 'stop'); assert.equal(score(b), b.sure + 78); });
test('irons are limited and only repair', () => { const s = create(2); assert.equal(iron(s), false); s.damage = 90; for (let i = 0; i < 5; i++) iron(s); assert.equal(s.irons, 0); assert.equal(s.damage, 90 - 26 * IRONS); });
test('trouble only grows', () => { for (let n = 1; n < LAST; n++) { const a = trouble(n - 1), b = trouble(n); assert.ok(b.push > a.push && b.fall > a.fall && b.time <= a.time); } });
test('the real strip', () => { assert.ok(strip(12) > 850 && strip(12) < 1219); for (let n = 8; n < 40; n++) assert.ok(Math.abs(strip(n + 1) / strip(n) - 4) < 0.05); assert.ok(Math.abs(strip(42) / LY - 107000) < 500); });
test('text', () => { assert.deepEqual([height(0), height(10), height(14), height(27), height(42), height(51), height(88)].map(lengthText), ['0.1 mm', '10.2 cm', '1.64 m', '13.4 km', '440,000 km', '225 million km', '3.27 million ly']); for (let n = 0; n <= LAST; n++) { assert.ok(lengthText(height(n)).length <= 20); assert.ok(rank(n)); } });
