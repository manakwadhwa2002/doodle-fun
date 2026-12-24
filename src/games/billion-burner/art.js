// The strongroom: ten pallets of a hundred million each, an accountant, and the aunt on the wall.
import { layer, shade, grain, vignette, wood } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
import { solid, line, E, B } from './items.js';
export const W = 720, H = 220;
const SW = 82, SH = 74, DX = 26, DY = 15; // one full stack: front width and height, and the depth of its top
export const SPOTS = [...[0, 1, 2, 3, 4].map((i) => [64 + i * 94, 150]), ...[0, 1, 2, 3, 4].map((i) => [16 + i * 94, 206])];
const EXTRA = [[486, 206], [470, 168]];
const lin = (x, a, b, c, d, ...s) => { const g = x.createLinearGradient(a, b, c, d); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; };
const flat = (x, d, c) => { x.fillStyle = c; x.fill(new Path2D(d)); };

export const room = () => layer(W * 2, H * 2, (x) => {
  x.scale(2, 2); const r = rng('strongroom');
  x.fillStyle = lin(x, 0, 0, W, 130, '#6d7d82', '#4e5c62', '#343f45'); x.fillRect(0, 0, W, 130);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { // steel deposit boxes
    const a = i * 80 + 2, b = j * 60 + 4; x.fillStyle = lin(x, a, b, a + 60, b + 56, 'rgba(255,255,255,.17)', 'rgba(255,255,255,.03)', 'rgba(0,0,0,.2)'); x.fillRect(a, b, 76, 56);
    x.strokeStyle = 'rgba(10,18,22,.55)'; x.lineWidth = 1.6; x.strokeRect(a, b, 76, 56); x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 1; x.beginPath(); x.moveTo(a + 1.5, b + 55); x.lineTo(a + 1.5, b + 1.5); x.lineTo(a + 75, b + 1.5); x.stroke();
    solid(x, E(a + 62, b + 28, 4), '#c79a45', { gloss: 0.8 }); x.fillStyle = '#20282c'; x.fillRect(a + 61.4, b + 27, 1.3, 4); for (const [p, q] of [[6, 6], [70, 6], [6, 50], [70, 50]]) solid(x, E(a + p, b + q, 1.6), '#9aa7ab');
  }
  for (let i = 0; i < 260; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; const b = r.range(0, 130), a = r.range(0, W); x.beginPath(); x.moveTo(a, b); x.lineTo(a + r.range(20, 120), b); x.stroke(); }
  x.fillStyle = lin(x, 0, 126, 0, H, '#59605c', '#8b8f86', '#6c6f69'); x.fillRect(0, 126, W, H);
  x.strokeStyle = 'rgba(30,36,36,.35)'; x.lineWidth = 1.5; for (let i = -4; i < 14; i++) { x.beginPath(); x.moveTo(360 + (i - 5) * 62, 126); x.lineTo(360 + (i - 5) * 108, H); x.stroke(); } for (const b of [146, 176]) { x.beginPath(); x.moveTo(0, b); x.lineTo(W, b); x.stroke(); }
  x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 122, W, 6);
  // The aunt. She looks pleased about something.
  x.save(); x.translate(560, 8); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 14; x.shadowOffsetX = 6; x.shadowOffsetY = 8; x.fillStyle = '#7d5719'; x.fillRect(0, 0, 66, 78); x.shadowColor = 'transparent';
  solid(x, B(0, 0, 66, 78), '#c3933c', { gloss: 0.7 }); solid(x, B(6, 6, 54, 66), '#3d5a52', { gloss: 0.2, round: false });
  solid(x, 'M10 72C12 52 24 48 33 48C42 48 54 52 56 72Z', '#7b3350'); solid(x, E(33, 34, 12, 14), '#e2b48f'); solid(x, 'M18 32C14 12 52 12 48 32C44 22 22 22 18 32Z', '#dcd8d2'); solid(x, E(33, 14, 8, 6), '#dcd8d2'); solid(x, 'M14 24L52 20L50 14L38 15L36 8L26 9L25 16L15 18Z', '#a33b4c');
  for (const a of [28, 38]) { line(x, E(a, 34, 4.3), '#6b4d1c', 1.2); flat(x, E(a + 0.8, 34.6, 1.5), '#2b2230'); } line(x, 'M27 42Q33 47 40 41', '#8a3a34', 1.7); for (let i = 0; i < 7; i++) solid(x, E(24 + i * 3, 50 + Math.sin(i / 6 * 3.14) * 5, 1.8), '#f8f4ea', { gloss: 1 }); solid(x, B(20, 73, 26, 4), '#ead08c');
  x.restore();
  const g = x.createRadialGradient(330, -30, 10, 330, -30, 330); g.addColorStop(0, 'rgba(255,236,190,.5)'); g.addColorStop(1, 'rgba(255,236,190,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  vignette(x, W, H, 0.5); grain(x, W * 2, H * 2, 5, 9);
});
// Front and side of a full stack; the top is drawn separately at whatever height is left.
const stack = layer((SW + DX) * 2, SH * 2 + DY * 2, (x) => {
  x.scale(2, 2); const r = rng('bills'), rows = 10, cols = 4, h = SH / rows, w = SW / cols;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) { const a = i * w, b = DY + j * h, c = shade('#a9bd90', r.range(-0.12, 0.08)); x.fillStyle = lin(x, a, b, a, b + h, shade(c, 0.28), c, shade(c, -0.36)); x.fillRect(a, b, w, h); for (let k = 1; k < 5; k++) { x.fillStyle = 'rgba(40,60,35,.2)'; x.fillRect(a, b + k * h / 5, w, 0.6); } x.fillStyle = lin(x, a + w * 0.36, 0, a + w * 0.64, 0, '#fdf6e0', '#d8c79b'); x.fillRect(a + w * 0.36, b + 0.5, w * 0.28, h - 1); x.fillStyle = 'rgba(20,35,20,.5)'; x.fillRect(a + w - 0.8, b, 0.8, h); }
    for (let i = 0; i < 2; i++) { const a = SW + i * DX / 2, q = DX / 2, b = DY + j * h; x.fillStyle = shade('#6f875f', r.range(-0.18, 0.02)); x.beginPath(); x.moveTo(a, b - i * DY / 2); x.lineTo(a + q, b - (i + 1) * DY / 2); x.lineTo(a + q, b + h - (i + 1) * DY / 2); x.lineTo(a, b + h - i * DY / 2); x.fill(); x.strokeStyle = 'rgba(15,30,15,.45)'; x.lineWidth = 0.7; x.stroke(); }
  }
  const s = x.createLinearGradient(0, 0, SW, 0); s.addColorStop(0, 'rgba(255,250,220,.25)'); s.addColorStop(1, 'rgba(0,10,0,.28)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = s; x.fillRect(0, 0, SW, SH + DY); x.globalCompositeOperation = 'source-over'; grain(x, (SW + DX) * 2, SH * 2 + DY * 2, 3, 12);
});
const top = layer((SW + DX) * 2, DY * 2 + 4, (x) => {
  x.scale(2, 2); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const u = (i, j) => [i * SW / 4 + j * DX / 2, DY + 1 - j * DY / 2], p = [u(i, j), u(i + 1, j), u(i + 1, j + 1), u(i, j + 1)]; x.beginPath(); p.forEach((q) => x.lineTo(...q)); x.closePath(); x.fillStyle = lin(x, p[0][0], 0, p[1][0], 0, '#dbe8bf', '#b9cb9c'); x.fill(); x.strokeStyle = 'rgba(30,55,30,.5)'; x.lineWidth = 0.8; x.stroke(); x.beginPath(); const m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; [m(p[0], p[1], 0.38), m(p[0], p[1], 0.62), m(p[3], p[2], 0.62), m(p[3], p[2], 0.38)].forEach((q) => x.lineTo(...q)); x.fillStyle = '#fbf2d8'; x.fill(); }
});
const board = wood(200, 60, 8, '#9a6b3e');
function pallet(x, a, b, k, bare) { // k = how full, 0..1; (a, b) is the front bottom left
  const sh = x.createLinearGradient(a, 0, a + SW + DX + 14, 0); sh.addColorStop(0, 'rgba(0,0,0,.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = sh; x.beginPath(); x.moveTo(a + 4, b + 5); x.lineTo(a + SW + 16, b + 5); x.lineTo(a + SW + DX + 16, b - DY + 5); x.lineTo(a + DX, b - DY); x.fill();
  if (bare || k < 1) { x.save(); x.beginPath(); x.moveTo(a, b - 6); x.lineTo(a + SW, b - 6); x.lineTo(a + SW + DX, b - DY - 6); x.lineTo(a + DX, b - DY - 6); x.closePath(); x.clip(); x.drawImage(board, a, b - DY - 8, SW + DX, 26); x.fillStyle = 'rgba(20,10,0,.55)'; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(a + i * SW / 5, b - 6); x.lineTo(a + i * SW / 5 + 3, b - 6); x.lineTo(a + i * SW / 5 + DX + 3, b - DY - 6); x.lineTo(a + i * SW / 5 + DX, b - DY - 6); x.fill(); } x.restore(); }
  x.drawImage(board, 0, 20, 160, 10, a, b - 6, SW, 6); x.fillStyle = 'rgba(15,8,0,.75)'; x.fillRect(a + 9, b - 3.5, 26, 3.5); x.fillRect(a + SW - 35, b - 3.5, 26, 3.5); x.fillStyle = '#54361b'; x.beginPath(); x.moveTo(a + SW, b - 6); x.lineTo(a + SW + DX, b - DY - 6); x.lineTo(a + SW + DX, b - DY); x.lineTo(a + SW, b); x.fill();
  if (k <= 0) return; const h = SH * k;
  x.drawImage(stack, 0, (SH - h) * 2, (SW + DX) * 2, (h + DY) * 2, a, b - 6 - h - DY, SW + DX, h + DY);
  // The part of the front face cut off by the crop is covered by the top.
  x.fillStyle = 'rgba(0,0,0,0)'; x.drawImage(top, a, b - 6 - h - DY - 1, SW + DX, DY + 2);
}
// Splits a balance (in cents) over the pallets: front row empties first.
export function piles(cash) { const full = 1e10, out = Array(12).fill(0); let left = cash; for (const i of [0, 1, 2, 3, 4, 9, 8, 7, 6, 5, 10, 11]) { out[i] = Math.min(1, left / full); left = Math.max(0, left - full); } return out; }
export function money(x, cash) {
  const p = piles(cash);
  SPOTS.forEach(([a, b], i) => pallet(x, a, b, p[i] < 0.004 ? 0 : p[i], true)); EXTRA.forEach(([a, b], i) => { if (p[10 + i] > 0.02) pallet(x, a, b, p[10 + i], false); });
  if (cash > 0 && cash < 5e7) { // what is left fits on one pallet with room to spare
    const n = cash >= 1e6 ? 6 : cash >= 1e4 ? 3 : 0, [a, b] = SPOTS[0]; for (let i = 0; i < n; i++) { const q = a + 28 + (i % 3) * 17 + (i > 2 ? 7 : 0), t = b - 16 - (i > 2 ? 6 : 0); solid(x, B(q, t, 16, 6), '#a9bd90', { gloss: 0.3 }); solid(x, B(q + 5, t, 5, 6), '#f6ecd0', { gloss: 0 }); }
    if (!n) for (let i = 0; i < Math.min(6, 1 + cash / 1500); i++) solid(x, E(a + 38 + i * 8, b - 13 + (i % 2) * 3, 5, 2.4), '#dda233', { gloss: 0.9 });
  }
}
export function note(x, a, b, t, s = 1) { // a banknote tumbling
  x.save(); x.translate(a, b); x.rotate(t); x.scale(s, s * (0.35 + 0.65 * Math.abs(Math.cos(t * 2.3)))); x.fillStyle = '#c9dcae'; x.fillRect(-10, -5, 20, 10); x.strokeStyle = '#5f7d50'; x.lineWidth = 1; x.strokeRect(-8.5, -3.5, 17, 7); x.fillStyle = '#7f9c6c'; x.beginPath(); x.arc(0, 0, 2.6, 0, 7); x.fill(); x.restore();
}
// mood: -1 worried .. 1 relieved. blink 0..1. nod in pixels.
export function accountant(x, mood, blink, nod, talk) {
  x.save(); x.translate(648, 0);
  solid(x, 'M-44 190C-46 146 -30 134 0 132C30 134 46 146 44 190Z', '#4b5570', { gloss: 0.3 }); solid(x, 'M-13 133L0 168L13 133L6 128L-6 128Z', '#f8f4ea'); solid(x, 'M-4 139L4 139L6 164L0 170L-6 164Z', '#a33b4c'); line(x, 'M-15 134L-3 172M15 134L3 172', '#333b50', 3); solid(x, B(20, 152, 12, 3), '#f8f4ea');
  x.translate(0, nod); solid(x, B(-7, 118, 14, 16), '#c98f6c'); solid(x, 'M-25 92C-26 64 -14 56 0 56C14 56 26 64 25 92C24 114 12 124 0 124C-12 124 -24 114 -25 92Z', '#dfa983', { gloss: 0.4 });
  solid(x, E(-26, 94, 5, 8), '#cf9671'); solid(x, E(26, 94, 5, 8), '#cf9671'); solid(x, 'M-27 88C-30 70 -22 62 -17 64C-20 72 -22 80 -22 90Z', '#77706a'); solid(x, 'M27 88C30 70 22 62 17 64C20 72 22 80 22 90Z', '#77706a'); line(x, 'M-14 60Q0 53 15 61M-10 64Q2 59 12 65', '#77706a', 1.6);
  const w = Math.max(0, -mood); for (const s of [-1, 1]) { flat(x, E(s * 10.5, 91, 7, 6.6), '#fdfbf5'); flat(x, E(s * 10.5 - 1.6, 92, 2.7, 3), '#2b2230'); if (blink > 0) { x.save(); x.beginPath(); x.rect(s * 10.5 - 8, 83, 16, 15 * blink); x.clip(); flat(x, E(s * 10.5, 91, 7.4, 7), '#d59d77'); x.restore(); } line(x, E(s * 10.5, 91, 9), '#3a3340', 2); line(x, `M${s * 4} ${77 - w * 4}Q${s * 11} ${74 - mood} ${s * 18} ${78 + w * 3}`, '#6b645e', 3.4); }
  line(x, 'M-2 90Q0 88 2 90M-19 90L-26 88M19 90L26 88', '#3a3340', 1.8); solid(x, 'M-4 94C-7 104 7 104 4 94Z', '#d2966f'); solid(x, 'M-15 108C-12 101 -3 101 0 104C3 101 12 101 15 108C8 111 3 109 0 107C-3 109 -8 111 -15 108Z', '#77706a');
  if (talk) solid(x, E(0, 114, 5, 1.2 + talk * 2.6), '#6b2a26', { gloss: 0 }); else line(x, `M-6 ${114 - mood * 1.5}Q0 ${114 + mood * 4} 6 ${114 - mood * 1.5}`, '#8a4a38', 2); if (mood < -0.5) solid(x, 'M20 68C24 74 24 79 20 79C16 79 16 74 20 68Z', '#a8dcec', { gloss: 1 });
  x.restore();
}
export const desk = layer(300, 120, (x) => { // drawn over the accountant, 150 x 60
  x.scale(2, 2); x.drawImage(wood(300, 80, 4, '#6b3f24'), 0, 24, 150, 40); x.fillStyle = 'rgba(255,230,190,.35)'; x.fillRect(0, 24, 150, 2); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 31, 150, 2);
  solid(x, 'M14 25L18 10L46 10L50 25Z', '#c9c2b2', { gloss: 0.4 }); for (let i = 0; i < 9; i++) solid(x, B(20 + (i % 3) * 8 - (i / 3 | 0), 13 + (i / 3 | 0) * 4, 5.5, 2.8), i === 8 ? '#c23b2e' : '#f6f1e4', { gloss: 0.3 }); solid(x, 'M24 10L26 0L42 0L40 10Z', '#fdf9ee', { gloss: 0 }); line(x, 'M29 3L38 3M28 6L37 6', '#888', 0.9);
  for (let i = 0; i < 4; i++) solid(x, B(100 + (i % 2), 21 - i * 3, 34, 3.4), i % 2 ? '#f6efdc' : '#e9dfc6', { gloss: 0 }); solid(x, B(84, 14, 11, 11), '#3f7f8c', { gloss: 0.8 }); line(x, 'M95 17C101 16 101 23 95 22', '#3f7f8c', 2); line(x, 'M86 11Q84 8 87 5M91 11Q89 8 92 5', 'rgba(255,255,255,.35)', 1.4);
});
