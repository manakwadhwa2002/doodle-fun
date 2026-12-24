import { rng } from '../../shared/rng.js';
export const N = 6, SHEETS = 5;
const EPS = 1e-9;
// A fold is a line nx*x + ny*y = d (unit normal); paper on the positive side is lifted over to the other side.
export const signed = (f, p) => f.nx * p.x + f.ny * p.y - f.d;
export const reflect = (f, p) => { const s = 2 * signed(f, p); return { x: p.x - s * f.nx, y: p.y - s * f.ny }; };
const S = Math.SQRT1_2;
export const straight = (axis, at, dir) => ({ nx: axis === 'x' ? dir : 0, ny: axis === 'y' ? dir : 0, d: at * dir, diagonal: false });
// kind 'down': the line x - y = k. kind 'up': the line x + y = k.
export const diagonal = (kind, k, dir) => ({ nx: S * dir, ny: (kind === 'up' ? S : -S) * dir, d: k * S * dir, diagonal: true });

// Affine maps are [a, b, c, d, e, f] as in canvas: x' = ax + cy + e, y' = bx + dy + f.
export const apply = (m, p) => ({ x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] });
function reflected(f, m) {
  const { nx, ny, d } = f, r = [1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * d * nx, 2 * d * ny];
  return [r[0] * m[0] + r[2] * m[1], r[1] * m[0] + r[3] * m[1], r[0] * m[2] + r[2] * m[3], r[1] * m[2] + r[3] * m[3], r[0] * m[4] + r[2] * m[5] + r[4], r[1] * m[4] + r[3] * m[5] + r[5]];
}
export function unapply(m, p) {
  const k = m[0] * m[3] - m[1] * m[2], x = p.x - m[4], y = p.y - m[5];
  return { x: (m[3] * x - m[2] * y) / k, y: (m[0] * y - m[1] * x) / k };
}
function clip(poly, f, sign) { // keeps the part with sign * signed >= 0
  const out = [];
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const s = sign * signed(f, poly[j]), e = sign * signed(f, poly[i]);
    if ((s > EPS && e < -EPS) || (s < -EPS && e > EPS)) { const t = s / (s - e); out.push({ x: poly[j].x + (poly[i].x - poly[j].x) * t, y: poly[j].y + (poly[i].y - poly[j].y) * t }); }
    if (e >= -EPS) out.push(poly[i]);
  }
  return out;
}
export function area(p) { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j].x * p[i].y - p[i].x * p[j].y; return Math.abs(a / 2); }
export const flat = () => [{ poly: [{ x: 0, y: 0 }, { x: N, y: 0 }, { x: N, y: N }, { x: 0, y: N }], m: [1, 0, 0, 1, 0, 0] }];
// Layers run bottom to top; `poly` is where the layer lies now, `m` maps the flat sheet onto it.
export function split(layers, f) {
  const cut = (sign) => layers.map((l) => ({ poly: clip(l.poly, f, sign), m: l.m })).filter((l) => l.poly.length > 2 && area(l.poly) > 1e-6);
  return { stay: cut(-1), lift: cut(1) };
}
export const flip = (lift, f) => lift.map((l) => ({ poly: l.poly.map((p) => reflect(f, p)), m: reflected(f, l.m) })).reverse();
export function foldLayers(folds) { return folds.reduce((ls, f) => { const { stay, lift } = split(ls, f); return [...stay, ...flip(lift, f)]; }, flat()); }

function edgeGap(poly, p) { // signed distance to the nearest edge of a convex polygon: positive inside
  let best = Infinity, turn = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) turn += poly[j].x * poly[i].y - poly[i].x * poly[j].y;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[j], b = poly[i], L = Math.hypot(b.x - a.x, b.y - a.y); if (L > EPS) best = Math.min(best, Math.sign(turn) * ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / L); }
  return best;
}
export const cellOf = (p) => Math.floor(p.y) * N + Math.floor(p.x);
export const centre = (c) => ({ x: (c % N) + 0.5, y: Math.floor(c / N) + 0.5 });
export const holesOf = (layers, punch) => layers.filter((l) => edgeGap(l.poly, punch) > 0).map((l) => cellOf(unapply(l.m, punch))).sort((a, b) => a - b);
// Independent of the layers: carries one point of the flat sheet through every fold.
export const refold = (folds, p) => folds.reduce((q, f) => (signed(f, q) > 0 ? reflect(f, q) : q), p);
// True if the punch would clip an edge or a crease of any layer.
export const clips = (layers, punch) => layers.some((l) => Math.abs(edgeGap(l.poly, punch)) < 0.45 );

const PLAN = [['s'], ['d'], ['s', 's'], ['s', 'd'], ['s', 's', 'd']], LEAST = [2, 2, 3, 3, 5];
function randomFold(r, type) {
  if (type === 's') return straight(r.pick(['x', 'y']), r.int(1, N - 1), r.pick([1, -1]));
  const kind = r.pick(['up', 'down']);
  return diagonal(kind, kind === 'up' ? r.int(3, 9) : r.int(-3, 3), r.pick([1, -1]));
}
export function makeSheet(seed, i) {
  for (let tries = 0; ; tries++) {
    const r = rng(`${seed}:${i}:${tries}`), folds = []; let layers = flat(), ok = true;
    for (const type of r.shuffle(PLAN[i])) {
      const f = randomFold(r, type), { stay, lift } = split(layers, f), up = flip(lift, f);
      const moved = lift.reduce((a, l) => a + area(l.poly), 0), kept = stay.reduce((a, l) => a + area(l.poly), 0);
      ok = moved > 2 && kept > 2 && up.every((l) => l.poly.every((p) => p.x > -EPS && p.y > -EPS && p.x < N + EPS && p.y < N + EPS));
      if (!ok) break;
      folds.push(f); layers = [...stay, ...up];
    }
    if (!ok) continue;
    const spots = Array.from({ length: N * N }, (_, c) => centre(c)).filter((p) => !clips(layers, p) && holesOf(layers, p).length >= LEAST[i]);
    if (!spots.length) continue;
    const punch = r.pick(spots);
    return { folds, punch, holes: holesOf(layers, punch) };
  }
}
// Saved progress is the list of marked squares for each sheet opened. Anything odd starts afresh.
export const restore = (data) => (Array.isArray(data) && data.length <= SHEETS && data.every((m) => Array.isArray(m) && m.length && new Set(m).size === m.length && m.every((c) => Number.isInteger(c) && c >= 0 && c < N * N)) ? data.map((m) => m.slice()) : []);
const spot = (p) => { // a point on the edge of the sheet, in words
  const x = Math.round(p.x), y = Math.round(p.y), v = y === 0 ? 'top' : y === N ? 'bottom' : '', h = x === 0 ? 'left' : x === N ? 'right' : '';
  return v && h ? `the ${v} ${h} corner` : v ? `the ${v} edge ${x} from the left` : `the ${h} edge ${y} from the top`;
};
export function foldText(f) {
  const v = f.ny > 0 ? 'bottom' : 'top', h = f.nx > 0 ? 'right' : 'left', d = Math.abs(f.d);
  if (!f.diagonal) return f.nx ? `Fold the ${h} side over the upright line ${d} squares from the left` : `Fold the ${v} over the level line ${d} squares from the top`;
  const ends = split(flat(), f).lift[0].poly.filter((p) => Math.abs(signed(f, p)) < 1e-6);
  return `Fold the ${v} ${h} corner over the line from ${spot(ends[0])} to ${spot(ends.at(-1))}`;
}
export function score(holes, marks) {
  const right = marks.filter((c) => holes.includes(c)).length, extra = marks.length - right;
  return { right, extra, missed: holes.length - right, points: Math.max(0, Math.round(100 * (right - extra) / holes.length)) };
}
