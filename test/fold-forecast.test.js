import test from 'node:test'; import assert from 'node:assert/strict';
import { N, SHEETS, makeSheet, foldLayers, holesOf, refold, clips, centre, straight, diagonal, score, area, split, flat, restore, foldText } from '../src/games/fold-forecast/logic.js';
const at = (x, y) => y * N + x, p = (x, y) => ({ x: x + 0.5, y: y + 0.5 }), holes = (folds, q) => holesOf(foldLayers(folds), q);

test('known folds', () => {
  assert.deepEqual(holes([straight('x', 3, 1)], p(0, 0)), [at(0, 0), at(5, 0)]);
  assert.deepEqual(holes([straight('x', 3, 1), straight('y', 3, 1)], p(1, 1)), [at(1, 1), at(4, 1), at(1, 4), at(4, 4)]);
  assert.deepEqual(holes([straight('x', 4, 1)], p(0, 2)), [at(0, 2)]); // the flap does not reach
  assert.deepEqual(holes([straight('x', 4, 1)], p(3, 2)), [at(3, 2), at(4, 2)]);
  assert.deepEqual(holes([diagonal('down', 0, 1)], p(1, 4)), [at(4, 1), at(1, 4)]); // top right over to bottom left
  assert.deepEqual(holes([diagonal('up', 6, 1)], p(1, 0)), [at(1, 0), at(5, 4)]);
  assert.equal(holes([straight('x', 3, 1), straight('y', 3, 1), diagonal('down', 0, 1)], p(0, 2)).length, 8);
});
test('folding keeps all the paper, and the last flap is on top, turned over', () => {
  const f = [straight('x', 4, 1), diagonal('up', 4, -1)], ls = foldLayers(f);
  assert.ok(Math.abs(ls.reduce((a, l) => a + area(l.poly), 0) - N * N) < 1e-9);
  const one = foldLayers([f[0]]), top = one.at(-1).m; assert.equal(one.length, 2); assert.ok(top[0] * top[3] - top[1] * top[2] < 0);
  assert.equal(split(flat(), f[0]).lift.length, 1);
});
test('1,200 days: holes agree with refolding every square, and punches are clean', () => {
  const kinds = Array.from({ length: SHEETS }, () => new Set());
  for (let d = 0; d < 1200; d++) for (let i = 0; i < SHEETS; i++) {
    const s = makeSheet(`day${d}`, i), layers = foldLayers(s.folds);
    const back = Array.from({ length: N * N }, (_, c) => c).filter((c) => { const q = refold(s.folds, centre(c)); return Math.hypot(q.x - s.punch.x, q.y - s.punch.y) < 1e-6; });
    assert.deepEqual(s.holes, back); assert.equal(new Set(s.holes).size, s.holes.length);
    assert.ok(s.holes.length >= [2, 2, 3, 3, 5][i] && s.holes.length <= 2 ** s.folds.length); assert.ok(!clips(layers, s.punch));
    assert.ok(layers.every((l) => l.poly.every((q) => q.x > -1e-6 && q.x < N + 1e-6 && q.y > -1e-6 && q.y < N + 1e-6)));
    assert.equal(s.folds.length, [1, 1, 2, 2, 3][i]); assert.equal(s.folds.some((f) => f.diagonal), [false, true, false, true, true][i]);
    kinds[i].add(JSON.stringify([s.folds, s.punch]));
  }
  assert.ok(kinds.every((k) => k.size > 40), kinds.map((k) => k.size).join());
  assert.deepEqual(makeSheet('x', 4), makeSheet('x', 4));
});
test('scoring', () => {
  assert.deepEqual(score([1, 2, 3, 4], [1, 2, 3, 9]), { right: 3, extra: 1, missed: 1, points: 50 });
  assert.equal(score([1, 2], [1, 2]).points, 100); assert.equal(score([1, 2, 3], [2]).points, 33);
  assert.equal(score([1, 2], Array.from({ length: 36 }, (_, i) => i)).points, 0); assert.equal(score([1], []).points, 0);
});
test('saved progress is restored only when it makes sense', () => {
  assert.deepEqual(restore([[1, 2], [35]]), [[1, 2], [35]]);
  for (const bad of [null, {}, [[]], [[1, 1]], [[36]], [['1']], Array(6).fill([1])]) assert.deepEqual(restore(bad), [], JSON.stringify(bad));
});
test('folds in words name the ends of a diagonal', () => {
  assert.equal(foldText(diagonal('up', 4, -1)), 'Fold the top left corner over the line from the left edge 4 from the top to the top edge 4 from the left');
  assert.match(foldText(diagonal('down', 0, 1)), /^Fold the top right corner over the line from (the top left corner to the bottom right corner|the bottom right corner to the top left corner)$/);
  assert.equal(foldText(straight('x', 4, 1)), 'Fold the right side over the upright line 4 squares from the left');
});
