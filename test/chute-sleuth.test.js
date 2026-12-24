import test from 'node:test'; import assert from 'node:assert/strict';
import { makeMachine, sideOf, POOLS, ITEMS, PRACTICE, TEST, TRAY, score, describe, restore } from '../src/games/chute-sleuth/logic.js';
const DAYS = 1200;
const days = Array.from({ length: DAYS }, (_, d) => [0, 1, 2].map((l) => makeMachine(`day${d}`, l)));

test('no two rules in the pools treat every item the same way', () => {
  const keys = POOLS.flat().map((p) => p.map.join(''));
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(POOLS.every((p) => p.length > 20));
});
test(`${DAYS} days: practice leaves only the true rule, out of its own and easier pools`, () => {
  for (const day of days) for (const m of day) for (const p of POOLS.slice(0, m.level + 1).flat()) {
    if (p !== m.rule) assert.ok(m.practice.some((x) => sideOf(p, x) !== sideOf(m.rule, x)), `${m.rule.text} / ${p.text}`);
  }
});
test('counts, trays and test items are fair', () => {
  for (const day of days) for (const m of day) {
    assert.equal(m.practice.length, PRACTICE[m.level]); assert.equal(m.test.length, TEST);
    assert.equal(new Set([...m.practice, ...m.test].map((x) => x.id)).size, PRACTICE[m.level] + TEST);
    const right = m.practice.filter((x) => sideOf(m.rule, x)).length;
    assert.ok(right >= 2 && right <= TRAY && m.practice.length - right >= 2 && m.practice.length - right <= TRAY);
    const t = m.test.filter((x) => sideOf(m.rule, x)).length; assert.ok(t === 2 || t === 3);
  }
});
test('days repeat, and rules vary', () => {
  assert.deepEqual(makeMachine('x', 2), makeMachine('x', 2));
  for (const l of [0, 1, 2]) assert.ok(new Set(days.map((d) => d[l].rule.text)).size > 20);
});
test('scoring and wording', () => {
  assert.equal(score(5, 0), 50); assert.equal(score(5, 3), 56); assert.equal(score(4, 3), 40); assert.equal(score(0, 9), 0);
  assert.equal(new Set(ITEMS.map(describe)).size, 256);
});
test('saved progress is restored only when it makes sense', () => {
  const full = [true, true, false, true, true], good = [{ seen: 7, marks: full }, { seen: 4, marks: [true] }];
  assert.deepEqual(restore(good), good); assert.deepEqual(restore([{ seen: 2, marks: null }]), [{ seen: 2, marks: null }]);
  for (const bad of [null, 'x', {}, [null], [{ seen: 9, marks: null }], [{ seen: 2, marks: [] }], [{ seen: 7, marks: [1] }], [{ seen: 7, marks: [true] }, { seen: 0, marks: null }], [{ seen: 7, marks: [...full, true] }], Array(4).fill({ seen: 7, marks: full })]) assert.deepEqual(restore(bad), [], JSON.stringify(bad));
});
