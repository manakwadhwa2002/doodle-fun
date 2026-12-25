import { layer, shade, grain, wood, vignette } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const W = 720, H = 720;
const TAU = Math.PI * 2;
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const rad = (c, x, y, r, hx, hy, ...s) => { const g = c.createRadialGradient(hx, hy, r * 0.03, x, y, r); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const oval = (c, x, y, a, b, f, t = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, t, 0, TAU); c.fill(); };
const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

// Studio board with dried paint, and a sheet of heavy paper pinned to it.
export function studio() {
  return layer(W * 1.5, H * 1.5, (c, w, h) => {
    c.scale(1.5, 1.5); const r = rng(61); c.drawImage(wood(720, 720, 33, '#7c5736'), 0, 0);
    for (let i = 0; i < 60; i++) { const side = r.int(0, 3), u = r.range(0, 720), v = r.range(0, 20), x = side === 0 ? u : side === 1 ? u : side === 2 ? v : 720 - v, y = side === 0 ? v : side === 1 ? 720 - v : u, col = r.pick(['#c84b35', '#e0a83c', '#3c6fa0', '#4f8a5c', '#efe6d2', '#23333b']); c.save(); c.translate(x, y); c.rotate(r.range(0, 3)); oval(c, 1, 2, 12, 4, 'rgba(0,0,0,.25)'); oval(c, 0, 0, r.range(4, 15), r.range(2, 5), col); oval(c, -2, -1, 3, 1, shade(col, 0.5)); c.restore(); }
    c.save(); c.shadowColor = 'rgba(20,8,0,.6)'; c.shadowBlur = 30; c.shadowOffsetX = 12; c.shadowOffsetY = 16; c.fillStyle = '#f4ecd9'; c.beginPath(); c.moveTo(24, 24); for (let i = 0; i <= 60; i++) c.lineTo(24 + i * 11.2, 24 + r.range(-1.6, 1.6)); for (let i = 0; i <= 60; i++) c.lineTo(696 + r.range(-1.6, 1.6), 24 + i * 11.2); for (let i = 60; i >= 0; i--) c.lineTo(24 + i * 11.2, 696 + r.range(-1.6, 1.6)); for (let i = 60; i >= 0; i--) c.lineTo(24 + r.range(-1.6, 1.6), 24 + i * 11.2); c.fill(); c.restore();
    c.save(); c.beginPath(); c.rect(25, 25, 670, 670); c.clip(); c.fillStyle = lin(c, 24, 24, 700, 700, '#fffaf0', '#f5ecd8', '#e2d3b4'); c.fillRect(24, 24, 672, 672);
    for (let i = 0; i < 900; i++) { const x = r.range(24, 696), y = r.range(24, 696), a = r.range(0, 6.3), l = r.range(4, 15); c.strokeStyle = r() < 0.5 ? 'rgba(120,90,50,.09)' : 'rgba(255,255,255,.4)'; c.lineWidth = r.range(0.6, 1.5); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.6) * l * 1.6, y + Math.sin(a + 0.6) * l * 1.6); c.stroke(); }
    c.save(); c.globalAlpha = 0.3; c.fillStyle = '#fffdf0'; c.transform(1, 0, -0.35, 1, 0, 0); c.fillRect(150, 0, 170, 720); c.fillRect(340, 0, 170, 720); c.restore();
    c.strokeStyle = 'rgba(120,70,25,.2)'; c.lineWidth = 5; c.beginPath(); c.arc(648, 640, 44, 0.5, 5.7); c.stroke(); c.restore();
    for (const [x, y, col] of [[46, 46, '#c4402c'], [674, 46, '#2f6f9c'], [46, 674, '#d9a22f'], [674, 674, '#3f7d4d']]) { oval(c, x + 6, y + 9, 12, 8, 'rgba(30,15,0,.35)'); oval(c, x, y, 12, 12, rad(c, x, y, 12, x - 4, y - 5, shade(col, 0.6), col, shade(col, -0.45))); oval(c, x - 1, y - 2, 6.5, 6, shade(col, 0.16)); }
    c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, w, h, 0.22); grain(c, w, h, 21, 9);
  });
}
// Ink: a wet edge, a dark body and a thin shine.
export function ink(c, p, width = 9, bad = null) {
  if (!p.length) return; c.save(); c.lineCap = c.lineJoin = 'round';
  const path = () => { c.beginPath(); c.moveTo(...p[0]); if (p.length === 1) c.lineTo(p[0][0] + 0.1, p[0][1]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); if (p.length > 1) c.lineTo(...p.at(-1)); };
  path(); c.strokeStyle = 'rgba(40,34,60,.2)'; c.lineWidth = width + 5; c.stroke(); path(); c.strokeStyle = '#1b1a28'; c.lineWidth = width; c.stroke(); c.translate(-width * 0.17, -width * 0.2); path(); c.strokeStyle = 'rgba(140,150,200,.35)'; c.lineWidth = width * 0.22; c.stroke(); c.translate(width * 0.17, width * 0.2);
  if (bad) for (let i = 1; i < p.length; i++) if (bad[i] > 0.075) { c.strokeStyle = '#c23a26'; c.lineWidth = width * 0.6; c.beginPath(); c.moveTo(...p[i - 1]); c.lineTo(...p[i]); c.stroke(); }
  c.restore();
}
export function ideal(c, p, k) { // gold, drawn in as k goes to 1
  const n = Math.max(2, Math.round(p.length * k)); c.save(); c.lineCap = c.lineJoin = 'round'; for (const [col, w, d] of [['rgba(90,50,0,.35)', 7, 2], ['#d9a22f', 5, 0], ['#fff0b0', 1.6, -1]]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash([16, 11]); c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(p[i][0] + d, p[i][1] + d); c.stroke(); } c.restore();
}
export function ring(c, x, y, t) {
  x = Math.max(40, Math.min(W - 40, x)); y = Math.max(40, Math.min(H - 40, y)); const r = 34 + Math.sin(t * 4) * 2.5; c.save(); c.lineCap = 'round'; for (const [col, w] of [['rgba(255,250,235,.9)', 11], ['#c23a26', 6]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0.4, 0.4 + TAU * 0.94); c.stroke(); } c.restore();
}
export function stamp(c, s, k) {
  const z = 1 + (1 - Math.min(1, k)) * 0.8; c.save(); c.translate(610, 632); c.rotate(-0.14); c.scale(z, z); c.globalAlpha = Math.min(1, k) * 0.92; const col = s >= 70 ? '#22643b' : '#a92e1c'; box(c, -72, -44, 144, 84, 12, 'rgba(255,250,235,.8)'); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.roundRect(-68, -40, 136, 76, 10); c.stroke(); c.fillStyle = col; c.font = '900 56px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(`${s}%`, 0, 18); c.restore();
}
// The keyboard pen: a nib that points the way it will go.
export function nib(c, pen, t) {
  c.save(); c.translate(pen.x, pen.y); c.strokeStyle = 'rgba(194,58,38,.85)'; c.lineWidth = 4; c.setLineDash([9, 8]); c.lineDashOffset = -t * 20; c.beginPath(); c.moveTo(Math.cos(pen.a) * 14, Math.sin(pen.a) * 14); c.lineTo(Math.cos(pen.a) * 74, Math.sin(pen.a) * 74); c.stroke(); c.setLineDash([]); c.translate(Math.cos(pen.a) * 82, Math.sin(pen.a) * 82); c.rotate(pen.a); c.fillStyle = '#c23a26'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-8, -10); c.lineTo(-8, 10); c.fill(); c.restore();
  c.save(); c.translate(pen.x, pen.y); c.rotate(0.75); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; c.shadowOffsetX = 6; c.shadowOffsetY = 8; c.fillStyle = lin(c, -10, 0, 10, 0, '#fff2bd', '#d2a03c', '#7a5212'); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-12, -18, -8, -38); c.lineTo(8, -38); c.quadraticCurveTo(12, -18, 0, 0); c.fill(); box(c, -10, -140, 20, 104, 7, lin(c, -10, 0, 10, 0, '#7d8fb8', '#33456f', '#151f3a')); c.shadowColor = 'transparent'; c.strokeStyle = '#4a300a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -24); c.stroke(); oval(c, 0, -26, 2.4, 2.4, '#4a300a'); c.restore();
}
const wall = layer(300, 300, (c) => {
  c.fillStyle = lin(c, 0, 0, 300, 300, '#8a3038', '#5d1a25', '#33101a'); c.fillRect(0, 0, 300, 300); c.strokeStyle = 'rgba(255,190,150,.13)'; c.lineWidth = 2; for (let y = -20; y < 320; y += 50) for (let x = -20; x < 320; x += 50) { const q = x + ((y / 50) % 2 ? 25 : 0); c.beginPath(); c.moveTo(q, y - 20); c.bezierCurveTo(q + 22, y - 4, q + 14, y + 14, q, y + 20); c.bezierCurveTo(q - 14, y + 14, q - 22, y - 4, q, y - 20); c.moveTo(q, y - 9); c.lineTo(q, y + 12); c.stroke(); } vignette(c, 300, 300, 0.5); grain(c, 300, 300, 4, 9);
});
const down = (() => { const r = rng(17); return Array.from({ length: 190 }, () => [r.range(0, TAU), Math.sqrt(r()) * 0.93, r.range(6, 15), r.range(-0.3, 0.3)]); })();
// The critic, 300 x 300. ego 0..1 swells him; mood -1..1; talk 0..1 opens the beak.
export function critic(c, { ego = 0, mood = 0, talk = 0, blink = 0, look = 0, t = 0 } = {}) {
  c.drawImage(wall, 0, 0); const R = 88 + ego * 28 + Math.sin(t * 1.6) * 1.5, x = 150, y = 282 - R; c.save(); c.lineCap = 'round';
  c.save(); c.translate(x + 24, 284); c.scale(1, 0.14); oval(c, 0, 0, R * 1.15, R * 1.15, rad(c, 0, 0, R * 1.15, 0, 0, 'rgba(0,0,0,.65)', 'rgba(0,0,0,0)')); c.restore();
  for (const s of [-1, 1]) { c.strokeStyle = '#a5672e'; c.lineWidth = 6; for (const k of [-10, 0, 10]) { c.beginPath(); c.moveTo(x + s * 24, 276); c.lineTo(x + s * 24 + k, 290); c.stroke(); } }
  c.fillStyle = lin(c, x + R * 0.6, y, x + R * 1.4, y + 40, '#5d6b80', '#2b3444'); c.beginPath(); c.moveTo(x + R * 0.7, y + R * 0.5); c.lineTo(x + R * 1.3, y + R * 0.78); c.lineTo(x + R * 0.66, y + R * 0.86); c.fill();
  oval(c, x, y, R, R, rad(c, x, y, R * 1.06, x - R * 0.42, y - R * 0.46, '#a9b8cd', '#6d7d97', '#3b465a', '#232b3a')); oval(c, x - R * 0.06, y + R * 0.36, R * 0.74, R * 0.62, rad(c, x, y + R * 0.4, R * 0.8, x - R * 0.36, y + R * 0.02, '#ffd3a0', '#e08552', '#a84c2c', 'rgba(110,40,28,.2)'));
  for (const [a, q, l, w] of down) { const fx = x + Math.cos(a) * q * R, fy = y + Math.sin(a) * q * R, chest = fy > y - R * 0.05 && Math.hypot((fx - x) / 0.74, (fy - y - R * 0.36) / 0.62) < R; c.strokeStyle = chest ? (w > 0 ? 'rgba(255,225,180,.4)' : 'rgba(120,40,20,.3)') : w > 0 ? 'rgba(210,222,240,.26)' : 'rgba(15,20,32,.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + w * 14, fy + l * 0.6, fx + (fx - x) * 0.04 + w * 8, fy + l); c.stroke(); }
  for (const s of [-1, 1]) { c.save(); c.translate(x + s * R * 0.86, y + R * 0.05); c.rotate(s * -0.18); oval(c, 0, R * 0.26, R * 0.21, R * 0.5, lin(c, -R * 0.2, 0, R * 0.2, R * 0.6, '#7f90ab', '#445069', '#1e2636')); c.strokeStyle = 'rgba(210,222,240,.3)'; c.lineWidth = 2; for (const k of [0.1, 0.3, 0.5]) { c.beginPath(); c.arc(0, R * k, R * 0.17, 0.3, 2.8); c.stroke(); } c.restore(); }
  // Face.
  const fy = y - R * 0.34, e = 17; for (const s of [-1, 1]) {
    const ex = x + s * 29; oval(c, ex, fy, e + 4, e + 4, '#2c3547'); oval(c, ex, fy, e, e, rad(c, ex, fy, e, ex - 5, fy - 6, '#fffdf4', '#efe5cc', '#b8a988')); oval(c, ex + look * 5, fy + 3, 8, 8, '#17130f'); oval(c, ex + look * 5 - 3, fy, 2.6, 2.6, '#fff');
    const lid = Math.max(blink, mood > 0.4 ? 0.22 : 0.44); c.save(); c.beginPath(); c.arc(ex, fy, e + 0.6, 0, TAU); c.clip(); c.fillStyle = '#58667f'; c.fillRect(ex - 20, fy - 20, 40, 3 + lid * 36); c.fillStyle = '#1d2432'; c.fillRect(ex - 20, fy - 18 + lid * 36, 40, 2.6); c.restore();
    c.strokeStyle = '#1c2230'; c.lineWidth = 6; c.beginPath(); c.moveTo(ex - s * 15, fy - 23 - mood * 4 + (mood < 0 ? 7 : 0)); c.quadraticCurveTo(ex + s * 4, fy - 32 - (s > 0 ? 6 : 0) - mood * 3, ex + s * 19, fy - 24 - (s > 0 ? 6 : 0)); c.stroke();
  }
  c.strokeStyle = '#f0cc6a'; c.lineWidth = 4; c.beginPath(); c.arc(x + 29, fy, 24, 0, TAU); c.stroke(); oval(c, x + 29, fy, 22, 22, 'rgba(220,240,255,.14)'); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3; c.beginPath(); c.arc(x + 29, fy, 17, 3.4, 4.3); c.stroke(); c.strokeStyle = '#d9ab4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 53, fy + 4); c.quadraticCurveTo(x + R * 0.95, fy + 34, x + R * 0.6, y + R * 0.4); c.stroke();
  const by = fy + 19, open = talk * 9; c.fillStyle = '#8f5a16'; c.beginPath(); c.moveTo(x - 11, by + 5); c.lineTo(x + 11, by + 5); c.lineTo(x, by + 21 + open); c.fill(); c.fillStyle = lin(c, x - 14, by - 8, x + 14, by + 14, '#ffe08a', '#e5a22c', '#a86a12'); c.beginPath(); c.moveTo(x - 15, by); c.quadraticCurveTo(x, by - 16, x + 15, by); c.quadraticCurveTo(x + 7, by + 9, x, by + 17); c.quadraticCurveTo(x - 7, by + 9, x - 15, by); c.fill();
  // Cravat with a pin.
  const cy = by + 34; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 7; c.shadowOffsetY = 4; for (const [dx, a, l] of [[-9, 0.32, 44], [9, -0.28, 48], [0, 0.02, 40]]) { c.save(); c.translate(x + dx, cy); c.rotate(a); c.fillStyle = lin(c, -18, 0, 18, 0, '#fbf3df', '#cfa9b6', '#8d5468'); c.beginPath(); c.moveTo(-9, -4); c.quadraticCurveTo(-24, l * 0.6, -14, l); c.quadraticCurveTo(0, l - 9, 14, l); c.quadraticCurveTo(24, l * 0.6, 9, -4); c.fill(); c.restore(); } oval(c, x, cy, 22, 11, lin(c, x - 22, cy - 10, x + 22, cy + 10, '#fff6e4', '#d7b0bd', '#935a6e')); c.shadowColor = 'transparent'; oval(c, x, cy + 1, 5.5, 5.5, rad(c, x, cy, 6, x - 2, cy - 2, '#e8fff6', '#38a583', '#0c4a3a'));
  for (const [dx, a] of [[-7, -0.5], [0, 0], [7, 0.5]]) { c.save(); c.translate(x + dx, y - R + 4); c.rotate(a); c.fillStyle = lin(c, 0, -26, 0, 4, '#93a3bd', '#3b465a'); c.beginPath(); c.moveTo(-5, 4); c.quadraticCurveTo(-7, -14, 2, -26 - (mood < 0 ? 0 : 5)); c.quadraticCurveTo(8, -12, 5, 4); c.fill(); c.restore(); }
  c.restore();
}
// All seven drawings on a gallery wall, 640 x 330.
export function gallery(works) {
  return layer(640, 330, (c, w, h) => {
    c.fillStyle = lin(c, 0, 0, 0, h, '#35565a', '#1c3437'); c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,240,200,.06)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 16, h);
    works.forEach((k, i) => { const top = i < 4, x = top ? 14 + i * 155 : 92 + (i - 4) * 155, y = top ? 16 : 176, s = 138; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14; c.shadowOffsetX = 5; c.shadowOffsetY = 8; box(c, x, y, s, s, 3, lin(c, x, y, x + s, y + s, '#ffe9a8', '#c08d30', '#7a4f12')); c.restore(); box(c, x + 9, y + 9, s - 18, s - 18, 1, '#6b430f'); box(c, x + 11, y + 11, s - 22, s - 22, 1, lin(c, x, y, x + s, y + s, '#fffaf0', '#e9dcc0'));
      if (k.points) { const xs = k.points.map((p) => p[0]), ys = k.points.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), z = 78 / Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0, 1), ox = x + s / 2 - (Math.max(...xs) - x0) * z / 2, oy = y + 21 + (78 - (Math.max(...ys) - y0) * z) / 2; ink(c, k.points.map((p) => [ox + (p[0] - x0) * z, oy + (p[1] - y0) * z]), 4); }
      box(c, x + s / 2 - 34, y + s - 25, 68, 30, 4, lin(c, 0, y + s - 25, 0, y + s + 5, '#f6dc9f', '#b98431')); c.fillStyle = '#2b1a05'; c.font = '800 23px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(`${k.score}%`, x + s / 2, y + s - 2); });
  });
}
