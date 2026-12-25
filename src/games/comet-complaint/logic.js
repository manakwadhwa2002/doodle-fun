import { rng } from '../../shared/rng.js';
import { JOBS, KINDS, MATTER, GRIPES, OFFICER } from './jobs.js';
export const ROCK = 2500, G = 9.81, LIMITS = { size: [5, 400], speed: [11, 70], angle: [15, 90] };
// Crater scaling from Collins, Melosh and Marcus (2005), Meteoritics & Planetary Science 40, 817-840, equations 21 to 28 and 48. Metres, kg, seconds. The air is left out, and the small step down where equation 27 takes over at 3.2 km is levelled.
export function crater({ size, density, speed, angle, rock = ROCK }) {
  const v = speed * 1000, t = 1.161 * (density / rock) ** (1 / 3) * size ** 0.78 * v ** 0.44 * G ** -0.22 * Math.sin(angle * Math.PI / 180) ** (1 / 3), complex = t > 2560;
  const width = complex ? Math.max(3200, 1000 * 1.17 * (t / 1000) ** 1.13 / 3.2 ** 0.13) : 1.25 * t, rim = 0.07 * t ** 4 / width ** 3, deep = t / (2 * Math.SQRT2);
  const fill = 2.8 * 0.032 * width * (deep + rim) / deep; // loose rock that slides back in
  return { width, transient: t, complex, rim, depth: complex ? 400 * (width / 1000) ** 0.3 : deep + rim - fill, energy: Math.PI / 12 * density * size ** 3 * v * v };
}
export const sizeAt = (u) => { const m = LIMITS.size[0] * (LIMITS.size[1] / LIMITS.size[0]) ** u; return m < 20 ? Math.round(m * 2) / 2 : Math.round(m); }; // u 0..1, finer for small ones
// dials: { size, matter, speed, angle, aim } with aim in metres.
export function impact(job, dials) {
  const slope = Math.tan(Math.min(89.9, dials.angle) * Math.PI / 180), blocker = job.things.findIndex((t) => t.tall && t.x < dials.aim - 1 && (dials.aim - t.x) * slope < t.tall), x = blocker < 0 ? dials.aim : job.things[blocker].x;
  const c = crater({ size: dials.size, density: MATTER[dials.matter][1], speed: dials.speed, angle: dials.angle }), r = c.width / 2, state = job.things.map((t) => (Math.abs(t.x - x) <= r ? 2 : Math.abs(t.x - x) <= 2 * r ? 1 : 0));
  const lines = job.things.map((t, i) => ({ kind: t.kind, state: state[i], cost: KINDS[t.kind][1] * [0, 0.25, 1][state[i]] })), hole = 1.5 * (c.width / 1000) ** 2;
  return { ...c, x, blocker, state, lines, hole, bill: Math.round((lines.reduce((n, l) => n + l.cost, 0) + hole) * 10) / 10 };
}
export const metres = (n) => (n >= 10000 ? `${(n / 1000).toFixed(0)} km` : n >= 2000 ? `${(n / 1000).toFixed(2)} km` : `${Math.round(n)} m`);
export const plinks = (n) => `${n.toFixed(1)}m plinks`;
export function goals(job, r = null) {
  const g = job.goal, out = [], one = (i) => { const [name] = KINDS[job.things[i].kind]; return name; }, all = (list) => { const n = list.map(one); return n.length === 2 && n[0] === n[1] ? `both ${n[0].replace(/^an? /, '')}s` : n.join(' and '); };
  if (g.width) out.push({ text: `Crater ${g.width[0]} to ${g.width[1]} m wide`, ok: r && r.width >= g.width[0] && r.width <= g.width[1] });
  if (g.hit) out.push({ text: `Remove ${all(g.hit)}`, ok: r && g.hit.every((i) => r.state[i] === 2) });
  if (g.spare) out.push({ text: `Leave ${all(g.spare)} standing`, ok: r && g.spare.every((i) => r.state[i] < 2) });
  if (g.bill) out.push({ text: g.bill[0] ? `Bill of ${g.bill[0]} to ${g.bill[1]}m plinks` : `Bill under ${g.bill[1]}m plinks`, ok: r && r.bill >= g.bill[0] && r.bill <= g.bill[1] });
  return out.map((o) => ({ ...o, ok: !!o.ok }));
}
export const solved = (job, r) => goals(job, r).every((g) => g.ok);
// The forecast office is wrong by the same factor for a whole job, so one comet teaches you the correction.
export function bias(seed, job) { const r = rng(`${seed}:forecast:${job}`); return r() < 0.5 ? r.range(0.68, 0.88) : r.range(1.14, 1.42); }
export const round2 = (n) => { const k = 10 ** (Math.floor(Math.log10(n)) - 1); return Math.round(n / k) * k; };
export function paperwork(job, r, ok, seed) {
  const g = rng(`${seed}:${Math.round(r.x)}:${Math.round(r.width)}`), used = new Set(), said = r.lines.filter((l) => l.state && !used.has(l.kind) && used.add(l.kind)).sort((p, q) => q.state - p.state || q.cost - p.cost).map((l) => KINDS[l.kind][l.state === 2 ? 2 : 3]);
  const mood = ok ? 'good' : r.blocker >= 0 ? 'tall' : r.width > job.span * 0.8 ? 'huge' : said.length ? 'bad' : 'miss'; return { officer: g.pick(OFFICER[mood]), complaints: [...said.slice(0, 2), ...g.shuffle([...GRIPES])].slice(0, 2) };
}
// A litre of cold water needs about 335 kJ to boil.
export function kettles(j) { const n = j / 335e3; for (const [k, w] of [[1e18, 'quintillion'], [1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (n >= k) return `${n / k >= 10 ? Math.round(n / k) : (n / k).toFixed(1)} ${w}`; return String(Math.round(n)); }

export const create = (seed) => ({ seed, job: 0, tries: 0, stars: [] });
export function launch(s, dials) { const job = JOBS[s.job], r = impact(job, dials), ok = solved(job, r); s.tries++; if (ok) s.stars.push(Math.max(1, 4 - s.tries)); return { ...r, ok, stars: ok ? s.stars.at(-1) : 0 }; }
export function advance(s) { if (s.stars.length > s.job) { s.job++; s.tries = 0; } return s.job < JOBS.length; }
export const total = (s) => s.stars.reduce((a, b) => a + b, 0);
export const pack = (s) => ({ v: 1, ...s });
export function unpack(d) { const n = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; if (d?.v !== 1 || !n(d.seed, 0, 2 ** 32) || !n(d.job, 0, JOBS.length - 1) || !n(d.tries, 0, 1e6) || !Array.isArray(d.stars) || !d.stars.every((x) => n(x, 1, 3)) || (d.stars.length !== d.job && d.stars.length !== d.job + 1)) return null; return { seed: d.seed, job: d.job, tries: d.tries, stars: [...d.stars] }; }
