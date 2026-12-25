import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/games/phone-regret/logic.js';
import { rng } from '../src/shared/rng.js';
const climb = (b, f) => { let p = { ...L.START }, s = f(p); for (let go = true; go;) { go = false; for (const k of L.KEYS) for (let v = 0; v < 4; v++) { const q = { ...p, [k]: v }; if (!L.afford(q, b)) continue; const z = f(q); if (z > s + 1e-9) { p = q; s = z; go = true; } } } return p; };
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length, runs = Array.from({ length: 60 }, (_, i) => L.makeRun(`t${i}`)), briefs = runs.flat();
test('weighing everything beats pleasing only the boss, which beats luck', () => {
  const got = { random: [], boss: [], press: [], all: [], best: [] };
  briefs.forEach((b, i) => { const r = rng(i), sc = (p) => L.launch(p, b).score; let p; do p = Object.fromEntries(L.KEYS.map((k) => [k, r.int(0, 3)])); while (!L.afford(p, b)); got.random.push(sc(p)); got.boss.push(sc(climb(b, (q) => L.launch(q, b).boss))); got.press.push(sc(climb(b, (q) => L.launch(q, b).press))); got.all.push(sc(climb(b, sc))); });
  console.log(JSON.stringify(Object.fromEntries(Object.entries(got).filter(([, v]) => v.length).map(([k, v]) => [k, Math.round(avg(v))])))); assert.ok(avg(got.random) < 58 && avg(got.boss) > avg(got.random) + 12 && avg(got.all) > avg(got.boss) + 8 && avg(got.all) > avg(got.press) + 12);
});
test('every brief has several different good phones, and no part wins or loses everywhere', () => {
  const used = {}, top = {};
  for (const b of briefs) { const all = L.everything().filter((p) => L.afford(p, b)).map((p) => [L.launch(p, b).score, p]), good = all.filter((x) => x[0] >= 80), best = all.reduce((a, x) => (x[0] > a[0] ? x : a)); assert.ok(best[0] >= 88, `best ${best[0]}`); assert.ok(good.length >= 10 && good.length / all.length < 0.06, `${good.length} of ${all.length}`); assert.ok(L.KEYS.filter((k) => new Set(good.map((x) => x[1][k])).size > 1).length >= 5);
    for (const k of L.KEYS) { top[k + best[1][k]] = (top[k + best[1][k]] || 0) + 1; for (const v of new Set(good.map((x) => x[1][k]))) used[k + v] = (used[k + v] || 0) + 1; } }
  for (const k of L.KEYS) for (let v = 0; v < 4; v++) { assert.ok((used[k + v] || 0) / briefs.length > 0.1, `${k}${v} is never good`); assert.ok((top[k + v] || 0) / briefs.length < 0.65, `${k}${v} is always best`); }
});
test('parts change each other', () => {
  const b = (o) => L.facts({ ...L.START, ...o }); assert.ok(b({ body: 0, battery: 2 }).heat > b({ body: 1, battery: 2 }).heat + 2); assert.ok(b({ cams: 3 }).mm > b({}).mm); assert.ok(b({ cams: 3 }).hours < b({}).hours); assert.ok(b({ brain: 2 }).heat > 4 && b({ brain: 2, extra: 1 }).heat < 3); assert.ok(b({ price: 0 }).value > b({ price: 3 }).value); assert.ok(L.fires(b({ body: 0, battery: 2, brain: 2 })) > 0);
});
test('briefs never repeat a demand or contradict themselves, and words fit', () => {
  for (const run of runs) { assert.equal(new Set(run.flatMap((b) => b.want)).size, 9); for (const b of run) { assert.equal(new Set(b.critics).size, 3); assert.ok(L.everything().some((p) => L.afford(p, b) && L.launch(p, b).done.every(Boolean)), String(b.want)); assert.ok(L.afford(L.START, b)); } }
  for (const k of L.KEYS) for (const o of L.PARTS[k].opts) assert.ok(o.name.length <= 13); for (const d of Object.values(L.DEMANDS)) assert.ok(d.text.length <= 28 && d.why.length <= 46, d.why);
  const r = rng(1); for (let i = 0; i < 3000; i++) { const b = r.pick(briefs), x = L.launch(Object.fromEntries(L.KEYS.map((k) => [k, r.int(0, 3)])), b); assert.ok(x.score >= 0 && x.score <= 100 && x.back >= 2 && x.back <= 96); assert.equal(new Set(x.said.map((q) => q.text)).size, 3); for (const q of x.said) assert.ok(q.text && q.stars >= 0.5 && q.stars <= 5); } for (let s = 0; s <= 100; s++) assert.ok(L.rank(s)[1]);
});
