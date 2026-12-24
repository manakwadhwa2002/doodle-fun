import test from 'node:test'; import assert from 'node:assert/strict';
import { makeDay, mix, match, distance, oklab, family, PIGMENTS, ROUNDS, LIMIT, UNDOS, resume } from '../src/games/pigment-drop/logic.js';
const near = (a, b, tol) => a.every((v, i) => Math.abs(v - b[i]) < tol);
test('one pigment alone gives its own colour, whatever the amount', () => PIGMENTS.forEach((p, i) => {
  const c = PIGMENTS.map(() => 0); c[i] = 1; assert.ok(near(mix(c), p.rgb, 0.01)); c[i] = 7; assert.ok(near(mix(c), p.rgb, 0.01));
}));
test('mixing behaves like paint', () => {
  assert.equal(family(mix([2, 0, 1, 0, 0, 0])), 'green');
  assert.ok(near(mix([1, 2, 0, 0, 3, 0]), mix([2, 4, 0, 0, 6, 0]), 1e-6));
  assert.ok(oklab(mix([0, 1, 0, 0, 3, 0]))[0] > oklab(mix([0, 1, 0, 0, 1, 0]))[0]);
  assert.ok(oklab(mix([2, 0, 0, 0, 0, 1]))[0] < oklab(mix([1, 0, 0, 0, 0, 0]))[0]);
  assert.equal(mix([0, 0, 0, 0, 0, 0]), null);
});
test('OKLab reference values and match', () => {
  assert.ok(near(oklab([255, 255, 255]), [1, 0, 0], 0.001)); assert.ok(near(oklab([255, 0, 0]), [0.628, 0.2249, 0.1258], 0.001));
  assert.equal(match([9, 9, 9], [9, 9, 9]), 100); assert.equal(match([0, 0, 0], [255, 255, 255]), 0); assert.equal(match(null, [1, 1, 1]), 0);
});
test('2,000 days: exact recipe within the limit, distinct colours, repeatable', () => {
  for (let d = 0; d < 2000; d++) {
    const day = makeDay(`day${d}`); assert.equal(day.length, ROUNDS);
    day.forEach((t, i) => {
      const used = t.recipe.reduce((a, b) => a + b, 0);
      assert.ok(used <= LIMIT - 2); assert.equal(match(mix(t.recipe), t.rgb), 100); assert.ok(!t.name.includes('undefined'));
      assert.equal(t.recipe.filter(Boolean).length, t.kinds); assert.ok(PIGMENTS.every((p) => match(p.rgb, t.rgb) <= 80));
      for (let j = 0; j < i; j++) assert.ok(distance(day[j].rgb, t.rgb) >= 0.12);
    });
  }
  assert.deepEqual(makeDay('x'), makeDay('x'));
});
test('colour names fit the colour', () => {
  for (const [rgb, f] of [[[237, 107, 48], 'orange'], [[120, 72, 40], 'brown'], [[190, 40, 45], 'red'], [[245, 210, 60], 'yellow'], [[60, 160, 70], 'green'], [[40, 90, 190], 'blue'], [[120, 60, 140], 'purple'], [[128, 128, 128], 'grey'], [[240, 160, 175], 'pink']]) assert.equal(family(rgb), f);
});
test('saved progress is used only when sound', () => {
  const good = { cards: [[0, 3], [1]], used: [5], undos: 2 }, fresh = { cards: [], used: [], undos: UNDOS };
  assert.deepEqual(resume(good), good);
  for (const bad of [null, 7, 'x', [], {}, { ...good, cards: null }, { ...good, cards: [[]] }, { ...good, cards: [[6]] }, { ...good, cards: Array(6).fill([1]) }, { ...good, used: [-1] }, { ...good, used: Array(13).fill(0) }, { ...good, used: ['1'] }, { ...good, undos: 9 }, { ...good, undos: null }]) assert.deepEqual(resume(bad), fresh);
});
