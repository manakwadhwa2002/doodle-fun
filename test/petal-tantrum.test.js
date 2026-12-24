import test from 'node:test'; import assert from 'node:assert/strict';
import { makeGame, nextDemand, hint, HINTS, met, edit, verdict, KINDS, COLOURS, PLACES, TOTAL, PLAN, SNEEZE } from '../src/games/petal-tantrum/logic.js';
import { rng } from '../src/shared/rng.js';
const empty = () => Array(PLACES).fill(null);
const options = [null, ...KINDS.flatMap((kind) => COLOURS.flatMap((colour) => [true, false].map((tall) => ({ kind, colour, tall, wilted: false }))))];
const broken = (g, b) => met(g, b).filter((x) => !x).length;

test('3,000 games: every demand drawn is true of one bouquet, whatever the player has built', () => {
  for (let n = 0; n < 3000; n++) {
    const g = makeGame(`g${n}`), r = rng(`p${n}`); let b = empty(); const seen = new Set();
    for (let k = 0; k < TOTAL; k++) {
      const got = nextDemand(g, b); b = got.bouquet; assert.ok(!seen.has(got.demand.id)); seen.add(got.demand.id);
      assert.ok(met(g, g.witness).every(Boolean), got.demand.text); assert.equal(g.active.length, k + 1);
      for (let e = r.int(1, 6); e > 0; e--) b = edit(b, r.int(0, 5), r() < 0.7 ? { ...r.pick(options.slice(1)) } : { to: r.int(0, 5) });
    }
    assert.ok(seen.has('bee') && seen.has('wilt'));
  }
});
// A stand-in player who never sees the hidden bouquet: changes one place at a time to break fewer demands.
test('a simple one-change-at-a-time search finishes nine games in ten, and each demand asks for work', () => {
  let asked = 0, done = 0, steps = 0, hints = 0;
  for (let n = 0; n < 60; n++) {
    const g = makeGame(`s${n}`), r = rng(`q${n}`); let b = empty(), k = 0; const fixed = [];
    for (; k < TOTAL; k++) {
      b = nextDemand(g, b).bouquet; if (broken(g, b)) asked++;
      let bad = broken(g, b);
      for (let t = 0; t < 2000 && bad; t++) {
        if (t % 300 === 299 && fixed.length < HINTS) { const h = hint(g, b, fixed); if (h) { b = h.bouquet; fixed.push(h.place); hints++; bad = broken(g, b); continue; } }
        steps++; const i = r.pick([0, 1, 2, 3, 4, 5].filter((q) => !fixed.includes(q))), all = options.map((o) => { const c = b.slice(); c[i] = o; return c; });
        for (let j = 0; j < PLACES; j++) if (!fixed.includes(j)) all.push(edit(b, i, { to: j }));
        const cost = all.map((c) => broken(g, c)), low = Math.min(...cost);
        b = r() < 0.1 ? r.pick(all) : all[r.pick(cost.flatMap((c, q) => (c === low ? [q] : [])))]; bad = broken(g, b);
      }
      if (bad) break;
    }
    if (k === TOTAL) done++;
  }
  console.log(`finished ${done}/60, demands needing a change ${asked}, search steps ${steps}, hints ${hints}`);
  assert.ok(done >= 54); assert.ok(asked / (60 * TOTAL) > 0.85);
});
test('events: the wilt always needs a new stem, the sneeze swaps two', () => {
  for (let n = 0; n < 200; n++) {
    const g = makeGame(`e${n}`); let b = g.witness.slice();
    for (let k = 0; k < TOTAL; k++) {
      const { bouquet, event } = nextDemand(g, b);
      if (PLAN[k] === 'wilt') { const i = event.places[0]; assert.equal(broken(g, bouquet), 1); assert.equal(broken(g, edit(bouquet, i, { tall: !bouquet[i].tall })) > 0, true); assert.equal(broken(g, edit(bouquet, i, { kind: bouquet[i].kind })), 0); }
      if (k === SNEEZE && event) assert.equal(event.places[1] - event.places[0], 1);
      b = g.witness.slice();
    }
  }
});
test('hints lead to the hidden bouquet', () => {
  for (let n = 0; n < 200; n++) { const g = makeGame(`h${n}`); let b = empty(), h, c = 0; while ((h = hint(g, b))) { b = h.bouquet; c++; } assert.ok(c <= PLACES); g.active = g.pool; assert.ok(met(g, b).every(Boolean)); }
});
test('editing and verdicts', () => {
  const b = edit(empty(), 2, { kind: 'rose', colour: 'blue', tall: true }); assert.deepEqual(b[2], { kind: 'rose', colour: 'blue', tall: true, wilted: false });
  assert.equal(edit(b, 2, { to: 5 })[5].kind, 'rose'); assert.equal(edit(b, 2, { remove: true })[2], null); assert.deepEqual(edit(b, 0, { colour: 'red' }), b);
  assert.notEqual(verdict(18), verdict(17)); assert.ok(verdict(0));
});
