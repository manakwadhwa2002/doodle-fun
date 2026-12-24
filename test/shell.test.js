import test from 'node:test'; import assert from 'node:assert/strict';
import { nextRecord } from '../src/shared/shell.js';
import { previousDay } from '../src/shared/rng.js';
test('previous day crosses months and years', () => { assert.equal(previousDay('2027-01-01'), '2026-12-31'); assert.equal(previousDay('2028-03-01'), '2028-02-29'); });
test('streaks grow daily, reset after a gap, and replays keep the first score', () => {
  let r = nextRecord(null, '2026-12-24', 300, true); assert.equal(r.streak, 1);
  r = nextRecord(r, '2026-12-24', 450, true); assert.deepEqual([r.first, r.best, r.streak], [300, 450, 1]);
  r = nextRecord(r, '2026-12-25', 200, true); assert.deepEqual([r.first, r.best, r.streak], [200, 450, 2]);
  assert.equal(nextRecord(r, '2026-12-28', 200, true).streak, 1);
});
