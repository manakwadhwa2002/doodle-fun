import { rng } from '../../shared/rng.js';
import { layer, shade, grain, TAU, lin, glow, box, ball, rod, poly, line } from './kit.js';
import { thing } from './things.js';
export const W = 720, H = 680, CY = 420, LADDER = 205, SIDE = 505;
const kept = {}, once = (k, f) => (kept[k] ||= f());
// Sky colours by stop number: [stop, top, bottom]
const SKY = [[0, '#6aa3cc', '#fbd9a2'], [4, '#4f90c8', '#f3dcc0'], [8, '#3579bd', '#bcdcec'], [11, '#1f5a9f', '#8fc3e6'], [13, '#123a7a', '#6aa6d8'], [15, '#08204f', '#3f80c0'], [17, '#041030', '#214f8c'], [19, '#020818', '#0f2a57'], [21, '#02040d', '#07162f'], [25, '#010207', '#040a18']];
const mix = (a, b, u) => `rgb(${[1, 3, 5].map((i) => { const p = parseInt(a.slice(i, i + 2), 16), q = parseInt(b.slice(i, i + 2), 16); return Math.round(p + (q - p) * u); })})`;
const ease = (a, b, v) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
export function sky(c, u) { const i = Math.max(1, SKY.findIndex((k) => k[0] >= u)), a = SKY[i - 1], b = SKY[i], v = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); c.fillStyle = lin(c, 0, 0, 0, H, mix(a[1], b[1], v), mix(a[2], b[2], v)); c.fillRect(0, 0, W, H); }
const stars = () => once('stars', () => layer(W, H, (c) => { const r = rng(12); for (let i = 0; i < 260; i++) { const x = r.range(0, W), y = r.range(0, H), q = r() ** 4 * 2 + 0.6; c.fillStyle = `rgba(${r.pick(['255,255,255', '255,226,190', '190,216,255'])},${r.range(0.35, 1)})`; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); if (q > 2) glow(c, x, y, 12, '200,220,255', 0.5); } }));
const hills = () => once('hills', () => layer(W, 420, (c) => {
  const r = rng(21); [['#9db7b4', 60, 34], ['#7ca08a', 110, 28], ['#5d8a5c', 170, 22]].forEach(([col, y, a], n) => { c.beginPath(); c.moveTo(0, 420); for (let x = 0; x <= W; x += 12) c.lineTo(x, y + Math.sin(x * 0.008 + n * 2) * a + Math.sin(x * 0.021 + n) * a * 0.3); c.lineTo(W, 420); c.closePath(); c.fillStyle = lin(c, 0, y - a, 0, 420, shade(col, 0.2), shade(col, -0.3)); c.fill(); });
  for (let i = 0; i < 70; i++) { const y = r.range(170, 330), x = r.range(0, W), k = 0.4 + (y - 170) / 200, w = 22 * k; if (r() < 0.55) { ball(c, x, y, 15 * k, 13 * k, r.pick(['#3e6b3a', '#4f7d3c', '#6b8b3f'])); continue; } c.fillStyle = r.pick(['#ead9bd', '#dfc3a0', '#f3ead9']); c.fillRect(x, y, w, 13 * k); poly(c, [[x - 3, y], [x + w / 2, y - 11 * k], [x + w + 3, y]], r.pick(['#a5492f', '#8a4a35', '#5f5a5c'])); c.fillStyle = '#ffd98a'; c.fillRect(x + w * 0.3, y + 4 * k, 4 * k, 4 * k); }
}));
const house = () => once('house', () => layer(420, 830, (c) => { // roof ridge at 60, eaves at 262, ground at 800
  const r = rng(5); c.fillStyle = lin(c, 30, 0, 420, 0, '#c97b58', '#a85a40'); c.fillRect(34, 262, 386, 540);
  for (let y = 264; y < 800; y += 14) for (let x = (y / 14) % 2 ? 34 : 18; x < 420; x += 32) { c.fillStyle = `rgba(${r() < 0.5 ? '70,20,10' : '255,200,160'},${r.range(0.05, 0.22)})`; c.fillRect(Math.max(34, x), y, 30, 12); }
  for (const [x, y] of [[90, 350], [270, 350], [270, 590]]) { box(c, x - 8, y - 8, 106, 136, 4, '#f0e6d2'); box(c, x, y, 90, 120, 2, '#35536a'); poly(c, [[x, y], [x + 60, y], [x + 10, y + 120], [x, y + 120]], 'rgba(255,255,255,.14)'); glow(c, x + 45, y + 90, 60, '255,205,120', 0.75); c.fillStyle = '#f0e6d2'; c.fillRect(x + 42, y, 6, 120); c.fillRect(x, y + 56, 90, 6); }
  box(c, 84, 590, 102, 212, 6, '#2f6e6c'); ball(c, 170, 702, 6, 6, '#d9ab55'); box(c, 104, 612, 62, 60, 4, '#ffdc93');
  box(c, 300, 40, 58, 130, 3, '#9c4f38'); box(c, 290, 34, 78, 16, 3, '#c98a6a');
  poly(c, [[0, 268], [150, 60], [420, 60], [420, 268]], lin(c, 0, 60, 300, 268, '#7d5a58', '#5a3c40', '#3b272d')); c.save(); c.beginPath(); c.moveTo(0, 268); c.lineTo(150, 60); c.lineTo(420, 60); c.lineTo(420, 268); c.clip(); for (let y = 66; y < 268; y += 17) for (let x = (y % 2) * 14 - 10; x < 420; x += 28) { c.strokeStyle = 'rgba(20,8,12,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(x + 14, y, 14, 0.1, Math.PI - 0.1); c.stroke(); } c.restore(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(34, 268, 386, 16); grain(c, 420, 830, 9, 12);
}));
const garden = () => once('garden', () => layer(W, 240, (c) => {
  const r = rng(31); c.fillStyle = lin(c, 0, 20, 0, 240, '#7fa24a', '#3f6a2c'); c.fillRect(0, 22, W, 218); for (let i = 0; i < 1500; i++) { const y = r.range(20, 240), x = r.range(0, W), k = 0.4 + y / 200; line(c, `rgba(${r.pick(['190,215,110', '50,90,30', '110,150,60'])},.55)`, 1.6 * k, [[x, y], [x + r.range(-3, 3), y - 11 * k]]); }
  for (let i = 0; i < 26; i++) { const x = r.range(0, 170), y = r.range(24, 90); line(c, '#3f6a2c', 3, [[x, y + 14], [x, y]]); ball(c, x, y, 7, 7, r.pick(['#e8734a', '#f3c454', '#d9668a', '#f6efe0'])); } for (const [x, y, q] of [[430, 52, 34], [418, 92, 46], [398, 142, 60], [372, 204, 76]]) { ball(c, x + 3, y + q * 0.09, q, q * 0.27, '#3b5a2a'); ball(c, x, y, q, q * 0.26, '#b9ae99'); }
}));
const earth = () => once('earth', () => layer(1080, 460, (c) => {
  const R = 1500, x = 540, y = 70 + R, r = rng(77); let g = c.createRadialGradient(x, y, R - 6, x, y, R + 66); g.addColorStop(0, 'rgba(170,225,255,.95)'); g.addColorStop(0.18, 'rgba(90,170,255,.55)'); g.addColorStop(1, 'rgba(50,110,240,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 460);
  c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); g = c.createRadialGradient(x, y, R - 380, x, y, R); g.addColorStop(0, '#0d3566'); g.addColorStop(0.75, '#2a6fae'); g.addColorStop(1, '#a9dcf6'); c.fillStyle = g; c.fillRect(0, 0, 1080, 460);
  for (const [lx, ly, s] of [[260, 260, 150], [760, 190, 120], [900, 360, 130], [480, 400, 90]]) for (let i = 0; i < 30; i++) { c.globalAlpha = 0.5; ball(c, lx + r.range(-1, 1) * s, ly + r.range(-0.3, 0.3) * s, r.range(18, 50), r.range(6, 17), r.pick(['#6d8f4b', '#9d8a55', '#557c49'])); } c.globalAlpha = 1;
  for (let i = 0; i < 260; i++) { const q = r.range(10, 70), px = r.range(-20, 1100), py = 90 + r() * 360; c.fillStyle = `rgba(255,252,246,${r.range(0.08, 0.38)})`; c.beginPath(); c.ellipse(px, py + (px - 540) ** 2 / 3000, q, q * (0.12 + py / 1800), r.range(-0.2, 0.2), 0, TAU); c.fill(); }
  c.restore();
}));
const curtain = () => once('curtain', () => layer(W, 560, (c) => { for (let k = 0; k < 3; k++) for (let x = -20; x < W + 20; x += 3) { const y = 380 - k * 70 + Math.sin(x * 0.011 + k * 2) * 60 + Math.sin(x * 0.031 + k) * 18, h = 210 + Math.sin(x * 0.07 + k * 3) * 60 + Math.sin(x * 0.19) * 24, a = 0.2 + 0.12 * Math.sin(x * 0.05 + k), g = c.createLinearGradient(0, y - h, 0, y + 24); g.addColorStop(0, 'rgba(220,50,90,0)'); g.addColorStop(0.35, `rgba(200,70,130,${a * 0.5})`); g.addColorStop(0.75, `rgba(70,240,150,${a})`); g.addColorStop(1, 'rgba(120,255,190,0)'); c.fillStyle = g; c.fillRect(x, y - h, 3.4, h + 24); } }));
const rails = () => once('rails', () => layer(116, 240, (c) => { for (let y = 20; y < 240; y += 40) box(c, 14, y - 5, 88, 10, 5, '#c98f45'); for (const x of [4, 98]) { c.fillStyle = lin(c, x, 0, x + 14, 0, '#f0bf73', '#b27a35', '#6b4319'); c.fillRect(x, 0, 14, 240); } }));
const CLOUDS = [[5.3, 90, 0.7], [6.2, 640, 0.9], [6.8, 40, 1], [7.4, 700, 0.8], [7.9, 60, 0.9], [8.7, 660, 0.55], [9.6, 30, 0.6], [10.6, 690, 0.5]];

// u is the height in stops, y the height in scene pixels.
export function scene(c, y, u, t, dim = 1) {
  sky(c, u); const dark = ease(13, 19, u);
  if (dark) { c.globalAlpha = dark; c.drawImage(stars(), 0, 0); c.globalAlpha = 1; }
  glow(c, 90, 150, 300, u > 12 ? '255,250,235' : '255,232,180', 0.55 - 0.25 * dark);
  const land = 1 - ease(4.5, 7.5, u); if (land > 0) { c.globalAlpha = land; const top = 300 + y * 0.055; c.drawImage(hills(), 0, top, W, 420); c.globalAlpha = 1; }
  const globe = ease(9.5, 13.5, u); if (globe) { const k = 2.3 - 1.25 * ease(12, 23, u); c.globalAlpha = globe; c.drawImage(earth(), W / 2 - 540 * k, 455, 1080 * k, 460 * (0.75 + 0.25 * k)); c.globalAlpha = 1; }
  const glowing = ease(19.6, 20.8, u) * (1 - ease(22, 23.2, u)); if (glowing) { c.save(); c.globalCompositeOperation = 'lighter'; for (const s of [0, 1]) { c.globalAlpha = glowing * dim * (0.75 + 0.25 * Math.sin(t * 0.8 + s * 2)) * (s ? 0.6 : 1); c.drawImage(curtain(), Math.sin(t * 0.3 + s) * 24 - 30, 40 + (21 - u) * -60 + s * 40, W + 60, 560); } c.restore(); }
  for (const [at, x, k] of CLOUDS) { const sy = CY - (at - u) * 430 * (0.6 + k * 0.5); if (sy < -200 || sy > H + 200) continue; const w = 420 * k; c.globalAlpha = 0.8; c.drawImage(thing('cumulus'), x - w / 2 + Math.sin(t * 0.15 + at) * 14, sy - w / 2, w, w); } c.globalAlpha = 1;
  if (y < 1150) { const g = CY + 75 + y; c.drawImage(house(), 306, g - 800); if (g < H + 30) { c.drawImage(garden(), 0, g - 22); } }
}
export function ladder(c, y) { const o = ((y % 240) + 240) % 240, bottom = Math.min(H, CY + 78 + y); c.save(); c.beginPath(); c.rect(0, 0, W, bottom); c.clip(); for (let k = o - 240; k < H; k += 240) c.drawImage(rails(), LADDER - 58, k); c.restore(); }
export function plate(c, y, label) { box(c, 6, y - 26, 138, 52, 9, '#d3a24b'); c.font = '800 34px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#2b1a05'; c.fillText(label, 75, y + 12, 126); }
export function blades(c, x, y, a) { for (let i = 0; i < 3; i++) { c.save(); c.translate(x, y); c.rotate(a + i * TAU / 3); poly(c, [[-9, 0], [-14, -40], [-3, -190], [3, -190], [9, 0]], lin(c, -12, 0, 9, 0, '#ffffff', '#dbe3e6', '#93a0a6')); c.restore(); } ball(c, x, y, 17, 17, '#eef3f5'); }
export function bottle(c, x, y) { rod(c, [[x - 34, y - 30], [x, y - 30]], 6, '#a7b3bb'); box(c, x - 16, y - 32, 32, 76, 15, '#3aa38c'); box(c, x - 8, y - 46, 16, 16, 4, '#d9ab55'); c.font = '800 20px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('O₂', x, y + 14); }
const suit = '#e6e8ea', trim = '#e0793a';
export function climber(c, x, y, phase, reach = 0) { // seen from behind, on the ladder
  const s = Math.sin(phase), arm = 24 * s, leg = 17 * s; c.save(); c.translate(x, y);
  rod(c, [[-16, 26], [-28, 46 - leg], [-22, 70 - leg]], 21, suit); rod(c, [[16, 26], [28, 46 + leg], [22, 70 + leg]], 21, suit); ball(c, -23, 75 - leg, 15, 9, '#59626a'); ball(c, 23, 75 + leg, 15, 9, '#59626a');
  rod(c, [[-26, -14], [-48, -24], [-47, -58 - arm]], 19, suit); if (reach) rod(c, [[26, -14], [62, -8], [112 + reach * 14, -14]], 19, suit); else rod(c, [[26, -14], [48, -24], [47, -58 + arm]], 19, suit);
  ball(c, -47, -64 - arm, 11, 11, trim); ball(c, reach ? 118 + reach * 14 : 47, reach ? -14 : -64 + arm, 11, 11, trim);
  box(c, -32, -28, 64, 66, 20, suit); box(c, -27, -30, 54, 60, 10, '#b9c1c7'); box(c, -34, 28, 68, 10, 4, '#7a4a20'); box(c, 18, 32, 9, 24, 3, '#a7b3bb');
  ball(c, 0, -54, 32, 31, '#f4f6f7'); c.strokeStyle = trim; c.lineWidth = 5; c.beginPath(); c.arc(0, -54, 29, 0.35, Math.PI - 0.35); c.stroke();
  box(c, -17, -19, 34, 36, 3, '#ffffff'); c.font = '900 34px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#c92a1e'; c.fillText('L', 0, 11); c.restore();
}
const held = { gutter: (c, x, y) => { glow(c, x, y - 12, 40, '255,226,140', 0.6); ball(c, x, y - 14, 13, 14, '#fff3c4'); }, balloon: (c, x, y) => { c.strokeStyle = '#6b4320'; c.lineWidth = 5; c.beginPath(); c.arc(x, y + 14, 22, Math.PI, 0); c.stroke(); box(c, x - 27, y + 12, 54, 30, 6, '#b0793f'); poly(c, [[x - 27, y + 12], [x + 27, y + 12], [x + 8, y + 24]], '#c9432f'); }, jet: (c, x, y) => { box(c, x - 12, y - 2, 24, 12, 4, '#3a2415'); box(c, x - 33, y + 8, 66, 46, 7, '#8c4f2a'); box(c, x - 21, y + 8, 6, 46, 1, '#d9ab55'); box(c, x + 15, y + 8, 6, 46, 1, '#d9ab55'); }, vane: (c, x, y) => { box(c, x - 10, y - 6, 24, 26, 5, '#c9432f'); line(c, '#a7b3bb', 5, [[x + 12, y - 2], [x + 34, y - 18]]); }, turbine: (c, x, y) => { rod(c, [[x - 6, y + 14], [x + 38, y - 18]], 11, '#a7b3bb'); ball(c, x + 40, y - 20, 12, 12, '#a7b3bb'); }, sonde: (c, x, y) => box(c, x - 6, y - 16, 28, 36, 5, '#3aa38c') };
export const inHand = (c, id, x, y) => held[id]?.(c, x, y);
export function floater(c, x, y, lean, t, jet) { // seen from the front, weightless
  c.save(); c.translate(x, y); c.rotate(lean); c.scale(0.8, 0.8); const w = Math.sin(t * 1.4) * 5;
  if (jet) { for (let i = 0; i < 3; i++) glow(c, -jet.x * (52 + i * 20), -jet.y * (52 + i * 20), 26 - i * 5, '215,240,255', 0.6 - i * 0.15); }
  box(c, -34, -34, 68, 74, 14, '#aeb7be'); rod(c, [[-14, 30], [-20, 56 + w], [-14, 84]], 21, suit); rod(c, [[14, 30], [24, 54 - w], [20, 82]], 21, suit); ball(c, -13, 90, 13, 10, '#59626a'); ball(c, 21, 88, 13, 10, '#59626a');
  rod(c, [[-26, -12], [-50, 2 + w], [-62, -22]], 19, suit); rod(c, [[26, -12], [50, -2 - w], [64, -26]], 19, suit); ball(c, -64, -29, 11, 11, trim); ball(c, 66, -33, 11, 11, trim);
  box(c, -30, -28, 60, 64, 20, suit); box(c, -18, -8, 36, 22, 5, '#c9d0d5'); ball(c, -9, 3, 4, 4, '#d5452f'); ball(c, 3, 3, 4, 4, '#3aa38c'); ball(c, 0, -52, 34, 32, '#f4f6f7'); ball(c, 1, -51, 25, 21, '#2d4a68'); c.fillStyle = 'rgba(255,214,140,.6)'; c.beginPath(); c.ellipse(-8, -59, 9, 5, -0.5, 0, TAU); c.fill(); c.restore();
}
const base = (on) => once(`base${on}`, () => layer(W * 1.5, 500 * 1.5, (c) => {
  c.scale(1.5, 1.5); const panel = (x, y, w, h, r) => { c.save(); c.translate(x, y); c.rotate(r); box(c, 0, 0, w, h, 3, '#22407e'); for (let i = 13; i < w; i += 13) line(c, 'rgba(180,210,255,.42)', 1.2, [[i, 1], [i, h - 1]]); for (let i = 13; i < h; i += 13) line(c, 'rgba(180,210,255,.42)', 1.2, [[1, i], [w - 1, i]]); poly(c, [[2, 2], [w * 0.6, 2], [w * 0.25, h - 2], [2, h - 2]], 'rgba(255,255,255,.15)'); c.restore(); };
  panel(40, 130, 90, 128, 0); panel(152, 136, 90, 128, 0.07); panel(600, 130, 100, 132, 0);
  for (const x of [136, 650]) rod(c, [[x, 262], [x, 300]], 9, '#a7b3bb'); for (let x = 60; x < 680; x += 40) { line(c, '#77838b', 4, [[x, 290], [x + 40, 314]]); line(c, '#99a5ac', 4, [[x + 40, 290], [x, 314]]); } rod(c, [[56, 290], [690, 290]], 8, '#c5ced3'); rod(c, [[56, 314], [690, 314]], 8, '#c5ced3');
  rod(c, [[560, 290], [560, 232]], 10, '#a7b3bb'); box(c, 536, 190, 48, 40, 9, '#6a747b'); box(c, 516, 318, 34, 60, 8, '#8b979e');
  box(c, 236, 318, 288, 92, 32, '#dde2e5'); for (const x of [262, 344, 440, 494]) box(c, x, 318, 8, 92, 2, '#a7b2b8'); box(c, 548, 330, 110, 72, 22, '#cfd6da'); box(c, 210, 336, 34, 56, 8, '#8b979e'); box(c, 600, 398, 52, 36, 8, '#8b979e');
  for (const x of [304, 474]) { ball(c, x, 362, 24, 24, '#77838b'); ball(c, x, 362, 17, 17, on ? '#ffdf86' : '#2b3946'); if (on) glow(c, x, 362, 74, '255,214,120', 0.75); }
  box(c, 382, 338, 36, 46, 5, '#e2c06a'); box(c, 393, on ? 344 : 362, 14, 16, 3, '#b93a28');
}));
export function outside(c, t, lit) { sky(c, 25); c.drawImage(stars(), 0, 0); const k = 1.02; c.drawImage(earth(), W / 2 - 540 * k + Math.sin(t * 0.05) * 20, 450, 1080 * k, 460); glow(c, 70, 60, 240, '255,248,230', 0.6); c.drawImage(base(!lit), 0, 0, W, 500); }
export const warm = [hills, house, garden, () => rails(), earth, stars, curtain, () => base(true), () => base(false)];
