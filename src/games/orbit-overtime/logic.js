import { STOPS, REPAIRS } from './stops.js';
import { rng } from '../../shared/rng.js';
export { STOPS, REPAIRS };
// World heights are in pixels of a 720-wide scene; each stop is one STEP apart and has its true altitude.
export const STEP = 430, FIRST = 90, SHIFT = 420, THIN = 3000, BOTTLES = [10.5, 13.5, 17.5, 21.5], BOTTLE_AIR = 14, STEADY = 135, SPRINT = 320;
export const yOf = (i) => FIRST + i * STEP, TOP = yOf(STOPS.length - 1);
export function altitudeAt(y) {
  if (y <= FIRST) return Math.max(0, y / FIRST) * STOPS[0].alt; const u = Math.min(STOPS.length - 1, (y - FIRST) / STEP), i = Math.min(STOPS.length - 2, Math.floor(u)), a = STOPS[i].alt, b = STOPS[i + 1].alt;
  return a * (b / a) ** (u - i);
}
export function heightOf(alt) { let i = STOPS.findIndex((s) => s.alt >= alt); if (i <= 0) return FIRST * Math.min(1, alt / STOPS[0].alt); const a = STOPS[i - 1].alt; return FIRST + (i - 1 + Math.log(alt / a) / Math.log(STOPS[i].alt / a)) * STEP; }

// US Standard Atmosphere 1976. Below 86 km the layers are computed; above that, interpolated from its table.
const BASE = [[0, 288.15, -6.5], [11, 216.65, 0], [20, 216.65, 1], [32, 228.65, 2.8], [47, 270.65, 0], [51, 270.65, -2.8], [71, 214.65, -2]], K = 34.1632;
const HIGH = [[86, 186.87, 0.3734], [100, 195.08, 3.2012e-2], [110, 240, 7.1493e-3], [120, 360, 2.5366e-3], [150, 634.39, 4.5422e-4], [200, 854.56, 8.4736e-5], [250, 941.33, 2.4762e-5], [300, 976.01, 8.7704e-6], [400, 995.83, 1.4518e-6], [500, 999.24, 3.0235e-7]];
export function air(alt) { // metres in; { c: Celsius, pa: pascals } out
  const z = alt / 1000;
  if (z >= 86) { let i = HIGH.findIndex((h) => h[0] >= z); if (i < 0) i = HIGH.length - 1; if (i === 0) i = 1; const [a, ta, pa] = HIGH[i - 1], [b, tb, pb] = HIGH[i], u = Math.min(1, (z - a) / (b - a)); return { c: ta + (tb - ta) * u - 273.15, pa: pa * (pb / pa) ** u }; }
  const h = 6356.766 * z / (6356.766 + z); let p = 101325;
  for (let i = 0; i < BASE.length; i++) { const [hb, tb, l] = BASE[i], top = BASE[i + 1]?.[0] ?? 90, to = Math.min(h, top), t = tb + l * (to - hb); p *= l ? (tb / t) ** (K / l) : Math.exp(-K * (to - hb) / tb); if (h <= top) return { c: t - 273.15, pa: p }; }
}

const JOB_STOPS = STOPS.map((s, i) => (s.job ? i : -1)).filter((i) => i >= 0);
export const JOBS = JOB_STOPS.length, SIGHTS = STOPS.length;
export function create(seed) {
  return { r: rng(`orbit:${seed}`), mode: 'climb', y: 0, v: 0, t: 0, air: 100, near: -1, task: null, done: {}, passed: {}, seen: {}, bottles: {}, held: false, wait: 0, repairs: 0, x: 0, wy: 0, vx: 0, vy: 0, lit: 0, over: false, why: '', bumps: 0, grace: 0 };
}
const thin = (s) => s.mode !== 'climb' || altitudeAt(s.y) > THIN;
const use = (s, n) => { if (thin(s)) s.air = Math.max(0, s.air - n); };
function begin(s, job) {
  const [kind, need] = job, r = s.r;
  s.task = { kind, need, got: 0, errors: 0, t: 0, prog: 0, gauge: 0, off: 0, aim: 0, phase: r.range(0, 6), phase2: r.range(0, 6), zone: r.range(-0.55, 0.55), speed: 1.9, mark: 0, cool: 0 };
}
export const ZONE = 0.24, GREEN = [0.6, 0.9], PATIENCE = 5, LEVEL = 44, LEVEL_TIME = 3.4;
export const taskPay = (k) => (k.got < k.need ? 25 : Math.max(40, 100 - 15 * k.errors)); // 25: signed off as "it will do"
// One step of a job. input.tap is true on the frame Work was pressed; input.hold while it is down.
function work(s, dt, input, ev) {
  const k = s.task; k.t += dt; k.cool = Math.max(0, k.cool - dt); use(s, dt * 0.35);
  const hit = () => { k.got++; ev.push({ type: 'hit', left: k.need - k.got }); }, miss = (why) => { k.errors++; use(s, 3); ev.push({ type: 'miss', why }); };
  if (k.kind === 'swing') { k.phase += dt * k.speed; k.mark = Math.sin(k.phase); if (input.tap && !k.cool) { k.cool = 0.25; if (Math.abs(k.mark - k.zone) <= ZONE) { hit(); k.speed += 0.45; k.zone = s.r.range(-0.6, 0.6); } else miss('swing'); } }
  if (k.kind === 'press') {
    if (input.hold && !k.cool) { k.gauge += dt * (0.3 + k.gauge * 0.75); if (k.gauge >= 1) { k.gauge = 0; k.cool = 0.7; miss('over'); } } else if (k.gauge > 0 && !input.hold) { if (k.gauge >= GREEN[0] && k.gauge <= GREEN[1]) { hit(); k.cool = 0.3; } else if (k.gauge > 0.12) { miss('early'); k.cool = 0.3; } k.gauge = 0; }
  }
  if (k.kind === 'level') {
    k.aim = 92 * Math.sin(k.phase + k.t * 0.85) + 38 * Math.sin(k.phase2 + k.t * 1.7);
    if (input.at !== null && input.at !== undefined) k.off += Math.max(-260 * dt, Math.min(260 * dt, input.at - k.off)); else k.off += (input.move || 0) * 200 * dt; k.off = Math.max(-150, Math.min(150, k.off));
    k.prog = Math.max(0, k.prog + (Math.abs(k.aim - k.off) <= LEVEL ? dt / LEVEL_TIME : -dt * 0.08)); if (k.t > 9 && Math.floor((k.t - 9) / 4) + 1 > k.errors) { k.errors++; } if (k.prog >= 1) hit();
  }
  return k.got >= k.need || k.errors >= PATIENCE;
}
// input: { move -1..1, fast, tap, hold, at (level jobs: height to hold), tx, ty (spacewalk thrust -1..1) }
export function step(s, dt, input = {}) {
  const ev = []; if (s.over) return ev; s.t += dt;
  if (s.t >= SHIFT && s.mode !== 'lit') { s.over = true; s.why = 'shift'; ev.push({ type: 'end' }); return ev; }
  if (s.mode === 'climb') climb(s, dt, input, ev); else if (s.mode === 'walk') walk(s, dt, input, ev); else { s.lit += dt; if (s.lit > 4.2) { s.over = true; s.why = 'fixed'; ev.push({ type: 'end' }); } }
  if (s.air <= 0 && !s.over && s.mode !== 'lit') { s.over = true; s.why = 'air'; ev.push({ type: 'end' }); }
  return ev;
}
function climb(s, dt, input, ev) {
  if (s.near >= 0 && s.task) { // at work
    if (work(s, dt, input, ev)) { const pay = taskPay(s.task); s.done[s.near] = pay; ev.push({ type: 'job', i: s.near, pay }); s.task = null; s.near = -1; s.wait = 0.45; s.y = Math.max(s.y, 1); } return;
  }
  if (s.near >= 0) { // stopped beside a job: work starts it, climbing on skips it
    s.wait = Math.max(0, s.wait - dt); if (input.tap) { begin(s, STOPS[s.near].job); s.task.cool = 0.3; ev.push({ type: 'start', i: s.near }); return; }
    if (!input.move) s.held = false; if (input.move && !s.held && !s.wait) { ev.push({ type: 'skip', i: s.near }); s.passed[s.near] = 1; s.near = -1; } else return;
  }
  s.wait = Math.max(0, s.wait - dt); const m = s.wait ? 0 : Math.max(-1, Math.min(1, input.move || 0)), want = m * (input.fast && m > 0 ? SPRINT : STEADY); s.v += (want - s.v) * Math.min(1, dt * 9); if (!m && Math.abs(s.v) < 2) s.v = 0;
  const from = s.y; s.y = Math.max(0, Math.min(TOP, s.y + s.v * dt)); const quick = s.v > STEADY * 1.35, moved = Math.abs(s.y - from); use(s, moved * (quick ? 0.017 : 0.0082));
  if (altitudeAt(from) <= THIN && altitudeAt(s.y) > THIN) ev.push({ type: 'thin' });
  STOPS.forEach((o, i) => { const y = yOf(i); if (Math.abs(s.y - y) < 150 && !s.seen[i] && !quick && s.y > 40) { s.seen[i] = 1; ev.push({ type: 'sight', i }); } if (o.job && s.v > 0 && from < y && s.y >= y && !s.done[i] && !s.passed[i]) { s.y = y; s.v = 0; s.near = i; s.held = true; s.wait = 0.5; ev.push({ type: 'arrive', i }); } });
  BOTTLES.forEach((b) => { if (!s.bottles[b] && !quick && Math.abs(s.y - yOf(b)) < 60) { s.bottles[b] = 1; s.air = Math.min(100, s.air + BOTTLE_AIR); ev.push({ type: 'bottle' }); } });
  if (s.y >= TOP) { s.mode = 'walk'; s.x = 360; s.wy = 560; s.vx = 0; s.vy = -20; s.near = -1; ev.push({ type: 'walk' }); }
}
export const GRAB = 50, GENTLE = 120;
function walk(s, dt, input, ev) {
  use(s, dt * 0.45); const target = REPAIRS[s.repairs];
  if (s.task) { if (work(s, dt, input, ev)) { const pay = taskPay(s.task) + 50; s.done[`r${s.repairs}`] = pay; s.repairs++; s.task = null; s.grace = 0.6; ev.push({ type: 'repair', i: s.repairs - 1, pay }); if (s.repairs === REPAIRS.length) { s.mode = 'lit'; ev.push({ type: 'lit' }); } } return; }
  s.grace = Math.max(0, s.grace - dt); const len = Math.max(1, Math.hypot(input.tx || 0, input.ty || 0)), ax = (input.tx || 0) / len, ay = (input.ty || 0) / len;
  if (ax || ay) { s.vx += ax * 210 * dt; s.vy += ay * 210 * dt; use(s, dt * 0.7); } if (input.hold && !s.grace) { const f = Math.exp(-dt * 3.2); s.vx *= f; s.vy *= f; use(s, dt * 0.5); }
  const sp = Math.hypot(s.vx, s.vy); if (sp > 240) { s.vx *= 240 / sp; s.vy *= 240 / sp; } s.x += s.vx * dt; s.wy += s.vy * dt;
  // The tether turns you round at the edge.
  for (const [k, v, lo, hi] of [['x', 'vx', 50, 670], ['wy', 'vy', 130, 640]]) if (s[k] < lo || s[k] > hi) { s[k] = Math.max(lo, Math.min(hi, s[k])); s[v] *= -0.45; }
  const dx = target.x - s.x, dy = target.y - s.wy, d = Math.hypot(dx, dy);
  if (d < GRAB) { if (Math.hypot(s.vx, s.vy) <= GENTLE) { s.x = target.x; s.wy = target.y; s.vx = s.vy = 0; begin(s, target.job); s.task.cool = 0.4; ev.push({ type: 'grab', i: s.repairs }); } else { const n = d || 1; s.vx = -dx / n * 130; s.vy = -dy / n * 130; s.x -= dx / n * (GRAB - d + 2); s.wy -= dy / n * (GRAB - d + 2); s.bumps++; use(s, 3); ev.push({ type: 'bump' }); } }
}
export function score(s) {
  const jobs = JOB_STOPS.filter((i) => s.done[i]).length, jobPay = JOB_STOPS.reduce((n, i) => n + (s.done[i] || 0), 0), notes = Object.keys(s.seen).length, repairPay = REPAIRS.reduce((n, _, i) => n + (s.done[`r${i}`] || 0), 0), spare = s.why === 'fixed' ? Math.round(s.air) * 3 : 0;
  return { jobs, jobPay, notes, notePay: notes * 10, repairs: s.repairs, repairPay, spare, total: jobPay + notes * 10 + repairPay + spare };
}
export const RANKS = [[1550, 'Employee of the month', 'It was a quiet month.'], [1250, 'Meets expectations', 'They have now been raised.'], [900, 'Shows promise', 'They would like it in writing.'], [500, 'Under review', 'The review is on a ladder.'], [0, 'Sent home with a leaflet', 'The leaflet is about ladders.']];
export const rank = (n) => RANKS.find((r) => n >= r[0]);
export const clockText = (s) => { const n = Math.max(0, Math.ceil(SHIFT - s.t)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
export const altText = (m) => (m < 9.95 ? `${m.toFixed(1)} m` : m < 9999.5 ? `${Math.round(m).toLocaleString('en')} m` : `${(m / 1000).toFixed(m < 99950 ? 1 : 0)} km`);
export function pressureText(pa) { const h = pa / 100; if (h >= 10) return `${Math.round(h).toLocaleString('en')} hPa`; if (pa >= 10) return `${h.toFixed(h >= 1 ? 1 : 2)} hPa`; if (pa >= 0.01) return `${pa.toFixed(2)} Pa`; const u = pa * 1e6; return `${u >= 10 ? Math.round(u).toLocaleString('en') : u.toFixed(1)} µPa`; }
