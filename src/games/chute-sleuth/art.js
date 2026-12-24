import { layer, shade, grain, wood, vignette } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const PORT = { x: 360, y: 226, r: 104 }, EXIT = [{ x: 96, y: 372 }, { x: 624, y: 372 }];
export const LAMPS = [0, 1, 2, 3, 4].map((i) => ({ x: 272 + i * 44, y: 372 })), EYES = [{ x: 292, y: 76 }, { x: 428, y: 76 }];
export const METALS = ['#c8963c', '#b8683c', '#7f939b'];
export const CELL = 102;
export const cell = (side, n) => ({ x: (side ? 384 : 30) + CELL / 2 + (n % 3) * CELL, y: 414 + 48 + Math.floor(n / 3) * 96 });
const TAU = Math.PI * 2;

function rounded(c, pts, rad) {
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = mid(pts[n - 1], pts[0]);
  c.moveTo(...s); pts.forEach((p, i) => c.arcTo(...p, ...mid(p, pts[(i + 1) % n]), rad)); c.closePath();
}
function outline(c, shape, R) {
  if (shape === 'round') { c.moveTo(R * 0.94, 0); c.arc(0, 0, R * 0.94, 0, TAU); }
  if (shape === 'square') rounded(c, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((p) => p.map((v) => v * R * 0.82)), R * 0.16);
  if (shape === 'triangle') rounded(c, [0, 1, 2].map((i) => [Math.sin(i * TAU / 3) * R * 1.16, -Math.cos(i * TAU / 3) * R * 1.16 + R * 0.24]), R * 0.16);
  if (shape === 'star') rounded(c, Array.from({ length: 10 }, (_, i) => { const q = R * (i % 2 ? 0.6 : 1.12), t = i * TAU / 10; return [Math.sin(t) * q, -Math.cos(t) * q + R * 0.04]; }), R * 0.09);
}
const HOLES = [[], [[0, 0.06]], [[-0.27, 0.06], [0.27, 0.06]], [[-0.26, 0.24], [0.26, 0.24], [0, -0.2]]];
function drill(c, holes, R) { for (const [x, y] of HOLES[holes]) { c.moveTo(x * R + R * 0.15, y * R); c.arc(x * R, y * R, R * 0.15, 0, TAU, true); } }

const COLOUR = { wood: '#a5672f', metal: '#aab4bd', glass: '#7fd4c4', stone: '#8d8680' };
function skin(c, m, R, r) {
  const box = () => c.fillRect(-R * 1.3, -R * 1.3, R * 2.6, R * 2.6);
  if (m === 'wood') {
    c.fillStyle = '#b87a3e'; box();
    // End grain: rings around an off-centre heart, with a few radial cracks.
    for (let q = 4; q < R * 2.4; q += r.range(5, 13)) {
      c.beginPath(); for (let t = 0; t <= 60; t++) { const a = t / 60 * TAU, w = q * (1 + 0.05 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 7)); c.lineTo(-R * 0.35 + Math.cos(a) * w, R * 0.3 + Math.sin(a) * w); }
      c.strokeStyle = '#5a2f10'; c.globalAlpha = r.range(0.35, 0.8); c.lineWidth = r.range(1.5, 6); c.stroke();
    }
    c.globalAlpha = 0.5; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = r.range(0, TAU), L = r.range(0.5, 1.2) * R; c.beginPath(); c.moveTo(-R * 0.35 + Math.cos(a) * R * 0.2, R * 0.3 + Math.sin(a) * R * 0.2); c.lineTo(-R * 0.35 + Math.cos(a) * L, R * 0.3 + Math.sin(a) * L); c.stroke(); }
    c.globalAlpha = 1;
  }
  if (m === 'metal') {
    const g = c.createLinearGradient(-R, -R, R, R);
    [[0, '#f7fbff'], [0.18, '#a3b0bb'], [0.34, '#ffffff'], [0.46, '#76838e'], [0.62, '#d5dee5'], [0.8, '#596570'], [1, '#aebac4']].forEach((s) => g.addColorStop(...s));
    c.fillStyle = g; box();
    for (let i = 0; i < 150; i++) { const y = r.range(-1.2, 1.2) * R; c.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(30,40,50,.18)'; c.lineWidth = r.range(0.4, 1.6); c.beginPath(); c.moveTo(-R * 1.3, y); c.lineTo(R * 1.3, y - R * 0.12); c.stroke(); }
  }
  if (m === 'glass') {
    const g = c.createRadialGradient(R * 0.35, R * 0.45, 0, 0, 0, R * 1.2);
    g.addColorStop(0, 'rgba(240,255,252,.42)'); g.addColorStop(0.55, 'rgba(200,240,236,.16)'); g.addColorStop(1, 'rgba(120,190,190,.4)');
    c.fillStyle = g; box();
    c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.moveTo(-R * 1.2, R * 0.15); c.lineTo(R * 0.15, -R * 1.2); c.lineTo(R * 0.5, -R * 1.2); c.lineTo(-R * 1.2, R * 0.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(-R * 1.2, R * 0.72); c.lineTo(R * 0.72, -R * 1.2); c.lineTo(R * 0.84, -R * 1.2); c.lineTo(-R * 1.2, R * 0.84); c.fill();
  }
  if (m === 'stone') {
    c.fillStyle = '#938c84'; box();
    for (let i = 0; i < 1100; i++) { c.fillStyle = r.pick(['#4c4845', '#d9d3c8', '#6d6660', '#efe9dd', '#2e2b2a']); c.globalAlpha = r.range(0.35, 0.9); const q = r.range(0.6, R * 0.035); c.beginPath(); c.ellipse(r.range(-1.2, 1.2) * R, r.range(-1.2, 1.2) * R, q, q * 0.7, r.range(0, 3), 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
}
function bow(c, R) {
  const y = -R * 0.8, rope = (draw) => {
    for (const [w, col] of [[0.15, '#5b1713'], [0.105, '#d8473b'], [0.035, '#ffb9a6']]) { c.lineWidth = R * w; c.strokeStyle = col; c.beginPath(); draw(); c.stroke(); }
  };
  c.lineCap = 'round'; c.lineJoin = 'round';
  rope(() => { c.moveTo(0, y); c.bezierCurveTo(R * 0.2, y + R * 0.1, R * 0.3, y + R * 0.2, R * 0.62, y + R * 0.18); c.moveTo(0, y); c.bezierCurveTo(-R * 0.15, y + R * 0.15, -R * 0.4, y + R * 0.1, -R * 0.6, y + R * 0.26); });
  for (const s of [1, -1]) rope(() => { c.moveTo(0, y); c.bezierCurveTo(s * R * 0.3, y - R * 0.55, s * R * 0.85, y - R * 0.3, 0, y); });
  c.fillStyle = '#5b1713'; c.beginPath(); c.arc(0, y, R * 0.12, 0, TAU); c.fill();
  c.fillStyle = '#e5574a'; c.beginPath(); c.arc(-R * 0.015, y - R * 0.02, R * 0.085, 0, TAU); c.fill();
}
const S = 340, cache = new Map();
function sprite(item) {
  if (!cache.has(item.id)) cache.set(item.id, layer(S, S, (c) => {
    const R = item.large ? 112 : 72, r = rng(`skin${item.id}`), D = R * 0.17, base = COLOUR[item.material], glass = item.material === 'glass';
    c.translate(S / 2, S / 2 + 12);
    const body = () => { c.beginPath(); outline(c, item.shape, R); drill(c, item.holes, R); };
    if (!glass) for (let d = D; d > 0; d -= 1.5) { c.save(); c.translate(d * 0.35, d); body(); c.fillStyle = shade(base, -0.45 - 0.25 * d / D); c.fill('evenodd'); c.restore(); }
    else for (const d of [D, D * 0.6, D * 0.3]) { c.save(); c.translate(d * 0.35, d); body(); c.fillStyle = 'rgba(150,215,210,.1)'; c.fill('evenodd'); c.strokeStyle = 'rgba(225,255,252,.6)'; c.lineWidth = 2.5; c.stroke(); c.restore(); }
    c.save(); body(); c.clip('evenodd'); skin(c, item.material, R, r);
    const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(0,0,0,${glass ? 0.05 : 0.34})`);
    c.fillStyle = g; c.fillRect(-S, -S, S * 2, S * 2);
    for (let k = 0; k < 4; k++) {
      c.save(); c.translate(k, k * 1.2); body(); c.strokeStyle = 'rgba(255,255,255,.24)'; c.lineWidth = 3 + k * 1.5; c.stroke(); c.restore();
      c.save(); c.translate(-k, -k * 1.2); body(); c.strokeStyle = glass ? 'rgba(0,70,64,.14)' : 'rgba(0,0,0,.16)'; c.lineWidth = 3 + k * 1.5; c.stroke(); c.restore();
    }
    c.restore();
    // Inner walls make each hole read as drilled through.
    for (const [x, y] of HOLES[item.holes]) {
      const q = R * 0.15; c.save(); c.beginPath(); c.arc(x * R, y * R, q, 0, TAU); c.clip();
      const h = c.createLinearGradient(x * R, y * R - q, x * R, y * R + q); h.addColorStop(0, glass ? 'rgba(6,30,30,.85)' : 'rgba(12,6,2,.95)'); h.addColorStop(1, glass ? 'rgba(6,30,30,.6)' : 'rgba(12,6,2,.7)'); c.fillStyle = h; c.fillRect(x * R - q, y * R - q, q * 2, q * 2);
      c.restore(); c.beginPath(); c.arc(x * R, y * R, q, 0.1, 2.4); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = R * 0.03; c.stroke();
    }
    if (item.string) bow(c, R);
    if (item.material !== 'glass') grain(c, S, S, item.id + 1, 10);
  }));
  return cache.get(item.id);
}
// size 1 fills the porthole.
export function drawItem(ctx, item, x, y, size = 1, turn = 0, shadow = 1) {
  const w = S * size, img = sprite(item); ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.imageSmoothingQuality = 'high';
  if (shadow) { ctx.shadowColor = `rgba(0,0,0,${0.6 * shadow})`; ctx.shadowBlur = 16 * size + 5; ctx.shadowOffsetX = 12 * size + 2; ctx.shadowOffsetY = 20 * size + 3; }
  ctx.drawImage(img, -w / 2, -w / 2, w, w); ctx.restore();
}
function bar(c, x0, x1, base) { // reflections across a cylinder or plate
  const g = c.createLinearGradient(x0, 0, x1, 0);
  [[0, -0.6], [0.1, -0.1], [0.24, 0.6], [0.36, 0.12], [0.62, -0.12], [0.82, -0.4], [0.93, -0.12], [1, -0.65]].forEach(([p, a]) => g.addColorStop(p, shade(base, a))); return g;
}
function rivet(c, x, y, base) {
  const g = c.createRadialGradient(x - 2, y - 2, 0, x, y, 7); g.addColorStop(0, shade(base, 0.8)); g.addColorStop(0.5, base); g.addColorStop(1, shade(base, -0.65));
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 4; c.shadowOffsetY = 2; c.fillStyle = g; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.restore();
}
function ring(c, x, y, r, w, base) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 12; c.shadowOffsetX = 4; c.shadowOffsetY = 7;
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, shade(base, 0.75)); g.addColorStop(0.35, base); g.addColorStop(0.7, shade(base, -0.5)); g.addColorStop(1, shade(base, 0.15));
  c.strokeStyle = g; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r - w / 2, 0, TAU); c.stroke();
}
function pipe(c, s, base) { // from the body to above a tray
  const X = (x) => (s ? 720 - x : x);
  const path = () => { c.beginPath(); c.moveTo(X(196), 262); c.lineTo(X(150), 262); c.quadraticCurveTo(X(96), 262, X(96), 322); c.lineTo(X(96), 366); };
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; c.shadowOffsetX = 10; c.shadowOffsetY = 12; path(); c.lineWidth = 84; c.strokeStyle = shade(base, -0.6); c.stroke(); c.restore();
  for (let k = 0; k < 48; k++) { const t = k / 47; c.save(); c.translate(-t * 13, -t * 13); path(); c.lineWidth = 80 - t * 74; c.strokeStyle = shade(base, -0.55 + Math.sin(t * 1.57) * 1.05); c.globalAlpha = 0.3; c.stroke(); c.restore(); }
  c.save(); c.translate(X(96), 352); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10; c.shadowOffsetY = 6; c.fillStyle = bar(c, -52, 52, base); c.beginPath(); c.roundRect(-52, -16, 104, 32, 8); c.fill(); c.restore();
  c.save(); c.translate(X(96), 368); c.fillStyle = '#0a0604'; c.beginPath(); c.ellipse(0, 0, 42, 7, 0, 0, TAU); c.fill(); c.restore();
}
export function machine(level) {
  const base = METALS[level];
  return layer(1440, 1440, (c) => {
    c.scale(2, 2);
    c.drawImage(wood(720, 720, 21 + level, '#3d4f4a'), 0, 0); 
    // Bench edge under the machine, so it stands on something.
    const b = c.createLinearGradient(0, 380, 0, 420); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = b; c.fillRect(0, 380, 720, 340);
    vignette(c, 720, 720, 0.5);
    pipe(c, 0, '#b5683f'); pipe(c, 1, '#b5683f');
    // funnel
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; c.shadowOffsetX = 8; c.shadowOffsetY = 10; c.fillStyle = bar(c, 300, 420, base); c.beginPath(); c.moveTo(302, 0); c.lineTo(418, 0); c.lineTo(392, 30); c.lineTo(328, 30); c.fill(); c.restore();
    // body
    c.save(); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 34; c.shadowOffsetX = 18; c.shadowOffsetY = 26; c.fillStyle = shade(base, -0.5); c.beginPath(); c.roundRect(182, 18, 356, 384, [70, 70, 22, 22]); c.fill(); c.restore();
    c.save(); c.beginPath(); c.roundRect(182, 18, 356, 384, [70, 70, 22, 22]); c.clip(); c.fillStyle = bar(c, 182, 538, base); c.fillRect(182, 18, 356, 384);
    const r = rng(level + 40);
    for (let i = 0; i < 420; i++) { const y = r.range(18, 402); c.strokeStyle = r() < 0.5 ? 'rgba(255,248,220,.1)' : 'rgba(30,14,0,.1)'; c.lineWidth = r.range(0.4, 1.5); c.beginPath(); c.moveTo(182, y); c.lineTo(538, y + r.range(-1, 1)); c.stroke(); }
    for (let i = 0; i < 26; i++) { const x = r.range(182, 538), y = r.pick([r.range(18, 60), r.range(340, 402)]), q = r.range(12, 46), g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, 'rgba(40,44,20,.2)'); g.addColorStop(1, 'rgba(40,44,20,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    const v = c.createLinearGradient(0, 18, 0, 402); v.addColorStop(0, 'rgba(255,255,255,.4)'); v.addColorStop(0.2, 'rgba(255,255,255,0)'); v.addColorStop(0.8, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = v; c.fillRect(182, 18, 356, 384);
    c.strokeStyle = 'rgba(255,245,210,.5)'; c.lineWidth = 3; c.beginPath(); c.roundRect(185, 21, 350, 378, [68, 68, 20, 20]); c.stroke();
    c.restore();
    for (const [x, y] of [[204, 128], [516, 128], [204, 200], [516, 200], [204, 324], [516, 324], [204, 382], [516, 382]]) rivet(c, x, y, base);
    // lamp strip
    c.fillStyle = 'rgba(20,10,4,.55)'; c.beginPath(); c.roundRect(246, 352, 228, 40, 20); c.fill(); c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 2; c.beginPath(); c.roundRect(246, 353, 228, 40, 20); c.stroke();
    // porthole: dark drum with felt back
    const p = c.createRadialGradient(PORT.x + 26, PORT.y + 34, 10, PORT.x, PORT.y, PORT.r); p.addColorStop(0, '#f0dfbd'); p.addColorStop(0.7, '#c2a677'); p.addColorStop(1, '#5d4526');
    c.fillStyle = p; c.beginPath(); c.arc(PORT.x, PORT.y, PORT.r, 0, TAU); c.fill();
    ring(c, PORT.x, PORT.y, PORT.r + 9, 20, shade2(base)); for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * TAU; rivet(c, PORT.x + Math.cos(t) * (PORT.r + 9), PORT.y + Math.sin(t) * (PORT.r + 9), base); }
    // eye dials
    for (const e of EYES) {
      const g = c.createRadialGradient(e.x + 8, e.y + 10, 2, e.x, e.y, 36); g.addColorStop(0, '#fffdf2'); g.addColorStop(0.8, '#e9d9b4'); g.addColorStop(1, '#a58c5c'); c.fillStyle = g; c.beginPath(); c.arc(e.x, e.y, 36, 0, TAU); c.fill();
      c.strokeStyle = '#4a3214'; for (let i = 0; i < 24; i++) { const t = i / 24 * TAU, q = i % 3 ? 31 : 27; c.lineWidth = i % 3 ? 1 : 2.4; c.beginPath(); c.moveTo(e.x + Math.cos(t) * q, e.y + Math.sin(t) * q); c.lineTo(e.x + Math.cos(t) * 34, e.y + Math.sin(t) * 34); c.stroke(); }
      ring(c, e.x, e.y, 39, 10, shade2(base));
    }
    for (const s of [0, 1]) tray(c, s ? 374 : 20, s);
  });
}
const shade2 = (hex) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.min(255, Math.round(v * 0.92 + 20)); return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`; };
function tray(c, x, s) {
  const w = 326, y = 400, h = 308;
  c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 24; c.shadowOffsetX = 10; c.shadowOffsetY = 14; c.fillStyle = '#5a3519'; c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill(); c.restore();
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 16); c.clip(); c.drawImage(wood(w, h, 60 + s, '#8d5a30'), x, y); c.restore();
  c.save(); c.beginPath(); c.roundRect(x + 9, y + 9, w - 18, h - 18, 9); c.clip(); c.fillStyle = '#24493f'; c.fillRect(x, y, w, h);
  const r = rng(90 + s); for (let i = 0; i < 2600; i++) { c.strokeStyle = r() < 0.5 ? 'rgba(160,220,195,.13)' : 'rgba(0,0,0,.16)'; c.lineWidth = 0.8; const a = r.range(x, x + w), b = r.range(y, y + h); c.beginPath(); c.moveTo(a, b); c.lineTo(a + r.range(-5, 5), b + r.range(-5, 5)); c.stroke(); }
  // inner shadow from the top-left walls
  for (let k = 0; k < 26; k++) { c.strokeStyle = 'rgba(0,0,0,.045)'; c.lineWidth = 2 + k * 2; c.beginPath(); c.moveTo(x + 9, y + h); c.lineTo(x + 9, y + 9); c.lineTo(x + w, y + 9); c.stroke(); }
  // stitched arrow, so the sides are clear while the trays are empty
  c.translate(x + w / 2, y + h / 2); if (s) c.scale(-1, 1); c.beginPath(); c.moveTo(-86, 0); c.lineTo(-14, -66); c.lineTo(-14, -28); c.lineTo(80, -28); c.lineTo(80, 28); c.lineTo(-14, 28); c.lineTo(-14, 66); c.closePath();
  c.fillStyle = 'rgba(0,0,0,.14)'; c.fill(); c.setLineDash([11, 8]); c.lineWidth = 3; c.strokeStyle = 'rgba(214,200,150,.42)'; c.stroke(); c.restore();
  c.strokeStyle = 'rgba(255,220,170,.4)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 15); c.stroke();
}
// look: -1..1 each way; lid: 0 open, 1 shut.
export function eyes(ctx, lx, ly, lid, level) {
  for (const e of EYES) {
    ctx.save(); ctx.beginPath(); ctx.arc(e.x, e.y, 34, 0, TAU); ctx.clip();
    const x = e.x + lx * 14, y = e.y + ly * 13, g = ctx.createRadialGradient(x - 5, y - 6, 1, x, y, 17); g.addColorStop(0, '#6a5238'); g.addColorStop(0.5, '#24170c'); g.addColorStop(1, '#080402');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 5, y - 6, 4.5, 0, TAU); ctx.fill();
    const h = lid * 72, l = ctx.createLinearGradient(0, e.y - 36, 0, e.y + 36); l.addColorStop(0, shade(METALS[level], 0.35)); l.addColorStop(1, shade(METALS[level], -0.45));
    if (lid > 0.02) { ctx.fillStyle = l; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; ctx.beginPath(); ctx.ellipse(e.x, e.y - 72 + h, 48, 38, 0, 0, TAU); ctx.rect(e.x - 40, e.y - 120, 80, 48 + h); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(e.x - 14, e.y - 18, 14, 7, -0.7, 0, TAU); ctx.fill();
  }
}
export function lamp(ctx, i, state) { // null unlit, true tick, false cross
  const { x, y } = LAMPS[i], lit = state !== null, col = !lit ? '#6c5a40' : state ? '#4fbf6a' : '#d9503c';
  ctx.save(); if (lit) { ctx.shadowColor = col; ctx.shadowBlur = 16; }
  const g = ctx.createRadialGradient(x - 5, y - 6, 1, x, y, 16); g.addColorStop(0, shade(col, 0.75)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.55));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 15, 0, TAU); ctx.fill(); ctx.restore();
  if (lit) mark(ctx, x, y, 8, state);
}
export function mark(ctx, x, y, q, good) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  if (good) { ctx.moveTo(x - q, y); ctx.lineTo(x - q * 0.25, y + q * 0.75); ctx.lineTo(x + q, y - q * 0.75); } else { ctx.moveTo(x - q * 0.8, y - q * 0.8); ctx.lineTo(x + q * 0.8, y + q * 0.8); ctx.moveTo(x + q * 0.8, y - q * 0.8); ctx.lineTo(x - q * 0.8, y + q * 0.8); }
  ctx.strokeStyle = 'rgba(20,8,0,.85)'; ctx.lineWidth = q * 0.85; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = q * 0.42; ctx.stroke(); ctx.restore();
}
export function glare(ctx) {
  const { x, y, r } = PORT; ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  for (let k = 0; k < 12; k++) { ctx.strokeStyle = 'rgba(20,8,0,.07)'; ctx.lineWidth = 4 + k * 4; ctx.beginPath(); ctx.arc(x + 12, y + 15, r + 14, 0, TAU); ctx.stroke(); }
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r - 14, 3.5, 4.3); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r - 14, 4.45, 4.55); ctx.stroke(); ctx.restore();
}
