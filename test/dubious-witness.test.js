import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRun, meaning, scoreCase, mark, mean, start, rank, verdict, claimText, PARTS, KEYS, WHO, WITNESSES, SWAP, CRIMES, CASES } from '../src/games/dubious-witness/logic.js';
import { rng } from '../src/shared/rng.js';
const n = (k) => PARTS[k].opts.length, best = (a) => a.indexOf(Math.max(...a)), fill = (f) => Object.fromEntries(KEYS.map((k) => [k, f(k)]));
const said = (c, k) => c.who.map((w, i) => [w, c.says[i][k]]).filter(([, s]) => s);
const knows = (run) => run.map((c) => fill((k) => { for (const [w, s] of said(c, k)) { const v = meaning(w, k, s); if (v !== null) return v; } return 0; }));
const votes = (run, r) => run.map((c) => fill((k) => { const a = Array.from({ length: n(k) }, () => r() * 0.5); for (const [, s] of said(c, k)) a[s.v]++; return best(a); }));
// Sees only the page: the claims, and after each case which were right. Keeps a tally of how far each witness was out, per part.
function learns(run, r) {
  const seen = {}; return run.map((c) => {
    const g = fill((k) => { const p = Array.from({ length: n(k) }, () => r() * 0.01); for (const [w, s] of said(c, k)) { const h = seen[w + k + s.sure] || [], all = Object.entries(seen).filter(([q]) => q.startsWith(w) && q.endsWith(String(s.sure))).flatMap(([, x]) => x); const rate = (x) => (x.filter((o) => o.t === o.v).length + 1) / (x.length + 2), good = h.length ? rate(h) * 0.7 + rate(all) * 0.3 : rate(all);
      for (let v = 0; v < n(k); v++) { let q = v === s.v ? good : (1 - good) / (n(k) - 1); for (const o of h) { if (k === 'tall' && o.t !== o.v && v - s.v === o.t - o.v) q += 1; if (k === 'coat' && o.t !== o.v && s.v === o.v && v === o.t) q += 1; } p[v] += Math.log(q); } } return best(p); });
    for (const k of KEYS) for (const [w, s] of said(c, k)) (seen[w + k + s.sure] ||= []).push({ v: s.v, t: c.truth[k] }); return g;
  });
}
const bots = { knows, learns, votes, first: (run) => run.map((c) => fill((k) => said(c, k)[0]?.[1].v ?? 0)), random: (run, r) => run.map(() => fill((k) => r.int(0, n(k) - 1))) };
test('knowing the witnesses solves every case; learning them clearly beats voting', () => {
  const N = 1500, sum = {}, late = {}; let wins = 0;
  for (let i = 0; i < N; i++) { const run = makeRun(`t${i}`), r = rng(i), got = {}; for (const b in bots) { const s = bots[b](run, r).map((g, j) => scoreCase(g, run[j].truth)); got[b] = mean(s); sum[b] = (sum[b] || 0) + got[b] / N; late[b] = (late[b] || 0) + mean(s.slice(3)) / N; } if (got.knows !== 100) assert.fail(`seed t${i} is not solvable`); wins += got.learns > got.votes; }
  console.log('all', JSON.stringify(Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round(v)]))), 'last three', JSON.stringify(Object.fromEntries(Object.entries(late).map(([k, v]) => [k, Math.round(v)]))), 'learner wins', Math.round(100 * wins / N) + '%');
  assert.ok(sum.votes < 65 && sum.random < 35 && late.learns >= late.votes + 15 && sum.learns >= sum.votes + 8);
});
test('every witness appears three times and keeps to the habit written on the card', () => {
  for (let i = 0; i < 400; i++) { const run = makeRun(`h${i}`), seen = {}, ex = []; assert.equal(run.length, CASES); assert.equal(new Set(run.map((c) => c.crime)).size, CASES);
    for (const c of run) { assert.equal(new Set(c.who).size, 3); c.who.forEach((w, j) => { seen[w] = (seen[w] || 0) + 1; const say = c.says[j], t = c.truth; assert.ok(Object.keys(say).length >= 3 && Object.keys(say).length <= 5); for (const k in say) { const { v, sure } = say[k]; assert.ok(v >= 0 && v < n(k)); const right = v === t[k];
      if (w === 'pip') assert.ok(k === 'tall' ? v === t[k] + 1 : right); if (w === 'hatter') assert.equal(right, k === 'hat'); if (w === 'tint') assert.ok(k === 'coat' ? v === SWAP[t[k]] : right); if (w === 'hedge') assert.equal(right, ['hat', 'eyes', 'lip'].includes(k)); if (w === 'loud') assert.equal(right, !sure); } if (w === 'ex') ex.push(JSON.stringify(say)); }); }
    assert.deepEqual(Object.values(seen), [3, 3, 3, 3, 3, 3]); assert.equal(new Set(ex).size, 1); }
});
test('no option or witness gives the answer away across seeds', () => {
  const c = fill((k) => Array(n(k)).fill(0)); let all = 0; for (let i = 0; i < 600; i++) for (const x of makeRun(`o${i}`)) { all++; for (const k of KEYS) c[k][x.truth[k]]++; }
  for (const k of KEYS) for (const v of c[k]) assert.ok(v / all > 0.5 / n(k) && v / all < 1.7 / n(k), `${k}: ${c[k]}`);
});
test('marks and words', () => {
  assert.equal(mark('tall', 2, 3), 0.5); assert.equal(mark('tall', 1, 3), 0); assert.equal(mark('coat', 1, 2), 0); const t = { hat: 1, eyes: 1, lip: 1, coat: 1, held: 1, tall: 1 }; assert.equal(scoreCase(t, t), 100); assert.ok(scoreCase(start(), t) < 20);
  assert.equal(claimText('hat', { v: 2, sure: true }), 'Beret!'); for (const k of KEYS) for (const o of PARTS[k].opts) assert.ok(o.length <= 7); for (const w of WHO) assert.ok(WITNESSES[w].hint.length <= 14); for (const x of CRIMES) assert.ok(x.length <= 66, x); for (let s = 0; s <= 100; s++) assert.ok(rank(s)[1] && verdict(s));
});
