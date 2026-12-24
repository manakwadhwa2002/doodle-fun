import test from 'node:test'; import assert from 'node:assert/strict';
import { makeRounds, error, total, lean, TRICKS, ROUNDS, OVERRUN } from '../src/games/silent-seconds/logic.js';
test('errors and totals round to hundredths', () => {
  assert.equal(error(7.518, 7.3), 0.22); assert.equal(error(7.1, 7.3), -0.2); assert.equal(error(7.3, 7.3), 0);
  assert.equal(total([0.1, -0.2, 0.05]), 0.35); assert.equal(lean([0.1, -0.2, 0.04]), -0.02);
});
test('1,000 games: odd targets, one of each trick, false ticks', () => {
  const lo = [4, 6, 8, 5, 10], hi = [6, 8, 10, 7, 13];
  for (let g = 0; g < 1000; g++) {
    const rounds = makeRounds(g); assert.equal(rounds.length, ROUNDS); assert.equal(rounds[0].trick, 'quiet');
    assert.deepEqual(rounds.map((r) => r.trick).sort(), Object.keys(TRICKS).sort());
    rounds.forEach((r, i) => {
      assert.ok(r.target > lo[i] && r.target < hi[i]); assert.ok(Math.round(r.target * 10) % 5);
      const gaps = r.ticks.slice(1).map((t, k) => t - r.ticks[k]);
      if (r.trick === 'quiet' || r.trick === 'bell') assert.equal(r.ticks.length, 0);
      else { assert.ok(Math.abs(r.ticks[0] - 1) > 0.15); assert.ok(r.ticks.at(-1) < r.target + OVERRUN); }
      if (r.trick === 'drift') assert.ok(gaps.every((v, k) => !k || v > gaps[k - 1]));
      assert.equal(r.bell !== null, r.trick === 'bell'); if (r.bell) assert.ok(r.bell < r.target * 0.76);
    });
  }
  assert.deepEqual(makeRounds(5), makeRounds(5));
});
test('quick mode changes only the targets', () => {
  const a = makeRounds(3), b = makeRounds(3, true);
  assert.deepEqual(a.map((r) => r.trick), b.map((r) => r.trick)); assert.ok(b.every((r) => r.target <= 0.71));
});
