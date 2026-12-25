import { rng } from '../../shared/rng.js';
import { wood } from '../../shared/art.js';
import { layer, shade, grain, TAU, lin, glow, box, ball, rod, poly, line } from './kit.js';
import { thing } from './things.js';
import { ITEMS, lengthText, log, LY } from './logic.js';
export const W = 720, H = 520, FLOOR = 428;
const kept = {}, once = (k, f) => (kept[k] ||= f());
export const hall = () => once('hall', () => layer(W, H, (c) => {
  c.fillStyle = lin(c, 0, 0, 0, H, '#5a1f2c', '#7d2f38', '#4a1822'); c.fillRect(0, 0, W, H); for (let y = -20; y < 440; y += 56) for (let x = (y / 56) % 2 ? 0 : 32; x < W; x += 64) { c.fillStyle = 'rgba(255,200,120,.13)'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 13, y + 14, x, y + 32); c.quadraticCurveTo(x - 13, y + 14, x, y); c.fill(); }
  for (const x of [0, 662]) { c.fillStyle = lin(c, x, 0, x + 58, 0, '#fff8e6', '#d9c8a6', '#8d7a59'); c.fillRect(x, 0, 58, 430); for (let i = 10; i < 58; i += 12) { c.fillStyle = 'rgba(70,50,20,.22)'; c.fillRect(x + i, 34, 4, 370); } box(c, x - 6, 0, 70, 30, 4, '#cf9d45'); box(c, x - 6, 402, 70, 28, 4, '#cf9d45'); }
  c.fillStyle = lin(c, 0, 428, 0, H, '#c9b48c', '#6e5636'); c.fillRect(0, 428, W, 92); for (let i = -4; i < 9; i++) { poly(c, [[i * 90 + 40, 428], [i * 90 + 85, 428], [i * 130 - 20, H], [i * 130 - 90, H]], 'rgba(60,34,20,.35)'); } poly(c, [[290, 428], [430, 428], [500, H], [220, H]], lin(c, 220, 0, 500, 0, '#8d1f2a', '#c43a40', '#7a1822'));
  glow(c, 360, 80, 340, '255,220,150', 0.4); grain(c, W, H, 3, 10);
}));
export function frame(c, x, y, s, id, name = '') { box(c, x - 14, y - 14, s + 28, s + 28, 8, '#cf9d45'); box(c, x - 5, y - 5, s + 10, s + 10, 3, '#8a5f20'); const i = ITEMS.find((q) => q.id === id), space = i ? i.m > 2e6 : false, tiny = i ? i.m < 4e-4 : false; c.fillStyle = space ? lin(c, x, y, x, y + s, '#101a3c', '#251c46') : tiny ? lin(c, x, y, x, y + s, '#e6d5da', '#b08fa4') : lin(c, x, y, x, y + s, '#bcdce2', '#f0dfb8'); c.fillRect(x, y, s, s); if (id) c.drawImage(thing(id), x + s * 0.07, y + s * 0.07, s * 0.86, s * 0.86); else { c.font = `800 ${s * 0.6}px ui-rounded,system-ui,sans-serif`; c.textAlign = 'center'; c.fillStyle = '#7d2f38'; c.fillText(name || '?', x + s / 2, y + s * 0.72); } }
// Their majesty: a wooden ruler, 30 cm, crowned. mood -1..1
const body = () => once('body', () => { const w = wood(92, 296, 11, '#d9a55c'); const c = w.getContext('2d'); c.fillStyle = '#3a2210'; for (let i = 1; i < 30; i++) c.fillRect(0, i * 9.8, i % 10 === 0 ? 30 : i % 5 === 0 ? 22 : 13, i % 5 ? 1.4 : 2.4); c.fillStyle = lin(c, 0, 0, 92, 0, 'rgba(255,240,200,.35)', 'rgba(0,0,0,0)', 'rgba(60,30,8,.4)'); c.fillRect(0, 0, 92, 296); return w; });
export function monarch(c, x, y, t, mood, k = 1, talk = 0) {
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(Math.sin(t * 1.3) * 0.02); rod(c, [[-18, -4], [-22, 16]], 9, '#5a3920'); rod(c, [[18, -4], [22, 16]], 9, '#5a3920'); ball(c, -27, 18, 15, 7, '#2b1a10'); ball(c, 27, 18, 15, 7, '#2b1a10');
  poly(c, [[-48, -190], [48, -190], [88, 8], [-88, 8]], lin(c, -80, 0, 80, 0, '#a52a35', '#c9404a', '#5e141d')); c.drawImage(body(), -46, -300); c.strokeStyle = '#5a3414'; c.lineWidth = 3; c.strokeRect(-46, -300, 92, 296);
  for (const s of [-1, 1]) { poly(c, [[s * 30, -188], [s * 52, -192], [s * 88, 8], [s * 58, 8]], '#8d1f2a'); for (let i = 0; i < 8; i++) { ball(c, s * (44 + i * 4), -178 + i * 25, 12, 14, '#f7f1e4'); ball(c, s * (45 + i * 4), -174 + i * 25, 2.6, 4, '#2a1a12'); } }
  const lift = mood > 0.3 ? -30 : 0; rod(c, [[-46, -150], [-84, -120 + lift * 0.5], [-104, -160 + lift]], 10, '#5a3920'); rod(c, [[-104, -78 + lift], [-104, -230 + lift]], 7, '#d9ab55'); ball(c, -104, -238 + lift, 14, 14, '#c43a40'); rod(c, [[46, -150], [80, -118], [66, -84]], 10, '#5a3920'); ball(c, 65, -80, 9, 9, '#f0d2a8');
  const blink = Math.sin(t * 0.9) > 0.985 ? 0.12 : 1; for (const s of [-1, 1]) { c.fillStyle = '#fffdf4'; c.beginPath(); c.ellipse(s * 17, -240, 12, 14 * blink, 0, 0, TAU); c.fill(); c.fillStyle = '#2a180c'; c.beginPath(); c.arc(s * 17 + Math.sin(t * 0.5) * 3, -238, 5.5 * blink, 0, TAU); c.fill(); line(c, '#4a2a12', 5, [[s * 5, -262 + (mood < 0 ? 8 : 0)], [s * 30, -262 - (mood < 0 ? 2 : 0) + (mood > 0.3 ? -4 : 0)]]); }
  line(c, '#8a5426', 4, [[2, -236], [-5, -216], [4, -214]]); c.strokeStyle = '#4a2412'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); if (talk > 0) { c.fillStyle = '#4a1712'; c.ellipse(0, -194, 11, 4 + 5 * Math.abs(Math.sin(t * 11)), 0, 0, TAU); c.fill(); } else { c.moveTo(-15, -196 - mood * 4); c.quadraticCurveTo(0, -196 + mood * 13, 15, -196 - mood * 4); c.stroke(); }
  poly(c, [[-48, -298], [-56, -352], [-28, -326], [0, -366], [28, -326], [56, -352], [48, -298]], lin(c, -50, 0, 50, 0, '#ffe9a6', '#e0ac3f', '#8f6214')); for (const [px, py, q] of [[-56, -354, '#c43a40'], [0, -368, '#3f8f8a'], [56, -354, '#c43a40']]) ball(c, px, py, 7, 7, q); box(c, -50, -308, 100, 15, 4, '#cf9d45'); for (const px of [-30, 0, 30]) ball(c, px, -300, 5, 5, '#3f8f8a'); c.restore();
}
// The long look: everything stands on one ruler, `view` metres wide.
const SKIES = [[-10, '#23405c', '#7a4f86'], [-6.5, '#4c5f8e', '#c98aa0'], [-4, '#8a6f8a', '#edc6a4'], [-1.5, '#c79f6a', '#f6e3bb'], [1.5, '#5fa3cc', '#f3dcae'], [4.5, '#3a82bd', '#cfe3ea'], [7, '#0b2147', '#3568a4'], [10, '#050c22', '#1c2c5e'], [16, '#05061a', '#2a1c4c'], [27, '#02020c', '#1a0f30']];
const mix = (a, b, u) => `rgb(${[1, 3, 5].map((i) => { const p = parseInt(a.slice(i, i + 2), 16), q = parseInt(b.slice(i, i + 2), 16); return Math.round(p + (q - p) * u); })})`;
const specks = () => once('specks', () => layer(W, FLOOR, (c) => { const r = rng(8); for (let i = 0; i < 170; i++) { c.fillStyle = `rgba(255,255,255,${r.range(0.25, 0.95)})`; c.beginPath(); c.arc(r.range(0, W), r.range(0, FLOOR), r() ** 3 * 2 + 0.6, 0, TAU); c.fill(); } }));
const strip = () => once('strip', () => { const s = wood(W, H - FLOOR, 5, '#cf9d58'); const c = s.getContext('2d'); c.fillStyle = 'rgba(255,240,200,.35)'; c.fillRect(0, 0, W, 4); return s; });
export const LEFT = 0.6; // an object of size L stands from 0.6 L to 1.6 L
export function lookout(c, view, shown, marks = []) {
  const v = log(view), at = SKIES.findIndex((s) => s[0] >= v), i = at < 0 ? SKIES.length - 1 : Math.max(1, at), a = SKIES[i - 1], b = SKIES[i], u = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))), px = W / view; c.fillStyle = lin(c, 0, 0, 0, FLOOR, mix(a[1], b[1], u), mix(a[2], b[2], u)); c.fillRect(0, 0, W, FLOOR);
  if (v > 6) { c.globalAlpha = Math.min(1, v - 6); c.drawImage(specks(), 0, 0); c.globalAlpha = 1; }
  c.save(); c.beginPath(); c.rect(0, 0, W, FLOOR + 2); c.clip();
  for (const o of [...shown].reverse()) { const s = o.m * px, x = o.m * LEFT * px; if (s < 3 || x > W + 10) continue; const al = Math.min(1, (1500 - s) / 700); if (al <= 0) continue; c.globalAlpha = al; c.drawImage(thing(o.id), x, FLOOR - s, s, s); } c.globalAlpha = 1; c.restore();
  c.drawImage(strip(), 0, FLOOR); const unit = view > 2 * LY ? LY : 1, e = Math.floor(log(view / unit)); c.textAlign = 'center';
  for (const p of [e - 1, e]) { const st = 10 ** p * unit, w = st * px, al = Math.max(0, Math.min(1, (w - 14) / 60)); for (let k = 1; k <= 9 || k * w < W; k++) { const x = k * w; if (x > W + 60 || k > 30) break; if (w < 14) continue; c.fillStyle = `rgba(50,26,8,${al})`; c.fillRect(x - 1.5, FLOOR, 3, 26); if (w > 74) for (let j = 1; j < 10; j++) c.fillRect(x - w * j / 10, FLOOR, 1.6, j === 5 ? 18 : 11); if (w > 190 || (k === 1 && w > 100) || (k === 5 && w > 60)) { c.font = '800 36px ui-rounded,system-ui,sans-serif'; const t = lengthText(k * st), half = c.measureText(t).width / 2; if (x - half > 4 && x + half < W - 4) c.fillText(t, x, FLOOR + 66); } } }
  for (const m of marks) { const x = m.at * px, w = m.m * px; c.fillStyle = 'rgba(20,10,20,.55)'; c.fillRect(x - 3, m.y - 3, Math.min(W * 2, Math.max(6, w)) + 6, 32); c.fillStyle = lin(c, 0, m.y, 0, m.y + 26, shade(m.c, 0.4), m.c, shade(m.c, -0.35)); c.fillRect(x, m.y, Math.min(W * 2, Math.max(5, w)), 26); }
}
export { box, line, glow, lin, ball };
