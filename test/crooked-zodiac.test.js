import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/games/crooked-zodiac/logic.js';
import { rng } from '../src/shared/rng.js';
const sky = (pts, bright = 0, red = 1) => ({ stars: pts.map(([x, y]) => ({ x, y, size: 1 })), bright, red });
const runs = Array.from({ length: 150 }, (_, i) => L.makeRun(`t${i}`)), clients = runs.flat(), avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
function scribble(r, c) { const lines = [], have = new Set(); let at = r.int(0, 13); for (let i = 0; i < 60; i++) { const to = r.int(0, 13); if (to === at || have.has(L.key(at, to))) continue; if (L.ink(c.sky.stars, [...lines, [at, to]]) > c.pot) break; have.add(L.key(at, to)); lines.push([at, to]); at = to; } return lines; }
test('shapes are measured correctly', () => {
  const box = sky([[100, 100], [300, 100], [300, 300], [100, 300], [600, 500], [650, 560]]), m = (l) => L.measure(box, l), ring = [[0, 1], [1, 2], [2, 3], [3, 0]];
  let f = m(ring); assert.deepEqual([f.stars, f.lines, f.pieces, f.loops, f.crossings, f.ends, f.hub, f.wide, f.high], [4, 4, 1, 1, 0, 0, 2, 200, 200]); assert.ok(f.balance >= 98 && Math.abs(f.ink - 800) < 1e-9 && f.bright && f.red);
  f = m([...ring, [0, 2], [1, 3]]); assert.deepEqual([f.loops, f.crossings, f.hub], [3, 1, 3]); f = m([...ring, [4, 5]]); assert.deepEqual([f.pieces, f.loops, f.ends], [2, 1, 2]); f = m([[2, 3]]); assert.deepEqual([f.loops, f.ends, f.bright, f.red], [0, 2, false, false]);
  f = m([]); assert.deepEqual([f.stars, f.loops, f.crossings, f.balance], [0, 0, 0, 0]); assert.ok(m([[0, 1], [1, 2], [2, 4]]).balance < 75); assert.equal(m([[0, 1], [0, 2], [0, 3]]).crossings, 0);
});
test('the same drawing gets the same reading, in any order; other drawings differ', () => {
  const seen = new Map(), full = new Set(), names = new Set(), r = rng(5); let n = 0;
  for (const c of clients) { const a = L.read(c.sky, c.drawing), b = L.read(c.sky, r.shuffle(c.drawing).map(([x, y]) => (r() < 0.5 ? [x, y] : [y, x]))); assert.deepEqual(a.lines, b.lines); assert.equal(a.name, b.name); assert.equal(a.lucky, b.lucky); full.add(a.lines.join()); names.add(a.name); n++; for (const s of a.lines) seen.set(s, (seen.get(s) || 0) + 1); }
  const twice = runs.filter((run) => new Set(run.map((c) => L.read(c.sky, c.drawing).name)).size < 5).length; console.log(`${n} signs, ${full.size} readings, ${names.size} names, same name twice in ${twice} of ${runs.length} runs, commonest sentence ${Math.max(...seen.values())}`);
  assert.ok(full.size / n > 0.95 && names.size / n > 0.6 && twice / runs.length < 0.06 && Math.max(...seen.values()) / n < 0.12);
});
test('every client can be satisfied on their own sky, within the ink', () => {
  const met = {}; for (const c of clients) { const j = L.judge(c, c.drawing); assert.equal(j.score, 100); assert.ok(c.par < c.pot && c.drawing.length >= 4 && c.drawing.length <= 14); assert.equal(new Set(c.wishes.map((w) => L.WISH[w].family)).size, 3); for (const w of c.wishes) met[w] = (met[w] || 0) + 1; }
  for (const w of Object.keys(L.WISH)) assert.ok(met[w] >= 4, `${w} is asked ${met[w] || 0} times`); for (const run of runs) assert.equal(new Set(run.map((c) => c.name)).size, 5);
});
test('listening beats scribbling, and thrift matters', () => {
  const r = rng(3), wild = clients.map((c) => L.judge(c, scribble(r, c)).score), none = L.judge(clients[0], []); console.log('scribble', Math.round(avg(wild)), 'share scoring 75+', Math.round(100 * wild.filter((s) => s >= 75).length / wild.length) + '%'); assert.ok(avg(wild) < 45 && none.score === 0); assert.ok(L.judge({ ...clients[0], par: clients[0].par / 2 }, clients[0].drawing).score < 100);
});
test('stars keep their distance and stay on the board', () => {
  for (const c of clients) { const s = c.sky.stars; assert.equal(s.length, 14); assert.notEqual(c.sky.bright, c.sky.red); s.forEach((a, i) => { assert.ok(a.x >= 50 && a.x <= 670 && a.y >= 44 && a.y <= 490); for (let j = 0; j < i; j++) assert.ok(Math.hypot(a.x - s[j].x, a.y - s[j].y) >= 88); }); }
});
test('arrow keys reach every star from every star', () => {
  for (const c of clients) for (let from = 0; from < 14; from++) { const seen = new Set([from]), q = [from]; while (q.length) { const v = q.pop(); for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const w = L.toward(c.sky.stars, v, ...d); if (w !== null && !seen.has(w)) { seen.add(w); q.push(w); } } } assert.equal(seen.size, 14); }
});
test('every phrase: length, filled in, safe subjects, and every list can be reached', () => {
  const p = L.phrases(), all = [...p.work, ...p.money, ...p.age, ...p.names, ...L.LUCKY, ...L.PEOPLE.flat(), ...Object.values(L.WISH).map((w) => w.text)], bad = all.filter((t) => /[{}]|undefined/.test(t) || /aries|taurus|gemini|cancer|leo\b|virgo|libra|scorpio|sagitt|capric|aquar|pisces|\bram\b|\bbull\b|twins|\bcrab|\blion|scales|archer|\bgoat|\bdie|dead|death|\bill\b|sick|doctor|pray|church|god|\bfat\b|ugly|\bweight/i.test(t)); assert.deepEqual(bad, []);
  const long = (a, n) => assert.deepEqual(a.filter((t) => t.length > n), []); for (const k of ['work', 'money', 'age']) long(p[k], 80); long(p.names, 38); long(L.PEOPLE.map((x) => x[0]), 31); long(L.PEOPLE.map((x) => x[1]), 40); long(Object.values(L.WISH).map((w) => w.text), 33);
  const got = new Set(), r = rng(8); for (const c of clients) for (const d of [c.drawing, scribble(r, c), scribble(r, c).slice(0, 3)]) { const q = L.parts(L.measure(c.sky, d)); got.add('n' + q.noun).add('w' + q.work); q.adjs.forEach((x) => got.add('a' + x)); q.money.forEach((x) => got.add('m' + x)); q.age.forEach((x) => got.add('g' + x)); }
  for (const [k, o] of [['n', L.NOUNS], ['a', L.ADJS], ['w', L.WORK], ['m', L.MONEY], ['g', L.AGE]]) for (const x of Object.keys(o)) assert.ok(got.has(k + x), k + x); for (let s = 0; s <= 100; s++) assert.ok(L.rank(s)[1]);
});
test('a damaged album is cleaned', () => { assert.deepEqual(L.cleanAlbum(null), []); assert.deepEqual(L.cleanAlbum([1, {}, { name: 'x', lines: [[1, 2, 3]] }, { name: 'x', lines: [[1, 2, 3, 'a']] }]), []); assert.equal(L.cleanAlbum(Array(20).fill({ name: 'The Minor Queue', lines: [[1, 2, 3, 4]] })).length, 12); });
