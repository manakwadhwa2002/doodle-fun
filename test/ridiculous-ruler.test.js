import test from 'node:test'; import assert from 'node:assert/strict';
import { ITEMS, MODELS, PLAN, ROUNDS, CLOSE, FAR, item, makeRun, truth, judge, rank, countText, lengthText, offText, modelAnswer, log } from '../src/games/ridiculous-ruler/logic.js';
import { rng } from '../src/shared/rng.js';
const runs = Array.from({ length: 400 }, (_, i) => makeRun(i)), perfect = (q) => (q.kind === 'count' ? log(truth(q)) : truth(q)), sum = (run, f) => run.reduce((n, q) => n + judge(q, f(q)).points, 0);
test('sizes rise, and texts fit', () => { ITEMS.forEach((x, i) => { if (i) assert.ok(x.m > ITEMS[i - 1].m, x.id); assert.ok(x.how.length <= 34 && x.joke.length <= 68, `${x.id} ${x.how.length} ${x.joke.length}`); }); assert.equal(new Set(ITEMS.map((x) => x.id)).size, ITEMS.length); });
test('sizes written in words agree with the numbers', () => {
  const unit = { nm: 1e-9, 'µm': 1e-6, mm: 1e-3, cm: 0.01, m: 1, km: 1000, 'million km': 1e9, 'billion km': 1e12, 'light-years': 9.4607e15, 'million light-years': 9.4607e21, 'billion light-years': 9.4607e24 };
  for (const x of ITEMS) { const [, n, u] = x.how.match(/([\d.,]+) (million light-years|billion light-years|million km|billion km|light-years|nm|µm|mm|cm|km|m)\b/), v = Number(n.replace(/,/g, '')) * unit[u]; assert.ok(Math.abs(v / x.m - 1) < 0.07, `${x.id}: ${v} against ${x.m}`); }
});
test('every run is fair', () => {
  for (const run of runs) { assert.equal(run.length, ROUNDS); run.forEach((q, i) => {
    assert.equal(q.kind, PLAN[i] === 'finale' ? 'count' : PLAN[i]);
    if (q.kind === 'count') { const d = log(truth(q)); assert.ok(q.unit.many); assert.ok(d >= 1.2 && d < q.span - 0.7, `${q.unit.id} ${q.target.id}`); }
    if (q.kind === 'place') { assert.ok(q.low.m < q.target.m && q.target.m < q.high.m); assert.ok(q.at > 0.12 && q.at < 0.88); }
    if (q.kind === 'model') { assert.equal(q.options.length, 4); assert.equal(new Set(q.options).size, 4); const { near, m } = modelAnswer(q.big, q.as, q.other); assert.equal(near, q.answer); assert.ok(Math.abs(log(near.m / m)) <= log(CLOSE)); for (const o of q.options) if (o !== q.answer) { assert.ok(Math.abs(log(o.m / q.answer.m)) >= log(FAR) - 1e-9); assert.ok(Math.abs(log(o.m / m)) > 0.5); } for (const o of [q.big, q.other, q.as]) assert.ok(!q.options.includes(o)); }
  }); }
  assert.ok(MODELS.length > 150, String(MODELS.length));
});
test('runs differ, and one item rarely comes back in a run', () => { const key = (r) => JSON.stringify(r.map((q) => [q.unit?.id, q.target?.id, q.big?.id, q.other?.id])); assert.ok(new Set(runs.map(key)).size > 395); assert.equal(key(makeRun('x')), key(makeRun('x'))); });
test('perfect play scores 800; rough, random and lazy play fall behind in order', () => {
  const avg = (f) => runs.reduce((n, run) => n + sum(run, f), 0) / runs.length, r = rng('bots');
  assert.equal(avg(perfect), 800); const rough = avg((q) => (q.kind === 'model' ? (r() < 0.75 ? q.answer.id : q.options[0].id) : q.kind === 'count' ? perfect(q) + r.range(-1, 1) : Math.max(0, Math.min(1, q.at + r.range(-0.12, 0.12))))), any = avg((q) => (q.kind === 'model' ? r.pick(q.options).id : q.kind === 'count' ? r() * q.span : r())), mid = avg((q) => (q.kind === 'model' ? q.options[0].id : q.kind === 'count' ? q.span / 2 : 0.5));
  console.log('rough', Math.round(rough), 'random', Math.round(any), 'always the middle', Math.round(mid)); assert.ok(rough > any * 1.3 && rough > mid * 1.15); });
test('judging', () => { const q = { kind: 'count', unit: item('cat'), target: item('moonway'), span: 12 }, t = log(truth(q)); assert.equal(judge(q, t).points, 100); assert.ok(judge(q, t).right); const a = judge(q, t + 1), b = judge(q, t - 1); assert.equal(a.points, b.points); assert.ok(a.more && !b.more); assert.ok(Math.abs(a.off - 10) < 1e-9); assert.equal(judge(q, t + 2).points, 50); });
test('numbers in words', () => { assert.deepEqual([1, 9.44, 12.4, 1540, 999999, 1.26e6, 9.96e8, 3.5e27, 2.4e33].map(countText), ['1', '9.4', '12', '1,500', '1 million', '1.3 million', '1 billion', '3.5 octillion', '2.4 decillion']); assert.deepEqual([1e-10, 1e-6, 1e-3, 0.01, 0.1, 1, 1000, 1e9, 1e12, 9.4607e15, 9.4607e21, 9.4607e24].map(lengthText), ['0.1 nm', '1 µm', '1 mm', '1 cm', '10 cm', '1 m', '1 km', '1 million km', '1 billion km', '1 light-year', '1 million light-years', '1 billion light-years']); assert.equal(offText(3.04), '3'); });
test('ranks cover every score', () => { for (const n of [0, 299, 300, 450, 580, 700, 800]) assert.ok(rank(n)); });
