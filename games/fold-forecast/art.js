import { layer, grain, wood, vignette, shade } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
import { N, apply, centre, signed, flat, split, flip, unapply, foldLayers, holesOf } from './logic.js';
export const PAD = 36, U = 108, HOLE = 0.25;
const TAU = Math.PI * 2, T = 1000, C = T / N;

export const desk = () => layer(1080, 1080, (c) => { c.drawImage(wood(1080, 1080, 12, '#63432e'), 0, 0); vignette(c, 1080, 1080, 0.6); });
function paper(base, back) {
  return layer(T, T, (c) => {
    const r = rng(back ? 5 : 4); c.fillStyle = base; c.fillRect(0, 0, T, T);
    // Uneven pulp: broad soft blotches, then fibres.
    for (let i = 0; i < 90; i++) { const x = r.range(0, T), y = r.range(0, T), q = r.range(40, 190), g = c.createRadialGradient(x, y, 0, x, y, q), v = r() < 0.5 ? '255,255,255' : back ? '10,20,60' : '120,86,40'; g.addColorStop(0, `rgba(${v},.07)`); g.addColorStop(1, `rgba(${v},0)`); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    if (back) {
      c.lineWidth = 2; for (let k = -T; k < T; k += 14) { c.strokeStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(k, 0); c.lineTo(k + T, T); c.stroke(); c.strokeStyle = 'rgba(0,8,40,.16)'; c.beginPath(); c.moveTo(k + T, 0); c.lineTo(k, T); c.stroke(); }
      c.fillStyle = 'rgba(235,240,255,.5)'; for (let y = 0; y <= N * 2; y++) for (let x = y % 2; x <= N * 2; x += 2) { const px = x * C / 2, py = y * C / 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(px + Math.cos(k * TAU / 4) * 11, py + Math.sin(k * TAU / 4) * 11, 8, 4, k * TAU / 4, 0, TAU); c.fill(); } }
    }
    for (let i = 0; i < 1500; i++) {
      let x = r.range(0, T), y = r.range(0, T), a = r.range(0, TAU); c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { a += r.range(-0.6, 0.6); x += Math.cos(a) * r.range(4, 13); y += Math.sin(a) * r.range(4, 13); c.lineTo(x, y); }
      c.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.3)' : back ? 'rgba(8,16,50,.25)' : 'rgba(125,92,48,.24)'; c.lineWidth = r.range(0.5, 1.5); c.stroke();
    }
    c.strokeStyle = back ? 'rgba(255,255,255,.34)' : 'rgba(84,110,140,.5)'; c.lineWidth = 2.6;
    for (let k = 1; k < N; k++) { c.beginPath(); c.moveTo(k * C, 0); c.lineTo(k * C, T); c.moveTo(0, k * C); c.lineTo(T, k * C); c.stroke(); }
    grain(c, T, T, back ? 8 : 9, 15);
  });
}
let faces; const faceSet = () => (faces ||= [paper('#f1e6cc', false), paper('#3f5f9e', true)]);
export function creases(folds) { // each crease as segments on the flat sheet
  const out = []; let ls = flat();
  for (const f of folds) {
    const { stay, lift } = split(ls, f);
    for (const l of lift) { const on = l.poly.filter((p) => Math.abs(signed(f, p)) < 1e-6); if (on.length > 1) out.push([unapply(l.m, on[0]), unapply(l.m, on.at(-1))]); }
    ls = [...stay, ...flip(lift, f)];
  }
  return out;
}
export const unit = (ctx) => { ctx.translate(PAD, PAD); ctx.scale(U, U); };
function shape(ctx, l, holes) {
  ctx.beginPath(); l.poly.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath();
  for (const h of holes) { const q = apply(l.m, centre(h)); ctx.moveTo(q.x + HOLE, q.y); ctx.arc(q.x, q.y, HOLE, 0, TAU); }
}
// Canvas shadows ignore transforms, so they are scaled by hand.
export function sheet(ctx, layers, { holes = [], marks = [], light = 0, lift = 0, turn = null } = {}) {
  const now = ctx.getTransform(), px = Math.hypot(now.a, now.b) / U;
  for (const l of layers) {
    // Only holes that belong to this layer: others would land outside its outline and paint paper.
    const mine = holes.filter((h) => inside(l.poly, apply(l.m, centre(h))));
    ctx.save(); if (turn) ctx.transform(...turn);
    ctx.save(); ctx.shadowColor = 'rgba(15,6,0,.55)'; ctx.shadowBlur = (9 + lift * 22) * px; ctx.shadowOffsetX = (3 + lift * 12) * px; ctx.shadowOffsetY = (5 + lift * 18) * px;
    shape(ctx, l, mine); ctx.fillStyle = '#cdbf9f'; ctx.fill('evenodd'); ctx.restore();
    ctx.save(); shape(ctx, l, mine); ctx.clip('evenodd');
    const m = l.m, det = (m[0] * m[3] - m[1] * m[2]) * (turn ? turn[0] * turn[3] - turn[1] * turn[2] : 1);
    ctx.save(); ctx.transform(...m); ctx.drawImage(faceSet()[det < 0 ? 1 : 0], 0, 0, N, N);
    for (const [a, b] of marks) for (const [o, col, w] of [[0, 'rgba(60,34,10,.42)', 0.022], [0.02, 'rgba(255,255,255,.75)', 0.022], [-0.05, 'rgba(60,34,10,.1)', 0.1]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x + o, a.y + o); ctx.lineTo(b.x + o, b.y + o); ctx.stroke(); }
    ctx.restore();
    const g = ctx.createLinearGradient(0, 0, N, N); g.addColorStop(0, 'rgba(255,250,235,.22)'); g.addColorStop(0.5, 'rgba(255,250,235,0)'); g.addColorStop(1, 'rgba(40,20,0,.17)'); ctx.fillStyle = g; ctx.fillRect(-N, -N, N * 3, N * 3);
    if (light) { ctx.fillStyle = light < 0 ? `rgba(30,14,0,${-light})` : `rgba(255,250,235,${light})`; ctx.fillRect(-N, -N, N * 3, N * 3); }
    shape(ctx, l, []); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.035; ctx.stroke();
    // Rolled edge of each hole: dark where the light cannot reach, bright opposite.
    for (const h of mine) { const q = apply(m, centre(h)); for (const [s, col] of [[2.4, 'rgba(255,255,255,.8)'], [5.5, 'rgba(50,26,4,.5)']]) { ctx.beginPath(); ctx.arc(q.x, q.y, HOLE + 0.014, s - 2, s + 0.6); ctx.strokeStyle = col; ctx.lineWidth = 0.035; ctx.stroke(); } }
    ctx.restore(); ctx.restore();
  }
}
const inside = (poly, p) => { let s = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const v = (poly[i].x - poly[j].x) * (p.y - poly[j].y) - (poly[i].y - poly[j].y) * (p.x - poly[j].x); if (Math.abs(v) < 1e-7) return false; if (s && Math.sign(v) !== s) return false; s = Math.sign(v); } return true; };
// The flap turning about the crease: 0 flat, PI folded over. Points rise towards the viewer.
export function hinge(f, angle) {
  const a = Math.cos(angle) - 1, h = Math.sin(angle), vx = f.nx * a - 0.05 * h, vy = f.ny * a - 0.2 * h;
  return [1 + vx * f.nx, vy * f.nx, vx * f.ny, 1 + vy * f.ny, -vx * f.d, -vy * f.d];
}
export function flap(ctx, lifted, f, angle, opts) {
  const s = Math.sin(angle), over = Math.cos(angle) < 0, turn = hinge(f, angle), now = ctx.getTransform(), px = Math.hypot(now.a, now.b) / U;
  // Shadow thrown on the paper and desk below.
  if (s > 0.02) {
    ctx.save(); ctx.shadowColor = `rgba(15,6,0,${0.5 - 0.2 * s})`; ctx.shadowBlur = (12 + 46 * s) * px; ctx.shadowOffsetX = 3000 + 40 * s * px; ctx.shadowOffsetY = 52 * s * px; ctx.translate(-3000 / (U * px), 0);
    ctx.transform(Math.cos(angle) * f.nx ** 2 + f.ny ** 2, (Math.cos(angle) - 1) * f.nx * f.ny, (Math.cos(angle) - 1) * f.nx * f.ny, Math.cos(angle) * f.ny ** 2 + f.nx ** 2, -(Math.cos(angle) - 1) * f.d * f.nx, -(Math.cos(angle) - 1) * f.d * f.ny);
    ctx.fillStyle = '#000'; for (const l of lifted) { shape(ctx, l, []); ctx.fill(); } ctx.restore();
  }
  sheet(ctx, over ? lifted.slice().reverse() : lifted, { ...opts, turn, light: over ? -0.3 * s : -0.42 * s * (0.6 + 0.4 * (f.nx + f.ny)), lift: s * 0.3 });
}
export function mini(c, folds, punch) { // one step of the recipe
  c.width = c.height = 160; const ctx = c.getContext('2d'), k = 160 / 720; ctx.scale(k, k);
  ctx.fillStyle = '#3a281c'; ctx.fillRect(0, 0, 720, 720); ctx.save(); unit(ctx);
  ctx.setLineDash([0.22, 0.18]); ctx.strokeStyle = 'rgba(255,240,210,.5)'; ctx.lineWidth = 0.07; ctx.strokeRect(0, 0, N, N); ctx.setLineDash([]);
  const layers = foldLayers(folds); sheet(ctx, layers, { holes: punch ? holesOf(layers, punch) : [] });
  if (punch) { ctx.strokeStyle = '#7a1c10'; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.arc(punch.x, punch.y, 0.5, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
export function tool(ctx, x, y, up) { // brass hand punch, `up` pixels above the paper
  ctx.save(); ctx.translate(x, y); ctx.save(); ctx.translate(up * 0.16 + 10, up * 0.2 + 12); ctx.rotate(0.95); const s = ctx.createLinearGradient(0, -30, 0, 30); s.addColorStop(0, 'rgba(15,6,0,0)'); s.addColorStop(0.5, 'rgba(15,6,0,.42)'); s.addColorStop(1, 'rgba(15,6,0,0)'); ctx.fillStyle = s; ctx.fillRect(0, -30, 220, 60); ctx.restore();
  ctx.translate(up * 0.25, -up); ctx.rotate(0.42);
  const metal = (w, base) => { const g = ctx.createLinearGradient(-w, 0, w, 0); [[0, -0.65], [0.2, 0.15], [0.32, 0.85], [0.45, 0.2], [0.75, -0.4], [0.92, -0.1], [1, -0.6]].forEach(([p, a]) => g.addColorStop(p, shade(base, a))); return g; };
  const part = (w0, w1, y0, y1, base) => { ctx.fillStyle = metal(Math.max(w0, w1), base); ctx.beginPath(); ctx.moveTo(-w0, y0); ctx.quadraticCurveTo(0, y0 + w0 * 0.35, w0, y0); ctx.lineTo(w1, y1); ctx.quadraticCurveTo(0, y1 + w1 * 0.35, -w1, y1); ctx.fill(); };
  part(24, 24, -70, 0, '#a9b3ba'); part(38, 26, -92, -66, '#c8963c'); part(34, 34, -236, -88, '#7b3f22'); part(40, 40, -252, -232, '#c8963c');
  ctx.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 0; i < 9; i++) ctx.fillRect(-34, -226 + i * 15, 68, 3);
  const g = ctx.createRadialGradient(-14, -264, 2, 0, -252, 42); g.addColorStop(0, '#fff1c4'); g.addColorStop(0.4, '#dcab52'); g.addColorStop(1, '#7a5118'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -252, 40, 15, 0, 0, TAU); ctx.fill(); ctx.restore();
}
export function pencil(ctx, cell, dashed = false) { // looping graphite ring
  const r = rng(cell + 1), { x, y } = centre(cell), a0 = r.range(0, 6); ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dashed) { ctx.setLineDash([0.13, 0.13]); for (const [col, w] of [['#fff8e6', 0.13], ['#9b2415', 0.065]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, 0.38, 0, TAU); ctx.stroke(); } ctx.restore(); return; }
  for (let pass = 0; pass < 3; pass++) {
    ctx.beginPath(); for (let i = 0; i <= 50; i++) { const t = a0 + i / 50 * TAU * 1.22, q = 0.36 + 0.02 * Math.sin(t * 2 + a0) + i * 0.0006 + r.range(-0.003, 0.003); ctx.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * 0.95); }
    ctx.strokeStyle = 'rgba(38,36,42,.62)'; ctx.lineWidth = 0.05 - pass * 0.012; ctx.stroke();
  }
  ctx.restore();
}
export function verdict(ctx, cell, good) {
  const { x, y } = centre(cell), q = 0.15, cx = x + 0.33, cy = y - 0.33; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = good ? '#256b3a' : '#9b2415'; ctx.beginPath(); ctx.arc(cx, cy, q, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.05; ctx.stroke(); ctx.beginPath();
  if (good) { ctx.moveTo(cx - 0.07, cy); ctx.lineTo(cx - 0.02, cy + 0.055); ctx.lineTo(cx + 0.075, cy - 0.055); } else { ctx.moveTo(cx - 0.055, cy - 0.055); ctx.lineTo(cx + 0.055, cy + 0.055); ctx.moveTo(cx + 0.055, cy - 0.055); ctx.lineTo(cx - 0.055, cy + 0.055); }
  ctx.stroke(); ctx.restore();
}
export function chad(ctx, x, y, tilt, turn, back) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.shadowColor = 'rgba(15,6,0,.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 12;
  const g = ctx.createLinearGradient(-26, -26, 26, 26), b = back ? '#3f5f9e' : '#f1e6cc'; g.addColorStop(0, shade(b, 0.45)); g.addColorStop(1, shade(b, -0.25)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 26, Math.max(2, 26 * Math.abs(tilt)), 0, 0, TAU); ctx.fill(); ctx.restore();
}
