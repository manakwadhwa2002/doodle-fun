// Shapes, fair scoring and the critic's words. Points are [x, y].
const TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const pathLength = (p) => p.reduce((s, q, i) => (i ? s + dist(q, p[i - 1]) : 0), 0);
// Evenly spaced by length, so the speed of the hand does not matter.
export function resample(p, n) {
  const total = pathLength(p); if (!total) return Array.from({ length: n }, () => p[0]);
  const out = [p[0]]; let i = 1, from = 0;
  for (let k = 1; k < n - 1; k++) { const at = total * k / (n - 1); let l = dist(p[i], p[i - 1]); while (from + l < at && i < p.length - 1) { from += l; i++; l = dist(p[i], p[i - 1]); } const t = l ? Math.min(1, (at - from) / l) : 0; out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]); }
  out.push(p.at(-1)); return out;
}
const M = 420, N = 220;
const curve = (f, n = 400) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), corners = (p) => [...p, p[0]];
const star = (step, k = 5) => corners(Array.from({ length: k }, (_, i) => { const a = i * step / k * TAU - TAU / 4; return [Math.cos(a), Math.sin(a)]; }));
const heart = (wide, dip) => curve((t) => { const a = t * TAU, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - dip * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); return [x * wide, -y]; });
const egg = (tall) => curve((t) => { const a = t * TAU, y = -Math.cos(a) * tall; return [Math.sin(a) * (1 + 0.17 * Math.cos(a + Math.PI)), y]; });
const spiral = (turns, way) => curve((t) => { const a = t * turns * TAU * way, r = 0.04 + 0.96 * t; return [Math.cos(a) * r, Math.sin(a) * r]; }, 900);
// starts: first guesses for the turn. lean: how far it may lean from upright. unit: what one unit of error is compared with.
const spread = (n, whole = TAU) => Array.from({ length: n }, (_, i) => i / n * whole);
export const SHAPES = {
  circle: { name: 'circle', ask: 'a circle', forms: [curve((t) => [Math.cos(t * TAU), Math.sin(t * TAU)])], closed: true, starts: [0] },
  square: { name: 'square', ask: 'a square', forms: [corners([[-1, -1], [1, -1], [1, 1], [-1, 1]])], closed: true, starts: spread(6, TAU / 4) },
  egg: { name: 'egg', ask: 'an egg, fat end down', forms: [1.2, 1.32, 1.45].map(egg), closed: true, starts: [-0.25, 0, 0.25], lean: 0.52 },
  line: { name: 'line', ask: 'a straight line', forms: [[[-1, 0], [1, 0]]], closed: false, starts: [0], unit: 1.05 },
  star: { name: 'star', ask: 'a five-pointed star', forms: [star(2), corners(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU - TAU / 4, r = i % 2 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; }))], closed: true, starts: spread(4, TAU / 5) },
  heart: { name: 'heart', ask: 'a heart, point down', forms: [[0.92, 5], [1.05, 5], [1.05, 7], [1.18, 6]].map((a) => heart(...a)), closed: true, starts: [-0.25, 0, 0.25], lean: 0.52 },
  spiral: { name: 'spiral', ask: 'a spiral, 2 to 5 turns', forms: Array.from({ length: 13 }, (_, i) => 2 + i / 4).flatMap((n) => [spiral(n, 1), spiral(n, -1)]), closed: false, starts: [0], unit: 1.3, tune: (k, by) => spiral(2 + (k >> 1) / 4 + by, k % 2 ? -1 : 1) },
};
export const ORDER = Object.keys(SHAPES), MIN_SIZE = 170, APPEALS = 3, BLANK = 35;
// Every ideal is centred with a typical radius of 1.
function normal(form) {
  const p = resample(form, M), cx = p.reduce((s, q) => s + q[0], 0) / M, cy = p.reduce((s, q) => s + q[1], 0) / M, r = Math.sqrt(p.reduce((s, q) => s + (q[0] - cx) ** 2 + (q[1] - cy) ** 2, 0) / M);
  return p.map(([x, y]) => [(x - cx) / r, (y - cy) / r]);
}
const ideals = {}; const ideal = (id) => (ideals[id] ||= SHAPES[id].forms.map(normal));
const place = (t, { a, s, x, y }) => { const c = Math.cos(a) * s, d = Math.sin(a) * s; return t.map(([u, v]) => [u * c - v * d + x, u * d + v * c + y]); };
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

// Walks the stroke along the ideal, never backwards, so scribbling over the line does not count as following it.
function follow(p, t, closed, way) {
  const n = p.length, m = t.length, at = (j) => (closed ? ((j % (m - 1)) + m - 1) % (m - 1) : Math.max(0, Math.min(m - 1, j))), pair = new Array(n); let j = way > 0 ? 0 : m - 1;
  if (closed) { const k = 9, h = Math.round(k * m / n); let best = Infinity; for (let i = 0; i < m - 1; i += 2) { const c = d2(p[0], t[i]) + d2(p[k], t[at(i + way * h)]); if (c < best) { best = c; j = i; } } }
  // It must also keep pace: never further than a tenth of the way ahead or behind, so it cannot get stuck on a neighbouring turn.
  const from = j, pace = m / n, slack = m * 0.1; let sum = 0, went = 0;
  for (let i = 0; i < n; i++) { let best = Infinity, to = went; const lo = Math.max(went, Math.ceil(i * pace - slack)), hi = Math.max(lo, Math.min(lo + 10, i * pace + slack)); for (let q = lo; q <= hi; q++) { const c = d2(p[i], t[at(from + way * q)]); if (c < best) { best = c; to = q; } } went = to; pair[i] = at(from + way * went); sum += best; }
  return { pair, cost: sum / n };
}
// Best move, scale and turn of the ideal onto the stroke for the given pairs.
function fit(p, t, pair, lean) {
  const n = p.length; let px = 0, py = 0, tx = 0, ty = 0; for (let i = 0; i < n; i++) { px += p[i][0]; py += p[i][1]; tx += t[pair[i]][0]; ty += t[pair[i]][1]; } px /= n; py /= n; tx /= n; ty /= n;
  let re = 0, im = 0, tt = 0; for (let i = 0; i < n; i++) { const u = t[pair[i]][0] - tx, v = t[pair[i]][1] - ty, x = p[i][0] - px, y = p[i][1] - py; re += u * x + v * y; im += u * y - v * x; tt += u * u + v * v; }
  let a = Math.atan2(im, re); if (lean) a = Math.max(-lean, Math.min(lean, a)); const s = Math.max(1e-6, (re * Math.cos(a) + im * Math.sin(a)) / (tt || 1)), c = Math.cos(a) * s, d = Math.sin(a) * s;
  return { a, s, x: px - (tx * c - ty * d), y: py - (tx * d + ty * c) };
}
const toSegment = (q, a, b) => { const l = d2(a, b), t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l)) : 0; return Math.hypot(q[0] - a[0] - (b[0] - a[0]) * t, q[1] - a[1] - (b[1] - a[1]) * t); };
export const extent = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); };

// Returns null when the drawing is too small to judge, else { score, ideal, off, worst: { x, y, i, missing }, where }.
export function judge(points, id) {
  if (points.length < 2 || !points.flat().every(Number.isFinite) || extent(points) < MIN_SIZE) return null;
  const S = SHAPES[id], raw = resample(points, N), len = pathLength(raw), unit = S.unit || 1;
  const cx = raw.reduce((s, q) => s + q[0], 0) / N, cy = raw.reduce((s, q) => s + q[1], 0) / N, r = Math.sqrt(raw.reduce((s, q) => s + d2(q, [cx, cy]), 0) / N) || 1, p = raw.map(([x, y]) => [(x - cx) / r, (y - cy) / r]);
  const tries = []; const improve = (g, rounds) => { for (let k = 0; k < rounds; k++) { const f = follow(p, place(g.t, g.at), S.closed, g.way); g.at = fit(p, g.t, f.pair, S.lean); } const f = follow(p, place(g.t, g.at), S.closed, g.way); g.pair = f.pair; g.cost = f.cost / g.at.s ** 2; return g; };
  // Open shapes: pair both by length first, which finds the turn at once.
  const even = [1, -1].map((way) => p.map((_, i) => Math.round((way > 0 ? i : N - 1 - i) * (M - 1) / (N - 1)))), begin = (t, a, way) => ({ t, way, at: S.closed ? { a, s: 1, x: 0, y: 0 } : fit(p, t, even[way > 0 ? 0 : 1], S.lean) });
  ideal(id).forEach((t, k) => { for (const a of S.starts) for (const way of [1, -1]) tries.push(Object.assign(improve(begin(t, a, way), S.closed ? 5 : 2), { k })); });
  if (S.tune) { let g = tries.reduce((a, b) => (b.cost < a.cost ? b : a)), by = 0; for (const step of [0.12, 0.06, 0.03, 0.015]) for (const d of [step, -step]) { const u = Object.assign(improve(begin(normal(S.tune(g.k, by + d)), 0, g.way), 3), { k: g.k }); if (u.cost < g.cost) { g = u; by += d; } } tries.push(g); }
  let best = null;
  for (const g of tries.sort((a, b) => a.cost - b.cost).slice(0, 4)) {
    improve(g, S.lean ? 40 : 14); const t = place(g.t, g.at), size = g.at.s * unit, d = p.map((q, i) => dist(q, t[g.pair[i]]) / size), off = Math.sqrt(d.reduce((s, v) => s + v * v, 0) / N);
    const miss = []; for (let j = 0; j < M; j += 4) { let m = Infinity; for (let i = 1; i < N; i++) m = Math.min(m, toSegment(t[j], p[i - 1], p[i])); miss.push(m / size); }
    const gap = Math.sqrt(miss.reduce((s, v) => s + v * v, 0) / miss.length), ratio = len / r / pathLength(t), ends = S.closed ? dist(p[0], p[N - 1]) / size : 0;
    const e = Math.sqrt((off * off + gap * gap) / 2) + 0.4 * Math.max(0, ratio - 1.07) + 0.3 * Math.max(0, 0.93 - ratio) + 0.12 * Math.max(0, ends - 0.05);
    if (best && best.e <= e) continue;
    const i = d.indexOf(Math.max(...d)), j = miss.indexOf(Math.max(...miss)), missing = miss[j] > d[i] * 1.15, q = missing ? t[j * 4] : p[i], back = ([x, y]) => [x * r + cx, y * r + cy], w = back(q);
    best = { e, off: d, worst: { x: w[0], y: w[1], missing, by: Math.max(d[i], miss[j]) }, ideal: t.map(back), stroke: raw };
  }
  const xs = best.ideal.map((q) => q[0]), ys = best.ideal.map((q) => q[1]), w = best.worst, u = (w.x - (Math.min(...xs) + Math.max(...xs)) / 2) / extent(best.ideal), v = (w.y - (Math.min(...ys) + Math.max(...ys)) / 2) / extent(best.ideal);
  const where = `${v < -0.12 ? 'top ' : v > 0.12 ? 'bottom ' : ''}${u < -0.12 ? 'left' : u > 0.12 ? 'right' : ''}`.trim() || 'middle';
  return { ...best, where, score: Math.round(100 * Math.exp(-((best.e / 0.11) ** 1.4))) };
}

// The keyboard pen: up moves, left and right turn. It drifts, so it must be steered.
export const SPEED = 185, TURN = 1.75;
const FROM = { circle: [360, 580, 0], square: [190, 540, 0], egg: [360, 600, 0], line: [110, 420, 0], star: [200, 590, -1.257], heart: [360, 610, -0.9], spiral: [360, 360, 0] };
export const makePen = (id, seed = 0) => ({ x: FROM[id][0], y: FROM[id][1], a: FROM[id][2], turn: 0, t: seed * 7.3, ink: [] });
export function movePen(pen, { up, left, right }, dt) {
  const want = ((right ? 1 : 0) - (left ? 1 : 0)) * TURN; pen.turn += (want - pen.turn) * Math.min(1, dt * 9); if (!want && Math.abs(pen.turn) < 0.02) pen.turn = 0;
  if (up) { pen.t += dt; pen.a += (Math.sin(pen.t * 1.1) * 0.24 + Math.sin(pen.t * 2.7 + 1) * 0.2) * dt; }
  pen.a += pen.turn * dt; if (!up) return pen;
  if (!pen.ink.length) pen.ink.push([pen.x, pen.y]);
  pen.x = Math.max(14, Math.min(706, pen.x + Math.cos(pen.a) * SPEED * dt)); pen.y = Math.max(14, Math.min(706, pen.y + Math.sin(pen.a) * SPEED * dt)); pen.ink.push([pen.x, pen.y]); return pen;
}

// The critic. Every remark fits its box: 90 characters at most.
export const band = (s) => (s >= 94 ? 0 : s >= 84 ? 1 : s >= 70 ? 2 : s >= 45 ? 3 : 4);
const SAID = [
  ['I have searched for a fault and found only my own mortality.', 'Exquisite. I shall tell people I taught you.', 'I am moved. It may be lunch, but I am moved.', 'Hang it. Hang everything else as well, but not on the wall.'],
  ['Very nearly art. The nearly is doing some work.', 'Competent. In my circle that is an insult, but a mild one.', 'I would hang it in the good bathroom.', 'It has poise. It also has a wobble, which we shall call voice.'],
  ['A promising sketch for something better.', 'I see what you meant. I wish the pen had.', 'Provincial, but with a view of the city.', 'It would suit a dentist’s waiting room.'],
  ['Did somebody bump the table? Say yes. I am offering you a way out.', 'I have seen steadier lines at a post office.', 'You have captured the anguish of a Tuesday.', 'It is brave to show this to anyone.'],
  ['I should like to speak to whoever sold you the pen.', 'Is it finished, or did you simply lose hope?', 'My lawyer will describe this as a drawing. I will not.', 'I have closed my eyes. It is still there.'],
];
const OWN = {
  circle: ['Almost as round as I am. Do not let it go to your head.', 'It is round in the way that a budget is balanced.', 'That is a potato. I say it with respect for potatoes.'],
  square: ['Four corners, all of them on speaking terms.', 'A square that has been to a few parties.', 'It has the corners of a bean bag.'],
  egg: ['I am emotionally qualified to say: that is an egg.', 'I would sit on it, but not for long.', 'Whatever hatches from that will need support.'],
  line: ['Straight, honest, dull. The perfect colleague.', 'It sets off well and then remembers something.', 'A straight line, as described by a politician.'],
  star: ['Five points, all sharp. I had six, but I was younger.', 'A good star, seen through a hangover.', 'That is not a star. That is a warning label.'],
  heart: ['It has feeling, symmetry and a point. Unlike my marriage.', 'A heart that has filled in a few forms.', 'A cardiologist would ask you to sit down.'],
  spiral: ['Hypnotic. For a moment I forgot to be disappointed.', 'It goes round and round and nearly arrives. Like a meeting.', 'A fair portrait of my finances.'],
};
export const BLANK_SAID = 'A blank. Brave. Conceptual. I counted it as thirty-five, for the silence.', SMALL_SAID = 'Larger, please. I am a critic, not a jeweller.';
export const ASKED = { circle: 'Begin with a circle. I am, as you see, the reference.', square: 'A square. Four sides. I shall count them.', egg: 'An egg. Upright, fat end down. This one is personal.', line: 'A line. Straight. You would be amazed how few manage it.', star: 'A star with five points. One stroke, no excuses.', heart: 'A heart, point down. Try to mean it.', spiral: 'A spiral, two to five turns. Do not stop to think.' };
export function remark(id, score, pick) {
  const b = band(score), own = OWN[id][b < 2 ? 0 : b === 2 ? 1 : 2]; return pick() < 0.45 ? own : SAID[b][Math.floor(pick() * SAID[b].length)];
}
export function title(mean) {
  return mean >= 92 ? ['National treasure', 'He has asked to be buried with your circle.'] : mean >= 82 ? ['Gallery darling', 'Your work is on loan to somebody’s hallway.'] : mean >= 68 ? ['Weekend talent', 'Strong use of the paper. Mixed use of the pen.'] : mean >= 45 ? ['Emerging, slowly', 'He believes there may be a period before this one.'] : ['Outsider artist', 'He has asked you to stay outside.'];
}
export const mean = (l) => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0);
export const ALL_SAID = [...SAID.flat(), ...Object.values(OWN).flat(), ...Object.values(ASKED), BLANK_SAID, SMALL_SAID];
