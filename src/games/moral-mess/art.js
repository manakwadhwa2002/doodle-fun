import { layer, shade, grain, wood, vignette } from '../../shared/art.js';
import { box, ball, rod, lin, capsule, drawScene, VW, VH } from './props.js';
export const W = 720, H = 560, WIN = [{ x: 32, y: 92 }, { x: 388, y: 92 }], PIVOT = { x: 360, y: 552 }, ARM = 158, THROW = 0.82;
export const knob = (a) => ({ x: PIVOT.x + Math.sin(a) * ARM, y: PIVOT.y - Math.cos(a) * ARM });
const TAU = Math.PI * 2;
function pipe(c, pts, w) { // glass tube along a smooth line
  const path = () => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.arcTo(...pts[i], ...pts[i + 1], 30); c.lineTo(...pts[pts.length - 1]); };
  c.lineJoin = 'round'; for (const [k, col, dx] of [[w + 9, 'rgba(0,0,0,.35)', 4], [w + 4, '#3c5a5c', 0], [w, '#a9cfcd', 0], [w * 0.72, '#cfe6e0', 0], [w * 0.16, 'rgba(255,255,255,.85)', -w * 0.24]]) { c.save(); c.translate(dx, dx); c.strokeStyle = col; c.lineWidth = k; path(); c.stroke(); c.restore(); }
}
const ROUTE = [[[360, 40], [178, 40], [178, 96]], [[360, 40], [542, 40], [542, 96]]];
export const routeAt = (side, u) => { // position of the capsule, u from 0 to 1
  const [a, b, d] = ROUTE[side], l1 = Math.abs(b[0] - a[0]), l2 = d[1] - b[1], s = u * (l1 + l2), R = 30;
  if (s < l1 - R) return { x: a[0] + Math.sign(b[0] - a[0]) * s, y: a[1], a: Math.PI / 2 };
  if (s < l1 + R) { const k = (s - l1 + R) / (2 * R), dir = Math.sign(b[0] - a[0]), t = k * Math.PI / 2; return { x: b[0] - dir * R + dir * Math.sin(t) * R, y: b[1] + R - Math.cos(t) * R, a: Math.PI / 2 - t * dir * (dir > 0 ? -1 : 1) }; }
  return { x: b[0], y: b[1] + s - l1, a: 0 };
};
const rivet = (c, x, y) => ball(c, x, y, 4.5, 4.5, '#d5a850');
export const machine = () => layer(W * 2, H * 2, (c) => {
  c.scale(2, 2);
  c.fillStyle = lin(c, 0, 0, W, H, '#3f7468', '#27544c', '#143530'); c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (const y of [76, 352]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(0, y + 2); c.lineTo(W, y + 2); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.3)'; }
  for (let x = 16; x < W; x += 86) { rivet(c, x, 14); if (Math.abs(x - 360) > 20) rivet(c, x, 66); }
  pipe(c, [[360, -20], [360, 40]], 40); pipe(c, ROUTE[0], 40); pipe(c, ROUTE[1], 40);
  box(c, 322, 14, 76, 52, 14, '#c2913d'); box(c, 330, 20, 60, 40, 10, '#dcefe9'); for (const x of [178, 542]) box(c, x - 34, 70, 68, 16, 5, '#c2913d');
  // Window frames; the scenes are painted inside later.
  for (const { x, y } of WIN) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 24; c.shadowOffsetY = 12; box(c, x - 14, y - 12, VW + 28, VH + 26, 22, '#b98a38'); c.shadowColor = 'transparent'; box(c, x - 6, y - 5, VW + 12, VH + 11, 14, '#7d5a20'); for (const q of [x - 6, x + VW + 6]) for (const z of [y - 3, y + VH + 5]) rivet(c, q, z); }
  // Wooden desk with the lever quadrant.
  const w = wood(W, 196, 21, '#7c4a2a'); c.drawImage(w, 0, 366, W, 194); c.fillStyle = lin(c, 0, 366, 0, 396, 'rgba(255,225,170,.45)', 'rgba(255,225,170,0)'); c.fillRect(0, 366, W, 30); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 360, W, 7);
  c.save(); c.beginPath(); c.arc(PIVOT.x, PIVOT.y, 176, Math.PI * 1.08, Math.PI * 1.92); c.arc(PIVOT.x, PIVOT.y, 92, Math.PI * 1.92, Math.PI * 1.08, true); c.closePath(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 20; c.shadowOffsetY = 10; c.fillStyle = lin(c, 190, 380, 530, 560, '#f0cd80', '#c5943d', '#84591a'); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#6b4715'; c.lineWidth = 2; c.stroke(); c.restore();
  c.strokeStyle = '#2a1a0a'; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.arc(PIVOT.x, PIVOT.y, 118, Math.PI * 1.5 - THROW - 0.04, Math.PI * 1.5 + THROW + 0.04); c.stroke(); c.strokeStyle = 'rgba(255,235,180,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(PIVOT.x, PIVOT.y, 109, Math.PI * 1.5 - THROW, Math.PI * 1.5 + THROW); c.stroke();
  for (const s of [-1, 1]) { const x = PIVOT.x + s * 262; box(c, x - 74, 430, 148, 92, 12, s < 0 ? '#29686d' : '#93402f'); c.strokeStyle = 'rgba(255,240,205,.8)'; c.lineWidth = 2; c.strokeRect(x - 66, 438, 132, 76); }
  c.setTransform(1, 0, 0, 1, 0, 0); grain(c, W * 2, H * 2, 5, 9); c.scale(2, 2); vignette(c, W, H, 0.32);
});
export function lever(c, a) {
  const k = knob(a), sx = Math.sin(a), cx = Math.cos(a);
  c.save(); c.globalAlpha = 0.35; c.strokeStyle = '#1a0d04'; c.lineCap = 'round'; c.lineWidth = 20; c.beginPath(); c.moveTo(PIVOT.x + 12, PIVOT.y + 6); c.lineTo(k.x + 16, k.y + 16); c.stroke(); c.restore();
  rod(c, [[PIVOT.x, PIVOT.y], [k.x, k.y]], 18, '#b9c1c4'); rod(c, [[PIVOT.x + sx * 70, PIVOT.y - cx * 70], [PIVOT.x + sx * 84, PIVOT.y - cx * 84]], 26, '#cf9d45');
  ball(c, k.x, k.y, 31, 31, '#c22f25'); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(k.x - 11, k.y - 13, 9, 5, -0.7, 0, TAU); c.fill(); ball(c, PIVOT.x, PIVOT.y, 40, 34, '#c2913d'); ball(c, PIVOT.x, PIVOT.y - 6, 12, 10, '#7d5a20');
}
export function arrows(c, lean, t) {
  for (const s of [-1, 1]) { const x = PIVOT.x + s * 262 + (Math.sign(lean) === s ? s * 6 * Math.abs(Math.sin(t * 6)) : 0), hot = Math.sign(lean) === s; c.fillStyle = hot ? '#ffe08a' : 'rgba(255,244,215,.8)'; c.beginPath(); c.moveTo(x + s * 40, 476); c.lineTo(x, 450); c.lineTo(x, 465); c.lineTo(x - s * 38, 465); c.lineTo(x - s * 38, 487); c.lineTo(x, 487); c.lineTo(x, 502); c.closePath(); c.fill(); }
}
// Paper shutter: 0 open, 1 closed.
export function shutter(c, side, u) {
  if (u <= 0) return; const { x, y } = WIN[side], h = VH * Math.min(1, u);
  c.save(); c.beginPath(); c.roundRect(x, y, VW, VH, 10); c.clip();
  for (let q = h - 18; q > -18; q -= 18) { c.fillStyle = lin(c, 0, y + q, 0, y + q + 18, '#8d9b93', '#66756e', '#46534d'); c.fillRect(x, y + q, VW, 17); } c.fillStyle = '#2d3833'; c.fillRect(x, y + h - 3, VW, 5); box(c, x + VW / 2 - 26, y + h - 14, 52, 8, 3, '#cf9d45'); c.restore();
}
export function windowView(c, side, scene, t, opt) {
  const { x, y } = WIN[side]; c.save(); c.beginPath(); c.roundRect(x, y, VW, VH, 10); c.clip(); c.translate(x, y); drawScene(c, scene, t, opt);
  c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(24, VH); c.lineTo(120, 0); c.lineTo(168, 0); c.lineTo(72, VH); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 9; c.beginPath(); c.roundRect(-2, -2, VW + 4, VH + 4, 12); c.stroke(); c.restore();
}
export function bits(c, list) {
  for (const p of list) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = Math.min(1, p.life * 2);
    if (p.kind === 'coins') ball(c, 0, 0, 8, 8 * Math.abs(Math.cos(p.a * 2)) + 1, '#e5b548'); else if (p.kind === 'rain') ball(c, 0, 0, 3, 6, '#cfe4ee'); else if (p.kind === 'steam') { c.globalAlpha *= 0.4; ball(c, 0, 0, 22 * (1.4 - p.life * 0.5), 20, '#f2efe6'); }
    else if (p.kind === 'stars') { c.fillStyle = '#ffe08a'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 10; c.lineTo(Math.cos(i * 0.628) * r, Math.sin(i * 0.628) * r); } c.fill(); } else { c.fillStyle = shade('#f5ead2', -0.15 * Math.abs(Math.sin(p.a))); c.fillRect(-9, -6, 18, 12 * Math.abs(Math.cos(p.a * 1.7)) + 2); }
    c.restore(); }
}
export { capsule };
