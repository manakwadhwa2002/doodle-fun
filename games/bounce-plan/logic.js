import { rng } from '../../shared/rng.js';
export const SIZE = 720, EDGE = 44, BALL = 14, BELL = 27, TABLES = 3, TRIES = 3, DT = 1 / 120;
const SPEED = 1150, DRAG = 215, RAIL = 0.92, WOOD = 0.88, LO = EDGE + BALL, HI = SIZE - EDGE - BALL, MAX_STEPS = 900;
// `bounces` limits how many bounces the known answer needs before its last bell; `window` is its least width in tenths of a degree.
// `share` is the most aims, as a fraction of all, that may ring everything.
const LEVELS = [{ bells: 3, blocks: 2, wood: 0, window: 20, bounces: 2, share: 0.05 }, { bells: 4, blocks: 3, wood: 1, window: 14, bounces: 3, share: 0.04 }, { bells: 5, blocks: 4, wood: 1, window: 9, bounces: 5, share: 0.03 }];
const milli = (v) => Math.round(v * 1000) / 1000;

// Aim is a whole number of tenths of a degree, so every device rolls exactly the same shot.
export const aimAt = (dx, dy) => ((Math.round(Math.atan2(dy, dx) * 1800 / Math.PI) % 3600) + 3600) % 3600;
export const direction = (aim) => ({ x: Math.cos(aim * Math.PI / 1800), y: Math.sin(aim * Math.PI / 1800) });

// Rolls one shot in fixed steps. With `trace` it also returns every position and what the ball touched.
export function roll(table, aim, trace = false) {
  const { start, blocks, bells } = table, d = direction(aim), rung = [], path = [], hits = [];
  let x = start.x, y = start.y, vx = Math.round(d.x * 1e6) / 1e6 * SPEED, vy = Math.round(d.y * 1e6) / 1e6 * SPEED, open = bells.length;
  const done = new Array(bells.length).fill(false);
  if (trace) path.push({ x, y });
  let n = 0;
  for (; n < MAX_STEPS; n++) {
    const v = Math.sqrt(vx * vx + vy * vy);
    if (v < 12) break;
    const k = (v - DRAG * DT) / v; vx *= k; vy *= k; x += vx * DT; y += vy * DT;
    let hit = null;
    if (x < LO) { x = 2 * LO - x; vx = -vx * RAIL; hit = 'rail'; } else if (x > HI) { x = 2 * HI - x; vx = -vx * RAIL; hit = 'rail'; }
    if (y < LO) { y = 2 * LO - y; vy = -vy * RAIL; hit = 'rail'; } else if (y > HI) { y = 2 * HI - y; vy = -vy * RAIL; hit = 'rail'; }
    for (const b of blocks) {
      const dx = x - b.x, dy = y - b.y;
      if (dx * dx + dy * dy > b.reach) continue;
      const lx = dx * b.c + dy * b.s, ly = dy * b.c - dx * b.s;
      const qx = lx - Math.max(-b.w, Math.min(b.w, lx)), qy = ly - Math.max(-b.h, Math.min(b.h, ly)), gap = qx * qx + qy * qy;
      if (gap >= BALL * BALL || gap === 0) continue;
      const g = Math.sqrt(gap), nx = (qx * b.c - qy * b.s) / g, ny = (qx * b.s + qy * b.c) / g, vn = vx * nx + vy * ny;
      x += nx * (BALL - g); y += ny * (BALL - g);
      if (vn < 0) { vx -= (1 + WOOD) * vn * nx; vy -= (1 + WOOD) * vn * ny; hit = 'block'; }
    }
    if (trace) { path.push({ x, y }); if (hit) hits.push({ n: n + 1, kind: hit, v }); }
    for (let i = 0; i < bells.length; i++) if (!done[i]) {
      const dx = x - bells[i].x, dy = y - bells[i].y;
      if (dx * dx + dy * dy < (BELL + 5) * (BELL + 5)) { done[i] = true; rung.push({ i, n: n + 1 }); open--; }
    }
    if (!open && bells.length && !trace) break;
  }
  return { rung, count: rung.length, path, hits, steps: n };
}

export function blockGap(b, p) { // distance from a point to the face of a block
  const dx = p.x - b.x, dy = p.y - b.y, lx = dx * b.c + dy * b.s, ly = dy * b.c - dx * b.s;
  return Math.hypot(Math.max(0, Math.abs(lx) - b.w), Math.max(0, Math.abs(ly) - b.h));
}
function placeBlocks(r, count, start) {
  const out = [];
  for (let tries = 0; out.length < count && tries < 80; tries++) {
    const a = r.range(-1.2, 1.2), w = r.range(36, 74), h = r.range(17, 26), R = Math.hypot(w, h);
    const b = { x: milli(r.range(EDGE + R + 36, SIZE - EDGE - R - 36)), y: milli(r.range(EDGE + R + 36, 560 - R)), w: milli(w), h: milli(h), a: milli(a), R };
    if (Math.hypot(b.x - start.x, b.y - start.y) < R + 90 || out.some((o) => Math.hypot(o.x - b.x, o.y - b.y) < o.R + R + 36)) continue;
    b.c = milli(Math.cos(b.a)); b.s = milli(Math.sin(b.a)); b.reach = (R + BALL + 1) ** 2;
    out.push(b);
  }
  return out;
}
// Hangs bells along one traced shot, all after its first bounce and well apart.
function placeBells(r, count, shot, blocks, start, bounces) {
  const from = shot.hits[0].n + 4, to = shot.hits[bounces]?.n ?? shot.path.length - 30, out = [];
  for (let k = 0; k < count; k++) for (let t = 0; t < 14; t++) {
    const p = shot.path[Math.floor(from + (to - from) * (k + r()) / count)], q = { x: milli(p.x + r.range(-9, 9)), y: milli(p.y + r.range(-9, 9)) };
    if (Math.min(q.x, q.y) < EDGE + 38 || Math.max(q.x, q.y) > SIZE - EDGE - 38 || Math.hypot(q.x - start.x, q.y - start.y) < 110) continue;
    if (blocks.some((b) => blockGap(b, q) < BELL + 10) || out.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 100)) continue;
    out.push(q); break;
  }
  return out.length === count ? out : null;
}
// Every aim at half-degree steps: how many ring everything, and how wide is the gap around the known answer?
export function survey(table, aim) {
  let all = 0, sum = 0;
  for (let a = 0; a < 3600; a += 5) { const c = roll(table, a).count; sum += c; if (c === table.bells.length) all++; }
  return { share: all / 720, mean: sum / 720 / table.bells.length, ...windowAt(table, aim) };
}
function tooEasy(table, cap) {
  let all = 0;
  for (let a = 0; a < 3600 && all <= cap * 720; a += 5) if (roll(table, a).count === table.bells.length) all++;
  return all > cap * 720;
}
export function windowAt(table, aim, cap = 60) {
  const good = (a) => roll(table, (a + 3600) % 3600).count === table.bells.length;
  if (!good(aim)) return { width: 0, centre: aim };
  let lo = aim, hi = aim;
  while (aim - lo < cap && good(lo - 1)) lo--;
  while (hi - aim < cap && good(hi + 1)) hi++;
  return { width: hi - lo + 1, centre: (Math.round((lo + hi) / 2) + 3600) % 3600 };
}
export function makeTable(seed, i) {
  const r = rng(`${seed}:${i}`), level = LEVELS[i];
  for (let attempt = 0; attempt < 4000; attempt++) {
    const start = { x: Math.round(r.range(190, 530)), y: 612 }, blocks = placeBlocks(r, level.blocks, start);
    if (blocks.length < level.blocks) continue;
    for (let k = 0; k < 12; k++) {
      const aim = r.int(1900, 3500), shot = roll({ start, blocks, bells: [] }, aim, true);
      if (shot.hits.length < 3 || shot.hits.slice(0, level.bounces).filter((h) => h.kind === 'block').length < level.wood) continue;
      const bells = placeBells(r, level.bells, shot, blocks, start, level.bounces);
      if (!bells) continue;
      const table = { start, blocks, bells }, w = windowAt(table, aim);
      if (w.width < level.window || w.width > 60) continue;
      const best = roll(table, w.centre, true);
      if (best.rung[0].n <= best.hits[0].n) continue; // the first bell must need a bounce
      if (tooEasy(table, level.share)) continue;
      return { ...table, answer: w.centre, attempt };
    }
  }
  throw new Error('no table found');
}
export const points = (rung, total, tryNo) => rung * 10 + (rung === total ? (TRIES - tryNo) * 10 : 0);
// Rebuilds a saved day from the aims alone: one list per table. Returns null if the data is damaged.
export function replay(seed, shots) {
  if (!Array.isArray(shots) || shots.length > TABLES) return null;
  const out = [];
  for (const [i, aims] of shots.entries()) {
    if (!Array.isArray(aims) || !aims.length || aims.length > TRIES || (i && !out[i - 1].done)) return null;
    const table = makeTable(seed, i), all = table.bells.length; let best = { score: -1, rung: 0, all }, done = false;
    for (const [k, aim] of aims.entries()) {
      if (done || !Number.isInteger(aim) || aim < 0 || aim > 3599) return null;
      const rung = roll(table, aim).count, score = points(rung, all, k + 1);
      if (score > best.score) best = { score, rung, all };
      done = rung === all || k + 1 === TRIES;
    }
    out.push({ aims: [...aims], best, done });
  }
  return out;
}
export const MAX_SCORE = LEVELS.reduce((s, l) => s + l.bells * 10 + (TRIES - 1) * 10, 0);
