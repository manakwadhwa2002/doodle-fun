import { rng } from '../../shared/rng.js';
export const SIZE = 720, ROUNDS = 5;
const MATERIALS = ['cheese', 'soap', 'walnut', 'jelly', 'marble'];

export function area(p) {
  let a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j].x * p[i].y - p[i].x * p[j].y;
  return a / 2;
}
export function centroid(p) {
  let x = 0, y = 0; const a = area(p) * 6;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const c = p[j].x * p[i].y - p[i].x * p[j].y; x += (p[j].x + p[i].x) * c; y += (p[j].y + p[i].y) * c;
  }
  return { x: x / a, y: y / a };
}
// The part of polygon p on the left of the line a->b. Its area is exact even for concave shapes.
export function clip(p, a, b) {
  const side = (q) => (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x), out = [];
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const s = side(p[j]), e = side(p[i]);
    if ((s < 0) !== (e < 0)) { const t = s / (s - e); out.push({ x: p[j].x + (p[i].x - p[j].x) * t, y: p[j].y + (p[i].y - p[j].y) * t }); }
    if (e >= 0) out.push(p[i]);
  }
  return out;
}
export function share(p, a, b) { // percentage on the left of the cut
  const c = clip(p, a, b);
  return c.length < 3 ? 0 : Math.abs(area(c) / area(p)) * 100;
}
export function score(pct) { return Math.max(0, Math.round(100 - 4 * Math.abs(50 - pct))); }

// Smooth closed blob around a centre: always a simple polygon, because radius depends only on angle.
export function makeRound(seed, i) {
  const r = rng(`${seed}:${i}`), waves = [2, 3, 4, 5].map((k) => ({ k, a: r.range(0.03, 0.05 + 0.035 * i) / (k * 0.45), p: r.range(0, 6.283) }));
  const sx = r.range(0.82, 1.12), sy = r.range(0.82, 1.12), rot = r.range(0, 6.283);
  let pts = [];
  for (let n = 0; n < 160; n++) {
    const t = (n / 160) * Math.PI * 2, rad = 1 + waves.reduce((s, w) => s + w.a * Math.cos(w.k * t + w.p), 0);
    const x = Math.cos(t) * rad * sx, y = Math.sin(t) * rad * sy;
    pts.push({ x: x * Math.cos(rot) - y * Math.sin(rot), y: x * Math.sin(rot) + y * Math.cos(rot) });
  }
  const far = Math.max(...pts.map((p) => Math.hypot(p.x, p.y)));
  pts = pts.map((p) => ({ x: SIZE / 2 + (p.x / far) * 250, y: SIZE / 2 + (p.y / far) * 250 }));
  // From round 3 a brass pin fixes one point of the cut. Any point has a halving line through it.
  let pin = null;
  if (i >= 2) {
    const c = centroid(pts), t = r.range(0, 6.283), d = r.range(35, 45 + i * 12);
    pin = { x: c.x + Math.cos(t) * d, y: c.y + Math.sin(t) * d };
  }
  return { pts, pin, material: MATERIALS[i % MATERIALS.length] };
}
// The best possible cut through a point, by bisection on the angle.
export function perfectCut(p, at) {
  const line = (t) => [at, { x: at.x + Math.cos(t), y: at.y + Math.sin(t) }], f = (t) => share(p, ...line(t)) - 50;
  let lo = 0, hi = Math.PI; const s = Math.sign(f(lo)) || 1;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m; }
  return line((lo + hi) / 2);
}
