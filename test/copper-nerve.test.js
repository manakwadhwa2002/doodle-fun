import test from 'node:test'; import assert from 'node:assert/strict';
import { WIRES, SIZE, GAP, HOME, LEVELS, KEY_SPEED, GRIP, GRIP_END, hold, makeWire, makeRing, advance, finished, tangent, tightest, closest, total, seconds } from '../src/games/copper-nerve/logic.js';
const DT = 1 / 60;
function run(wire, steer, speed, max = 120) {
  const ring = makeRing(wire); let time = 0, touches = 0, leap = 0;
  while (!finished(ring, wire) && time < max) { const was = ring.i; touches += advance(ring, wire, steer(ring, time), DT, speed); leap = Math.max(leap, Math.abs(ring.i - was)); time += DT; }
  return { time, touches, leap, done: finished(ring, wire), at: ring.i };
}
const ahead = (wire, n) => (ring) => wire.points[Math.min(wire.points.length - 1, ring.i + n)];
// Eight directions only, changed at most eight times a second, like fingers on arrow keys.
function keys(wire) {
  let next = 0, dir = { x: 1, y: 0 };
  return (ring, time) => {
    if (time >= next) {
      next = time + 0.125; let low = Infinity; const goal = wire.points[Math.min(wire.points.length - 1, ring.i + 17)];
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = { x: Math.cos(a), y: Math.sin(a) }, q = Math.hypot(ring.x + d.x * 30 - goal.x, ring.y + d.y * 30 - goal.y); if (q < low) { low = q; dir = d; } }
    }
    return { x: ring.x + dir.x * 50, y: ring.y + dir.y * 50 };
  };
}
test('1,000 games: smooth, never crossing, on the board, similar length', () => {
  let slow = 0;
  for (let g = 0; g < 1000; g++) for (let i = 0; i < WIRES; i++) {
    const t0 = performance.now(), wire = makeWire(`g${g}`, i), p = wire.points; slow = Math.max(slow, performance.now() - t0);
    assert.ok(tightest(p) > wire.clear); assert.ok(closest(p) > 2 * wire.clear);
    assert.ok(p.every((q) => q.y > 75 && q.y + GRIP.y + GRIP_END <= SIZE), 'the handle stays on the board'); assert.ok(p.slice(HOME / GAP, -HOME / GAP).every((q) => q.x > 40 && q.x < SIZE - 40));
    const L = p.length * GAP; assert.ok(L >= LEVELS[i].length[0] && L <= LEVELS[i].length[1]);
  }
  console.log(`slowest wire ${slow.toFixed(0)} ms`);
  assert.deepEqual(makeWire('x', 2), makeWire('x', 2));
});
test('careful pointer and careful keys both finish cleanly in similar time', () => {
  const sum = { pointer: [0, 0], keys: [0, 0] };
  for (let g = 0; g < 200; g++) for (let i = 0; i < WIRES; i++) {
    const wire = makeWire(`b${g}`, i), a = run(wire, ahead(wire, 12), 190), b = run(wire, keys(wire), KEY_SPEED);
    assert.ok(a.done && a.touches === 0, 'pointer'); assert.ok(b.done && b.touches <= 1, `keys ${b.touches}`);
    sum.pointer[0] += a.time; sum.keys[0] += b.time; sum.keys[1] += b.touches;
  }
  console.log(`mean game: pointer ${(sum.pointer[0] / 200).toFixed(1)} s, keys ${(sum.keys[0] / 200).toFixed(1)} s, key touches ${sum.keys[1] / 200}`);
  assert.ok(sum.keys[0] < sum.pointer[0] * 1.6);
});
test('no short cuts: heading straight for the end never jumps and never beats a careful run', () => {
  for (let g = 0; g < 100; g++) for (let i = 0; i < WIRES; i++) {
    const wire = makeWire(`c${g}`, i), end = wire.points.at(-1), lazy = run(wire, () => end, undefined, 40), good = run(wire, ahead(wire, 12), 190);
    assert.ok(lazy.leap <= 21, `leap ${lazy.leap}`); // a tight inside bend counts for more wire than the ring travels
    assert.ok(!lazy.done || lazy.time + lazy.touches > good.time * 0.8, `${lazy.time} ${lazy.touches} ${good.time}`);
    assert.ok(i === 0 || !lazy.done || lazy.touches > 2);
  }
});
test('a finger tracing the wire from anywhere on the handle never earns a touch', () => {
  for (let g = 0; g < 60; g++) for (let i = 0; i < WIRES; i++) for (const [ox, oy] of [[0, 0], [-60, 20], [50, -60], [10, 60]]) {
    const wire = makeWire(`f${g}`, i), p = wire.points, ring = makeRing(wire), from = { x: ring.x, y: ring.y }, finger = (q) => ({ x: q.x + GRIP.x + ox, y: q.y + GRIP.y + oy }), grab = hold(ring, finger(from), true);
    let hits = 0; assert.ok(grab);
    for (let n = HOME / GAP; n < p.length; n += 2) { const f = finger(p[n]); hits += advance(ring, wire, { x: f.x + grab.x, y: f.y + grab.y }, DT); }
    assert.equal(hits, 0); assert.ok(finished(ring, wire));
  }
  const ring = makeRing(makeWire('f', 0)); assert.equal(hold(ring, ring, true), null); assert.ok(hold(ring, ring, false));
});
test('touching: one penalty, then a short grace', () => {
  const wire = makeWire('t', 0), ring = makeRing(wire), t = tangent(wire.points, ring.i), off = { x: ring.x - t.y * 90, y: ring.y + t.x * 90 };
  let n = 0; for (let k = 0; k < 24; k++) n += advance(ring, wire, off, DT); assert.equal(n, 1);
  for (let k = 0; k < 30; k++) n += advance(ring, wire, off, DT); assert.equal(n, 2);
  assert.ok(Math.abs(Math.abs(ring.side) - wire.clear) < 0.01);
  const back = wire.points[ring.i]; for (let k = 0; k < 40; k++) n += advance(ring, wire, back, DT); assert.equal(n, 2); assert.ok(!ring.touching);
});
test('score', () => { assert.equal(total([{ time: 10.04, touches: 2 }, { time: 5, touches: 0 }]), 17); assert.equal(seconds(17), '17.0 s'); });
