import { rng } from '../../shared/rng.js';
export const W = 720, H = 640, ROUNDS = 5, MAX_GUESS = 300, START_GUESS = 50, GAP = 2, MIN_R = 9.2;
export const TRAY = { x: 40, y: 40, w: 640, h: 504 };
export const KINDS = ['marble', 'bean', 'ladybird', 'button', 'berry'];
const PLAN = [
  { lo: 12, hi: 24, open: 1.3, fill: [0.09, 0.15], layout: 'scatter' },
  { lo: 28, hi: 48, open: 1.4, fill: [0.13, 0.2], layout: 'clumps' },
  { lo: 55, hi: 85, open: 1.5, fill: [0.18, 0.25], layout: 'ring' },
  { lo: 90, hi: 135, open: 1.7, fill: [0.27, 0.34], layout: 'mixed' },
  { lo: 150, hi: 210, open: 1.9, fill: [0.27, 0.34], layout: 'slope' },
];

export function score(guess, count) { return Math.max(0, Math.round(100 - 200 * Math.abs(guess - count) / count)); }
// Average signed error in percent: negative means guessing low.
export function lean(rounds) { return Math.round(rounds.reduce((s, r) => s + (r.guess - r.count) / r.count, 0) / rounds.length * 100); }

// Chance (0-1) of keeping an object at a point, which gives each layout its shape.
function density(layout, r) {
  const { x, y, w, h } = TRAY;
  if (layout === 'clumps') {
    const spots = Array.from({ length: r.int(3, 4) }, (_, k) => ({ x: x + w * ((k % 2 ? 0.72 : 0.28) + r.range(-0.09, 0.09)), y: y + h * ((k < 2 ? 0.28 : 0.72) + r.range(-0.08, 0.08)) }));
    return (px, py) => Math.max(...spots.map((s) => Math.exp(-(((px - s.x) ** 2 + (py - s.y) ** 2) / 7000))));
  }
  if (layout === 'ring') {
    const cx = x + w * r.range(0.45, 0.55), cy = y + h * r.range(0.45, 0.55);
    return (px, py) => (Math.hypot((px - cx) / w, (py - cy) / h) < 0.23 ? 0 : 1);
  }
  if (layout === 'slope') {
    const flip = r() < 0.5;
    return (px) => { const t = (px - x) / w; return (flip ? 1 - t : t) ** 1.8 + 0.03; };
  }
  return () => 1;
}
function place(count, layout, base, r) {
  const keep = density(layout, r), items = [];
  const sizes = Array.from({ length: count }, () => Math.max(MIN_R, base * (layout === 'mixed' ? r.pick([0.68, 0.8, 1.25, 1.5]) : r.range(0.94, 1.06)))).sort((a, b) => b - a);
  for (const size of sizes) {
    let ok = false;
    for (let tries = 0; tries < 900 && !ok; tries++) {
      const px = r.range(TRAY.x + size + 4, TRAY.x + TRAY.w - size - 4), py = r.range(TRAY.y + size + 4, TRAY.y + TRAY.h - size - 4);
      if (r() > keep(px, py)) continue;
      ok = items.every((o) => Math.hypot(o.x - px, o.y - py) >= o.r + size + GAP);
      if (ok) items.push({ x: px, y: py, r: size, look: r.int(0, 23) });
    }
    if (!ok) return null;
  }
  return items;
}
export function makeRound(seed, i) {
  const p = PLAN[i], r = rng(`${seed}:${i}`), kind = rng(`${seed}:kinds`).shuffle(KINDS)[i];
  const count = r.int(p.lo, p.hi);
  let base = Math.min(44, Math.sqrt(r.range(...p.fill) * TRAY.w * TRAY.h / (count * Math.PI))), items;
  if (p.layout === 'mixed') base *= 0.9;
  // If a layout is too tight, make the objects slightly smaller and lay it out again.
  while (!(items = place(count, p.layout, base, r))) base *= 0.95;
  return { kind, count, open: p.open, items };
}
// Saved progress, or a fresh start if it is missing or damaged. `seen`: the lid of the current tray was already opened.
export function resume(kept) {
  const g = kept?.guesses, ok = Array.isArray(g) && g.length <= ROUNDS && g.every((v) => Number.isInteger(v) && v >= 1 && v <= MAX_GUESS);
  return ok ? { guesses: [...g], seen: kept.seen === true && g.length < ROUNDS } : { guesses: [], seen: false };
}
