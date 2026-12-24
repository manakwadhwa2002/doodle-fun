import test from 'node:test'; import assert from 'node:assert/strict';
import { ORDER, TOTAL, TILES, TILE_NAMES, TRAPS, CLAUSES, SKIP, makeRun, judge, mean, likeness, inkLength, verdict, aside } from '../src/games/bot-suspect/logic.js';
import { rng } from '../src/shared/rng.js';
const top = (d) => d.reduce((b, x, i) => (x.h > d[b].h ? i : b), 0);
const players = {
  tired: (id, d) => ({ chair: () => top(d), tone: () => 6, meeting: () => { const a = d.map((x, i) => [x.h, i]).sort((p, q) => q[0] - p[0]); return [a[0][1], a[1][1]]; }, weekend: () => d.filter((k, i) => TILES[k] || i % 2), silence: () => 6, terms: () => ({ yes: true, s: 3 }), sign: () => 0.09, heat: () => 1, door: () => 2, reflex: () => 2, oven: () => 0.8, cables: () => -1, cancel: () => 1, turn: () => 0 }[id]()),
  efficient: (id, d) => ({ chair: () => d.findIndex((x) => x.h === 10), tone: () => 1, meeting: () => [d.findIndex((x) => x.h < 41), d.findLastIndex((x) => x.h < 41)], weekend: () => [], silence: () => 0.3, terms: () => ({ yes: true, s: 60 }), sign: () => 0.001, heat: () => 5, door: () => 0, reflex: () => 0, oven: () => 5, cables: () => 0, cancel: () => 3, turn: () => 0 }[id]()),
  random: (id, d, r) => ({ chair: () => r.int(0, 4), tone: () => r.int(0, 6), meeting: () => r.shuffle([0, 1, 2, 3, 4]).slice(0, 2), weekend: () => d.filter(() => r() < 0.5), silence: () => r.range(0, 15), terms: () => ({ yes: r() < 0.5, s: r.range(2, 40) }), sign: () => r.range(0, 0.4), heat: () => r.int(0, 4), door: () => r.int(0, 3), reflex: () => r.int(0, 3), oven: () => (r() < 0.2 ? null : r.range(0, 8)), cables: () => r.int(-1, 3), cancel: () => r.int(0, 3), turn: () => r.int(0, 3) }[id]()),
};
const play = (who, seed) => { const d = makeRun(seed), r = rng(`r${seed}`); return mean(ORDER.map((id) => { const v = judge[id](players[who](id, d[id], r), d[id]); assert.ok(v.h >= 0 && v.h <= 100 && v.say, `${id} ${JSON.stringify(v)}`); return v.h; })); };

test('tired beats random beats efficient, in 2,000 runs', () => {
  const avg = {}; for (const who of Object.keys(players)) { const all = Array.from({ length: 2000 }, (_, i) => play(who, `s${i}`)); avg[who] = Math.round(mean(all)); if (who === 'tired') assert.ok(Math.min(...all) >= 85); if (who === 'efficient') assert.ok(Math.max(...all) < 50); }
  console.log(JSON.stringify(avg)); assert.ok(avg.tired > 88 && avg.random > 50 && avg.random < 80 && avg.efficient < 45);
});
test('every run has complete, unrepeated content', () => {
  for (let i = 0; i < 1000; i++) {
    const d = makeRun(`c${i}`); assert.equal(new Set(d.tone).size, 6); assert.equal(new Set(d.weekend).size, 9); assert.equal(d.weekend.filter((k) => TILES[k]).length, 6); assert.equal(d.meeting.length, 5); assert.ok(d.meeting.some((x) => x.h >= 80));
    assert.ok(!d.door.need.some((x) => d.door.wrong.includes(x))); assert.equal(new Set(d.cancel).size, 3); assert.equal(d.terms.length, CLAUSES.length); assert.ok(d.heat.start !== d.heat.other);
  }
  assert.equal(ORDER.length, TOTAL); for (const k of Object.keys(TILES)) assert.ok(TILE_NAMES[k]); assert.equal(TRAPS.length, 5);
});
test('signatures: copies, near copies and strangers', () => {
  const wave = (f, dx = 0, k = 1) => [Array.from({ length: 40 }, (_, i) => [dx + i * 5 * k, 50 + k * 30 * Math.sin(i * f)])];
  assert.ok(likeness(wave(0.5), wave(0.5)) < 0.001); assert.ok(likeness(wave(0.5), wave(0.5, 30, 1.7)) < 0.001, 'size and place do not matter');
  const near = likeness(wave(0.5), wave(0.52)); assert.ok(near > 0.012 && near < 0.17, `${near}`); assert.equal(judge.sign(near).h, 100);
  assert.ok(likeness(wave(0.5), [[[0, 0], [0, 200]]]) > 0.3); assert.equal(likeness(wave(0.5), [[[1, 1]]]), 1); assert.equal(inkLength([[[0, 0], [3, 4]], [[9, 9]]]), 5);
});
test('edges: silence, microwave, terms, skip, verdicts', () => {
  assert.equal(judge.silence(3.99).h, 65); assert.equal(judge.silence(4).h, 100); assert.equal(judge.silence(99).h, 35); assert.ok(judge.silence(null).h > SKIP);
  assert.equal(judge.oven(null).h, 45); assert.equal(judge.oven(0).h, 100); assert.equal(judge.terms({ yes: false, s: 0 }).h, 90); assert.equal(judge.sign(null).h, 70);
  assert.equal(mean([]), 50); assert.equal(new Set([90, 75, 55, 35, 5].map((h) => verdict(h)[0])).size, 5); assert.equal(aside(0), ''); assert.ok(aside(5));
});
