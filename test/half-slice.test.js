import test from 'node:test'; import assert from 'node:assert/strict';
import { makeRound, share, score, area, perfectCut, centroid, ROUNDS, SIZE } from '../src/games/half-slice/logic.js';
const sq = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
test('areas of a known square', () => {
  assert.equal(share(sq, { x: 5, y: 0 }, { x: 5, y: 10 }), 50);
  assert.ok(Math.abs(share(sq, { x: 2, y: 0 }, { x: 2, y: 10 }) - 20) < 1e-9);
});
test('both sides add to 100, including a concave shape', () => {
  const u = [[0, 0], [9, 0], [9, 9], [6, 9], [6, 3], [3, 3], [3, 9], [0, 9]].map(([x, y]) => ({ x, y }));
  const a = { x: -1, y: 6 }, b = { x: 20, y: 6.5 };
  assert.ok(Math.abs(share(u, a, b) + share(u, b, a) - 100) < 1e-9);
});
test('scoring', () => { assert.equal(score(50), 100); assert.equal(score(48), 92); assert.equal(score(52), 92); assert.equal(score(10), 0); });
test('1,000 days are solvable, on the board and repeatable', () => {
  for (let d = 0; d < 1000; d++) for (let i = 0; i < ROUNDS; i++) {
    const r = makeRound(`day${d}`, i);
    assert.ok(r.pts.every((p) => p.x > 50 && p.x < SIZE - 50 && p.y > 50 && p.y < SIZE - 50));
    assert.ok(Math.abs(area(r.pts)) > 60000);
    assert.equal(score(share(r.pts, ...perfectCut(r.pts, r.pin || centroid(r.pts)))), 100);
  }
  assert.deepEqual(makeRound('x', 3), makeRound('x', 3));
});
