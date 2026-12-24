import test from 'node:test'; import assert from 'node:assert/strict';
import { makeRound, score, lean, ROUNDS, TRAY, GAP, KINDS, MAX_GUESS, resume } from '../src/games/dot-hunch/logic.js';
test('scoring by relative error', () => {
  assert.equal(score(50, 50), 100); assert.equal(score(45, 50), 80); assert.equal(score(55, 50), 80);
  assert.equal(score(75, 100), 50); assert.equal(score(50, 100), 0); assert.equal(score(300, 20), 0);
});
test('lean', () => {
  assert.equal(lean([{ guess: 90, count: 100 }, { guess: 40, count: 50 }]), -15);
  assert.equal(lean([{ guess: 110, count: 100 }, { guess: 45, count: 50 }]), 0);
});
test('rounds repeat for the same day and change with it', () => {
  assert.deepEqual(makeRound('x', 4), makeRound('x', 4)); assert.notDeepEqual(makeRound('x', 4), makeRound('y', 4));
});
test('1,000 days: right number, nothing overlapping, all on the tray, counts grow', () => {
  let least = 99, clash = 0, out = 0;
  for (let d = 0; d < 1000; d++) {
    const day = Array.from({ length: ROUNDS }, (_, i) => makeRound(`day${d}`, i));
    assert.deepEqual(day.map((r) => r.kind).sort(), [...KINDS].sort());
    day.forEach((r, i) => {
      assert.equal(r.items.length, r.count); assert.ok(r.count <= MAX_GUESS * 0.75);
      if (i) assert.ok(r.count > day[i - 1].count);
      r.items.forEach((a, n) => {
        least = Math.min(least, a.r);
        if (a.x - a.r < TRAY.x || a.x + a.r > TRAY.x + TRAY.w || a.y - a.r < TRAY.y || a.y + a.r > TRAY.y + TRAY.h) out++;
        for (let m = 0; m < n; m++) { const b = r.items[m]; if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + GAP - 1e-6) clash++; }
      });
    });
  }
  assert.equal(clash, 0); assert.equal(out, 0); assert.ok(least >= 9, `smallest radius ${least}`);
});
test('saved progress is used only when sound', () => {
  const fresh = { guesses: [], seen: false };
  for (const bad of [null, undefined, 7, 'x', [], {}, { guesses: 'ab' }, { guesses: [1, null] }, { guesses: [0] }, { guesses: [301] }, { guesses: [2.5] }, { guesses: [1, 2, 3, 4, 5, 6] }]) assert.deepEqual(resume(bad), fresh);
  assert.deepEqual(resume({ guesses: [12, 40], seen: true }), { guesses: [12, 40], seen: true });
  assert.deepEqual(resume({ guesses: [1, 2, 3, 4, 5], seen: true }).seen, false);
});
