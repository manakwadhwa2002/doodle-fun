import { layer, shade, grain, wood, vignette, sphere } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const W = 720, H = 440;
const TAU = Math.PI * 2;
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const rad = (c, x, y, r, hx, hy, ...s) => { const g = c.createRadialGradient(hx, hy, r * 0.03, x, y, r); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const oval = (c, x, y, a, b, f, t = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, t, 0, TAU); c.fill(); };
const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach((q) => c.lineTo(...q)); c.stroke(); };
const curve = (c, col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); f(c); c.stroke(); };
const shape = (c, f, path) => { c.fillStyle = f; c.beginPath(); path(c); c.fill(); };
const cast = (c, x, y, a, b, k) => { c.save(); c.translate(x, y); c.scale(1, b / a); oval(c, 0, 0, a, a, rad(c, 0, 0, a, 0, 0, `rgba(10,8,6,${k})`, 'rgba(10,8,6,0)')); c.restore(); };
const FLOOR = 408, topOf = (k) => 192 + k * 32; // head height above the floor for each step

// Head: centre at 0,0.
function face(c, blink) {
  shape(c, rad(c, 0, 0, 33, -10, -12, '#ffffff', '#f3f1ea', '#b9b6ab'), (q) => q.ellipse(0, 0, 25, 24, 0, 0, TAU));
  for (const s of [-1, 1]) if (blink) curve(c, '#2a2320', 2.4, (q) => q.arc(s * 10, -5, 4, 0.2, Math.PI - 0.2)); else { oval(c, s * 10, -5, 4.4, 5, '#1d1816'); oval(c, s * 10 - 1.4, -6.8, 1.4, 1.6, '#fff'); }
  shape(c, lin(c, 0, 0, 0, 20, '#ffc15a', '#ee8a24', '#a8500f'), (q) => { q.moveTo(-9, 3); q.quadraticCurveTo(0, -4, 9, 3); q.bezierCurveTo(24, 8, 19, 20, 0, 20); q.bezierCurveTo(-19, 20, -24, 8, -9, 3); });
  curve(c, 'rgba(110,45,5,.65)', 1.8, (q) => { q.moveTo(-16, 13); q.quadraticCurveTo(0, 18, 16, 13); }); for (const s of [-1, 1]) oval(c, s * 4, 6, 1.5, 1.1, '#8a3f0c');
}
const HATS = [null,
  (c) => { oval(c, 0, -17, 33, 7, lin(c, -30, 0, 30, 0, '#4b4744', '#1d1b1a')); shape(c, rad(c, 0, -32, 28, -9, -42, '#77716b', '#383431', '#151312'), (q) => { q.moveTo(-22, -18); q.bezierCurveTo(-26, -54, 26, -54, 22, -18); q.quadraticCurveTo(0, -11, -22, -18); }); curve(c, '#8f2c25', 5, (q) => { q.moveTo(-21, -23); q.quadraticCurveTo(0, -16, 21, -23); }); },
  (c) => { shape(c, rad(c, 4, -26, 36, -10, -34, '#c95a68', '#96293c', '#541020'), (q) => { q.moveTo(-23, -14); q.bezierCurveTo(-34, -38, 12, -46, 34, -30); q.bezierCurveTo(42, -20, 30, -13, 21, -14); q.quadraticCurveTo(0, -20, -23, -14); }); curve(c, '#541020', 4, (q) => { q.moveTo(-22, -14); q.quadraticCurveTo(0, -20, 21, -14); }); line(c, '#96293c', 4, [8, -39], [11, -46]); },
  (c) => { oval(c, 0, -17, 38, 8, lin(c, -36, 0, 36, 0, '#f7e3a2', '#c49a48')); box(c, -21, -41, 42, 24, 3, lin(c, -21, 0, 21, 0, '#fbeab0', '#dcb862', '#a27b32')); box(c, -21, -29, 42, 9, 0, '#2f5a9a'); for (let i = 0; i < 6; i++) line(c, 'rgba(130,90,30,.35)', 1.2, [-17 + i * 7, -40], [-17 + i * 7, -30]); oval(c, 0, -41, 21, 4, '#fdf0c4'); },
  (c) => { shape(c, rad(c, 0, -26, 32, -9, -38, '#8ccbb4', '#3f8f78', '#1b4d40'), (q) => { q.moveTo(-24, -16); q.bezierCurveTo(-25, -52, 25, -52, 24, -16); }); for (let i = -3; i < 4; i++) curve(c, 'rgba(255,255,255,.22)', 2, (q) => { q.moveTo(i * 7, -18); q.quadraticCurveTo(i * 6, -34, i * 2.5, -43); }); box(c, -27, -22, 54, 11, 5, '#f3ead3'); for (let i = -4; i < 5; i++) line(c, 'rgba(120,95,50,.4)', 1.5, [i * 6, -21], [i * 6, -12]); sphere(c, 0, -48, 9, '#f3ead3'); }];
const EYES = [null,
  (c) => { for (const s of [-1, 1]) { oval(c, s * 11, -5, 10, 10, 'rgba(205,232,240,.4)'); curve(c, '#3b2a1c', 3, (q) => q.arc(s * 11, -5, 10, 0, TAU)); } line(c, '#3b2a1c', 3, [-2, -6], [2, -6]); },
  (c) => { oval(c, 11, -5, 11, 11, 'rgba(205,232,240,.5)'); curve(c, '#b98320', 3.4, (q) => q.arc(11, -5, 11, 0, TAU)); curve(c, '#d9ab55', 2, (q) => { q.moveTo(21, 0); q.quadraticCurveTo(32, 24, 24, 44); }); line(c, '#fff', 2, [6, -9], [10, -12]); },
  (c) => { for (const s of [-1, 1]) shape(c, lin(c, 0, -14, 0, 6, '#51565e', '#0d0f12'), (q) => { q.moveTo(s * 1, -12); q.lineTo(s * 23, -13); q.quadraticCurveTo(s * 23, 6, s * 11, 5); q.quadraticCurveTo(s * 2, 4, s * 1, -12); }); line(c, '#0d0f12', 4, [-22, -12], [22, -12]); for (const s of [-15, 8]) line(c, 'rgba(255,255,255,.55)', 2.4, [s, -4], [s + 5, -9]); }];
const LIPS = [null,
  (c) => { for (const s of [-1, 1]) curve(c, '#30211a', 3.2, (q) => { q.moveTo(s * 1, 3); q.quadraticCurveTo(s * 10, 2, s * 17, 6); }); },
  (c) => { for (const s of [-1, 1]) shape(c, lin(c, 0, 0, 0, 24, '#8a6040', '#4b2f1c'), (q) => { q.moveTo(0, 0); q.bezierCurveTo(s * 12, -3, s * 25, 4, s * 22, 24); q.quadraticCurveTo(s * 13, 16, s * 1, 12); }); for (let i = -3; i < 4; i++) line(c, 'rgba(255,220,180,.25)', 1.4, [i * 4, 3], [i * 6, 16]); },
  (c) => { for (const s of [-1, 1]) { shape(c, '#3a2418', (q) => { q.moveTo(0, 1); q.bezierCurveTo(s * 10, -3, s * 18, 9, s * 27, 3); q.quadraticCurveTo(s * 18, 15, s * 2, 9); }); curve(c, '#3a2418', 3, (q) => q.arc(s * 27, -3, 6, s > 0 ? Math.PI * 0.5 : Math.PI * 0.5, s > 0 ? -Math.PI * 0.7 : -Math.PI * 0.3, s > 0)); } }];
const HUE = ['#3f7d52', '#e0b32c', '#2f4a7c', '#b23a38'];
function coat(c, k) { // body centre at 0,0
  const h = HUE[k], f = rad(c, 0, 0, 70, -20, -26, shade(h, 0.4), h, shade(h, -0.55)), long = k === 1 || k === 3;
  shape(c, f, (q) => { q.moveTo(-17, -52); q.bezierCurveTo(-50, -40, -54, 10, -46, long ? 52 : 36); q.quadraticCurveTo(0, long ? 64 : 50, 46, long ? 52 : 36); q.bezierCurveTo(54, 10, 50, -40, 17, -52); q.quadraticCurveTo(0, -44, -17, -52); });
  if (k === 0) { shape(c, '#f7f4ea', (q) => { q.moveTo(-13, -50); q.lineTo(0, -12); q.lineTo(13, -50); }); for (let i = -5; i < 6; i++) line(c, 'rgba(255,255,255,.13)', 3, [i * 8, -40 + Math.abs(i) * 5], [i * 8.6, 40]); line(c, shade(h, -0.5), 3, [0, -12], [0, 43]); for (const y of [0, 15, 30]) oval(c, 5, y, 3.4, 3.4, '#f3ead3'); }
  if (k === 1) { line(c, shade(h, -0.45), 3, [0, -46], [0, 57]); for (const y of [-26, -4, 18, 40]) { box(c, -10, y - 3, 20, 6, 3, '#7b4320'); oval(c, 9, y, 3, 5, '#d8b98a'); } shape(c, shade(h, 0.2), (q) => { q.moveTo(-24, -48); q.quadraticCurveTo(0, -30, 24, -48); q.quadraticCurveTo(0, -60, -24, -48); }); line(c, 'rgba(255,255,255,.6)', 5, [-34, -18], [-38, 22]); }
  if (k === 2) { shape(c, '#f7f4ea', (q) => { q.moveTo(-14, -51); q.lineTo(0, 0); q.lineTo(14, -51); }); shape(c, '#8f2c25', (q) => { q.moveTo(-5, -46); q.lineTo(5, -46); q.lineTo(6, -18); q.lineTo(0, -8); q.lineTo(-6, -18); }); for (const s of [-1, 1]) shape(c, shade(h, 0.18), (q) => { q.moveTo(s * 14, -52); q.lineTo(s * 28, -34); q.lineTo(s * 18, -28); q.lineTo(0, 4); }); for (const y of [12, 27]) for (const x of [-9, 9]) oval(c, x, y, 3.6, 3.6, '#e4b94f'); }
  if (k === 3) { for (const s of [-1, 1]) shape(c, '#f0c9b0', (q) => { q.moveTo(s * 17, -53); q.quadraticCurveTo(s * 20, -20, 0, 10); q.lineTo(0, -4); q.quadraticCurveTo(s * 6, -30, s * 7, -51); }); for (let i = -4; i < 5; i++) { line(c, 'rgba(255,220,200,.18)', 2, [i * 11 - 14, -20], [i * 11 + 10, 54]); line(c, 'rgba(70,0,10,.2)', 2, [i * 11 + 14, -20], [i * 11 - 10, 54]); } box(c, -48, 10, 96, 11, 4, '#7d1d22'); line(c, '#f0c9b0', 4, [6, 16], [13, 40]); line(c, '#f0c9b0', 4, [4, 16], [2, 38]); }
}
const wing = (c, s, k) => shape(c, rad(c, s * 42, -4, 40, s * 36 - 8, -20, shade(HUE[k], 0.32), shade(HUE[k], -0.05), shade(HUE[k], -0.5)), (q) => { q.moveTo(s * 34, -38); q.bezierCurveTo(s * 62, -26, s * 66, 10, s * 54, 28); q.quadraticCurveTo(s * 42, 24, s * 36, 4); });
const HELD = [
  (c) => { c.save(); c.translate(64, 20); c.rotate(-1.15); shape(c, lin(c, 0, -14, 0, 14, '#7d9a96', '#c9d6cf', '#e8b9a4'), (q) => { q.moveTo(-44, 0); q.quadraticCurveTo(-8, -22, 34, -3); q.lineTo(52, -16); q.lineTo(48, 0); q.lineTo(52, 15); q.lineTo(34, 3); q.quadraticCurveTo(-8, 21, -44, 0); }); oval(c, -32, -3, 3, 3, '#1a1a1a'); for (let i = 0; i < 6; i++) oval(c, -16 + i * 8, -5 + (i % 2) * 4, 2, 2, '#4f6a63'); curve(c, 'rgba(40,60,55,.6)', 2, (q) => q.arc(-28, 0, 9, -0.9, 0.9)); c.restore(); },
  (c) => { c.save(); c.translate(64, 2); c.rotate(-1.25); box(c, -50, -11, 100, 22, 11, lin(c, 0, -11, 0, 11, '#f0c27c', '#c98a3c', '#855019')); for (let i = -3; i < 4; i++) line(c, '#fbe3b4', 4, [i * 13 - 4, 6], [i * 13 + 5, -7]); c.restore(); },
  (c) => { c.save(); c.translate(66, 22); c.rotate(0.08); curve(c, '#7b4320', 5, (q) => { q.moveTo(0, -44); q.lineTo(0, -54); q.arc(8, -54, 8, Math.PI, 0); }); shape(c, lin(c, -12, 0, 12, 0, '#8a6bb0', '#5b3d86', '#2f1c4c'), (q) => { q.moveTo(-3, -44); q.quadraticCurveTo(-17, -8, -4, 48); q.lineTo(4, 48); q.quadraticCurveTo(17, -8, 3, -44); }); line(c, 'rgba(0,0,0,.35)', 2, [-1, -40], [-2, 44]); box(c, -13, -4, 26, 6, 3, '#d9ab55'); line(c, '#c9c9c9', 4, [0, 48], [0, 60]); c.restore(); },
  (c) => { box(c, 40, 32, 56, 42, 5, lin(c, 40, 32, 96, 74, '#a5673a', '#6f3c1c', '#3b1c0b')); curve(c, '#4a2410', 5, (q) => { q.moveTo(58, 33); q.quadraticCurveTo(68, 17, 78, 33); }); line(c, 'rgba(0,0,0,.35)', 2, [40, 47], [96, 47]); for (const x of [50, 80]) box(c, x, 43, 8, 9, 2, '#e4b94f'); }];
export function goose(c, x, floor, p, blink) {
  const k = p.tall, legs = 26 + k * 13, neck = topOf(k) - 24 - legs - 108, by = -legs - 52, hy = -topOf(k) + 24; c.save(); c.translate(x, floor); c.lineCap = c.lineJoin = 'round';
  for (const s of [-1, 1]) { line(c, '#d9781f', 8, [s * 17, -legs - 8], [s * 17, -5]); line(c, '#ffb14c', 2.4, [s * 17 - 2, -legs], [s * 17 - 2, -8]); shape(c, lin(c, 0, -8, 0, 4, '#ffb14c', '#c2621a'), (q) => { q.moveTo(s * 17 - 4, -8); q.lineTo(s * 17 - 19, 2); q.quadraticCurveTo(s * 17 - 9, -1, s * 17 - 5, 4); q.quadraticCurveTo(s * 17, -1, s * 17 + 6, 4); q.quadraticCurveTo(s * 17 + 9, -1, s * 17 + 19, 2); q.lineTo(s * 17 + 4, -8); }); }
  c.save(); c.translate(0, by); shape(c, rad(c, 0, 10, 60, -18, -8, '#fff', '#eeebe2', '#aaa699'), (q) => q.ellipse(0, 4, 47, 53, 0, 0, TAU)); c.restore();
  shape(c, lin(c, -17, 0, 17, 0, '#ffffff', '#efece4', '#b3afa3'), (q) => { q.moveTo(-14, hy + 8); q.quadraticCurveTo(-13, hy + 10 + neck * 0.6, -20, by - 40); q.lineTo(20, by - 40); q.quadraticCurveTo(13, hy + 10 + neck * 0.6, 14, hy + 8); });
  c.save(); c.translate(0, by); coat(c, p.coat); wing(c, -1, p.coat); HELD[p.held](c); wing(c, 1, p.coat); oval(c, 55, 26, 9, 8, '#f7f5ee'); oval(c, -52, 28, 9, 8, '#f7f5ee'); c.restore();
  c.save(); c.translate(0, hy); face(c, blink); LIPS[p.lip]?.(c); EYES[p.eyes]?.(c); HATS[p.hat]?.(c); c.restore(); c.restore();
}
const ruler = (c, x0, x1, col, ink) => { c.textAlign = 'left'; c.font = '700 19px ui-rounded,system-ui,sans-serif'; for (let k = 0; k < 5; k++) { const y = FLOOR - topOf(k); line(c, col, 2, [x0, y], [x1, y]); c.fillStyle = ink; c.fillText(`${k + 2} ft`, x0 + 4, y - 5); } };
export function room() {
  return layer(W * 1.6, H * 1.6, (c, w, h) => {
    c.scale(1.6, 1.6); c.lineCap = 'round'; const r = rng(31); c.fillStyle = lin(c, 0, 0, 0, FLOOR, '#5d6b66', '#48544f', '#333c39'); c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(20,28,26,.4)'; c.fillRect(0, 250, W, 158); line(c, 'rgba(220,235,225,.25)', 3, [0, 250], [W, 250]);
    c.drawImage(wood(720, 60, 9, '#6a4a30'), 0, 394, W, 50); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 392, W, 6);
    // Easel and paper.
    cast(c, 176, 420, 170, 18, 0.6); for (const [a, b] of [[40, 24], [308, 326]]) line(c, '#6b4021', 13, [a, 20], [b, 428]); box(c, 14, 408, 322, 15, 4, lin(c, 0, 408, 0, 423, '#c08a56', '#5b341a'));
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 16; c.shadowOffsetX = 7; c.shadowOffsetY = 9; box(c, 26, 14, 298, 396, 3, '#8a6540'); c.restore(); box(c, 34, 22, 282, 384, 2, lin(c, 34, 22, 316, 406, '#fbf6e8', '#efe6cf', '#d9caa8'));
    for (let i = 0; i < 60; i++) { const x = r.range(40, 290), y = r.range(30, 390); line(c, 'rgba(110,95,70,.10)', 1.2, [x, y], [x + r.range(8, 22), y - r.range(8, 22)]); } ruler(c, 38, 312, 'rgba(90,80,70,.28)', 'rgba(90,75,55,.75)');
    box(c, 146, 6, 60, 22, 4, lin(c, 146, 6, 206, 28, '#f3f5f5', '#8e9899')); 
    // Line-up wall.
    box(c, 384, 14, 318, 394, 2, lin(c, 384, 14, 702, 408, '#e6e9e4', '#c9d0ca', '#98a29c')); ruler(c, 388, 698, 'rgba(40,60,60,.35)', 'rgba(40,55,55,.8)'); c.fillStyle = 'rgba(30,40,40,.22)'; c.fillRect(384, 388, 318, 20);
    c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, w, h, 0.4); grain(c, w, h, 12, 9);
  });
}
export const sketch = (c, p, t) => { cast(c, 176, FLOOR - 4, 66, 9, 0.25); goose(c, 176, FLOOR - 6, p, Math.sin(t * 0.9) > 0.992); };
export const suspect = (c, p, t) => { cast(c, 543, FLOOR, 84, 14, 0.6); goose(c, 543, FLOOR, p, Math.sin(t * 1.1 + 2) > 0.985); };
export function sign(c, text) { c.save(); c.translate(543, FLOOR - 6); box(c, -94, -20, 188, 42, 5, lin(c, 0, -20, 0, 22, '#2b3331', '#101514')); c.fillStyle = '#ffe9b0'; c.font = '800 25px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(text, 0, 10, 176); c.restore(); }
export function curtain(c, k) { // k 0 shut .. 1 open
  c.save(); c.beginPath(); c.rect(378, 0, 330, 412); c.clip();
  for (const s of [0, 1]) { const w = 166 * (1 - k * 0.86), x = s ? 708 - w : 378; box(c, x, 10, w, 402, 0, '#5d1f33'); const f = 7, d = w / f; for (let i = 0; i < f; i++) { c.fillStyle = lin(c, x + i * d, 0, x + i * d + d, 0, '#3c0f1f', '#a03a58', '#7a2741', '#3c0f1f'); c.fillRect(x + i * d, 10, d + 0.6, 402); } c.fillStyle = lin(c, 0, 380, 0, 412, 'rgba(217,171,85,0)', 'rgba(217,171,85,.85)'); c.fillRect(x, 392, w, 20); }
  c.restore(); box(c, 372, 4, 342, 14, 7, lin(c, 0, 4, 0, 18, '#f0cf82', '#a87622', '#5e3f0c')); for (const x of [372, 714]) sphere(c, x, 11, 11, '#d9a63c');
  if (k < 0.35) { c.save(); c.globalAlpha = 1 - k / 0.35; c.translate(543, 196); c.rotate(-0.03); box(c, -92, -40, 184, 82, 4, lin(c, 0, -40, 0, 42, '#fbf6e8', '#dccfae')); c.fillStyle = '#5d1f33'; c.textAlign = 'center'; c.font = '800 28px ui-rounded,system-ui,sans-serif'; c.fillText('SUSPECT', 0, -4); c.font = '600 21px ui-rounded,system-ui,sans-serif'; c.fillText('is getting ready', 0, 25, 172); c.restore(); }
}
const BADGE = {
  pip(c) { c.scale(0.84, 0.84); c.translate(0, 9); shape(c, rad(c, 0, 0, 33, -10, -12, '#fff6b8', '#f7d64a', '#b98a14'), (q) => q.ellipse(0, 0, 27, 25, 0, 0, TAU)); for (const a of [-7, 0, 7]) curve(c, '#e0b32c', 3, (q) => { q.moveTo(a * 0.4, -23); q.quadraticCurveTo(a, -33, a * 1.7, -35); }); for (const s of [-1, 1]) { oval(c, s * 11, -4, 6.4, 7.4, '#1d1816'); oval(c, s * 11 - 2, -7, 2.2, 2.4, '#fff'); oval(c, s * 19, 7, 5, 3.4, 'rgba(240,120,90,.5)'); } shape(c, lin(c, 0, 2, 0, 16, '#ffb14c', '#c2621a'), (q) => q.ellipse(0, 9, 10, 7, 0, 0, TAU)); oval(c, 0, 11, 6, 3, '#6d2410'); },
  hatter(c) { c.translate(0, 12); c.scale(0.8, 0.8); face(c); c.save(); HATS[3](c); c.translate(1, -23); c.scale(0.82, 0.82); HATS[1](c); c.translate(-2, -25); c.scale(0.75, 0.75); HATS[4](c); c.restore(); },
  ex(c) { face(c); for (const s of [-1, 1]) line(c, '#5b4a44', 2.6, [s * 5, -13 + 3], [s * 17, -14]); oval(c, 0, -25, 15, 11, rad(c, 0, -25, 16, -5, -30, '#f4d6dd', '#c98a9c', '#7d3f55')); for (let i = 0; i < 9; i++) sphere(c, -20 + i * 5, 29 + Math.sin(i / 8 * Math.PI) * 6, 3.6, '#f2ead8'); },
  tint(c) { face(c); for (const s of [-1, 1]) { shape(c, lin(c, 0, -20, 0, 8, '#ffb35c', '#e24f8f'), (q) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, d = i % 2 ? 8 : 15; q.lineTo(s * 13 + Math.cos(a) * d, -5 + Math.sin(a) * d); } }); line(c, 'rgba(255,255,255,.8)', 2, [s * 13 - 5, -4], [s * 13, -10]); } line(c, '#b8326c', 3, [-3, -6], [3, -6]); },
  hedge(c) { c.translate(0, -6); face(c); const r = rng(4); for (let i = 0; i < 46; i++) { const x = r.range(-36, 36), y = r.range(16, 40); oval(c, x, y, 7, 4.4, r.pick(['#3f8f4e', '#2f6f3c', '#66ad62', '#1f5530']), r.range(-1, 1)); } },
  loud(c) { c.translate(-5, 2); face(c); oval(c, 0, 14, 10, 7, '#5d1408'); oval(c, 0, 17, 6, 3, '#e07f7a'); for (const s of [-1, 1]) line(c, '#5b4a44', 4, [s * 5, -11], [s * 18, -18]); LIPS[1](c); for (const [a, b] of [[-0.55, 1], [0, 1.15], [0.55, 1]]) line(c, '#ffd36b', 4, [28 * Math.cos(a), 10 + 28 * Math.sin(a)], [36 * b * Math.cos(a), 10 + 36 * b * Math.sin(a)]); },
};
export function badge(who, px) { return layer(px, px, (c) => { c.scale(px / 88, px / 88); oval(c, 44, 44, 43, 43, rad(c, 44, 44, 44, 30, 26, '#86a79c', '#4a6a62', '#273c38')); c.beginPath(); c.arc(44, 44, 42, 0, TAU); c.clip(); c.lineCap = c.lineJoin = 'round'; c.translate(44, 44); BADGE[who](c); }); }
