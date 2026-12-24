import test from 'node:test'; import assert from 'node:assert/strict';
import { makeRun, caseAt, choose, haunts, guest, profile, clashes, reference, ALL, AXES, TOTAL, GAP } from '../src/games/moral-mess/logic.js';
import { CHAINS, SINGLES, CLASHES } from '../src/games/moral-mess/cases.js';
import { rng } from '../src/shared/rng.js';
const play = (seed, f) => { let run = makeRun(seed); while (run.picks.length < TOTAL) run = choose(run, f(caseAt(run), run.picks.length)); return run; };

test('every case is complete, short enough and has a real cost on both sides', () => {
  assert.equal(new Set(ALL.map((x) => x.id)).size, ALL.length);
  for (const x of ALL) {
    assert.ok(x.prompt.length <= 130, `${x.id} prompt ${x.prompt.length}`); assert.equal(x.options.length, 2);
    for (const o of x.options) {
      assert.ok(o.label.length <= 44, `${x.id}: ${o.label}`); assert.ok(o.after.length <= 115, `${x.id} after ${o.after.length}`); assert.ok(o.did && !/^you/i.test(o.did) && !o.did.endsWith('.'), x.id);
      const w = Object.entries(o.w); assert.ok(w.length); for (const [a, v] of w) assert.ok(AXES.includes(a) && Number.isInteger(v) && v && Math.abs(v) <= 3, `${x.id} ${a}${v}`);
    }
    assert.notDeepEqual(x.options[0].w, x.options[1].w);
  }
});
test('5,000 runs: 24 different cases, and each return follows its own opening by at least five', () => {
  for (let n = 0; n < 5000; n++) {
    const r = rng(`p${n}`), run = play(n, () => r.int(0, 1)), ids = run.picks.map((_, i) => caseAt(run, i).id);
    assert.equal(new Set(ids).size, TOTAL); assert.equal(ids[TOTAL - 1], 'last'); let returns = 0;
    ids.forEach((id, i) => { const x = caseAt(run, i); if (!x.back) return; returns++; const j = x.back.from - 1, h = CHAINS.find((q) => q.cases.some((k) => k.id === id)); assert.ok(i - j >= GAP); assert.equal(ids[j], h.cases[0].id); assert.equal(h.cases[1 + run.picks[j]].id, id); });
    assert.equal(returns, 7);
  }
});
test('an earlier choice changes a later case', () => {
  const at = makeRun('x').slots.findIndex((s) => s.chain !== undefined), from = makeRun('x').slots[at].from;
  const [a, b] = [0, 1].map((side) => caseAt(play('x', (_, i) => (i === from ? side : 0)), at).id); assert.notEqual(a, b);
});
test('replays differ', () => { const sets = [1, 2, 3, 4].map((n) => makeRun(n).slots.map((s) => s.id).join()); assert.equal(new Set(sets).size, 4); });
test('things set loose only appear after the choice that freed them', () => {
  for (let n = 0; n < 500; n++) {
    const r = rng(`h${n}`), run = play(n, () => r.int(0, 1)); assert.deepEqual(haunts(run, 0), []);
    for (let i = 0; i < TOTAL; i++) { const g = guest(run, i); if (g) assert.ok(haunts(run, i - 1).includes(g.prop)); }
  }
});
test('profile stays within -1 and 1, and always choosing one end reaches it', () => {
  for (const a of AXES) for (const s of [1, -1]) {
    const run = play(`${a}${s}`, (x) => ((x.options[0].w[a] || 0) * s >= (x.options[1].w[a] || 0) * s ? 0 : 1)), p = profile(run);
    assert.ok(Math.abs(p[a] - s) < 1e-9, `${a} ${p[a]}`); for (const v of Object.values(p)) assert.ok(v >= -1.000001 && v <= 1.000001);
    assert.equal(reference(run).lead[0] === a || Math.abs(p[reference(run).lead[0]]) >= 0.999, true);
  }
});
test('random play reaches every kind of reference, and nearly always finds contradictions', () => {
  const leads = {}, titles = new Set(); let two = 0; const N = 4000;
  for (let n = 0; n < N; n++) { const r = rng(`q${n}`), run = play(n, () => r.int(0, 1)), f = reference(run); leads[f.lead] = (leads[f.lead] || 0) + 1; titles.add(f.title); if (clashes(run).length >= 2) two++; assert.ok(f.lines.every((l) => l.length > 30 && !/undefined/.test(l))); assert.ok(f.clashes.length <= 3); }
  assert.equal(Object.keys(leads).length, 10); for (const v of Object.values(leads)) assert.ok(v / N > 0.03, JSON.stringify(leads)); assert.ok(titles.size >= 70, String(titles.size)); assert.ok(two / N > 0.9, String(two / N));
});
test('contradictions only name choices that were made, and all of them can happen', () => {
  const keys = new Set(ALL.flatMap((x) => [`${x.id}0`, `${x.id}1`])), seen = new Set(); for (const [a, b] of CLASHES) assert.ok(keys.has(a) && keys.has(b), a + b);
  for (let n = 0; n < 6000; n++) { const r = rng(`c${n}`), run = play(n, () => r.int(0, 1)), made = new Set(run.picks.map((s, i) => caseAt(run, i).id + s)); for (const t of clashes(run, 99)) { const q = CLASHES.find((x) => x[2] === t); if (q) { assert.ok(made.has(q[0]) && made.has(q[1])); seen.add(t); } } }
  assert.equal(seen.size, CLASHES.length); assert.ok(SINGLES.length >= 16);
});
test('bad input is ignored', () => { const run = makeRun(1); assert.equal(choose(run, 2), run); const full = play(1, () => 0); assert.equal(choose(full, 0), full); assert.equal(caseAt(full), null); });
test('every scene uses a known backdrop and known objects, inside the window', async () => {
  const { parse, PROPS, PLACES } = await import('../src/games/moral-mess/props.js');
  for (const x of ALL) { for (const o of x.options) { const s = parse(o.scene); assert.ok(PLACES.includes(s.bg), o.scene); for (const i of s.items) assert.ok(PROPS.includes(i.name) && i.x >= 50 && i.x <= 250, o.scene); } for (const h of x.haunt || []) assert.ok(!h || PROPS.includes(h), h); }
});
