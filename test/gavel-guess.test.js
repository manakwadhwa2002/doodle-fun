import test from 'node:test'; import assert from 'node:assert/strict';
import { TOTAL, CLUES, LOTS, DAMAGE, makeSale, priceOf, reasons, roomText, points, nice, step, limits, mean, rank, verdict, money, counts } from '../src/games/gavel-guess/logic.js';
import { rng } from '../src/shared/rng.js';
const N = 2000, sales = Array.from({ length: N }, (_, i) => makeSale(`s${i}`)), avg = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const run = (bid) => sales.map((s, i) => { const mind = {}, r = rng(`b${i}`); return avg(s.map((l, n) => { const p = priceOf(l), v = points(bid(l, mind, r, n), p); for (const q of reasons(l)) mind[q.k] = q.x === 1 && DAMAGE.includes(q.k) ? mind[q.k] : q.x; return v; })); });
// Reads only what the page shows: clue words, the printed estimate, and sums from earlier sales.
const learner = (l, mind) => nice(l.clues.reduce((v, k) => v * (l.clues.includes('cursed') && mind.cursed && DAMAGE.includes(k) ? 1 : mind[k] || 1), LOTS[l.id].guide));

test('clues beat guessing, over 2,000 sales', () => {
  const all = { knows: run((l) => nice(l.clues.reduce((v, k) => v * (counts(l, k) ? CLUES[k].x : 1), LOTS[l.id].guide))), learns: run(learner), estimate: run((l) => LOTS[l.id].guide), random: run((l, m, r) => { const [lo, hi] = limits(LOTS[l.id].guide); return nice(lo * (hi / lo) ** r()); }) };
  const a = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, Math.round(avg(v))])); console.log(JSON.stringify(a), 'learner beats estimate in', `${Math.round(all.learns.filter((v, i) => v > all.estimate[i]).length / N * 100)}% of sales`);
  assert.ok(a.knows >= 90); assert.ok(a.learns >= a.estimate + 15); assert.ok(a.estimate < 60); assert.ok(a.random < 45); assert.ok(all.learns.filter((v, i) => v > all.estimate[i]).length > N * 0.9); assert.ok(Math.min(...all.knows) >= 85);
});
test('the last four lots use only clues already explained, three or four each', () => {
  const used = {}; for (const s of sales) {
    assert.equal(s.length, TOTAL); assert.equal(new Set(s.map((l) => l.id)).size, TOTAL); const seen = new Set();
    s.forEach((l, i) => { assert.equal(new Set(l.clues).size, l.clues.length); assert.ok(l.clues.length >= 1); if (i >= 6) { assert.ok(l.clues.length >= 3, `${i} ${l.clues}`); assert.ok(l.clues.every((k) => seen.has(k)), `${l.clues}`); } l.clues.forEach((k) => { seen.add(k); used[k] = (used[k] || 0) + 1; }); for (const kind of ['state', 'name', 'past', 'room']) assert.ok(l.clues.filter((k) => CLUES[k].kind === kind).length <= 1); assert.ok(!(l.clues.includes('rivals') && l.alone)); });
  }
  for (const k of Object.keys(CLUES)) assert.ok(used[k] > N * 0.4, `${k} ${used[k]}`);
});
test('the page shows every clue that counts, and no price is out of reach', () => {
  for (const s of sales) for (const l of s) {
    const text = [LOTS[l.id].text, ...Object.values(l.said), roomText(l)].join(' ').toLowerCase(), marks = (text.match(/\*[^*]+\*/g) || []).length; assert.equal(marks, l.clues.length, text); for (const k of l.clues) assert.ok(text.includes(CLUES[k].key.toLowerCase()), `${k}: ${text}`);
    const p = priceOf(l), [lo, hi] = limits(LOTS[l.id].guide); assert.ok(p >= lo && p <= hi, `${p} ${lo} ${hi}`);
  }
  for (const [k, c] of Object.entries(CLUES)) for (const w of c.words || []) assert.ok(w.toLowerCase().includes(`*${c.key.toLowerCase()}*`), `${k}: ${w}`);
});
test('scoring is by ratio', () => {
  assert.equal(points(100, 100), 100); assert.equal(points(50, 100), points(200, 100)); assert.equal(points(50, 100), 50); assert.equal(points(1000, 2000), points(1, 2)); assert.equal(points(1, 4000), 0); assert.equal(points(110, 100), 93);
});
test('curses hide damage; rounding, steps and words', () => {
  const l = { id: 'uncle', clues: ['wear', 'cursed'], mood: 1 }; assert.equal(priceOf(l), 360); assert.equal(reasons(l)[0].x, 1); assert.equal(priceOf({ ...l, clues: ['wear'] }), 60);
  assert.equal(nice(1234), 1200); assert.equal(nice(7.4), 7); assert.equal(nice(0.2), 1); assert.equal(money(1200), '£1,200');
  for (const g of Object.values(LOTS).map((x) => x.guide)) { let v = g, n = 0; while (v < limits(g)[1]) { const w = step(v, 1.1, g); assert.ok(w > v); v = w; assert.ok(++n < 80); } while (v > limits(g)[0]) { const w = step(v, 1 / 1.1, g); assert.ok(w < v); v = w; } }
  assert.equal(new Set([95, 80, 65, 45, 10].map((m) => rank(m)[0])).size, 5); assert.equal(new Set([95, 80, 65, 45, 10].map(verdict)).size, 5); assert.equal(mean([]), 0);
});
