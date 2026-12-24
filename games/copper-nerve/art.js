import { layer, shade, grain, wood, vignette } from '../../shared/art.js';
import { SIZE, WIRE, RIM, GRIP, tangent } from './logic.js';
const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; };
const rad = (c, x, y, r0, X, Y, R, stops) => { const g = c.createRadialGradient(x, y, r0, X, Y, R); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; };
const SQUASH = 0.42;
export const path = (c, p, from = 0, to = p.length) => { c.beginPath(); for (let i = from; i < to; i++) c.lineTo(p[i].x, p[i].y); };

function screw(c, x, y, a) {
  c.save(); c.translate(x, y); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6; c.shadowOffsetX = 2; c.shadowOffsetY = 3;
  c.fillStyle = rad(c, -4, -4, 1, 0, 0, 12, [[0, '#fff3c8'], [0.5, '#c8953c'], [1, '#69450f']]); c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); c.shadowColor = 'transparent';
  c.rotate(a); c.fillStyle = '#4d310a'; c.fillRect(-8, -1.6, 16, 3.2); c.fillStyle = 'rgba(255,240,190,.6)'; c.fillRect(-8, 1.6, 16, 1); c.restore();
}
// Painted board, brass strip, lamp sockets and the wire's own shadow.
export function panel(wire) {
  return layer(SIZE * 2, SIZE * 2, (c) => {
    c.scale(2, 2);
    c.drawImage(wood(SIZE, SIZE, 41, '#2d4a63'), 0, 0);
    c.save(); c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2; for (let y = 180; y < SIZE; y += 180) { c.strokeStyle = 'rgba(4,10,18,.6)'; c.beginPath(); c.moveTo(0, y); c.lineTo(SIZE, y); c.stroke(); c.strokeStyle = 'rgba(190,220,240,.16)'; c.beginPath(); c.moveTo(0, y + 2); c.lineTo(SIZE, y + 2); c.stroke(); } c.restore();
    vignette(c, SIZE, SIZE, 0.5);
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10; c.shadowOffsetY = 5; // lamp strip
    c.fillStyle = lin(c, 0, 14, 0, 66, [[0, '#f5dc9c'], [0.45, '#cc9c45'], [1, '#9a6a22']]); c.beginPath(); c.roundRect(250, 14, 220, 52, 12); c.fill(); c.restore();
    c.strokeStyle = 'rgba(80,48,6,.55)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(255, 19, 210, 42, 8); c.stroke();
    for (const [x, y, a] of [[26, 26, 0.5], [694, 26, 1.2], [26, 694, 2.2], [694, 694, 0.2]]) screw(c, x, y, a);
    c.save(); c.translate(0, -2000); path(c, wire.points); c.lineJoin = 'round'; c.lineWidth = WIRE * 2; c.shadowColor = 'rgba(0,4,12,.62)'; c.shadowBlur = 22; c.shadowOffsetX = 36; c.shadowOffsetY = 4000 + 52; c.stroke(); c.restore();
    arrow(c, wire.points[0].y);
  });
}
function arrow(c, y) { // engraved arrow shows which way to go
  c.save(); c.translate(100, y - 80); c.fillStyle = 'rgba(240,226,190,.8)'; c.beginPath(); c.moveTo(-26, -6); c.lineTo(4, -6); c.lineTo(4, -17); c.lineTo(28, 0); c.lineTo(4, 17); c.lineTo(4, 6); c.lineTo(-26, 6); c.fill(); c.restore();
}
export function lamps(c, now, state) {
  for (let k = 0; k < 3; k++) {
    const x = 300 + k * 60, y = 40, done = k < now, lit = k === now ? state : done ? 'done' : 'off', hex = { off: '#5d6a63', on: '#ffd873', done: '#58c27a', touch: '#ff5a3c' }[lit];
    if (lit !== 'off') { c.fillStyle = rad(c, x, y, 4, x, y, 36, [[0, lit === 'touch' ? 'rgba(255,90,50,.75)' : lit === 'done' ? 'rgba(90,220,130,.5)' : 'rgba(255,220,120,.55)'], [1, 'rgba(255,200,100,0)']]); c.beginPath(); c.arc(x, y, 36, 0, 7); c.fill(); }
    c.fillStyle = '#4d310a'; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill();
    c.fillStyle = rad(c, x - 5, y - 6, 1, x, y, 15, [[0, '#fff'], [0.3, shade(hex, 0.25)], [1, shade(hex, -0.5)]]); c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill();
    if (done) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 6, y + 1); c.lineTo(x - 1, y + 6); c.lineTo(x + 7, y - 5); c.stroke(); }
  }
}
// The copper rod on its own transparent layer, so the ring can go behind and in front of it.
export function rod(wire) {
  return layer(SIZE * 2, SIZE * 2, (c) => {
    c.scale(2, 2); c.lineJoin = 'round';
    const p = wire.points;
    for (const [w, s, o] of [[WIRE * 2, '#4f1f0b', 0], [WIRE * 2 - 2, '#8d3f1a', 0], [WIRE * 2 - 4.5, '#bf6330', -0.9], [WIRE * 2 - 7, '#e08a52', -1.7], [2.6, '#ffc79a', -2.5], [1.1, '#fff3e4', -2.9]]) { c.save(); c.translate(o * 0.7, o); path(c, p); c.lineWidth = w; c.strokeStyle = s; c.stroke(); c.restore(); }
    c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(1.6, 3.6); path(c, p); c.lineWidth = 1.8; c.strokeStyle = 'rgba(120,190,255,.28)'; c.stroke(); c.restore(); // cool light bounced off the board
    grain(c, SIZE * 2, SIZE * 2, 12, 12);
    for (const s of [1, -1]) insulator(c, s === 1 ? p[0] : p.at(-1), s);
  });
}
function insulator(c, { y }, s) { // white porcelain, stepped, with a brass collar
  c.save(); c.translate(s === 1 ? 0 : SIZE, y); c.scale(s, 1); c.shadowColor = 'rgba(0,4,12,.55)'; c.shadowBlur = 16; c.shadowOffsetX = 12; c.shadowOffsetY = 18;
  const white = [[0, '#fff'], [0.3, '#f6f2e8'], [0.7, '#b9b5ae'], [0.92, '#77777c'], [1, '#a3a6ac']];
  for (const [x, w, h] of [[-10, 26, 56], [14, 12, 42], [24, 9, 50], [31, 9, 34]]) { c.fillStyle = lin(c, 0, -h / 2, 0, h / 2, white); c.beginPath(); c.roundRect(x, -h / 2, w, h, 5); c.fill(); }
  c.shadowColor = 'transparent'; c.fillStyle = lin(c, 0, -12, 0, 12, [[0, '#fff0bd'], [0.4, '#d3a146'], [1, '#6e4814']]); c.beginPath(); c.roundRect(38, -11, 9, 22, 3); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(2, -20, 10, 3); c.restore();
}
// Ring space: x follows the wire, y goes across it. The hole's true width is across the wire.
function half(c, ring, R, front, stops) {
  const M = R + RIM / 2, a = front ? Math.PI / 2 : -Math.PI / 2;
  for (const [w, s, o] of stops) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.ellipse(o, o, M * SQUASH, M, 0, a, a + Math.PI); c.stroke(); }
}
function place(c, ring, angle, draw) { c.save(); c.translate(ring.x, ring.y); c.rotate(angle); c.lineCap = 'butt'; draw(); c.restore(); }
export const ringAngle = (ring, wire) => { const t = tangent(wire.points, ring.i); return Math.atan2(t.y, t.x); };
export function ringShadow(c, ring, angle, R) {
  const M = R + RIM / 2; c.save(); c.translate(16, 24);
  place(c, ring, angle, () => { for (const [w, a] of [[RIM + 9, 0.1], [RIM + 4, 0.16], [RIM, 0.22]]) { c.strokeStyle = `rgba(0,4,12,${a})`; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, M * SQUASH, M, 0, 0, 7); c.stroke(); } }); c.restore();
}
export const ringBack = (c, ring, angle, R) => place(c, ring, angle, () => half(c, ring, R, false, [[RIM, '#4d300a', 0], [RIM - 2, '#8d6420', 0], [RIM - 5, '#b98a3a', 0]]));
export const ringFront = (c, ring, angle, R) => place(c, ring, angle, () => half(c, ring, R, true, [[RIM + 1, '#5b390c', 0], [RIM - 0.8, '#c18b34', 0], [RIM - 3, '#f0c569', -0.4], [1.8, '#fff6d2', -0.8]]));
// A bent brass stem and a turned wooden grip, held well below the ring so a finger never hides it.
// It joins the lowest part of the front half, so it never has to pass through the wire.
export function holdAngle(angle) {
  const a = Math.atan2(Math.cos(angle), Math.sin(angle) * SQUASH);
  return Math.abs(a) >= Math.PI / 2 ? (a + 2 * Math.PI) % (2 * Math.PI) : a >= 0 ? Math.PI / 2 : 1.5 * Math.PI;
}
export function handle(c, ring, angle, R, held, a = holdAngle(angle)) {
  const M = R + RIM / 2, lx = Math.cos(a) * M * SQUASH, ly = Math.sin(a) * M;
  const x = ring.x + lx * Math.cos(angle) - ly * Math.sin(angle), y = ring.y + lx * Math.sin(angle) + ly * Math.cos(angle), gx = ring.x + GRIP.x, gy = ring.y + GRIP.y;
  for (const [w, s, ox, oy] of [[9, 'rgba(0,4,12,.28)', 12, 18], [8, '#5b390c', 0, 0], [5.5, '#c18b34', 0, 0], [2, '#fff0bd', -1.2, -0.6]]) { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + ox, y + oy); c.quadraticCurveTo(x + ox + 2, gy - 34 + oy, gx + ox, gy - 22 + oy); c.stroke(); }
  c.save(); c.translate(gx, gy); c.rotate(-0.24);
  c.save(); c.shadowColor = 'rgba(0,4,12,.55)'; c.shadowBlur = 14; c.shadowOffsetX = 10; c.shadowOffsetY = 14; c.fillStyle = '#5e1f1a'; grip(c); c.fill(); c.restore();
  c.fillStyle = lin(c, -16, 0, 16, 0, [[0, '#8f3328'], [0.25, held ? '#f08a6c' : '#dc6a52'], [0.5, '#a93c2e'], [0.88, '#54150f'], [1, '#7d2b21']]); grip(c); c.fill();
  c.fillStyle = lin(c, -14, 0, 14, 0, [[0, '#a87426'], [0.28, '#fff0bd'], [0.55, '#c18b34'], [1, '#5b390c']]); c.beginPath(); c.roundRect(-10, -29, 20, 11, 3); c.fill();
  c.strokeStyle = 'rgba(40,5,0,.45)'; c.lineWidth = 2; for (const yy of [30, 36]) { c.beginPath(); c.moveTo(-14, yy); c.quadraticCurveTo(0, yy + 5, 14, yy); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-7, 4, 2.2, 13, 0.05, 0, 7); c.fill(); c.restore();
}
function grip(c) { c.beginPath(); c.moveTo(-9, -20); c.bezierCurveTo(-20, -6, -12, 14, -16, 38); c.quadraticCurveTo(-15, 50, 0, 50); c.quadraticCurveTo(15, 50, 16, 38); c.bezierCurveTo(12, 14, 20, -6, 9, -20); c.closePath(); }
export function sparks(c, list) {
  c.save(); c.lineCap = 'round';
  for (const s of list) { const k = 1 - s.age / s.life; c.strokeStyle = k > 0.6 ? '#fffbe0' : k > 0.3 ? '#ffc24d' : '#ff7a2e'; c.globalAlpha = Math.min(1, k * 2); c.lineWidth = 1.5 + 3 * k; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * 0.035, s.y - s.vy * 0.035); c.stroke(); }
  c.restore();
}
export function flash(c, x, y, k) { c.fillStyle = rad(c, x, y, 0, x, y, 60, [[0, `rgba(255,255,235,${0.95 * k})`], [0.25, `rgba(255,210,110,${0.6 * k})`], [1, 'rgba(255,120,40,0)']]); c.beginPath(); c.arc(x, y, 60, 0, 7); c.fill(); }
export function note(c, x, y, text, k) {
  c.save(); c.globalAlpha = Math.min(1, k * 2.5); c.font = '800 40px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = '#1a0c06'; c.lineWidth = 9; c.strokeText(text, x, y); c.fillStyle = '#ffd873'; c.fillText(text, x, y); c.restore();
}
// The ring is off to one side, so its opposite inner edge meets the wire.
export const contactPoint = (ring, wire) => { const p = wire.points[ring.i], t = tangent(wire.points, ring.i), s = Math.sign(ring.side); return { x: p.x + t.y * WIRE * s, y: p.y - t.x * WIRE * s }; };
