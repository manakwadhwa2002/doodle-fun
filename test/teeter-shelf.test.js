import test from 'node:test'; import assert from 'node:assert/strict';
import { ITEMS, REACH, LIMIT, KEEP, makeQueue, land, fits, torque, turn, peak, restack } from '../src/games/teeter-shelf/logic.js';
import { rng } from '../src/shared/rng.js';
const by = (type) => ({ ...ITEMS.find((i) => i.type === type) });
const spots = Array.from({ length: 29 }, (_, i) => -280 + i * 20);
const fresh = () => ({ items: [], held: 0, lean: 0, speed: 0 });
// Players, from hopeless to careful. None of them knows the real weight before landing.
const players = {
  random: (r) => () => r.range(-280, 280),
  // Balances by eye, trusts every label, and misses by a finger's width.
  casual: (r) => (s, it, free) => free.reduce((a, u) => (Math.abs(torque([...s.items, { ...it, kg: it.usual, u }])) < Math.abs(torque([...s.items, { ...it, kg: it.usual, u: a }])) ? u : a)) + r.range(-30, 30),
  // Plans for the object being either version, and for the oldest one leaving.
  careful: () => (s, it, free) => {
    const cost = (u) => Math.max(...[it.usual, it.odd[1]].map((kg) => { const me = { ...land(s.items, it, u), kg }, all = [...s.items, me]; return Math.max(Math.abs(torque(all)), all.length > KEEP ? Math.abs(torque(all.slice(1))) : 0); }));
    let best = free[0], low = Infinity; for (const u of free) { const c = cost(u) + Math.abs(u) / 1000; if (c < low) { low = c; best = u; } } return best;
  },
};
function play(kind, seed, max = 150) {
  const next = makeQueue(seed), choose = players[kind](rng(seed + 'p')); let s = fresh();
  while (s.held < max) {
    const it = next(), free = spots.filter((u) => fits(land(s.items, it, u)));
    assert.ok(free.length, 'there is always somewhere to drop');
    s = turn(s, it, choose(s, { ...it, kg: undefined }, free)); if (s.fell) break;
  }
  return s.held;
}
test('landing: free shelf, stacking, slipping and the ends', () => {
  const anvil = land([], by('anvil'), 0); assert.equal(anvil.y, 0);
  const cake = land([anvil], by('cake'), 10); assert.equal(cake.y, anvil.h);
  const boot = land([anvil], by('boot'), 70); assert.equal(boot.y, 0); assert.ok(boot.u > 85);
  assert.equal(land([], by('case'), 999).u, REACH - 75);
});
test('stacks drop when the bottom object leaves', () => {
  const a = land([], by('anvil'), 0), b = land([a], by('cake'), 0), [c] = restack([b]); assert.equal(c.y, 0);
  // An anvil that bridged two objects may not hang in the air from the edge of the one that is left.
  const pot = { ...by('teapot'), u: 0, y: 0 }, anvil = { ...by('anvil'), u: -75, y: 74 }, [, moved] = restack([pot, anvil]);
  assert.equal(moved.y, 0); assert.ok(moved.u < -75);
});
test('balance maths', () => {
  assert.equal(torque([{ kg: 2, u: 100 }, { kg: 1, u: -200 }]), 0);
  assert.ok(peak({ lean: 0, speed: 0 }, 10).far > 12, 'the shelf overshoots');
  assert.ok(Math.abs(peak({ lean: 0, speed: 0 }, 10, 6).end.lean - 10) < 0.1, 'and settles');
  assert.ok(turn(fresh(), { ...by('anvil') }, 280).fell);
  assert.equal(turn(fresh(), by('anvil'), 0).held, 1);
});
test('objects: first is honest, no repeats, tricks turn up', () => {
  let tricks = 0;
  for (let s = 0; s < 1000; s++) { const q = makeQueue(`q${s}`), a = Array.from({ length: 30 }, q); assert.ok(!a[0].trick); a.forEach((x, i) => { if (i) assert.notEqual(x.type, a[i - 1].type); tricks += x.trick; }); }
  assert.ok(tricks / 30000 > 0.25 && tricks / 30000 < 0.33);
});
test('careful play lasts, careless play does not', () => {
  const out = {};
  for (const kind of Object.keys(players)) {
    const a = Array.from({ length: 300 }, (_, i) => play(kind, `game${i}`)).sort((x, y) => x - y);
    out[kind] = { p10: a[30], mid: a[150], p90: a[270] };
  }
  console.log(JSON.stringify(out));
  assert.ok(out.random.mid <= 8 && out.random.mid >= 2);
  assert.ok(out.casual.mid >= 8 && out.casual.mid <= 40);
  assert.ok(out.careful.mid >= 40 && out.careful.p10 >= 18);
});
