import { layer, wood, grain, shade, vignette } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const W = 720, H = 540, BOWL = { x: 238, y: 226, rx: 198, ry: 184 }, CARD = { x: 474, y: 40, w: 216, h: 372 };
export const css = (c) => `rgb(${c.map(Math.round).join()})`;
export const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const oval = (c, x, y, rx, ry = rx, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); };
const ramp = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, s]) => g.addColorStop(p, s)); return g; };
const glow = (c, x, y, r, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([p, s]) => g.addColorStop(p, s)); return g; };

export const table = () => layer(W, H, (c) => {
  const r = rng(8), { x, y, rx, ry } = BOWL;
  c.fillStyle = '#8d9c94'; c.fillRect(0, 0, W, H);
  for (let k = 0; k < 260; k++) {
    const px = r.range(0, W), py = r.range(0, H), q = r.range(20, 120), a = r.range(0.02, 0.07);
    c.fillStyle = glow(c, px, py, q, [[0, r() < 0.5 ? `rgba(255,255,245,${a})` : `rgba(30,50,48,${a})`], [1, 'rgba(120,130,125,0)']]); c.fillRect(px - q, py - q, q * 2, q * 2);
  }
  for (let k = 0; k < 34; k++) { // old paint flecks
    const px = r.range(0, W), py = r.range(0, H), q = r.range(1, 5); c.fillStyle = r.pick(['#c9563f', '#e0b23b', '#3b6cab', '#f3efe2', '#4c8259']); c.globalAlpha = 0.6; oval(c, px, py, q, q * r.range(0.7, 1), r.range(0, 3)); c.fill();
  }
  c.globalAlpha = 1; grain(c, W, H, 4, 15); vignette(c, W, H, 0.38);
  for (let k = 0; k < 14; k++) { oval(c, x + 14 + k * 1.6, y + 24 + k * 2.4, rx + 2 + k * 1.5, ry + 2 + k * 1.5); c.fillStyle = 'rgba(14,20,18,.07)'; c.fill(); }
  // Bowl: thick outside wall, glazed rim, then the inside.
  for (let d = 20; d > 0; d--) { oval(c, x, y + d, rx - d * 0.35, ry - d * 0.2); c.fillStyle = ramp(c, x - rx, 0, x + rx, 0, [[0, shade('#7d9aa6', 0.2 - d * 0.02)], [1, shade('#7d9aa6', -0.45 - d * 0.012)]]); c.fill(); }
  oval(c, x, y, rx, ry); c.fillStyle = ramp(c, x - 150, y - 160, x + 150, y + 160, [[0, '#ffffff'], [0.4, '#e4ecec'], [1, '#93a9b0']]); c.fill();
  oval(c, x, y, rx - 5, ry - 5); c.strokeStyle = '#4f7f95'; c.lineWidth = 5; c.stroke();
  oval(c, x, y, rx - 17, ry - 17); c.fillStyle = ramp(c, x - 130, y - 150, x + 130, y + 150, [[0, '#93a5a8'], [0.45, '#d3dcda'], [1, '#fbfdfa']]); c.fill();
  c.save(); oval(c, x, y, rx, ry); c.clip();
  for (let k = 0; k < 330; k++) { const t = r.range(0, 6.3), d = Math.sqrt(r()); oval(c, x + Math.cos(t) * d * rx, y + Math.sin(t) * d * ry, r.range(0.5, 1.9)); c.fillStyle = `rgba(70,60,50,${r.range(0.15, 0.55)})`; c.fill(); }
  for (let k = 0; k < 9; k++) { oval(c, x, y, rx - 22 - k * 17, ry - 22 - k * 16); c.strokeStyle = 'rgba(70,95,100,.09)'; c.lineWidth = 3; c.stroke(); }
  c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, rx - 11, ry - 11, 0, 3.5, 4.35); c.stroke();
  c.restore();
  strip(c);
});
const WELL = (k) => ({ x: 67 + k * 53.3, y: 484 });
function strip(c) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetX = 7; c.shadowOffsetY = 11; c.beginPath(); c.roundRect(28, 448, 664, 72, 18); c.fillStyle = '#a9794a'; c.fill(); c.restore();
  c.save(); c.beginPath(); c.roundRect(28, 448, 664, 72, 18); c.clip(); c.drawImage(wood(664, 72, 12, '#b98a56'), 28, 448);
  c.strokeStyle = ramp(c, 0, 448, 0, 520, [[0, 'rgba(255,240,210,.8)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(50,25,5,.7)']]); c.lineWidth = 6; c.beginPath(); c.roundRect(28, 448, 664, 72, 18); c.stroke(); c.restore();
  for (let k = 0; k < 12; k++) { const p = WELL(k); oval(c, p.x, p.y, 21); c.fillStyle = ramp(c, 0, p.y - 21, 0, p.y + 21, [[0, '#4d2f16'], [1, '#9c6f41']]); c.fill(); c.strokeStyle = ramp(c, 0, p.y - 21, 0, p.y + 21, [[0, 'rgba(40,18,2,.6)'], [1, 'rgba(255,230,190,.7)']]); c.lineWidth = 2.5; c.stroke(); }
}
export function wells(c, drops) {
  drops.forEach((rgb, k) => {
    const p = WELL(k), h = hex(rgb); oval(c, p.x, p.y + 1, 17); c.fillStyle = ramp(c, p.x - 12, p.y - 14, p.x + 12, p.y + 16, [[0, shade(h, 0.3)], [0.4, h], [1, shade(h, -0.35)]]); c.fill();
    oval(c, p.x - 6, p.y - 7, 5, 2.6, -0.7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
  });
}
// The target: thick paper, masking tape and a brushed swatch. The middle of the swatch is the exact colour.
export const card = (rgb, seed) => layer(W, H, (c) => {
  const { x, y, w, h } = CARD, r = rng(seed), col = hex(rgb);
  c.translate(x + w / 2, y + h / 2); c.rotate(0.018); c.translate(-w / 2, -h / 2);
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 16; c.shadowOffsetX = 8; c.shadowOffsetY = 12; c.fillStyle = '#f6efdf'; c.fillRect(0, 0, w, h); c.restore();
  for (let k = 0; k < 500; k++) { const px = r.range(0, w), py = r.range(0, h), t = r.range(0, 6.3); c.strokeStyle = `rgba(110,85,50,${r.range(0.03, 0.13)})`; c.lineWidth = 1; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(t) * 7, py + Math.sin(t) * 7); c.stroke(); }
  c.fillStyle = ramp(c, 0, 0, w, h, [[0, 'rgba(255,255,255,.4)'], [1, 'rgba(120,90,50,.2)']]); c.fillRect(0, 0, w, h);
  c.fillStyle = css(rgb);
  for (let k = 0; k < 13; k++) { const yy = 32 + k * 13; c.beginPath(); c.roundRect(20 + r.range(-6, 7), yy, w - 40 + r.range(-9, 8), 17, 6); c.fill(); }
  c.fillRect(24, 36, w - 48, 160);
  for (let k = 0; k < 46; k++) { const yy = r.range(34, 200), edge = Math.abs(yy - 116) / 84; c.strokeStyle = r() < 0.5 ? shade(col, 0.35) : shade(col, -0.3); c.globalAlpha = 0.05 + edge * 0.3; c.lineWidth = r.range(0.6, 2.2); c.beginPath(); c.moveTo(r.range(16, 60), yy); c.lineTo(r.range(w - 70, w - 16), yy + r.range(-3, 3)); c.stroke(); }
  c.globalAlpha = 1;
  c.save(); c.translate(w / 2, 0); c.rotate(-0.05); c.fillStyle = 'rgba(232,214,160,.88)'; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillRect(-46, -15, 92, 32); c.restore();
});
export function cardText(c, words, pct) {
  const { x, y, w } = CARD, mid = x + w / 2 - 3; c.save(); c.textAlign = 'center'; c.fillStyle = '#33251a';
  c.font = 'italic 700 36px ui-rounded,system-ui,sans-serif'; words.forEach((t, k) => c.fillText(t, mid, y + 246 + k * 36, w - 22));
  c.font = '800 58px ui-rounded,system-ui,sans-serif'; c.fillText(pct === null ? '–' : `${pct}%`, mid, y + 348, w - 22); c.restore();
}
// Wet paint. `swirl` = { rgb, k } streaks a new pigment through it while k runs 0 to 1.
export function paint(c, rgb, level, t, swirl, target) {
  const { x, y } = BOWL, rx = 178 * level, ry = 164 * level, h = hex(rgb);
  oval(c, x + 1, y + 7, rx + 3, ry + 2); c.fillStyle = 'rgba(40,50,50,.28)'; c.fill();
  c.save(); oval(c, x, y + 4, rx, ry); c.fillStyle = css(rgb); c.fill(); c.clip();
  if (swirl) {
    c.fillStyle = css(swirl.rgb); c.globalAlpha = (1 - swirl.k) * 0.8;
    for (let arm = 0; arm < 3; arm++) { // tapered spiral: out along one edge, back along the other
      const edge = (d, side) => {
        const g = arm * 2.094 + d * 4.6 - swirl.k * 5, R = d * rx * Math.min(1, swirl.k * 2.2 + 0.15) + side * (1 - swirl.k) * 17 * (1 - d);
        c.lineTo(x + Math.cos(g) * R, y + 4 + Math.sin(g) * R * 0.92);
      };
      c.beginPath(); for (let q = 0; q <= 40; q++) edge(q / 40, 1); for (let q = 40; q >= 0; q--) edge(q / 40, -1); c.fill();
    }
    c.globalAlpha = 1;
    for (let q = 0; q < 3; q++) { const R = swirl.k * rx * 1.5 - q * 26; if (R > 0) { oval(c, x, y + 4, R, R * 0.92); c.strokeStyle = `rgba(255,255,255,${(1 - swirl.k) * 0.4})`; c.lineWidth = 5; c.stroke(); oval(c, x + 1, y + 8, R, R * 0.92); c.strokeStyle = `rgba(0,0,0,${(1 - swirl.k) * 0.22})`; c.stroke(); } }
  }
  if (target) { // a brushed stripe of the target colour, for comparing side by side
    c.save(); c.translate(x, y + 4); c.rotate(-0.12); c.beginPath(); c.rect(-rx - 9, -45, (rx * 2 + 18) * target.k, 90); c.clip();
    const n = rng(5); c.fillStyle = css(target.rgb); for (let q = 0; q < 9; q++) { c.beginPath(); c.roundRect(-rx * 0.8 + n.range(-12, 10), -39 + q * 8.4, rx * 1.6 + n.range(-14, 12), 12, 6); c.fill(); }
    c.restore();
  }
  // Shade only the edge, so the middle stays true to the mixed colour.
  for (let q = 0; q < 7; q++) { oval(c, x - 2, y + 1, rx - q * 1.6, ry - q * 1.6); c.strokeStyle = shade(h, -0.55); c.globalAlpha = 0.07; c.lineWidth = 9 - q; c.stroke(); }
  c.globalAlpha = 0.8; c.lineCap = 'round'; c.strokeStyle = shade(h, 0.75); c.lineWidth = 5; c.beginPath(); c.ellipse(x, y + 4, rx - 13, ry - 13, 0, 3.55, 4.25); c.stroke();
  c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, y + 4, rx - 13, ry - 13, 0, 4.4, 4.55); c.stroke();
  c.globalAlpha = 0.35; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 4, rx - 6, ry - 6, 0, 0.4, 1.3); c.stroke();
  c.restore();
}
export function drop(c, rgb, k) {
  const x = BOWL.x, y = -30 + (BOWL.y + 20) * k * k, h = hex(rgb);
  oval(c, x + 12 * (1 - k), BOWL.y + 14, 10 + 12 * k, 8 + 9 * k); c.fillStyle = `rgba(0,0,0,${0.3 * k})`; c.fill();
  c.beginPath(); c.moveTo(x, y - 38); c.bezierCurveTo(x + 5, y - 16, x + 19, y - 8, x + 19, y + 7); c.arc(x, y + 7, 19, 0, Math.PI); c.bezierCurveTo(x - 19, y - 8, x - 5, y - 16, x, y - 38);
  c.fillStyle = ramp(c, x - 16, y - 20, x + 16, y + 22, [[0, shade(h, 0.4)], [0.4, h], [1, shade(h, -0.4)]]); c.fill();
  oval(c, x - 7, y + 1, 4, 8, 0.4); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
}
// A corked glass jar of pigment, for the buttons. 120 x 100.
export function jar(c, rgb) {
  const h = hex(rgb); c.clearRect(0, 0, 120, 100);
  oval(c, 68, 90, 38, 8); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
  const body = () => { c.beginPath(); c.moveTo(42, 26); c.lineTo(78, 26); c.bezierCurveTo(80, 36, 94, 36, 94, 52); c.lineTo(94, 80); c.quadraticCurveTo(94, 92, 82, 92); c.lineTo(38, 92); c.quadraticCurveTo(26, 92, 26, 80); c.lineTo(26, 52); c.bezierCurveTo(26, 36, 40, 36, 42, 26); c.closePath(); };
  c.save(); body(); c.fillStyle = 'rgba(205,228,226,.42)'; c.fill(); c.clip();
  c.fillStyle = ramp(c, 26, 0, 94, 0, [[0, shade(h, -0.35)], [0.2, h], [0.45, shade(h, 0.12)], [0.8, shade(h, -0.2)], [1, shade(h, -0.5)]]); c.fillRect(20, 50, 80, 50);
  oval(c, 60, 50, 35, 6); c.fillStyle = shade(h, 0.28); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.roundRect(33, 46, 6, 36, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(83, 50, 4, 30, 2); c.fill(); c.restore();
  body(); c.strokeStyle = 'rgba(240,255,252,.6)'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.roundRect(37, 20, 46, 9, 4); c.fillStyle = 'rgba(225,242,238,.75)'; c.fill();
  c.beginPath(); c.roundRect(42, 6, 36, 17, 4); c.fillStyle = ramp(c, 42, 0, 78, 0, [[0, '#e0b684'], [0.5, '#c4935c'], [1, '#83582f']]); c.fill();
  const r = rng(3); for (let k = 0; k < 16; k++) { oval(c, r.range(45, 75), r.range(8, 21), r.range(0.6, 1.8)); c.fillStyle = 'rgba(80,45,15,.5)'; c.fill(); }
}
