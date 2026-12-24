import { layer, shade, grain, wood, vignette, sphere } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
import { SIZE, EDGE, BALL, BELL } from './logic.js';

function felt(S, seed) {
  return layer(S, S, (x) => {
    x.fillStyle = '#74283a'; x.fillRect(0, 0, S, S);
    const r = rng(seed);
    for (let i = 0; i < 5200; i++) { // short crossed fibres
      const px = r.range(0, S), py = r.range(0, S), a = r.range(0, 6.283), l = r.range(3, 9);
      x.strokeStyle = r() < 0.5 ? 'rgba(255,190,190,.09)' : 'rgba(20,0,8,.13)'; x.lineWidth = r.range(0.6, 1.5);
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    }
    grain(x, S, S, seed + 3, 15);
  });
}
function blockShape(ctx, b, grow = 0) {
  ctx.translate(b.x, b.y); ctx.rotate(b.a);
  ctx.beginPath(); ctx.roundRect(-b.w - grow, -b.h - grow, (b.w + grow) * 2, (b.h + grow) * 2, 5);
}
function block(ctx, b, tex) {
  const D = 13;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 20; ctx.shadowOffsetX = 12; ctx.shadowOffsetY = 20; blockShape(ctx, b); ctx.fillStyle = '#6b3f1c'; ctx.fill(); ctx.restore();
  for (let d = D; d > 0; d--) { ctx.save(); ctx.translate(d * 0.35, d * 0.8); blockShape(ctx, b); ctx.fillStyle = shade('#8c5a2c', -0.5 * d / D); ctx.fill(); ctx.restore(); }
  ctx.save(); blockShape(ctx, b); ctx.clip();
  ctx.drawImage(tex, 0, 0, 240, 90, -b.w, -b.h, b.w * 2, b.h * 2);
  const u = -b.a, gx = Math.cos(u + 0.9) * 60, gy = Math.sin(u + 0.9) * 60, g = ctx.createLinearGradient(-gx, -gy, gx, gy);
  g.addColorStop(0, 'rgba(255,250,225,.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,20,0,.35)');
  ctx.fillStyle = g; ctx.fillRect(-b.w, -b.h, b.w * 2, b.h * 2);
  ctx.strokeStyle = 'rgba(255,246,214,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-b.w, -b.h, b.w * 2, b.h * 2, 5); ctx.stroke();
  ctx.restore();
  for (const s of [-1, 1]) { // brass screws hold it to the table
    const x = b.x + Math.cos(b.a) * (b.w - 13) * s, y = b.y + Math.sin(b.a) * (b.w - 13) * s, g2 = ctx.createRadialGradient(x - 2, y - 2, 0, x, y, 6);
    g2.addColorStop(0, '#fff0bd'); g2.addColorStop(0.5, '#cf9a3e'); g2.addColorStop(1, '#6e4814');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5a3a0e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 3, y + 2); ctx.lineTo(x + 3, y - 2); ctx.stroke();
  }
}
// Felt, rails, blocks and every fixed shadow, painted once per table.
export function tableLayer(table) {
  return layer(SIZE * 2, SIZE * 2, (ctx) => {
    ctx.scale(2, 2);
    ctx.drawImage(wood(SIZE, SIZE, 21, '#6a3d20'), 0, 0);
    const E = EDGE;
    ctx.save(); ctx.beginPath(); ctx.roundRect(E, E, SIZE - 2 * E, SIZE - 2 * E, 7); ctx.clip();
    ctx.drawImage(felt(SIZE, 5), 0, 0);
    ctx.strokeStyle = 'rgba(20,0,6,.13)'; // the rail throws a shadow from the top and left
    for (let k = 1; k < 9; k++) { ctx.lineWidth = k * 7; ctx.beginPath(); ctx.moveTo(E, SIZE); ctx.lineTo(E, E); ctx.lineTo(SIZE, E); ctx.stroke(); }
    ctx.restore();
    vignette(ctx, SIZE, SIZE, 0.42);
    // A cushion of the same cloth runs inside the wooden rail, lit from the top-left.
    const inner = (g, r) => { ctx.beginPath(); ctx.roundRect(E - g, E - g, SIZE - 2 * E + g * 2, SIZE - 2 * E + g * 2, r); };
    ctx.lineWidth = 12; ctx.strokeStyle = '#8b3247'; inner(6, 10); ctx.stroke();
    for (const [x1, y1, x2, y2, c] of [[E, E - 2, SIZE - E, E - 2, 'rgba(20,0,8,.5)'], [E - 2, E, E - 2, SIZE - E, 'rgba(20,0,8,.42)'], [E, SIZE - E + 2, SIZE - E, SIZE - E + 2, 'rgba(255,190,190,.55)'], [SIZE - E + 2, E, SIZE - E + 2, SIZE - E, 'rgba(255,190,190,.4)']]) {
      ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.lineWidth = 3; ctx.strokeStyle = '#2c1408'; inner(13, 15); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,214,160,.55)'; inner(16, 18); ctx.stroke();
    for (const [x, y, q] of [[0, 0, 0], [SIZE, 0, 1], [SIZE, SIZE, 2], [0, SIZE, 3]]) { // brass corner caps
      ctx.save(); ctx.translate(x, y); ctx.rotate(q * Math.PI / 2); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8;
      const g = ctx.createLinearGradient(0, 0, 58, 58); g.addColorStop(0, '#8a5c18'); g.addColorStop(0.35, q === 2 ? '#b98431' : '#f8dc93'); g.addColorStop(0.7, '#b98431'); g.addColorStop(1, '#6b4511');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(78, 0); ctx.quadraticCurveTo(70, 24, 48, 25); ctx.quadraticCurveTo(26, 26, 25, 48); ctx.quadraticCurveTo(24, 70, 0, 78); ctx.fill(); ctx.restore();
    }
    for (let i = 1; i < 6; i++) for (const [x, y] of [[i * 120, 20], [i * 120, 700], [20, i * 120], [700, i * 120]]) { // pearl inlays
      ctx.fillStyle = '#2a1408'; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 7, y); ctx.fill();
      const g = ctx.createLinearGradient(x - 6, y - 8, x + 6, y + 8); g.addColorStop(0, '#fffdf2'); g.addColorStop(0.5, '#d9e3df'); g.addColorStop(1, '#a99f92');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 5, y); ctx.fill();
    }
    const tex = wood(240, 90, 8, '#d8a765');
    for (const b of table.blocks) block(ctx, b, tex);
    const { x, y } = table.start; // the starting spot
    ctx.strokeStyle = 'rgba(255,226,200,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, BALL + 7, 0, 7); ctx.stroke();
  });
}
const BRASS = [[0, '#8a5c18'], [0.14, '#d9a344'], [0.3, '#fff2bd'], [0.42, '#eabb58'], [0.68, '#b57b25'], [0.88, '#6f4712'], [1, '#a87530']];
// A small brass bell hanging above the felt. Its shadow sits well below it, so the ball reads as passing underneath.
export const bellSprite = () => layer(200, 200, (ctx) => {
  ctx.translate(100, 100); ctx.scale(2, 2);
  const g = ctx.createLinearGradient(-BELL, 0, BELL, 0); for (const [o, c] of BRASS) g.addColorStop(o, c);
  ctx.lineWidth = 4; ctx.strokeStyle = '#c08a35'; ctx.beginPath(); ctx.arc(0, -29, 6, 0, 7); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.strokeStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, -29, 7, 2.6, 5); ctx.stroke();
  const dark = ctx.createRadialGradient(0, 18, 2, 0, 18, 26); dark.addColorStop(0, '#1d1004'); dark.addColorStop(1, '#5d3c10');
  ctx.beginPath(); ctx.moveTo(-9, -22); ctx.bezierCurveTo(-21, -19, -15, 6, -27, 16); ctx.quadraticCurveTo(0, 32, 27, 16); ctx.bezierCurveTo(15, 6, 21, -19, 9, -22); ctx.quadraticCurveTo(0, -27, -9, -22);
  ctx.fillStyle = g; ctx.fill();
  const v = ctx.createLinearGradient(0, -25, 0, 26); v.addColorStop(0, 'rgba(255,248,215,.5)'); v.addColorStop(0.35, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(70,32,0,.42)'); ctx.fillStyle = v; ctx.fill();
  ctx.strokeStyle = 'rgba(80,46,8,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-17.5, 0); ctx.quadraticCurveTo(0, 9, 17.5, 0); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,180,.6)'; ctx.beginPath(); ctx.moveTo(-18, 2); ctx.quadraticCurveTo(0, 11, 18, 2); ctx.stroke();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(0, 17.5, 25, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e9bb5c'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(0, 17, 26, 7.6, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 17, 26.6, 8, 0, 1.9, 3.3); ctx.stroke();
  const k = ctx.createRadialGradient(-2, 21, 0, 0, 23, 7); k.addColorStop(0, '#fff0bb'); k.addColorStop(0.5, '#c08a35'); k.addColorStop(1, '#5b390c');
  ctx.fillStyle = k; ctx.beginPath(); ctx.arc(0, 23, 6, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-9, -9, 2.4, 9, 0.16, 0, 7); ctx.fill();
});
export function bellShadow(ctx, { x, y }) {
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 30); g.addColorStop(0, 'rgba(12,0,4,.55)'); g.addColorStop(0.6, 'rgba(12,0,4,.3)'); g.addColorStop(1, 'rgba(12,0,4,0)');
  ctx.save(); ctx.translate(x + 15, y + 27); ctx.scale(1, 0.75); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.restore();
}
// `age` is seconds since the bell was struck, or null if it is still silent.
export function bell(ctx, sprite, { x, y }, age) {
  if (age !== null) {
    const k = Math.min(1, age / 0.9);
    if (k < 1) for (const d of [0, 0.25]) if (k > d) { ctx.strokeStyle = `rgba(255,226,140,${(1 - k) * 0.8})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 34 + (k - d) * 46, 0, 7); ctx.stroke(); }
    const g = ctx.createRadialGradient(x, y, 10, x, y, 52); g.addColorStop(0, 'rgba(255,222,120,.55)'); g.addColorStop(1, 'rgba(255,222,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffe9a6'; ctx.lineWidth = 4; ctx.lineCap = 'round'; // rays stay on a rung bell, so colour is not the only sign
    for (const a of [-2.75, -2.35, -0.8, -0.4]) { ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36); ctx.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); ctx.stroke(); }
  }
  const swing = age === null ? 0 : Math.sin(age * 22) * 0.42 * Math.exp(-age * 2.4);
  ctx.save(); ctx.translate(x, y - 32); ctx.rotate(swing); ctx.drawImage(sprite, -50, -18, 100, 100); ctx.restore();
}
export function ball(ctx, x, y) {
  sphere(ctx, x, y, BALL, '#c3ced4');
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, BALL, 0, 7); ctx.clip(); // felt reflected in the steel
  const g = ctx.createLinearGradient(x, y, x + 4, y + BALL); g.addColorStop(0, 'rgba(120,30,50,0)'); g.addColorStop(0.35, 'rgba(60,14,26,.55)'); g.addColorStop(1, 'rgba(190,80,100,.5)');
  ctx.fillStyle = g; ctx.fillRect(x - BALL, y, BALL * 2, BALL); ctx.restore();
}
export function trail(ctx, path, to, style, width, dash = []) {
  ctx.save(); ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineJoin = ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath();
  for (let i = 0; i < to; i++) i ? ctx.lineTo(path[i].x, path[i].y) : ctx.moveTo(path[i].x, path[i].y);
  ctx.stroke(); ctx.restore();
}
