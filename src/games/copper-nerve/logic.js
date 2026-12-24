import { rng } from '../../shared/rng.js';
export const SIZE = 720, WIRES = 3, WIRE = 6, RIM = 7, GAP = 2, HOME = 58, PENALTY = 1, GRACE = 0.5, KEY_SPEED = 150;
const FAST = 750, SCRAPE = 7;
// `cells` sets the length, `bend` how wavy it is, `ring` the hole's radius, `length` keeps games comparable.
export const LEVELS = [
  { cells: 8, bend: 24, ring: 38, length: [930, 1000] }, { cells: 12, bend: 26, ring: 33, length: [1360, 1450] }, { cells: 17, bend: 28, ring: 29, length: [1930, 2050] },
];
export const clearance = (level) => level.ring - WIRE;
const COLS = 5, ROWS = 4, cellX = (c) => 96 + c * 132, cellY = (r) => 138 + r * 132; // any lower and the handle would leave the board

// A random walk over a grid that never revisits a cell, from the left column to the right one.
// Its first and last steps are level, so the ends stay gentle.
function walk(r, length) {
  const seen = new Set(), out = [];
  const go = (c, row) => {
    const key = c * 9 + row; if (c < 0 || row < 0 || c >= COLS || row >= ROWS || seen.has(key) || COLS - 1 - c > length - out.length - 1) return false;
    seen.add(key); out.push([c, row]);
    if (out.length === length) { if (c === COLS - 1 && out.at(-2)[0] === c - 1) return true; } else if (out.length === 1) { if (go(c + 1, row)) return true; } else for (const [dc, dr] of r.shuffle([[1, 0], [0, 1], [0, -1], [-1, 0]])) if (go(c + dc, row + dr)) return true;
    seen.delete(key); out.pop(); return false;
  };
  return go(0, r.int(0, ROWS - 1)) ? out : null;
}
// A cubic B-spline through the walk: no kinks, because its curvature is continuous.
function spline(p) {
  const out = [];
  for (let i = 0; i < p.length - 3; i++) for (let k = 0; k < 24; k++) {
    const t = k / 24, a = (1 - t) ** 3 / 6, b = (3 * t ** 3 - 6 * t * t + 4) / 6, c = (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, d = t ** 3 / 6;
    out.push({ x: a * p[i].x + b * p[i + 1].x + c * p[i + 2].x + d * p[i + 3].x, y: a * p[i].y + b * p[i + 1].y + c * p[i + 2].y + d * p[i + 3].y });
  }
  return out;
}
function even(p) { // points exactly GAP apart, so an index is a distance along the wire
  const out = [p[0]]; let need = GAP;
  for (let i = 1; i < p.length; i++) {
    let a = p[i - 1], L = Math.hypot(p[i].x - a.x, p[i].y - a.y);
    while (L >= need) { a = { x: a.x + (p[i].x - a.x) * need / L, y: a.y + (p[i].y - a.y) * need / L }; out.push(a); L = Math.hypot(p[i].x - a.x, p[i].y - a.y); need = GAP; }
    need -= L;
  }
  return out;
}
export function tangent(w, i) {
  const a = w[Math.max(0, i - 2)], b = w[Math.min(w.length - 1, i + 2)], L = Math.hypot(b.x - a.x, b.y - a.y);
  return { x: (b.x - a.x) / L, y: (b.y - a.y) / L };
}
export function tightest(w) { // smallest bend radius
  let r = Infinity;
  for (let i = 8; i < w.length - 8; i += 2) { const a = tangent(w, i - 6), b = tangent(w, i + 6), turn = Math.abs(Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y)); if (turn > 1e-6) r = Math.min(r, 12 * GAP / turn); }
  return r;
}
export function closest(w) { // nearest approach between parts that are well apart along the wire
  let d = Infinity;
  for (let i = 0; i < w.length; i += 5) for (let j = i + 110; j < w.length; j += 5) d = Math.min(d, (w[i].x - w[j].x) ** 2 + (w[i].y - w[j].y) ** 2);
  return Math.sqrt(d);
}
export function makeWire(seed, i) {
  const r = rng(`${seed}:${i}`), v = LEVELS[i];
  for (let attempt = 0; attempt < 3000; attempt++) {
    const cells = walk(r, v.cells); if (!cells) continue;
    const mid = cells.map(([c, row]) => ({ x: cellX(c) + r.range(-1, 1) * v.bend, y: cellY(row) + r.range(-1, 1) * v.bend }));
    const y0 = mid[0].y, y1 = mid.at(-1).y, a = [-10, 20, 50].map((x) => ({ x, y: y0 })), b = [670, 700, 730].map((x) => ({ x, y: y1 }));
    const w = even(spline([...a, ...mid, ...b])), L = w.length * GAP;
    if (L < v.length[0] || L > v.length[1] || tightest(w) < clearance(v) + 6 || closest(w) < v.ring + RIM + clearance(v) + 14) continue;
    return { points: w, ring: v.ring, clear: clearance(v), attempt };
  }
  throw new Error('no wire found');
}
// The handle's middle, measured from the ring, and how far its end reaches below that.
export const GRIP = { x: 26, y: 104 }, GRIP_END = 50;
// Where a press takes hold: the distance from pointer to ring, which then never changes. Fingers must use the handle, or they would hide the ring.
export function hold(ring, p, touch) {
  const grip = Math.hypot(p.x - ring.x - GRIP.x, p.y - ring.y - GRIP.y), near = touch ? grip : Math.min(grip, Math.hypot(p.x - ring.x, p.y - ring.y));
  return near > (touch ? 90 : 150) ? null : { x: ring.x - p.x, y: ring.y - p.y };
}
export const makeRing = (wire) => ({ i: HOME / GAP, ...wire.points[HOME / GAP], side: 0, touching: false, grace: 0 });
export const finished = (ring, wire) => ring.i >= wire.points.length - 1 - HOME / GAP;
export const progress = (ring, wire) => Math.max(0, Math.min(1, (ring.i - HOME / GAP) / (wire.points.length - 1 - 2 * HOME / GAP)));
// Moves the ring towards a target in tiny steps. It can only slide along the wire, never hop to another part of it.
// Scraping along the copper uses up speed quickly, so it never pays.
// Returns the number of penalties earned in this time step.
export function advance(ring, wire, target, dt, speed = FAST) {
  const w = wire.points; let left = speed * dt, touched = false;
  while (left > 0) {
    const dx = target.x - ring.x, dy = target.y - ring.y, far = Math.hypot(dx, dy);
    if (far < 0.01) break;
    const go = Math.min(2, left, far); left -= go;
    let x = ring.x + dx / far * go, y = ring.y + dy / far * go, best = ring.i, low = Infinity;
    for (let k = Math.max(0, ring.i - 3); k <= Math.min(w.length - 1, ring.i + 3); k++) { const q = (w[k].x - x) ** 2 + (w[k].y - y) ** 2; if (q < low) { low = q; best = k; } }
    const t = tangent(w, best), side = t.x * (y - w[best].y) - t.y * (x - w[best].x), stop = Math.max(-wire.clear, Math.min(wire.clear, side));
    if (side !== stop) { touched = true; left -= go * SCRAPE; x += t.y * (side - stop); y -= t.x * (side - stop); }
    if (best <= 6 || best >= w.length - 7) { x = w[best].x - t.y * stop; y = w[best].y + t.x * stop; } // cannot slide off an end
    ring.x = x; ring.y = y; ring.i = best; ring.side = stop;
  }
  ring.touching = touched || (ring.touching && Math.abs(ring.side) > wire.clear - 0.5);
  ring.grace = Math.max(0, ring.grace - dt);
  if (ring.touching && ring.grace === 0) { ring.grace = GRACE; return 1; }
  return 0;
}
export const total = (runs) => Math.round(runs.reduce((s, r) => s + r.time + r.touches * PENALTY, 0) * 10) / 10;
export const seconds = (n) => `${n.toFixed(1)} s`;
