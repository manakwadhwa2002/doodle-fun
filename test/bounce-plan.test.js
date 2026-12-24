import test from 'node:test'; import assert from 'node:assert/strict';
import { makeTable, roll, survey, windowAt, points, replay, aimAt, blockGap, TABLES, SIZE, EDGE, BALL, MAX_SCORE } from '../src/games/bounce-plan/logic.js';
const empty = { start: { x: 360, y: 612 }, blocks: [], bells: [] };
test('aim angles', () => { assert.equal(aimAt(1, 0), 0); assert.equal(aimAt(0, -1), 2700); assert.equal(aimAt(-1, 0), 1800); assert.equal(aimAt(1, -0.00001), 0); });
test('a straight shot comes straight back and stops', () => {
  const s = roll(empty, 2700, true);
  assert.ok(s.path.every((p) => Math.abs(p.x - 360) < 1e-6));
  assert.ok(s.hits.length >= 3 && s.steps < 900);
});
test('a bell is counted once, in order', () => {
  const s = roll({ ...empty, bells: [{ x: 360, y: 200 }, { x: 360, y: 400 }] }, 2700);
  assert.deepEqual(s.rung.map((r) => r.i), [1, 0]);
});
test('scoring', () => { assert.equal(points(3, 3, 1), 50); assert.equal(points(3, 3, 3), 30); assert.equal(points(2, 3, 1), 20); assert.equal(MAX_SCORE, 180); });
test('a saved day is rebuilt from its aims, and damaged data is refused', () => {
  const t = [0, 1, 2].map((i) => makeTable('save', i)), bad = (n) => { let a = 2700; while (roll(t[n], a).count === t[n].bells.length) a++; return a; };
  const day = replay('save', [[bad(0), t[0].answer], [bad(1), bad(1), bad(1)], [bad(2)]]);
  assert.deepEqual(day.map((d) => d.done), [true, true, false]); assert.equal(day[0].best.score, 40); assert.equal(day[0].best.all, 3);
  assert.deepEqual(replay('save', []), []);
  for (const x of [null, 7, 'a', {}, [[]], [[1.5]], [['1']], [[-1]], [[3600]], [null], [[1, 1, 1, 1]], [[t[0].answer, 1]], [[bad(0)], [1]], [[t[0].answer], [t[1].answer], [t[2].answer], [1]]]) assert.equal(replay('save', x), null, JSON.stringify(x));
});
test('1,000 days: solvable, not trivial, legal positions, repeatable', () => {
  const lows = [20, 14, 9]; let slowest = 0, total = 0;
  for (let d = 0; d < 1000; d++) {
    const t0 = process.cpuUsage(); // CPU time, so other programs do not count
    const day = Array.from({ length: TABLES }, (_, i) => makeTable(`day${d}`, i));
    const c = process.cpuUsage(t0), ms = (c.user + c.system) / 1000; slowest = Math.max(slowest, ms); total += ms;
    day.forEach((t, i) => {
      const s = roll(t, t.answer, true);
      assert.equal(s.count, i + 3);
      assert.ok(s.rung[0].n > s.hits[0].n, 'needs a bounce first');
      assert.ok(s.path.every((p) => Math.min(p.x, p.y) >= EDGE + BALL - 1 && Math.max(p.x, p.y) <= SIZE - EDGE - BALL + 1 && t.blocks.every((b) => blockGap(b, p) > BALL - 4)));
      const { width } = windowAt(t, t.answer);
      assert.ok(width >= lows[i] && width <= 60, `width ${width}`);
      if (d < 150) assert.ok(survey(t, t.answer).share <= [0.05, 0.04, 0.03][i]);
    });
  }
  console.log(`generation: mean ${(total / 1000).toFixed(0)} ms, slowest ${slowest.toFixed(0)} ms a day`);
  assert.ok(total / 1000 < 100);
  assert.deepEqual(makeTable('x', 2), makeTable('x', 2));
});
