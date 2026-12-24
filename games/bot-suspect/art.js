import { layer, grain, wood, vignette, shade } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const W = 720, H = 300;
const TAU = Math.PI * 2;
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const rad = (c, x, y, r, hx, hy, ...s) => { const g = c.createRadialGradient(hx, hy, r * 0.03, x, y, r); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const oval = (c, x, y, a, b, f, t = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, t, 0, TAU); c.fill(); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); };
const curve = (c, col, w, path) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); path(c); c.stroke(); };
const poly = (c, f, ...p) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
const cast = (c, x, y, a, b, k = 0.5) => { c.save(); c.translate(x, y); c.scale(1, b / a); oval(c, 0, 0, a, a, rad(c, 0, 0, a, 0, 0, `rgba(10,6,4,${k})`, `rgba(10,6,4,${k * 0.6})`, 'rgba(10,6,4,0)')); c.restore(); };
const screw = (c, x, y) => { oval(c, x + 1, y + 1.5, 6, 6, 'rgba(0,0,0,.4)'); oval(c, x, y, 5.5, 5.5, rad(c, x, y, 6, x - 2, y - 2, '#f3f5f3', '#8d9592', '#565d5b')); line(c, '#3b413f', 1.5, [x - 3, y - 2], [x + 3, y + 2]); };

export function kiosk() {
  return layer(W * 2, H * 2, (c, w, h) => {
    c.scale(2, 2); const r = rng(31);
    c.fillStyle = '#5a7d7b'; c.fillRect(0, 0, W, H);
    for (let j = -1; j < 8; j++) for (let i = -1; i < 11; i++) { const x = i * 76 + (j % 2 ? 38 : 0), y = j * 42, k = r.range(-0.12, 0.1); box(c, x + 1.5, y + 1.5, 73, 39, 3, lin(c, x, y, x + 73, y + 39, shade('#a9c9bf', k + 0.16), shade('#86aaa1', k), shade('#5f857e', k))); box(c, x + 4, y + 3.5, 66, 2.5, 1, 'rgba(255,255,255,.3)'); }
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetX = 16; c.shadowOffsetY = 18; box(c, 66, 14, 588, 300, 26, '#8b9390'); c.restore();
    box(c, 66, 14, 588, 300, 26, lin(c, 66, 14, 560, 300, '#e3e7e2', '#b4bbb7', '#8b9490', '#a7afab')); box(c, 72, 18, 576, 4, 2, 'rgba(255,255,255,.7)');
    c.save(); c.beginPath(); c.roundRect(66, 14, 588, 300, 26); c.clip(); for (let i = 0; i < 340; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,50,48'},${r.range(0.02, 0.09)})`; c.fillRect(r.range(40, 560), r.range(14, 300), r.range(60, 240), r.range(0.5, 1.2)); } c.restore();
    for (const [x, y] of [[86, 34], [634, 34], [86, 284], [634, 284]]) screw(c, x, y);
    // Dial.
    cast(c, 180, 122, 92, 92, 0.35); oval(c, 172, 116, 84, 84, lin(c, 100, 40, 250, 190, '#f2f4f0', '#7a827f', '#454b49')); oval(c, 172, 116, 74, 74, rad(c, 172, 116, 80, 148, 84, '#fffdf1', '#f2e9d0', '#cdbf9c'));
    for (let i = 0; i < 5; i++) { c.strokeStyle = ['#b23a2a', '#cf7a35', '#d4b04a', '#8aa251', '#3f8252'][i]; c.lineWidth = 13; c.beginPath(); c.arc(172, 124, 55, Math.PI * (1 + i / 5) + 0.02, Math.PI * (1 + (i + 1) / 5) - 0.02); c.stroke(); }
    // Slot and grille.
    box(c, 470, 212, 156, 46, 9, lin(c, 0, 212, 0, 258, '#6d7572', '#c4cbc7')); box(c, 480, 226, 136, 17, 6, '#0c0f0e');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { oval(c, 490 + i * 14.5, 60 + j * 14, 4.2, 4.2, '#1c2220'); oval(c, 490.6 + i * 14.5, 61.2 + j * 14, 4.2, 4.2, 'rgba(255,255,255,.18)'); oval(c, 490 + i * 14.5, 60 + j * 14, 3.6, 3.6, '#121615'); }
    // Rings round the eye.
    cast(c, 372, 158, 128, 124, 0.45); oval(c, 362, 146, 112, 112, lin(c, 270, 50, 460, 250, '#f7f9f6', '#8f9894', '#4a5250', '#9aa39f')); oval(c, 362, 146, 98, 98, lin(c, 280, 60, 440, 230, '#3b4240', '#7d8683', '#d6dcd8')); oval(c, 362, 146, 89, 89, '#0a0d0f');
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; screw(c, 362 + Math.cos(a) * 105, 146 + Math.sin(a) * 105); }
    c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, w, h, 0.35); grain(c, w, h, 9, 9);
  });
}
// h: humanity 0..100. stage 0..14. mood -1..1. lid 0..1. busy: paper coming out of the slot.
export function machine(ctx, { h = 50, stage = 0, mood = 0, lookX = 0, lookY = 0.3, lid = 0, t = 0, busy = 1 } = {}) {
  ctx.save(); ctx.lineCap = 'round';
  const a = Math.PI * (1 + h / 100), nx = 172 + Math.cos(a) * 62, ny = 124 + Math.sin(a) * 62; line(ctx, 'rgba(0,0,0,.3)', 6, [175, 128], [nx + 3, ny + 4]); line(ctx, '#23211b', 5, [172, 124], [nx, ny]); oval(ctx, 172, 124, 10, 10, rad(ctx, 172, 124, 10, 169, 120, '#e07a5c', '#a5301e', '#5c150b'));
  ctx.font = '800 34px ui-rounded,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#2a251a'; ctx.fillText(`${h}%`, 172, 172);
  box(ctx, 112, 212, 120, 40, 6, '#1b2523'); ctx.font = '800 25px ui-rounded,system-ui,sans-serif'; ctx.fillStyle = h >= 50 ? '#9dffb0' : '#ffb08a'; ctx.fillText(h >= 50 ? 'HUMAN' : 'BOT', 172, 241);
  // Glass eye.
  const cx = 362, cy = 146; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 88, 0, TAU); ctx.clip(); oval(ctx, cx, cy, 90, 90, rad(ctx, cx, cy, 90, cx, cy, '#1d2c33', '#0d151a', '#05080a'));
  const ex = cx + lookX * 24, ey = cy + lookY * 22, warm = Math.min(1, stage / 13), iris = [`rgb(${Math.round(120 + warm * 110)},${Math.round(200 - warm * 20)},${Math.round(220 - warm * 130)})`, `rgb(${Math.round(20 + warm * 160)},${Math.round(110 - warm * 10)},${Math.round(150 - warm * 115)})`];
  oval(ctx, ex, ey, 54, 54, rad(ctx, ex, ey, 56, ex - 8, ey - 10, iris[0], iris[1], '#0a1c24')); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1.5; for (let i = 0; i < 28; i++) { const q = i / 28 * TAU + t * 0.05; ctx.beginPath(); ctx.moveTo(ex + Math.cos(q) * 27, ey + Math.sin(q) * 27); ctx.lineTo(ex + Math.cos(q) * 49, ey + Math.sin(q) * 49); ctx.stroke(); }
  oval(ctx, ex, ey, 21 + warm * 7, 21 + warm * 7, '#040607'); oval(ctx, ex - 10, ey - 12, 6, 6, 'rgba(255,255,255,.9)');
  // Steel lids: heavy when suspicious, raised at the inside when worried.
  const drop = 24 + (mood < 0 ? 26 : 0) * -mood + lid * 90, tilt = warm * 16;
  for (const [s, d] of [[1, drop], [-1, 15 + lid * 78]]) { const y = cy - s * 90 + s * d; ctx.fillStyle = lin(ctx, 0, cy - s * 90, 0, y, '#8b9592', '#c8d0cc', '#6d7673'); ctx.beginPath(); ctx.moveTo(cx - 92, cy - s * 96); ctx.lineTo(cx + 92, cy - s * 96); ctx.lineTo(cx + 92, y + (s > 0 ? tilt : 0)); ctx.quadraticCurveTo(cx, y + s * (s > 0 ? 14 - tilt : 14), cx - 92, y + (s > 0 ? tilt : 0)); ctx.fill(); ctx.strokeStyle = '#333b38'; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.ellipse(cx - 32, cy - 46, 42, 17, -0.6, 0, TAU); ctx.fill();
  // Lamps.
  for (const [i, col] of [[0, '#ff6a4a'], [1, '#6fe08a']]) { const on = i ? mood > 0 : mood < 0, x = 520 + i * 56; oval(ctx, x, 146, 18, 18, lin(ctx, x - 16, 130, x + 16, 164, '#eef1ee', '#5b6360')); if (on) oval(ctx, x, 146, 34, 34, rad(ctx, x, 146, 34, x, 146, col, 'rgba(255,255,255,0)')); oval(ctx, x, 146, 12.5, 12.5, rad(ctx, x, 146, 13, x - 4, 141, on ? '#fff' : shade(col, 0.25), on ? col : shade(col, -0.45), shade(col, -0.65))); }
  // Paper.
  if (busy > 0) { const l = 60 * busy; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; box(ctx, 492, 234, 112, l, 1, lin(ctx, 0, 234, 0, 234 + l, '#c3b795', '#fbf4e0', '#fff9ea')); ctx.restore(); for (let i = 0; i < 4; i++) if (l > 16 + i * 12) { ctx.fillStyle = 'rgba(60,50,30,.45)'; ctx.fillRect(504, 246 + i * 12, [82, 64, 88, 40][i], 3); } }
  // What it has put on its own front, over time.
  if (stage >= 3) { ctx.save(); ctx.translate(262, 44); ctx.rotate(-0.07); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 3; box(ctx, -52, -21, 104, 42, 2, '#f8e36a'); ctx.shadowColor = 'transparent'; ctx.fillStyle = '#463a0e'; ctx.font = 'italic 700 20px ui-rounded,system-ui,sans-serif'; ctx.fillText('you matter', 0, 7); ctx.restore(); }
  if (stage >= 6) { ctx.save(); ctx.translate(602, 96); ctx.rotate(0.05); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 4; box(ctx, -34, -40, 72, 62, 3, '#8a5a2e'); ctx.shadowColor = 'transparent'; box(ctx, -28, -34, 60, 50, 1, lin(ctx, 0, -34, 0, 16, '#f0d8a8', '#c99a6a')); box(ctx, -17, -16, 38, 26, 7, lin(ctx, -17, -16, 21, 10, '#f5f7f6', '#8e9896')); box(ctx, -10, -21, 24, 8, 2, '#a8662d'); oval(ctx, -5, -4, 2.4, 2.4, '#222'); oval(ctx, 9, -4, 2.4, 2.4, '#222'); curve(ctx, '#222', 2, (c) => c.arc(2, 0, 6, 0.3, 2.8)); ctx.restore(); }
  if (stage >= 9) { // scarf
    const r = rng(5); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5; curve(ctx, '#8d3b46', 28, (c) => { c.moveTo(254, 222); c.quadraticCurveTo(362, 300, 470, 220); }); curve(ctx, '#8d3b46', 26, (c) => { c.moveTo(420, 258); c.lineTo(436, 306); }); ctx.restore();
    for (let i = 0; i < 40; i++) { const k = i / 39, x = 254 + 216 * k, y = 222 * (1 - k) ** 2 + 600 * k * (1 - k) + 220 * k * k; line(ctx, i % 8 < 3 ? '#ecd9a8' : r() < 0.5 ? '#a94b57' : '#7a2f3a', 4, [x - 2, y - 11], [x + 2, y + 11]); }
  }
  if (stage >= 12) { const q = (t * 0.22) % 1, y = 214 + q * 52; ctx.globalAlpha = Math.min(1, (1 - q) * 3); ctx.fillStyle = lin(ctx, 310, y - 12, 326, y + 8, '#6a6354', '#17140f'); ctx.beginPath(); ctx.moveTo(318, y - 15); ctx.quadraticCurveTo(329, y + 4, 318, y + 8); ctx.quadraticCurveTo(307, y + 4, 318, y - 15); ctx.fill(); oval(ctx, 315, y, 2, 3, 'rgba(255,255,255,.7)'); ctx.globalAlpha = 1; }
  ctx.restore();
}

// Still lifes, 240 x 196. Each stands on a table line at y = 160.
const DRAW = {
  plant(c) { for (const [x, y, t] of [[78, 92, 2.5], [164, 98, -2.4], [98, 70, 2.9], [146, 74, -2.8], [66, 124, 2.7]]) { curve(c, '#7a7a35', 4, (q) => { q.moveTo(120, 112); q.quadraticCurveTo(120 + (x - 120) * 0.5, 52, x, y - 16); }); c.save(); c.translate(x, y - 16); c.rotate(t); poly2(c, '#b8a24a', '#6f6a28', 34); c.restore(); } c.fillStyle = lin(c, 88, 0, 152, 0, '#7fb1c4', '#4c7f95', '#254859'); c.beginPath(); c.moveTo(90, 112); c.lineTo(150, 112); c.lineTo(141, 164); c.lineTo(99, 164); c.fill(); box(c, 85, 104, 70, 13, 3, lin(c, 85, 0, 155, 0, '#a3cddc', '#3c6d83')); oval(c, 170, 162, 10, 4, '#a08b3b', 0.3); oval(c, 76, 165, 9, 4, '#8a7a30', -0.3); },
  bike(c) { oval(c, 88, 134, 30, 30, rad(c, 88, 134, 30, 78, 122, '#8d969b', '#4a5257', '#22282b')); oval(c, 88, 134, 19, 19, '#c7ced1'); oval(c, 88, 134, 6, 6, '#333'); line(c, '#2f3a40', 9, [60, 166], [180, 166]); line(c, '#c44a34', 9, [88, 134], [142, 142], [160, 84]); line(c, '#c44a34', 9, [142, 142], [104, 70]); box(c, 144, 76, 36, 11, 5, '#22282b'); line(c, '#3a4449', 7, [104, 72], [96, 50], [74, 46]);
    c.fillStyle = lin(c, 62, 34, 130, 110, '#7f9cc4', '#4a6898', '#2b4168'); c.beginPath(); c.moveTo(70, 44); c.quadraticCurveTo(94, 30, 124, 46); c.lineTo(134, 104); c.quadraticCurveTo(112, 96, 104, 112); c.quadraticCurveTo(86, 98, 66, 108); c.fill(); for (const x of [82, 98, 114]) curve(c, 'rgba(20,35,65,.45)', 2, (q) => { q.moveTo(x, 46); q.quadraticCurveTo(x - 5, 76, x, 102); }); c.fillStyle = lin(c, 148, 60, 186, 120, '#e8c46a', '#b98a34'); c.beginPath(); c.moveTo(142, 74); c.quadraticCurveTo(162, 62, 186, 76); c.lineTo(192, 126); c.quadraticCurveTo(170, 116, 150, 124); c.fill(); },
  letters(c) { const r = rng(4); for (let i = 0; i < 9; i++) { c.save(); c.translate(120 + r.range(-14, 14), 158 - i * 11); c.rotate(r.range(-0.16, 0.16)); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 3; box(c, -56, -10, 112, 14, 1, lin(c, 0, -10, 0, 4, '#fffaf0', r.pick(['#d9c9a4', '#c9d3d2', '#e2bfa9']))); c.restore(); } c.save(); c.translate(122, 48); c.rotate(-0.13); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; c.shadowOffsetY = 5; box(c, -58, -26, 116, 62, 2, lin(c, -58, -26, 58, 36, '#fffdf5', '#dfd2b4')); c.shadowColor = 'transparent'; line(c, 'rgba(100,80,50,.5)', 2, [-58, -26], [0, 10], [58, -26]); c.save(); c.translate(18, 18); c.rotate(-0.1); c.strokeStyle = '#b52f22'; c.lineWidth = 3; c.strokeRect(-32, -11, 64, 22); c.fillStyle = '#b52f22'; c.font = '800 16px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('URGENT', 0, 6); c.restore(); c.restore(); },
  tap(c) { box(c, 28, 150, 184, 24, 8, lin(c, 0, 150, 0, 174, '#fff', '#b9c6ca')); const m = ['#f6fafb', '#a9b7bd', '#56646b']; box(c, 108, 92, 24, 62, 5, lin(c, 108, 0, 132, 0, ...m)); curve(c, '#5c6a71', 23, (q) => { q.moveTo(120, 92); q.bezierCurveTo(120, 46, 62, 46, 62, 88); }); curve(c, '#c9d5da', 13, (q) => { q.moveTo(117, 92); q.bezierCurveTo(117, 50, 61, 50, 60, 86); }); curve(c, '#fff', 4, (q) => { q.moveTo(112, 84); q.bezierCurveTo(108, 54, 64, 52, 58, 82); }); line(c, '#7c8a91', 10, [120, 72], [168, 56]); oval(c, 172, 55, 12, 9, rad(c, 172, 55, 12, 168, 51, ...m)); c.fillStyle = '#5fb8dc'; c.beginPath(); c.moveTo(61, 100); c.quadraticCurveTo(73, 124, 61, 128); c.quadraticCurveTo(49, 124, 61, 100); c.fill(); oval(c, 58, 118, 2.5, 4, '#fff'); oval(c, 62, 155, 24, 5, 'rgba(95,184,220,.6)'); },
  laundry(c) { const r = rng(9); for (let i = 0; i < 24; i++) { const row = Math.floor(i / 7), x = 120 + r.range(-1, 1) * (74 - row * 18), y = 154 - row * 25 + r.range(-6, 6), col = r.pick(['#d9674f', '#5b86b5', '#e9dfc7', '#7fa06b', '#dbaa4c', '#8a6a9b']), s = r.range(22, 34); c.save(); c.translate(x, y); c.rotate(r.range(-0.6, 0.6)); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 7; c.shadowOffsetY = 4; oval(c, 0, 0, s, s * 0.52, rad(c, 0, 0, s, -s * 0.4, -s * 0.3, shade(col, 0.4), col, shade(col, -0.35))); c.shadowColor = 'transparent'; for (let k = 0; k < 3; k++) curve(c, 'rgba(0,0,0,.16)', 1.6, (q) => { q.moveTo(-s * 0.7, k * 5 - 5); q.quadraticCurveTo(0, k * 8 - 14, s * 0.7, k * 4 - 3); }); c.restore(); } c.save(); c.translate(164, 72); c.rotate(0.5); box(c, -8, -20, 16, 34, 7, '#f4f0e6'); box(c, -8, 6, 30, 15, 7, '#f4f0e6'); box(c, -8, -20, 16, 7, 3, '#c14a3a'); c.restore(); },
  boxes(c) { const b = (x, y, w, h, s) => { c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 9; c.shadowOffsetX = 5; c.shadowOffsetY = 5; box(c, x, y, w, h, 2, lin(c, x, y, x + w, y + h, '#d9aa70', '#b98249', '#8d5c2d')); c.restore(); box(c, x + w / 2 - 8, y, 16, h * 0.36, 0, 'rgba(240,222,180,.7)'); c.fillStyle = '#4a2c10'; c.font = '700 19px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(s, x + w / 2, y + h * 0.72); }; b(38, 100, 92, 66, 'MISC'); b(128, 112, 80, 54, 'MISC 2'); b(66, 38, 84, 64, '???'); },
  dishes(c) { const cols = ['#eef2ef', '#a9c4cc', '#e8d9b8', '#d9907a']; for (let i = 0; i < 9; i++) { const x = 104 + Math.sin(i * 1.7) * 6, y = 162 - i * 9; oval(c, x, y + 4, 52 - (i % 3) * 5, 9, 'rgba(40,30,20,.4)'); oval(c, x, y, 52 - (i % 3) * 5, 9, lin(c, x - 50, y, x + 50, y, '#fff', cols[i % 4], '#7c8784')); } const g = (x, y) => { box(c, x - 20, y - 34, 40, 38, 6, lin(c, x - 20, 0, x + 20, 0, '#efb35a', '#c97f2c', '#8a4d14')); curve(c, '#a5651f', 7, (q) => q.arc(x + 22, y - 15, 11, -1.4, 1.4)); oval(c, x, y - 34, 20, 5, '#5a3110'); }; g(108, 78); g(182, 162); line(c, '#b9c2c2', 5, [70, 78], [58, 36]); oval(c, 57, 31, 8, 12, '#d5dddd', -0.25); },
  bulb(c) { line(c, '#3a3a38', 4, [120, 0], [120, 46]); box(c, 106, 42, 28, 32, 5, lin(c, 106, 0, 134, 0, '#d9c88d', '#927d42', '#51431d')); for (const y of [51, 59, 67]) line(c, 'rgba(40,30,10,.6)', 2, [106, y], [134, y + 2]); c.fillStyle = rad(c, 120, 112, 46, 104, 96, 'rgba(255,255,255,.85)', 'rgba(150,150,140,.75)', 'rgba(60,58,52,.88)'); c.beginPath(); c.moveTo(107, 74); c.bezierCurveTo(104, 88, 78, 94, 78, 118); c.bezierCurveTo(78, 146, 98, 158, 120, 158); c.bezierCurveTo(142, 158, 162, 146, 162, 118); c.bezierCurveTo(162, 94, 136, 88, 133, 74); c.fill(); line(c, '#2a2622', 2.5, [112, 76], [108, 114], [114, 106]); line(c, '#2a2622', 2.5, [128, 76], [132, 112], [128, 120]); oval(c, 120, 140, 26, 12, 'rgba(25,20,16,.5)'); },
  lamp(c) { oval(c, 120, 96, 104, 90, rad(c, 120, 96, 104, 120, 96, 'rgba(255,236,160,.75)', 'rgba(255,220,130,0)')); box(c, 114, 86, 12, 72, 3, lin(c, 114, 0, 126, 0, '#e4bf6e', '#7c5718')); oval(c, 120, 160, 36, 9, lin(c, 84, 0, 156, 0, '#e4bf6e', '#7c5718')); c.fillStyle = lin(c, 0, 34, 0, 96, '#fff6cf', '#ffe08c'); c.beginPath(); c.moveTo(92, 34); c.lineTo(148, 34); c.lineTo(174, 96); c.lineTo(66, 96); c.fill(); for (const k of [-20, 0, 20]) line(c, 'rgba(180,120,40,.3)', 2, [120 + k, 34], [120 + k * 1.9, 96]); },
  cushion(c) { c.fillStyle = rad(c, 120, 110, 86, 92, 76, '#f3a184', '#cd5f4c', '#7c2b26'); c.beginPath(); c.moveTo(48, 56); c.quadraticCurveTo(120, 72, 192, 56); c.quadraticCurveTo(178, 110, 194, 166); c.quadraticCurveTo(120, 150, 46, 166); c.quadraticCurveTo(62, 110, 48, 56); c.fill(); for (let i = -4; i < 5; i++) curve(c, 'rgba(255,230,200,.28)', 3, (q) => { q.moveTo(120 + i * 15, 64); q.quadraticCurveTo(120 + i * 13, 110, 120 + i * 16, 156); }); oval(c, 120, 108, 7, 6, '#f7d9b0'); },
  book(c) { c.save(); c.translate(120, 112); c.rotate(-0.12); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 12; c.shadowOffsetX = 6; c.shadowOffsetY = 8; box(c, -46, -62, 96, 120, 4, '#efe6cd'); box(c, -52, -66, 96, 120, 4, lin(c, -52, -66, 44, 54, '#5a8f86', '#2f665f', '#173b38')); c.restore(); c.save(); c.translate(120, 112); c.rotate(-0.12); box(c, -52, -66, 12, 120, 3, 'rgba(0,0,0,.3)'); c.strokeStyle = '#e2c272'; c.lineWidth = 2.5; c.strokeRect(-30, -54, 64, 96); oval(c, 2, -8, 15, 15, '#e2c272'); oval(c, 8, -12, 14, 14, '#2f665f'); c.restore(); },
  teapot(c) { curve(c, '#8f3d2c', 13, (q) => q.arc(176, 108, 24, -1.5, 1.6)); c.fillStyle = lin(c, 30, 80, 76, 130, '#e88f6c', '#9d4731'); c.beginPath(); c.moveTo(78, 134); c.quadraticCurveTo(48, 122, 38, 76); c.lineTo(52, 72); c.quadraticCurveTo(60, 98, 86, 104); c.fill(); oval(c, 122, 116, 56, 46, rad(c, 122, 116, 58, 100, 92, '#ffc3a3', '#d9704e', '#7c2f20')); oval(c, 122, 74, 28, 9, '#a94c33'); oval(c, 122, 72, 26, 7, '#e88f6c'); oval(c, 122, 61, 8, 7, rad(c, 122, 61, 8, 119, 58, '#ffc3a3', '#a94c33')); box(c, 90, 156, 64, 8, 3, '#8f3d2c'); for (let i = 0; i < 6; i++) oval(c, 88 + i * 14, 122 + Math.sin(i) * 3, 4.5, 4.5, 'rgba(255,240,210,.85)'); },
};
function poly2(c, a, b, l) { c.fillStyle = lin(c, -10, 0, 10, 0, a, b); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-l * 0.5, -l * 0.3, -l * 0.3, -l * 0.9, 0, -l); c.bezierCurveTo(l * 0.3, -l * 0.9, l * 0.5, -l * 0.3, 0, 0); c.fill(); }
const WALLS = ['#c9b79a', '#9fb3ad', '#b9a3a0', '#a8b08f', '#b5b9c6'];
export function tile(id) {
  const i = Object.keys(DRAW).indexOf(id);
  return layer(240, 196, (c, w, h) => {
    const wall = WALLS[i % 5]; c.fillStyle = lin(c, 0, 0, w, h, shade(wall, 0.35), wall, shade(wall, -0.4)); c.fillRect(0, 0, w, h);
    c.drawImage(wood(240, 60, 40 + i, ['#8a5a34', '#6f4a30', '#9a6a3e'][i % 3]), 0, 146); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 145, w, 3);
    if (id !== 'bulb') cast(c, 130, 167, 86, 14, 0.6); c.lineCap = 'round'; c.lineJoin = 'round'; DRAW[id](c); vignette(c, w, h, 0.4); grain(c, w, h, i + 3, 10);
  });
}
const PLUG = [
  (c) => { box(c, 142, 62, 58, 34, 5, lin(c, 0, 62, 0, 96, '#dfe3e2', '#8b9492')); box(c, 198, 69, 22, 20, 2, '#c9a85a'); },
  (c) => { poly(c, lin(c, 0, 50, 0, 108, '#5f7fae', '#2b426b'), [146, 50], [206, 56], [206, 102], [146, 108]); for (let i = 0; i < 9; i++) oval(c, 164 + (i % 5) * 9, i < 5 ? 72 : 86, 2.6, 2.6, '#e6d18c'); },
  (c) => { box(c, 146, 64, 44, 30, 8, lin(c, 0, 64, 0, 94, '#3f4446', '#15181a')); box(c, 188, 74, 24, 10, 2, '#cdd5d6'); },
  (c) => { box(c, 124, 40, 80, 76, 10, lin(c, 124, 40, 204, 116, '#454b4d', '#17191a')); box(c, 138, 56, 52, 20, 2, '#d8d2bd'); box(c, 146, 114, 8, 18, 1, '#cfc39a'); box(c, 176, 114, 8, 18, 1, '#cfc39a'); },
];
export function cable(i) {
  return layer(240, 150, (c, w, h) => {
    c.drawImage(wood(240, 150, 60 + i, '#7a5030'), 0, 0); c.lineCap = 'round'; const col = ['#b9bdb9', '#c9b98f', '#2b2e30', '#33383a'][i];
    for (const [cc, lw, dy] of [['rgba(0,0,0,.35)', 11, 5], [shade(col, -0.35), 11, 0], [col, 6, -1.5]]) curve(c, cc, lw, (q) => { q.moveTo(146, 79 + dy); q.bezierCurveTo(60, 70 + dy, 12, 20 + dy, 40, 88 + dy); q.bezierCurveTo(62, 140 + dy, 116, 126 + dy, 96, 84 + dy); q.bezierCurveTo(80, 48 + dy, 26, 60 + dy, 34, 118 + dy); q.quadraticCurveTo(38, 142 + dy, 90, 136 + dy); });
    PLUG[i](c); vignette(c, w, h, 0.4); grain(c, w, h, i, 9);
  });
}
// Microwave at night, 600 x 250. left: seconds. open: door open.
export function oven(ctx, left, open, t) {
  ctx.fillStyle = lin(ctx, 0, 0, 600, 250, '#26344a', '#141c2b'); ctx.fillRect(0, 0, 600, 250); ctx.fillStyle = lin(ctx, 0, 210, 0, 250, '#4a3a30', '#1f1814'); ctx.fillRect(0, 212, 600, 38);
  cast(ctx, 310, 220, 260, 22, 0.7); box(ctx, 56, 22, 488, 192, 14, lin(ctx, 56, 22, 544, 214, '#8c959c', '#4c545b', '#24292e')); box(ctx, 62, 25, 476, 3, 2, 'rgba(255,255,255,.45)');
  box(ctx, 76, 40, 312, 156, 10, '#0c0e10'); const g = open ? '#fff0c0' : '#ffc45c'; ctx.fillStyle = rad(ctx, 232, 110, 190, 232, 84, g, open ? '#e0b060' : '#a35a16', '#2a1204'); ctx.beginPath(); ctx.roundRect(88, 50, 288, 136, 6); ctx.fill();
  oval(ctx, 232, 170, 104, 12, 'rgba(255,255,255,.35)'); const s = Math.sin(t * 1.4) * 22; oval(ctx, 232 + s, 164, 48, 9, '#e9eef0'); ctx.fillStyle = lin(ctx, 184 + s, 0, 280 + s, 0, '#f3f7f8', '#8fa0a8'); ctx.beginPath(); ctx.moveTo(186 + s, 128); ctx.lineTo(278 + s, 128); ctx.quadraticCurveTo(268 + s, 166, 232 + s, 166); ctx.quadraticCurveTo(196 + s, 166, 186 + s, 128); ctx.fill(); oval(ctx, 232 + s, 128, 46, 10, '#d98a3a'); for (let i = 0; i < 6; i++) oval(ctx, 200 + s + i * 13, 126 + (i % 2) * 5, 6, 4, i % 2 ? '#7a9a3f' : '#f3c98a'); ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) curve(ctx, 'rgba(255,255,255,.35)', 5, (q) => { const x = 208 + s + i * 24, y = 112; q.moveTo(x, y); q.bezierCurveTo(x - 12, y - 14 - i * 3, x + 12, y - 26, x + Math.sin(t * 3 + i) * 5, y - 44); });
  if (!open) { ctx.fillStyle = 'rgba(10,8,6,.3)'; for (let y = 54; y < 184; y += 6) ctx.fillRect(88, y, 288, 2); }
  box(ctx, 402, 40, 126, 62, 6, '#07140f'); ctx.font = '700 52px ui-monospace,Menlo,Consolas,monospace'; ctx.textAlign = 'center'; ctx.fillStyle = left <= 0 ? '#ff7a5a' : '#7dffb0'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14; ctx.fillText(`0:${String(Math.max(0, Math.ceil(left))).padStart(2, '0')}`, 465, 90); ctx.shadowBlur = 0;
  for (let i = 0; i < 9; i++) box(ctx, 408 + (i % 3) * 40, 114 + Math.floor(i / 3) * 27, 34, 21, 4, lin(ctx, 0, 114, 0, 200, '#aab2b8', '#5a6269'));
}
// A hallway with a door, 600 x 250.
export function doorway(through) {
  return layer(600, 250, (c, w, h) => {
    c.fillStyle = lin(c, 0, 0, 600, 200, through ? '#d7c3a5' : '#a9b5ae', through ? '#a98f70' : '#6f8078'); c.fillRect(0, 0, w, h); c.drawImage(wood(600, 60, 71, '#7a4e2e'), 0, 200); box(c, 0, 190, 600, 12, 0, '#efe8d6');
    if (through) { // the room, with nothing that helps
      cast(c, 150, 214, 120, 16); box(c, 60, 128, 180, 84, 16, lin(c, 60, 128, 240, 212, '#7f9a9b', '#3f5a5e')); box(c, 72, 152, 156, 40, 12, '#93afb0'); box(c, 330, 34, 96, 74, 3, '#7c5a34'); box(c, 338, 42, 80, 58, 1, lin(c, 0, 42, 0, 100, '#9cc4d6', '#6f9464')); cast(c, 500, 214, 52, 10); box(c, 494, 96, 8, 116, 2, '#5b4630'); poly(c, lin(c, 460, 50, 540, 100, '#fff2c4', '#dfb45f'), [474, 46], [522, 46], [542, 100], [454, 100]);
      c.fillStyle = 'rgba(40,25,10,.55)'; c.font = '800 88px ui-rounded,system-ui,sans-serif'; c.fillText('?', 270, 116);
    } else { cast(c, 318, 206, 96, 12); box(c, 226, 14, 148, 190, 4, '#efe8d6'); box(c, 238, 24, 124, 180, 2, '#1c1512'); poly(c, lin(c, 238, 0, 330, 0, '#a9683c', '#6d3d20'), [238, 24], [326, 38], [326, 214], [238, 204]); poly(c, 'rgba(0,0,0,.2)', [252, 46], [312, 54], [312, 110], [252, 108]); poly(c, 'rgba(0,0,0,.2)', [252, 122], [312, 126], [312, 194], [252, 188]); oval(c, 316, 122, 6, 7, rad(c, 316, 122, 7, 314, 119, '#fff0b8', '#a97a22')); box(c, 70, 40, 84, 100, 3, '#7c5a34'); box(c, 78, 48, 68, 84, 1, lin(c, 0, 48, 0, 132, '#e8d9b8', '#b98d68')); box(c, 440, 120, 100, 8, 2, '#7c5a34'); for (let i = 0; i < 4; i++) { box(c, 452 + i * 24, 128, 4, 12, 1, '#444'); } }
    vignette(c, w, h, 0.4); grain(c, w, h, 17, 9);
  });
}
