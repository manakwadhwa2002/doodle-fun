import test from 'node:test'; import assert from 'node:assert/strict';
import { SHAPES, ORDER, judge, resample, pathLength, MIN_SIZE, makePen, movePen, ALL_SAID, remark, band, title, mean } from '../src/games/round-ego/logic.js';
import { rng } from '../src/shared/rng.js';
const TAU = Math.PI * 2;
// A hand: smooth low-frequency wobble plus a little shake, as a share of the shape's size.
function hand(id, { wob = 0, size = 220, at = [360, 360], turn = 0, form = 0, start = 0, seed = 1, n = 300, back = false } = {}) {
  const S = SHAPES[id], f = S.forms[form], r = rng(`h${seed}`), xs = f.map((q) => q[0]), ys = f.map((q) => q[1]), k = 2 * size / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
  let p = resample(f, n); if (S.closed && start) { const c = Math.floor(start * (n - 1)); p = [...p.slice(c, -1), ...p.slice(0, c + 1)]; } if (back) p.reverse();
  const waves = [0, 1].map(() => Array.from({ length: 5 }, (_, i) => [r.range(0, TAU), (i + 1) * r.range(0.7, 1.3), r.range(0.5, 1) / Math.sqrt(i + 1)])), w = (ax, t) => waves[ax].reduce((s, [ph, fr, a]) => s + Math.sin(ph + t * fr * TAU) * a, 0) / 1.25;
  return p.map(([x, y], i) => { const t = i / n, a = (x - mx) * k + w(0, t) * wob * size, b = (y - my) * k + w(1, t) * wob * size; return [at[0] + a * Math.cos(turn) - b * Math.sin(turn), at[1] + a * Math.sin(turn) + b * Math.cos(turn)]; });
}
const score = (p, id) => judge(p, id)?.score ?? 0, avg = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const free = (id) => (SHAPES[id].lean ? 0.3 : 3);

test('a perfect shape scores 98 or more (97 for star and spiral), however it is drawn', () => {
  for (const id of ORDER) for (let k = 0; k < SHAPES[id].forms.length; k++) for (let i = 0; i < 6; i++) {
    const r = rng(`p${id}${k}${i}`), v = score(hand(id, { form: k, size: r.range(90, 330), at: [r.range(100, 600), r.range(100, 600)], turn: r.range(-1, 1) * free(id), start: r(), back: r() < 0.5 }), id); assert.ok(v >= (id === 'star' || id === 'spiral' ? 97 : 98), `${id} form ${k}: ${v}`);
  }
});
test('steady beats shaky beats dreadful', () => {
  const table = {}; for (const id of ORDER) { table[id] = [0.012, 0.03, 0.07, 0.15].map((wob) => Math.round(avg(Array.from({ length: 24 }, (_, i) => score(hand(id, { wob, seed: i, form: i % SHAPES[id].forms.length, start: i / 24 }), id))))); const [a, b, c, d] = table[id]; assert.ok(a > b && b > c && c > d, `${id} ${table[id]}`); }
  console.log(JSON.stringify(table)); for (const id of ORDER) { const [a, b, c, d] = table[id]; assert.ok(a >= 88 && b >= 68 && c < 84 && d < 57, `${id} ${table[id]}`); }
});
test('size, place, speed and direction do not matter', () => {
  for (const id of ORDER) for (let i = 0; i < 6; i++) {
    const o = { wob: 0.04, seed: i, n: 400 }, base = hand(id, o), v = score(base, id), near = (q, what) => assert.ok(Math.abs(score(q, id) - v) <= 3, `${id} ${what}: ${v} ${score(q, id)}`);
    near(base.map(([x, y]) => [x * 0.45 + 40, y * 0.45 + 300]), 'small'); near(base.map(([x, y]) => [x * 1.4 - 100, y * 1.4]), 'large'); near([...base].reverse(), 'backwards');
    near(base.filter((_, k) => k === 399 || (k < 200 ? k % 2 === 0 : k % 5 === 0)), 'uneven speed'); near(base.flatMap((q, k) => (k === 150 ? Array(200).fill(q) : [q])), 'a long pause');
  }
});
test('cheats and wrong shapes score low; dots are refused', () => {
  const r = rng('c'), out = {}, note = (k, id, p, max) => { const v = score(p, id); out[k] = Math.max(out[k] || 0, v); assert.ok(v <= max, `${k} as ${id}: ${v}`); };
  const ring = (n, f) => Array.from({ length: n }, (_, i) => { const [a, q] = f(i / n); return [360 + Math.cos(a * TAU) * q, 360 + Math.sin(a * TAU) * q]; });
  for (const id of ORDER) {
    for (let i = 0; i < 8; i++) note('random scribble', id, Array.from({ length: 70 }, () => [r.range(150, 570), r.range(150, 570)]), 12);
    note('zigzag fill', id, Array.from({ length: 60 }, (_, i) => [160 + i * 7, i % 2 ? 160 : 560]), 12);
    const p = hand(id, { n: 600 }); note('traced twice', id, [...p, ...(SHAPES[id].closed ? p : [...p].reverse())], 30);
    note('back and forth', id, p.flatMap((q, i) => (i % 40 === 39 ? [q, ...p.slice(i - 30, i).reverse(), ...p.slice(i - 30, i)] : [q])), 45);
    note('fuzzy band', id, p.map(([x, y], i) => [x + (i % 2 ? 26 : -26), y + (i % 4 < 2 ? 26 : -26)]), 30);
    if (id !== 'line') note('half', id, p.slice(0, 300), id === 'spiral' ? 70 : 45);
    assert.equal(judge(hand(id, { size: 20 }), id), null); assert.equal(judge([[5, 5]], id), null); assert.equal(judge([[5, 5], [5, 5]], id), null);
    for (const other of ORDER) if (other !== id && !(id === 'circle' && other === 'egg') && !(id === 'egg' && other === 'circle')) note(`${other} for ${id}`, id, hand(other), 62);
  }
  note('winding spiral', 'circle', ring(300, (t) => [t * 4, 60 + 160 * t]), 15);
  console.log(JSON.stringify(Object.fromEntries(Object.entries(out).filter(([, v]) => v > 12))));
  assert.ok(score(hand('egg', { form: 2 }), 'circle') < 60); assert.ok(score(hand('circle'), 'egg') < 80); assert.ok(MIN_SIZE < 200);
});
test('a spiral may have any number of turns from 2 to 5', () => {
  for (let n = 2; n <= 5; n += 0.17) { const p = Array.from({ length: 700 }, (_, i) => { const t = i / 699, a = t * n * TAU + 1, q = 8 + 240 * t; return [360 + Math.cos(a) * q, 360 + Math.sin(a) * q]; }), v = score(p, 'spiral'); assert.ok(v >= 94, `${n} turns: ${v}`); }
});
test('the worst spot is where the bump is', () => {
  const p = hand('circle').map(([x, y]) => { const a = Math.atan2(y - 360, x - 360), k = 1 + 0.25 * Math.exp(-(((a + 2.36) / 0.2) ** 2)); return [360 + (x - 360) * k, 360 + (y - 360) * k]; }), j = judge(p, 'circle');
  assert.equal(j.where, 'top left'); assert.ok(j.worst.x < 260 && j.worst.y < 260); assert.ok(!j.worst.missing);
  const open = judge(hand('circle', { n: 600 }).slice(0, 510), 'circle'); assert.ok(open.worst.missing && open.where.includes('right'), open.where); assert.ok(Math.abs(pathLength(hand('line')) - 440) < 1);
});

// Drives the keyboard pen with key presses only: aim at a point a little further along the path, pivot on the spot at sharp corners.
function drive(id, path, seed) {
  const pen = makePen(id, seed), k = { x: pen.x - path[0][0], y: pen.y - path[0][1] }, way = path.map(([x, y]) => [x + k.x, y + k.y]); let j = 1;
  for (let t = 0; t < 6000 && j < way.length; t++) { while (j < way.length && Math.hypot(way[j][0] - pen.x, way[j][1] - pen.y) < 9) j++; if (j >= way.length) break; const to = way[j], d = Math.atan2(to[1] - pen.y, to[0] - pen.x) - pen.a, e = Math.atan2(Math.sin(d), Math.cos(d)); movePen(pen, { up: Math.abs(e) < 0.5, left: e < -0.09, right: e > 0.09 }, 1 / 60); }
  return pen.ink;
}
test('keyboard pen: every shape can be drawn well by steering, but not by leaning on the keys', () => {
  const from = { circle: 0.25, square: 0.75, egg: 0.5, star: 0.8, heart: 0.5 }, out = {};
  for (const id of ORDER) { const S = SHAPES[id], f = resample(S.forms[id === 'spiral' ? 8 : 0], 200).map((q, _, l) => { const z = 190 / Math.max(...l.flat().map(Math.abs)); return [q[0] * z, q[1] * z]; }), all = Array.from({ length: 6 }, (_, i) => { let p = f; if (S.closed) { const c = Math.floor(from[id] * 199); p = [...f.slice(c, -1), ...f.slice(0, c + 1)]; } return score(drive(id, p, i), id); }); out[id] = Math.round(avg(all)); assert.ok(out[id] >= 80, `${id} ${all}`); }
  const lazy = Array.from({ length: 20 }, (_, i) => { const pen = makePen('circle', i); let v = 0; for (let t = 0; t < 400; t++) { movePen(pen, { up: true, left: true }, 1 / 60); if (t > 150 && t % 10 === 0) v = Math.max(v, score(pen.ink, 'circle')); } return v; });
  console.log(JSON.stringify(out), 'holding two keys:', Math.round(avg(lazy))); assert.ok(avg(lazy) < 85);
});
test('words fit their boxes and every band speaks', () => {
  for (const t of ALL_SAID) assert.ok(t.length <= 90, `${t.length} ${t}`); const r = rng(1); for (const id of ORDER) for (const s of [99, 88, 75, 50, 10]) assert.ok(remark(id, s, r)); assert.deepEqual([100, 90, 75, 50, 5].map(band), [0, 1, 2, 3, 4]); assert.equal(mean([]), 0); assert.equal(new Set([95, 85, 70, 50, 5].map((m) => title(m)[0])).size, 5);
});
