import { layer, wood, grain, vignette } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const S = 720, C = { x: 360, y: 402 }, DIAL = 246, TURN = 15; // the hand goes round once in 15 seconds
const oval = (c, x, y, rx, ry = rx, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); };
const ramp = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, s]) => g.addColorStop(p, s)); return g; };
const glow = (c, x, y, r, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([p, s]) => g.addColorStop(p, s)); return g; };
const SILVER = [[0, '#ffffff'], [0.22, '#c9ced1'], [0.45, '#868d93'], [0.62, '#dfe3e4'], [0.82, '#7b8288'], [1, '#4b5157']];
const BRASS = [[0, '#fff2c4'], [0.3, '#e0b154'], [0.6, '#a97526'], [0.8, '#d6a54b'], [1, '#6c4510']];
const angle = (t) => t / TURN * Math.PI * 2 - Math.PI / 2;

export const desk = () => layer(S, S, (c) => {
  c.drawImage(wood(S, S, 14, '#5d3a26'), 0, 0); vignette(c, S, S, 0.62);
  chain(c);
  const { x, y } = C;
  for (let k = 0; k < 16; k++) { oval(c, x + 14 + k * 1.5, y + 22 + k * 2.4, 284 + k * 1.6); c.fillStyle = 'rgba(8,3,0,.085)'; c.fill(); }
  // Case: outer wall, brass ring, polished bezel.
  oval(c, x, y, 288); c.fillStyle = ramp(c, x - 210, y - 210, x + 210, y + 210, SILVER); c.fill();
  oval(c, x, y, 280); c.fillStyle = ramp(c, x + 200, y + 200, x - 200, y - 200, SILVER); c.fill();
  oval(c, x, y, 272); c.fillStyle = ramp(c, x - 200, y - 200, x + 200, y + 200, BRASS); c.fill();
  oval(c, x, y, 262); c.fillStyle = ramp(c, x + 190, y + 190, x - 190, y - 190, BRASS); c.fill();
  oval(c, x, y, 254); c.fillStyle = '#2a1a08'; c.fill();
  c.save(); oval(c, x, y, DIAL + 2); c.clip(); c.drawImage(dial(), 0, 0); c.restore();
  for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(x + 2, y + 3, DIAL + 1 - k * 1.6, 2.75, 5.1); c.strokeStyle = 'rgba(30,15,0,.075)'; c.lineWidth = 5; c.stroke(); }
});
function chain(c) {
  const at = (k) => ({ x: 338 - k * 19 - Math.sin(k * 0.32) * 12, y: 74 - k * 3.6 + Math.sin(k * 0.42) * 22 });
  for (let k = 1; k < 20; k++) {
    const p = at(k), q = at(k + 1), a = Math.atan2(q.y - p.y, q.x - p.x), side = k % 2;
    c.save(); c.translate(p.x + 5, p.y + 9); c.rotate(a); oval(c, 0, 0, 13, side ? 4 : 8); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; c.stroke(); c.restore();
    c.save(); c.translate(p.x, p.y); c.rotate(a); oval(c, 0, 0, 13, side ? 3 : 8); c.strokeStyle = '#6c4510'; c.lineWidth = 6; c.stroke();
    c.strokeStyle = ramp(c, -8, -8, 8, 8, BRASS); c.lineWidth = 4; c.stroke(); c.restore();
  }
}
const dial = () => layer(S, S, (c) => {
  const { x, y } = C, r = rng(6);
  c.fillStyle = glow(c, x - 60, y - 80, 400, [[0, '#fffdf6'], [0.6, '#f3ecdb'], [1, '#cfc2a6']]); c.fillRect(0, 0, S, S);
  for (let k = 0; k < 70; k++) { oval(c, x + r.range(-240, 240), y + r.range(-240, 240), r.range(0.6, 1.7)); c.fillStyle = 'rgba(110,80,40,.22)'; c.fill(); }
  c.save(); oval(c, x, y, 134); c.clip(); // engine-turned centre
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2; oval(c, x + Math.cos(a) * 66, y + Math.sin(a) * 66, 67); c.strokeStyle = 'rgba(120,95,55,.17)'; c.lineWidth = 1; c.stroke(); }
  c.restore(); oval(c, x, y, 135); c.strokeStyle = 'rgba(90,65,30,.4)'; c.lineWidth = 2; c.stroke();
  for (let k = 0; k < TURN * 5; k++) {
    const a = angle(k / 5), big = k % 5 === 0, r0 = big ? 212 : 224; c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * 238, y + Math.sin(a) * 238);
    c.strokeStyle = '#2b211a'; c.lineWidth = big ? 6 : 2.4; c.stroke();
  }
  oval(c, x, y, 239); c.lineWidth = 2; c.stroke();
  c.fillStyle = '#2b211a'; c.font = '700 38px Georgia,"Times New Roman",serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let k = 1; k <= TURN; k++) { const a = angle(k); c.fillText(k, x + Math.cos(a) * 182, y + Math.sin(a) * 182 + 2); }
  grain(c, S, S, 3, 6);
});
export function crown(c, down) {
  const { x } = C, y = down ? 12 : 0; c.save();
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 10; c.shadowOffsetX = 7; c.shadowOffsetY = 9;
  c.fillStyle = ramp(c, x - 14, 0, x + 14, 0, SILVER); c.fillRect(x - 13, 62 + y, 26, 58 - y); c.restore();
  c.beginPath(); c.roundRect(x - 36, 32 + y, 72, 36, 9); c.fillStyle = ramp(c, x - 36, 0, x + 36, 0, BRASS); c.fill();
  for (let k = 0; k < 11; k++) { c.fillStyle = 'rgba(60,35,5,.45)'; c.fillRect(x - 31 + k * 5.9, 38 + y, 2.2, 26); c.fillStyle = 'rgba(255,245,205,.45)'; c.fillRect(x - 28.6 + k * 5.9, 38 + y, 1.3, 26); }
  c.beginPath(); c.roundRect(x - 32, 27 + y, 64, 10, 5); c.fillStyle = ramp(c, x - 32, 0, x + 32, 0, [[0, '#fffbe2'], [0.5, '#e4b95f'], [1, '#93641c']]); c.fill();
  c.beginPath(); c.roundRect(x - 30, 100, 60, 24, 6); c.fillStyle = ramp(c, x - 30, 0, x + 30, 0, SILVER); c.fill();
}
export function hand(c, t) {
  const a = angle(t) + Math.PI / 2;
  const shape = (dx, dy, fill) => {
    c.save(); c.translate(C.x + dx, C.y + dy); c.rotate(a); c.fillStyle = fill; c.beginPath();
    c.moveTo(-5.5, 26); c.lineTo(-2, -222); c.lineTo(2, -222); c.lineTo(5.5, 26); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, 46, 17, 0, 7); c.arc(0, 46, 8, 0, 7, true); c.fill(); c.restore();
  };
  shape(6, 9, 'rgba(40,20,0,.3)'); shape(0, 0, '#24457c');
  c.save(); c.translate(C.x, C.y); c.rotate(a); c.fillStyle = 'rgba(170,205,255,.6)'; c.beginPath(); c.moveTo(-4, 24); c.lineTo(-1.6, -220); c.lineTo(0, -220); c.lineTo(-1, 24); c.fill(); c.restore();
  oval(c, C.x, C.y, 14); c.fillStyle = glow(c, C.x - 5, C.y - 6, 22, [[0, '#fff6d2'], [0.4, '#dcab4d'], [1, '#6c4510']]); c.fill();
}
export function flag(c, t) {
  const a = angle(t); c.save(); c.translate(C.x + Math.cos(a) * 212, C.y + Math.sin(a) * 212); c.rotate(a + Math.PI / 2);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 6; c.shadowOffsetX = 3; c.shadowOffsetY = 5;
  c.beginPath(); c.moveTo(0, 10); c.lineTo(-17, -32); c.lineTo(17, -32); c.closePath(); c.fillStyle = '#c4321f'; c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = '#fff3df'; c.lineWidth = 3; c.stroke(); c.restore();
}
export function words(c, text, y, size, style, alpha = 1) {
  c.save(); c.globalAlpha = alpha; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${size}px ui-rounded,system-ui,sans-serif`; c.lineJoin = 'round';
  c.strokeStyle = style.edge; c.lineWidth = size * 0.16; c.strokeText(text, C.x, y); c.fillStyle = style.ink; c.fillText(text, C.x, y); c.restore();
}
export const fog = () => layer(S, S, (c) => {
  const { x, y } = C, r = rng(17);
  c.save(); oval(c, x, y, DIAL + 3); c.clip();
  c.fillStyle = glow(c, x - 50, y - 70, 380, [[0, '#dfe8e8'], [0.55, '#bccaca'], [1, '#8ea0a2']]); c.fillRect(0, 0, S, S);
  for (let k = 0; k < 150; k++) { const px = r.range(110, 610), py = r.range(150, 650), q = r.range(25, 90), a = r.range(0.05, 0.17); c.fillStyle = glow(c, px, py, q, [[0, r() < 0.55 ? `rgba(255,255,255,${a})` : `rgba(80,105,110,${a})`], [1, 'rgba(170,190,190,0)']]); c.fillRect(px - q, py - q, q * 2, q * 2); }
  grain(c, S, S, 2, 20);
  const bead = (px, py, q) => {
    oval(c, px + 1, py + 1.6, q * 1.05, q * 1.15); c.fillStyle = 'rgba(45,65,70,.38)'; c.fill();
    oval(c, px, py, q, q * 1.12); c.fillStyle = ramp(c, px, py - q, px, py + q, [[0, '#81979b'], [1, '#e6f0ef']]); c.fill();
    oval(c, px - q * 0.3, py - q * 0.45, q * 0.28, q * 0.2); c.fillStyle = '#fff'; c.fill();
  };
  for (let k = 0; k < 230; k++) { const a = r.range(0, 6.3), d = Math.sqrt(r()) * 240; bead(x + Math.cos(a) * d, y + Math.sin(a) * d, r.range(0.8, 3)); }
  for (let k = 0; k < 11; k++) { // runs, where a drop has slid down
    const a = r.range(0.25, 2.9), px = x + Math.cos(a) * r.range(60, 215), py = y + r.range(-40, 130), L = r.range(30, 95), q = r.range(4, 6.5);
    c.strokeStyle = ramp(c, 0, py - L, 0, py, [[0, 'rgba(95,115,118,0)'], [1, 'rgba(95,115,118,.55)']]); c.lineCap = 'round'; c.lineWidth = q * 1.3; c.beginPath(); c.moveTo(px, py - L); c.quadraticCurveTo(px + r.range(-7, 7), py - L / 2, px, py); c.stroke(); bead(px, py, q);
  }
  c.restore();
});
export const glass = () => layer(S, S, (c) => {
  const { x, y } = C; c.save(); oval(c, x, y, DIAL + 2); c.clip();
  c.beginPath(); c.moveTo(60, 330); c.quadraticCurveTo(290, 300, 450, 110); c.lineTo(60, 100); c.closePath(); c.fillStyle = ramp(c, 170, 170, 360, 340, [[0, 'rgba(255,255,255,.42)'], [1, 'rgba(255,255,255,.03)']]); c.fill();
  c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 236, 3.65, 4.3); c.stroke();
  c.strokeStyle = 'rgba(255,240,210,.35)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 237, 0.5, 1.15); c.stroke(); c.restore();
});
// A pool of lamp light. side runs -1 to 1.
export function lamp(c, side, a) {
  const px = C.x + side * 250, py = 330 - Math.cos(side) * 60; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = a;
  c.fillStyle = 'rgba(20,10,30,.55)'; c.fillRect(0, 0, S, S); c.fillStyle = glow(c, px, py, 380, [[0, 'rgba(255,236,180,1)'], [0.4, 'rgba(255,220,150,.75)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(0, 0, S, S); c.restore();
}
export function ripple(c, k) {
  if (k < 0 || k > 1) return; c.save(); oval(c, C.x, C.y, DIAL); c.clip(); oval(c, C.x, C.y, 40 + k * 230); c.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.5})`; c.lineWidth = 16 * (1 - k) + 2; c.stroke(); c.restore();
}
// k runs 0 to 1 along the flight.
export function moth(c, k, t) {
  if (k <= 0 || k >= 1) return;
  const x = -70 + k * 860, y = 390 - Math.sin(k * Math.PI) * 150 + Math.sin(t * 5) * 34, flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 17));
  const body = (dx, dy, shadow) => {
    c.save(); c.translate(x + dx, y + dy); c.rotate(1.25 + Math.sin(t * 5) * 0.25); c.scale(1.5, 1.5);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s * flap, 1);
      for (const [w, q] of [[[0, 4, 26, 6, 34, 34, 8, 22], '#a98a63'], [[0, -8, 22, -40, 54, -30, 34, 6], '#c9ab7e']]) {
        c.beginPath(); c.moveTo(w[0], w[1]); c.quadraticCurveTo(w[2], w[3], w[4], w[5]); c.quadraticCurveTo(w[6] + 14, w[7] + 6, 0, 10); c.closePath(); c.fillStyle = shadow || ramp(c, 0, -30, 50, 20, [[0, '#efdcb4'], [0.5, q], [1, '#6e5335']]); c.fill();
        if (!shadow) { c.strokeStyle = 'rgba(70,45,20,.6)'; c.lineWidth = 1.2; c.stroke(); }
      }
      if (!shadow) { oval(c, 30, -14, 5.5); c.fillStyle = '#4a321c'; c.fill(); oval(c, 29, -15, 2.2); c.fillStyle = '#f2dfb6'; c.fill(); }
      c.restore();
    }
    oval(c, 0, 4, 5.5, 18); c.fillStyle = shadow || ramp(c, -5, 0, 5, 0, [[0, '#e8d2a6'], [1, '#6a4c2c']]); c.fill();
    if (!shadow) { c.strokeStyle = '#6a4c2c'; c.lineWidth = 1.6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -12); c.quadraticCurveTo(s * 5, -24, s * 13, -28); c.stroke(); } }
    c.restore();
  };
  body(18, 30, 'rgba(20,10,0,.22)'); body(0, 0);
}
