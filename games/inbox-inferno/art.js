// The desk. Everything bought appears on it; everything left behind disappears again.
import { layer, shade, grain, vignette, wood } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const W = 720, H = 460;
const TAU = Math.PI * 2, INK = '#241d2b';
export const E = (x, y, a, b = a) => { const p = a * 0.5523, q = b * 0.5523; return `M${x - a} ${y}C${x - a} ${y - q} ${x - p} ${y - b} ${x} ${y - b}C${x + p} ${y - b} ${x + a} ${y - q} ${x + a} ${y}C${x + a} ${y + q} ${x + p} ${y + b} ${x} ${y + b}C${x - p} ${y + b} ${x - a} ${y + q} ${x - a} ${y}Z`; };
const B = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
const R = (x, y, w, h, r) => `M${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`;
// One lit solid. Paths use absolute M L Q C Z only, so number pairs give the bounding box.
function solid(x, d, c, gloss = 0.4) {
  const p = new Path2D(d), n = d.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, m = Math.max(3, Math.min(w, h));
  x.save(); const g = x.createLinearGradient(x0, y0, x0 + w * 0.7, y0 + h); g.addColorStop(0, shade(c, 0.3)); g.addColorStop(0.45, c); g.addColorStop(1, shade(c, -0.42)); x.fillStyle = g; x.fill(p); x.clip(p);
  for (let k = 1; k < 4; k++) { x.save(); x.translate(-0.04 * k * m, -0.05 * k * m); x.strokeStyle = 'rgba(25,8,30,.07)'; x.lineWidth = m * 0.1 * k; x.stroke(p); x.restore(); }
  if (gloss) { const s = x.createRadialGradient(x0 + w * 0.3, y0 + h * 0.2, 0, x0 + w * 0.3, y0 + h * 0.2, m * 0.5); s.addColorStop(0, `rgba(255,255,255,${gloss})`); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(x0, y0, w, h); }
  x.restore();
}
const flat = (x, d, c) => { x.fillStyle = c; x.fill(new Path2D(d)); };
const line = (x, d, c, w = 2) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)); };
const lin = (x, a, b, c, d, ...s) => { const g = x.createLinearGradient(a, b, c, d); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; };
const glow = (x, a, b, r, rgb, k) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${rgb},${k})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };
const shadow = (x, a, b, w, k = 0.45) => { x.save(); x.translate(a + w * 0.08, b); x.scale(1, 0.16); glow(x, 0, 0, w * 0.62, '20,8,5', k); x.restore(); };
const text = (x, t, a, b, size, c, font = 'ui-rounded,system-ui,sans-serif') => { x.font = `800 ${size}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, a, b); };

export function envelope(x, a, b, s, turn = 0, c = '#fbf4e4') {
  x.save(); x.translate(a, b); x.rotate(turn); x.scale(s, s); flat(x, B(-11, -7, 24, 16), 'rgba(0,0,0,.25)'); x.fillStyle = lin(x, -12, -8, 12, 8, '#ffffff', c, shade(c, -0.15)); x.fillRect(-12, -8, 24, 16); line(x, 'M-12 -8L0 2L12 -8M-12 8L-3 0M12 8L3 0', 'rgba(110,85,60,.75)', 1.1); x.restore();
}
function person(x, a, b, s, suit, skin, hair, o = {}) { // bust, (a, b) is the bottom middle
  x.save(); x.translate(a, b); x.scale(s, s);
  solid(x, 'M-30 0C-31 -30 -20 -38 0 -40C20 -38 31 -30 30 0Z', suit); if (o.back) { solid(x, B(-6, -48, 12, 12), skin); solid(x, E(0, -62, 16, 19), hair); x.restore(); return; }
  solid(x, 'M-9 -39L0 -20L9 -39Z', '#f7f2e8'); if (o.tie) solid(x, 'M-3 -36L3 -36L4 -14L0 -9L-4 -14Z', o.tie); solid(x, B(-5, -48, 10, 12), skin); solid(x, E(0, -62, 15, 18), skin); solid(x, 'M-16 -62C-19 -90 19 -90 16 -62C12 -74 -8 -76 -16 -62Z', hair);
  for (const e of [-6, 6]) { flat(x, E(e, -61, 3.6, 3.8), '#fff'); flat(x, E(e + (o.look || 0), -60.5, 1.8, 2.1), INK); } if (o.specs) for (const e of [-6, 6]) line(x, E(e, -61, 5), INK, 1.4);
  line(x, o.smile ? 'M-6 -52Q0 -46 6 -52' : 'M-5 -51L5 -51', '#8a4638', 1.8); x.restore();
}
function robot(x, a, b, s, c, flip) {
  x.save(); x.translate(a, b); x.scale(flip ? -s : s, s); shadow(x, 0, 0, 60); solid(x, R(-20, -30, 40, 28, 7), c, 0.7); solid(x, B(-14, -4, 10, 5), '#555c66'); solid(x, B(5, -4, 10, 5), '#555c66'); solid(x, R(-24, -66, 48, 34, 11), '#eef1f2', 0.9); solid(x, R(-18, -60, 38, 22, 8), '#1d2836', 0.3);
  line(x, 'M0 -66L0 -76', '#8b949c', 2.4); solid(x, E(0, -78, 4), '#f2b53a', 0.9); for (const e of [-7, 9]) flat(x, E(e, -51, 3.6, 4.6), '#7ff0e0'); line(x, 'M-3 -43Q1 -40 5 -43', '#7ff0e0', 1.6); line(x, 'M20 -22Q32 -24 32 -36', shade(c, -0.2), 5); line(x, 'M-20 -22Q-28 -18 -26 -8', shade(c, -0.2), 5); flat(x, B(-10, -22, 20, 10), 'rgba(255,255,255,.35)'); x.restore();
}
function monitor(x, a, b, w, h, c) { // (a, b) is where the foot stands
  shadow(x, a, b, w * 0.8); solid(x, `M${a - w * 0.2} ${b}Q${a} ${b - 9} ${a + w * 0.2} ${b}Q${a} ${b + 7} ${a - w * 0.2} ${b}Z`, c); solid(x, B(a - 8, b - 26, 16, 25), shade2(c, -0.15)); solid(x, R(a - w / 2, b - 24 - h, w, h, 9), c, 0.6); flat(x, R(a - w / 2 + 7, b - 17 - h, w - 14, h - 20, 4), '#14202c'); flat(x, E(a + w / 2 - 13, b - 31, 2), '#8fe388');
}
const shade2 = (hex, k) => '#' + shade(hex, k).match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('');
// Where the live parts go. Each screen: x, y, width, height.
export const SCREENS = { main: [271, 173, 178, 118], screen: [469, 203, 120, 78], chat2: [135, 203, 120, 78], dash: [394, 24, 142, 74] };
const mug = (x, a, b, c, s = 1) => { x.save(); x.translate(a, b); x.scale(s, s); shadow(x, 0, 0, 34); line(x, 'M11 -20C24 -22 24 -5 10 -6', shade(c, -0.15), 4.5); solid(x, 'M-13 -27L13 -27L11 -2Q0 3 -11 -2Z', c, 0.7); solid(x, E(0, -27, 13, 4), shade2(c, 0.2)); flat(x, E(0, -26.4, 10.5, 2.8), '#3b1f12'); x.restore(); };
function paper(x, a, b, n, seed, w = 58) { // a stack of n sheets
  const r = rng(seed); shadow(x, a, b, w * 1.3); for (let i = 0; i < n; i++) { const d = r.range(-5, 5) * Math.min(1, 0.3 + i / 14), y = b - 4 - i * 4.2; x.fillStyle = lin(x, a - w / 2, 0, a + w / 2, 0, '#fffdf4', '#efe4cc', '#c6b590'); x.fillRect(a - w / 2 + d, y, w, 3.8); x.fillStyle = 'rgba(70,45,30,.4)'; x.fillRect(a - w / 2 + d, y + 3.2, w, 0.9); if (r() < 0.12) flat(x, B(a + w / 2 + d - 3, y, 9, 3), r.pick(['#d9432f', '#e9b23c', '#4f9ab0'])); }
}
const box = (x, a, b, w, h) => { shadow(x, a + w / 2, b, w * 1.2); solid(x, B(a, b - h, w, h), '#b98a56', 0.15); solid(x, B(a + w * 0.4, b - h, w * 0.18, h), '#d8bd8a', 0); line(x, `M${a} ${b - h + 1}L${a + w} ${b - h + 1}`, 'rgba(255,240,210,.5)', 1.5); };
const SKY = [['#8fc9e6', '#dff1f3'], ['#8abfdc', '#e6eedd'], ['#8aaec4', '#ecdcb8'], ['#b59a92', '#f3c58a'], ['#a5605a', '#f5a35c'], ['#6b2f45', '#ef7340'], ['#3b1a33', '#e2502c']];
const WALL = ['#d9dccb', '#d2d2bf', '#cbc4ae', '#c0b098', '#a98d78', '#865f55', '#623e42'];
const HAIR = ['#3a2a22', '#8b5a30', '#d9b46a', '#77706a', '#2a2426'], SKIN = ['#e6b591', '#b87c55', '#8a5638', '#f0c8a4'], SUIT = ['#4b6a86', '#7b4a62', '#5b7a56', '#8a6a3e', '#4a4f66'];

function backdrop(x, st, has) {
  const r = rng('office'); x.fillStyle = lin(x, 0, 0, W, 330, shade(WALL[st], 0.2), WALL[st], shade(WALL[st], -0.3)); x.fillRect(0, 0, W, 340);
  const open = has('window'), sky = open ? ['#69b6e6', '#d9f3f7'] : SKY[st], wx = 22, wy = 20, ww = 122, wh = 150; // window
  solid(x, B(wx - 9, wy - 9, ww + 18, wh + 18), '#efe8da'); x.save(); x.beginPath(); x.rect(wx, wy, ww, wh); x.clip(); x.fillStyle = lin(x, 0, wy, 0, wy + wh, ...sky); x.fillRect(wx, wy, ww, wh);
  if (open) { glow(x, 100, 52, 60, '255,240,180', 0.9); solid(x, 'M10 150Q50 112 90 138Q124 122 160 146L160 190L10 190Z', '#6fae58'); solid(x, B(104, 118, 5, 24), '#7a5233'); solid(x, E(106, 110, 16, 14), '#4f9148'); }
  else for (let i = 0; i < 7; i++) { const a = wx + i * 19 - 4, h = 34 + r() * 62; x.fillStyle = lin(x, a, 0, a + 18, 0, shade('#5a6675', st * -0.06), shade('#39424f', st * -0.06)); x.fillRect(a, wy + wh - h, 17, h); for (let k = 0; k < h / 11 - 1; k++) for (let j = 0; j < 2; j++) if (r() < 0.6) flat(x, B(a + 4 + j * 6, wy + wh - h + 6 + k * 11, 3.4, 5), '#ffe3a0'); }
  x.restore(); if (open) { solid(x, `M${wx + ww} ${wy}L${wx + ww + 34} ${wy - 12}L${wx + ww + 34} ${wy + wh + 14}L${wx + ww} ${wy + wh}Z`, '#cfe6ea', 0.7); line(x, `M${wx + ww + 17} ${wy - 6}L${wx + ww + 17} ${wy + wh + 7}`, '#efe8da', 4); } else line(x, `M${wx + ww / 2} ${wy}L${wx + ww / 2} ${wy + wh}M${wx} ${wy + 66}L${wx + ww} ${wy + 66}`, '#efe8da', 6);
  x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(wx + 8, wy + wh); x.lineTo(wx + 66, wy); x.lineTo(wx + 90, wy); x.lineTo(wx + 32, wy + wh); x.fill();
  for (let i = 0; i < 4; i++) { x.fillStyle = `rgba(255,244,214,${0.16 - st * 0.02})`; x.beginPath(); x.moveTo(150, 20 + i * 38); x.lineTo(150, 48 + i * 38); x.lineTo(560, 260 + i * 38); x.lineTo(560, 200 + i * 38); x.fill(); }
  if (has('openplan')) { for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) person(x, 30 + i * 84 + j * 40, 196 + j * 38, 0.62 + j * 0.14, SUIT[(i + j * 2) % 5], SKIN[(i * 3 + j) % 4], HAIR[(i * 2 + j) % 5], { look: i % 2 ? 1.4 : -1.4, specs: i % 3 === 0 }); x.fillStyle = lin(x, 0, 222, 0, 330, '#8f9b95', '#5d6763'); x.fillRect(0, 226, W, 110); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 226, W, 3); x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 1; i < 6; i++) x.fillRect(i * 122, 229, 3, 104); }
  if (has('calendar')) { solid(x, B(172, 20, 74, 82), '#fdf8ec', 0.1); solid(x, B(172, 20, 74, 16), '#c0392b'); for (let i = 0; i < 20; i++) flat(x, B(177 + (i % 5) * 13.4, 41 + (i / 5 | 0) * 14.4, 11, 11), i === 13 ? '#fff' : ['#e98f7e', '#f0c768', '#8fbfcc', '#a9c78c'][(i * 7) % 4]); line(x, 'M200 20L209 9L218 20', '#777', 1.6); }
  if (has('wellness')) { solid(x, B(566, 22, 66, 84), '#5f9c94', 0.2); flat(x, B(572, 28, 54, 72), '#e9f3e6'); solid(x, 'M581 80C582 66 590 62 599 62C608 62 616 66 617 80Q599 90 581 80Z', '#d98a5f'); solid(x, E(599, 51, 8, 9), '#e6b591'); line(x, 'M580 76L590 70M618 76L608 70', '#e6b591', 4); text(x, 'BREATHE', 599, 94, 10.5, '#2f6660'); }
  if (has('dash')) { solid(x, R(385, 15, 160, 92, 7), '#2a2f38', 0.4); flat(x, B(...SCREENS.dash), '#101b26'); }
  if (has('rebrand')) { x.save(); x.translate(300, 14); x.rotate(-0.03); solid(x, 'M-40 -8Q24 6 92 -8L92 38Q24 52 -40 38Z', '#e9604a', 0.3); solid(x, R(-28, 4, 26, 26, 11), '#fff4dc', 0.4); solid(x, E(-15, 17, 5), '#e9604a'); text(x, 'ROUNDER', 46, 16, 17, '#fff4dc'); x.restore(); }
  if (has('merger')) { solid(x, B(640, 16, 68, 74), '#33506e', 0.2); line(x, 'M648 62L668 50L684 58L701 44', '#e6b591', 12); line(x, 'M668 50L679 60', '#b87c55', 11); text(x, '1 + 1 = 1', 674, 78, 12, '#fff4dc'); }
  if (has('consult')) for (let i = 0; i < 3; i++) person(x, 40 + i * 47, 330 - i * 4, 1.12, '#39404e', SKIN[i], HAIR[i], { tie: '#7fa6c4', smile: true, look: 1.6 });
}
function deskTop(x, st, has) {
  const y = 296; x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, y - 5, W, 5); x.drawImage(TOP(), 0, y, W, 96); x.fillStyle = 'rgba(255,236,205,.5)'; x.fillRect(0, y, W, 2);
  x.fillStyle = lin(x, 0, y + 96, 0, H, '#6b4128', '#3a2114'); x.fillRect(0, y + 96, W, 90); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, y + 96, W, 5); x.fillStyle = 'rgba(255,220,180,.25)'; x.fillRect(0, y + 95, W, 1.5);
  if (has('standing')) { solid(x, R(560, y + 106, 108, 26, 6), '#2b2f38'); for (const [a, d] of [[580, 'M573 414L580 423L566 423Z'], [606, 'M585 414L599 414L592 423Z']]) { void a; flat(x, d, '#ffd98a'); } text(x, '199 cm', 642, y + 119, 12, '#8fe388', 'ui-monospace,Menlo,monospace'); }
  const names = ['INTERN', 'COORDINATOR', 'TEAM LEAD', 'MANAGER', 'DIRECTOR', 'VICE PRESIDENT', 'CHIEF EMAIL OFFICER'], w = 120 + st * 28; solid(x, B(360 - w / 2, y + 102, w, 34), st > 3 ? '#d9a63c' : st ? '#b9bec2' : '#e9e2d0', 0.5); text(x, names[st], 360, y + 120, 15 + st * 0.5, '#2a1a0c');
}
let top; const TOP = () => (top ||= wood(720, 96, 21, '#a9713f'));
function things(x, st, has, load) {
  const y = 326; // cables, then back row to front row
  if (has('screen')) line(x, 'M520 300C560 350 640 330 720 352', '#2a2730', 4); if (has('chat2')) line(x, 'M190 306C150 352 60 330 0 360', '#2a2730', 4); if (has('robot')) line(x, 'M600 330C560 372 480 352 440 392', '#3b3540', 3);
  if (has('server')) { solid(x, B(628, 150, 92, 160), '#30353f', 0.3); for (let i = 0; i < 6; i++) { solid(x, B(634, 160 + i * 24, 80, 19), '#454c59', 0.2); for (let k = 0; k < 7; k++) flat(x, B(640 + k * 6, 166 + i * 24, 3, 8), '#1d2129'); } solid(x, 'M644 142L706 142L702 152L648 152Z', '#c7ced3', 0.8); solid(x, B(649, 134, 52, 9), '#d9793a'); flat(x, B(649, 134, 52, 3), '#f2cf74'); }
  if (has('screen')) monitor(x, 529, y - 8, 134, 98, '#3b414d'); if (has('chat2')) monitor(x, 195, y - 8, 134, 98, '#d8d3c6'); if (has('junior')) { person(x, 607, 330, 1.05, '#7aa35c', '#f0c8a4', '#a9572c', { smile: true, look: -2 }); paper(x, 607, 326, 5, 'jr', 46); }
  if (st) paper(x, 62, y + 14, Math.min(50, 3 + st * 5 + load * 2), 'left', 62); if (st > 2) paper(x, 124, y + 22, 4 + st * 3 + load, 'left2', 52); if (st > 3) paper(x, 672, y + 24, 8 + st * 3 + load * 1.5, 'right', 60); if (st > 4) paper(x, 596, y + 34, 5 + st * 2 + load, 'right2', 50);
  if (has('merger')) { box(x, 6, y + 60, 78, 40); box(x, 16, y + 20, 58, 30); }
  monitor(x, 360, y + 2, 192, 138, '#e2ddd0');
  const r = rng('notes'); for (let i = 0; i < st * 4; i++) { const side = i % 4, a = side === 0 ? 264 + r() * 170 : side === 1 ? 455 : side === 2 ? 252 : 270 + r() * 150, b = side === 0 ? 157 : side === 3 ? 290 : 172 + r() * 100; x.save(); x.translate(a, b); x.rotate(r.range(-0.3, 0.3)); flat(x, B(0, 1, 17, 17), 'rgba(0,0,0,.25)'); flat(x, B(-1, -1, 17, 17), r.pick(['#ffe27a', '#ffb0a0', '#b7e0c2', '#a9d3ea'])); line(x, 'M2 4L12 4M2 8L10 8', 'rgba(60,40,50,.6)', 1.2); x.restore(); }
  if (has('flags')) for (const [a, b] of [[284, 168], [326, 167], [368, 167], [404, 168]]) { line(x, `M${a} ${b}L${a} ${b - 26}`, '#5a4636', 2.4); solid(x, `M${a} ${b - 26}Q${a + 9} ${b - 31} ${a + 18} ${b - 23}Q${a + 9} ${b - 20} ${a} ${b - 13}Z`, '#d43a2c'); }
  // keyboard, mouse, plant
  shadow(x, 360, 372, 170, 0.35); solid(x, 'M282 352L438 352L450 378L270 378Z', '#ece7db', 0.4); for (let j = 0; j < 4; j++) for (let i = 0; i < 13 - j; i++) flat(x, B(286 - j * 2.4 + i * 11.7, 355 + j * 5.6, 9.6, 4.3), (i + j) % 7 ? '#cfc8b8' : '#b3aa98'); flat(x, B(322, 371.8, 72, 4.3), '#cfc8b8');
  const px = 232, wilt = has('window') ? 0 : Math.min(1, st / 4); solid(x, `M${px - 15} 344L${px + 15} 344L${px + 11} 372L${px - 11} 372Z`, '#c06a45'); solid(x, B(px - 17, 340, 34, 7), '#d17c55'); for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, a = px + u * (22 + wilt * 8), b = 340 - (1 - wilt * 1.25) * (34 - Math.abs(u) * 10) + wilt * 8, c = shadeMix('#4d9a4a', '#8a6a3c', wilt); line(x, `M${px} 342Q${px + u * 10} ${318 + wilt * 10} ${a} ${b}`, c, 2.6); solid(x, E(a, b, 7 - wilt * 2, 5 - wilt * 2), c, 0.3); }
  mug(x, 482, 378, '#4f8f9c'); if (has('coffee')) mug(x, 512, 366, '#e6b84a', 0.92); if (st > 2) { mug(x, 540, 381, '#d9d3c7'); mug(x, 170, 382, '#c0503c', 0.9); } if (st > 4) { mug(x, 566, 371, '#6d5a8c', 0.95); mug(x, 456, 392, '#e9e2d0', 0.85); }
  if (has('template')) { shadow(x, 580, 390, 50); solid(x, R(560, 378, 40, 12, 3), '#5b3b28'); solid(x, B(576, 360, 8, 19), '#8a5a34'); solid(x, E(580, 356, 10, 9), '#b3282f', 0.9); }
  if (has('phone')) { shadow(x, 120, 392, 86); solid(x, 'M84 372L152 372L160 392L78 392Z', '#3a404c'); for (let i = 0; i < 6; i++) flat(x, B(112 + (i % 3) * 11, 376 + (i / 3 | 0) * 7, 8, 5), '#c9ced4'); solid(x, 'M76 368C76 358 90 356 94 362L142 362C146 356 162 358 160 368Q150 374 142 369L94 369Q86 374 76 368Z', '#2a2f38', 0.6); }
  if (has('robot')) robot(x, 652, 386, 0.9, '#5f9fb8', true); if (has('robot2')) robot(x, 56, 392, 0.9, '#d98a4a', false);
  if (st > 5) { solid(x, R(690, 352, 22, 44, 8), '#cf3527', 0.8); solid(x, B(697, 343, 8, 10), '#2b2f38'); line(x, 'M701 346Q684 346 686 366', '#2b2f38', 3); }
  if (has('task')) { const q = rng('sixty'); for (let i = 0; i < 17; i++) person(x, 12 + i * 44, H + 22 + (i % 2) * 7, 0.72, SUIT[i % 5], SKIN[i % 4], q.pick(HAIR), { back: true }); for (const a of [122, 298, 476, 612]) line(x, `M${a} ${H}L${a + 4} ${H - 38}`, SKIN[(a >> 2) % 4], 7); }
}
const shadeMix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// Everything that stands still, redrawn only when something is bought or the piles grow a step.
export const scene = (st, owned, load) => layer(W * 2, H * 2, (x) => { const has = (id) => owned.includes(id); x.scale(2, 2); backdrop(x, st, has); const d = has('standing') ? 14 : 0; x.save(); x.translate(0, -d); deskTop(x, st, has); if (d) { x.fillStyle = '#2c1910'; x.fillRect(0, H, W, d); } x.restore(); x.save(); x.translate(0, -d); things(x, st, has, load); x.restore(); vignette(x, W, H, 0.28 + st * 0.05); grain(x, W * 2, H * 2, 6, 8); });

function flame(x, a, b, s, t, k) { // soft tongues; brightness stays level, only the shape sways
  for (const [q, c] of [[1, '#e2471c'], [0.7, '#f68a24'], [0.42, '#ffd867']]) { const w = s * 0.42 * q, h = s * q * (1 + 0.1 * Math.sin(t * 5 + k * 9)), l = Math.sin(t * 3.1 + k * 5) * s * 0.14 * q; x.globalAlpha = 0.86; x.fillStyle = c; x.beginPath(); x.moveTo(a - w, b); x.bezierCurveTo(a - w * 1.5, b - h * 0.45, a - w * 0.2 + l, b - h * 0.55, a + l, b - h); x.bezierCurveTo(a + w * 0.5 + l, b - h * 0.6, a + w * 1.5, b - h * 0.4, a + w, b); x.quadraticCurveTo(a, b + w * 0.5, a - w, b); x.fill(); } x.globalAlpha = 1;
}
const FIRES = [[4, 62, 0.95], [5, 672, 0.9], [5, 676, 1.1], [6, 124, 0.9], [6, 596, 0.8], [6, 40, 0.7]];
// The moving layer. o: { st, owned, load, t, calm, hot, badge, rows, buff }
export function live(x, o) {
  const has = (id) => o.owned.includes(id), t = o.calm ? 0.6 : o.t, d = has('standing') ? 14 : 0, y = 326 - d;
  x.save(); x.translate(0, -d);
  const [a, b, w, h] = SCREENS.main; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.fillStyle = lin(x, a, b, a, b + h, '#f7fafb', '#dfe8ec'); x.fillRect(a, b, w, h); x.fillStyle = '#c23b2e'; x.fillRect(a, b, w, 13); x.fillStyle = '#ffffffcc'; x.fillRect(a + 6, b + 5, 40, 4);
  const n = Math.min(12, o.unread), sc = o.calm ? 0 : (o.scroll % 1) * 9.4; for (let i = 0; i < n; i++) { const q = b + 17 + i * 9.4 - sc, k = (i + Math.floor(o.scroll % 1e4)) * 37 % 11; x.fillStyle = k % 4 ? '#ffffff' : '#ffe7df'; x.fillRect(a + 3, q, w - 6, 8); x.fillStyle = k % 4 ? '#7d8b96' : '#c23b2e'; x.beginPath(); x.arc(a + 10, q + 4, 2.4, 0, 7); x.fill(); x.fillStyle = '#46525c'; x.fillRect(a + 17, q + 2.2, 28 + k * 2, 3.2); x.fillStyle = '#aab5bc'; x.fillRect(a + 72, q + 2.2, 40 + k * 5, 3.2); } x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.moveTo(a, b + h); x.lineTo(a + 80, b); x.lineTo(a + 120, b); x.lineTo(a + 40, b + h); x.fill(); x.restore();
  if (has('screen')) sheet(x, SCREENS.screen, '#e9f1f4', o); if (has('chat2')) chats(x, SCREENS.chat2, '#3d2b57', t, 3); if (has('chat') && has('screen')) chats(x, SCREENS.screen, '#24475a', t, 0);
  if (has('phone')) { const k = 0.5 + 0.5 * Math.sin(t * 4); solid(x, E(148, 377, 4), '#e2402e', 0.8); glow(x, 148, 377, 20, '255,70,40', 0.6 * k); }
  if (has('server')) for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { x.globalAlpha = 0.55 + 0.45 * Math.sin(t * (1.2 + (i * 3 + k) % 4 * 0.5) + i + k); flat(x, E(690 + k * 6, 170 + i * 24, 1.9), k % 2 ? '#8fe388' : '#ffb13d'); } x.globalAlpha = 1;
  if (!o.calm) for (const [q, s] of [[482, 0], [512, 2]]) if (!s || has('coffee')) { x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); for (let k = 0; k < 9; k++) x.lineTo(q + Math.sin(t * 1.6 + k * 0.7 + s) * 3, 344 - k * 3.4); x.stroke(); }
  if (o.st >= 4) { const L = o.load, tops = { 62: 340 - (3 + o.st * 5 + L * 2) * 4.2, 124: 348 - (4 + o.st * 3 + L) * 4.2, 672: 350 - (8 + o.st * 3 + L * 1.5) * 4.2, 596: 360 - (5 + o.st * 2 + L) * 4.2 }; FIRES.forEach(([s, q, z], i) => { if (o.st < s) return; const base = tops[q] ?? (q === 676 ? (has('server') ? 136 : null) : has('merger') ? 316 : null); if (base === null) return; glow(x, q, base - 14, 120 * z, '255,120,30', 0.3); for (let k = 0; k < 4; k++) flame(x, q - 20 + k * 13, base + 3, (24 + (k * 7 + i * 5) % 17 + o.st * 3) * z, t, k + i * 3); }); }
  if (has('dash')) { const [p, q, u, v] = SCREENS.dash; x.save(); x.translate(0, d); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; x.beginPath(); for (let i = 1; i < 4; i++) { x.moveTo(p, q + i * v / 4); x.lineTo(p + u, q + i * v / 4); } x.stroke(); x.strokeStyle = '#ff6a4a'; x.lineWidth = 3.4; x.beginPath(); for (let i = 0; i <= 24; i++) x.lineTo(p + 6 + i / 24 * (u - 16), q + v - 8 - (i / 24) ** 2.4 * (v - 20) - Math.sin(i * 1.9 + Math.floor(t / 2)) * 3); x.stroke(); x.restore(); }
  // Unread count
  const bw = 40 + o.badge.length * 21; x.save(); x.translate(448, 172); const k = o.calm ? 1 : 1 + 0.03 * Math.sin(t * 5); x.scale(k, k); x.shadowColor = 'rgba(60,0,0,.5)'; x.shadowBlur = 10; x.shadowOffsetY = 4; solid(x, R(-bw / 2, -25, bw, 50, 25), '#d92f22', 0.5); x.shadowColor = 'transparent'; line(x, R(-bw / 2, -25, bw, 50, 24.9), '#fff4e6', 3); text(x, o.badge, 0, 2, 36, '#fff'); x.restore();
  x.restore(); void y; void TAU;
  if (o.st > 3 && !has('window')) glow(x, 360, 470, 420, '255,90,20', (o.st - 3) * 0.08);
}
function sheet(x, [a, b, w, h], c) { x.fillStyle = c; x.fillRect(a, b, w, h); for (let i = 0; i < 7; i++) for (let k = 0; k < 5; k++) flat(x, B(a + 4 + k * 22.6, b + 5 + i * 10.4, 20, 8), i ? ((i * 5 + k * 3) % 4 ? '#c9d6dc' : '#f0b9a6') : '#4f8f9c'); }
function chats(x, [a, b, w, h], c, t, k) { // bubbles slide up at a reading pace
  x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.fillStyle = c; x.fillRect(a, b, w, h); const s = (t * 0.45) % 1, n = Math.floor(t * 0.45); for (let i = 0; i < 6; i++) { const q = (i + n + k) * 7919 % 13, v = 42 + q * 4, y = b + (i - s) * 19 - 8, r = (i + n) % 3 === 0; flat(x, R(r ? a + w - v - 6 : a + 6, y, v, 14, 6), r ? '#8fd6b4' : '#f4f1fa'); flat(x, B((r ? a + w - v : a + 12), y + 5.5, v - 14, 3), 'rgba(40,30,60,.45)'); } x.restore();
}
// The ending: a hill, a tree, and a badge that is no longer needed.
export const outside = () => layer(W * 2, H * 2, (x) => {
  x.scale(2, 2); const r = rng('hill'); x.fillStyle = lin(x, 0, 0, 0, 300, '#5fb0e2', '#a9dcec', '#fdeec6'); x.fillRect(0, 0, W, 320); glow(x, 170, 96, 200, '255,244,200', 0.95); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(170, 96, 30, 0, 7); x.fill();
  for (let i = 0; i < 6; i++) { const a = r.range(260, 700), b = r.range(40, 130); for (let k = 0; k < 9; k++) glow(x, a + r.range(-52, 52), b + r.range(-7, 7), r.range(16, 34), '255,255,255', 0.5); }
  for (const [y, c, p] of [[232, '#8fb8b4', 0], [262, '#86b487', 2], [296, '#6fae58', 4]]) { const g = `M0 ${y}Q120 ${y - 50 + p * 8} 260 ${y - 6}Q420 ${y - 62 + p * 6} 560 ${y - 4}Q650 ${y - 30} 720 ${y - 12}L720 460L0 460Z`; flat(x, g, lin(x, 0, y - 40, 0, y + 90, shade(c, 0.25), c, shade(c, -0.25))); }
  flat(x, 'M0 350Q300 286 720 344L720 460L0 460Z', lin(x, 0, 310, 0, 460, '#8cc65e', '#5a9a42', '#33682c'));
  const far = [[640, 214], [652, 214], [664, 214], [676, 214]]; far.forEach(([a, b], i) => { x.fillStyle = 'rgba(90,105,120,.75)'; x.fillRect(a, b - 30 - (i * 13) % 26, 10, 44 + (i * 13) % 26); }); glow(x, 658, 176, 26, '255,120,50', 0.7); // the office, still warm
  for (let i = 0; i < 900; i++) { const a = r.range(0, W), b = r.range(338, 460), h = 4 + (b - 330) * 0.1; line(x, `M${a} ${b}Q${a + r.range(-2, 2)} ${b - h / 2} ${a + r.range(-4, 4)} ${b - h}`, r.pick(['#4c8a38', '#7dbb52', '#a5d46e', '#3f7a33']), 1.1); if (i % 14 === 0) { const c = r.pick(['#ffffff', '#ffd95e', '#ef7f8d']); for (let k = 0; k < 5; k++) flat(x, E(a + Math.cos(k * 1.257) * 3, b - h + Math.sin(k * 1.257) * 3, 2.2), c); flat(x, E(a, b - h, 1.7), '#e0a030'); } }
  shadow(x, 560, 392, 230, 0.5); solid(x, 'M536 392C548 340 546 280 536 226L566 214C566 280 572 344 590 392Z', '#7d5535', 0.2); line(x, 'M548 262Q500 236 462 236', '#7d5535', 13); line(x, 'M560 250Q610 220 636 200', '#7d5535', 12); for (let i = 0; i < 46; i++) { const a = r() * TAU, q = Math.sqrt(r()); solid(x, E(552 + Math.cos(a) * q * 134, 146 + Math.sin(a) * q * 76, r.range(22, 38), r.range(17, 28)), shadeMix('#3f7f3c', '#8cc65e', Math.max(0, Math.min(1, 0.5 - Math.cos(a) * q * 0.3 - Math.sin(a) * q * 0.4))), 0.2); }
  line(x, 'M474 238Q466 276 474 300Q484 276 480 238', '#c23b2e', 3.4); solid(x, R(461, 298, 27, 36, 4), '#f8f4ea', 0.4); flat(x, B(466, 303, 17, 14), '#8fb4c0'); line(x, 'M466 323L483 323M466 328L478 328', '#777', 1.8);
  // Somebody on a folding chair, facing the other way.
  shadow(x, 330, 412, 150); line(x, 'M294 410L352 366M364 410L306 366', '#8a5a34', 6); x.save(); x.translate(330, 384); person(x, 0, 0, 1.35, '#e08a4a', '#e6b591', '#5a3a26', { back: true }); solid(x, 'M-46 -60C-40 -74 40 -74 46 -60C40 -52 -40 -52 -46 -60Z', '#ecd193'); solid(x, 'M-22 -64C-22 -104 22 -104 22 -64Q0 -57 -22 -64Z', '#f3dba4'); x.restore(); solid(x, 'M286 340L374 340L366 388L294 388Z', '#4f8f9c', 0.2); line(x, 'M288 341L372 341', '#8a5a34', 6); mug(x, 402, 410, '#fbf4e4', 0.95); solid(x, 'M196 402Q240 386 262 400Q280 414 240 420Q196 420 196 402Z', '#5fb0cc', 0.8); x.save(); x.translate(232, 402); x.rotate(-0.5); solid(x, R(-7, -14, 14, 24, 3), '#2a2f38', 0.6); x.restore(); line(x, 'M218 408Q232 404 250 409', '#e6f7fb', 2);
  vignette(x, W, H, 0.22); grain(x, W * 2, H * 2, 9, 7);
});
export const bird = (x, a, b, t) => line(x, `M${a - 9} ${b - 4 * Math.sin(t * 6)}Q${a - 4} ${b - 5} ${a} ${b}Q${a + 4} ${b - 5} ${a + 9} ${b - 4 * Math.sin(t * 6)}`, '#3b4a58', 2.2);
