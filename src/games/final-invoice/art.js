import { layer, shade, grain, wood } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const W = 720, H = 300;
const TAU = Math.PI * 2;
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; };
const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
function box(c, x, y, w, h, r, col) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = lin(c, x, y, x + w * 0.3, y + h, shade(col, 0.32), col, shade(col, -0.38)); c.fill(); c.strokeStyle = shade(col, -0.6); c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + r, y + 1.5, Math.max(0, w - 2 * r), 1.4); }
function ball(c, x, y, rx, ry, col, a = 0) { const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.4, rx * 0.05, x, y, Math.max(rx, ry) * 1.05); g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.45, col); g.addColorStop(1, shade(col, -0.45)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); }

// Filing cabinets running off into deep space.
export const hall = () => layer(W * 2, H * 2, (c) => {
  c.scale(2, 2); const r = rng(77), vx = 380, vy = 96;
  c.fillStyle = lin(c, 0, 0, 0, H, '#0e1330', '#2a2356', '#4a2f56'); c.fillRect(0, 0, W, H);
  glow(c, vx, vy, 260, '255,190,140', 0.5); glow(c, vx - 40, vy - 30, 170, '150,120,255', 0.4); glow(c, vx + 90, vy + 10, 120, '90,200,220', 0.28);
  for (let i = 0; i < 260; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 330; c.fillStyle = `rgba(255,${r.int(225, 255)},${r.int(200, 255)},${r.range(0.25, 0.95)})`; const z = r.range(0.6, 1.9); c.fillRect(vx + Math.cos(a) * q, vy + Math.sin(a) * q * 0.6, z, z); }
  c.save(); c.translate(vx + 70, 46); c.rotate(-0.35); for (let i = 0; i < 700; i++) { const t = r() * 9, a = t + (i % 2) * Math.PI, q = t * 5 + r.range(-3, 3); c.fillStyle = `rgba(255,${r.int(200, 240)},${r.int(170, 250)},${0.7 - t * 0.06})`; c.fillRect(Math.cos(a) * q, Math.sin(a) * q * 0.4, 1.2, 1.2); } c.restore(); glow(c, vx + 70, 46, 20, '255,240,210', 0.9);
  // Two walls of drawers in perspective.
  for (const s of [-1, 1]) for (let i = 9; i >= 0; i--) {
    const near = 1 / (1 + i * 0.42), far = 1 / (1 + (i + 1) * 0.42), x0 = vx + s * 410 * near, x1 = vx + s * 410 * far, t0 = vy - 170 * near, t1 = vy - 170 * far, b0 = vy + 250 * near, b1 = vy + 250 * far, dim = Math.min(1, 0.25 + near * 0.75);
    c.beginPath(); c.moveTo(x0, t0); c.lineTo(x1, t1); c.lineTo(x1, b1); c.lineTo(x0, b0); c.closePath(); c.fillStyle = lin(c, x0, 0, x1, 0, shade('#7a6a52', dim - 1 + (s > 0 ? 0.05 : -0.12)), shade('#4d4a5e', dim - 1)); c.fill(); c.strokeStyle = 'rgba(10,8,25,.7)'; c.lineWidth = 2 * near + 0.5; c.stroke();
    for (let k = 0; k < 7; k++) { const u = (k + 1) / 7, v = (k + 0.5) / 7, mx = (x0 + x1) / 2, mt = (t0 + t1) / 2, mb = (b0 + b1) / 2; c.beginPath(); c.moveTo(x0, t0 + (b0 - t0) * u); c.lineTo(x1, t1 + (b1 - t1) * u); c.stroke(); const hy = mt + (mb - mt) * v, hw = 17 * near; c.fillStyle = '#d9ac57'; c.fillRect(mx - hw / 2, hy, hw, 4 * near); c.fillStyle = 'rgba(245,235,210,.8)'; c.fillRect(mx - hw / 2, hy - 9 * near, hw, 6 * near); }
  }
  c.setTransform(1, 0, 0, 1, 0, 0); grain(c, W * 2, H * 2, 3, 9);
});
// Counter, lamp, papers and the printer the invoice comes out of.
export const counter = () => layer(W * 2, H * 2, (c) => {
  c.scale(2, 2); const r = rng(12);
  c.drawImage(wood(W, 96, 8, '#7a4627'), 0, 204, W, 96); c.fillStyle = lin(c, 0, 204, 0, 222, 'rgba(255,220,160,.55)', 'rgba(255,220,160,0)'); c.fillRect(0, 204, W, 18); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 200, W, 5);
  // Leaning towers of paper.
  for (const [x, n, z] of [[590, 24, 1], [668, 15, -1]]) for (let i = 0; i < n; i++) { c.save(); c.translate(x + Math.sin(i * 0.5) * 3 + i * 0.35 * z, 240 - i * 6); c.rotate(r.range(-0.04, 0.04)); const col = r.pick(['#f3e8cf', '#e9dcc0', '#dfe8dc', '#f0d8c4']); c.fillStyle = lin(c, -36, 0, 36, 0, shade(col, 0.2), col, shade(col, -0.3)); c.fillRect(-36, -5, 72, 5.4); c.fillStyle = 'rgba(60,40,20,.35)'; c.fillRect(-36, 0, 72, 0.8); if (i % 7 === 3) { c.fillStyle = '#b23a2c'; c.fillRect(20, -5, 9, 6); } c.restore(); }
  // Brass lamp with a green shade.
  c.lineCap = 'round'; for (const [w, k] of [[9, '#6e4a18'], [6, '#d2a048'], [2, '#ffe9b0']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(86, 232); c.quadraticCurveTo(74, 150, 104, 116); c.stroke(); } ball(c, 88, 236, 34, 9, '#c4913c');
  c.beginPath(); c.moveTo(52, 124); c.quadraticCurveTo(58, 80, 108, 78); c.quadraticCurveTo(160, 80, 168, 124); c.closePath(); c.fillStyle = lin(c, 52, 80, 168, 124, '#6cc29a', '#1f7d58', '#0c3f2d'); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(86, 95, 17, 6, -0.4, 0, TAU); c.fill(); c.fillStyle = '#fff1bd'; c.beginPath(); c.ellipse(110, 124, 56, 6, 0, 0, TAU); c.fill();
  c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 124, 0, 250); g.addColorStop(0, 'rgba(255,220,140,.42)'); g.addColorStop(1, 'rgba(255,220,140,.05)'); c.fillStyle = g; c.beginPath(); c.moveTo(58, 126); c.lineTo(162, 126); c.lineTo(250, 254); c.lineTo(0, 254); c.fill(); c.globalCompositeOperation = 'source-over';
  // Bell.
  ball(c, 505, 243, 27, 6, '#6b4a1d'); c.beginPath(); c.arc(505, 240, 23, Math.PI, TAU); c.closePath(); c.fillStyle = lin(c, 482, 0, 528, 0, '#fff0bd', '#d5a03f', '#7c5014'); c.fill(); ball(c, 505, 215, 4.5, 4.5, '#f0c566');
  // Printer.
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; c.shadowOffsetY = 8; box(c, 24, 254, 672, 60, 12, '#5a6f70'); c.shadowColor = 'transparent'; box(c, 40, 262, 640, 12, 6, '#c2923e'); c.fillStyle = '#0b0d10'; c.beginPath(); c.roundRect(44, 282, 632, 30, 5); c.fill();
  for (const x of [52, 668]) ball(c, x, 268, 4, 4, '#f0cf83');
  c.setTransform(1, 0, 0, 1, 0, 0); grain(c, W * 2, H * 2, 4, 8);
});

// The clerk: a very old tortoise. mood -1 cross .. 1 pleased; hide 0..1 pulls the head in; up stretches the neck.
const shell = layerOnce(() => layer(440, 340, (c) => {
  c.scale(2, 2); const r = rng(5); c.beginPath(); c.moveTo(8, 168); c.bezierCurveTo(2, 60, 50, 8, 110, 8); c.bezierCurveTo(170, 8, 218, 60, 212, 168); c.closePath(); c.fillStyle = lin(c, 30, 10, 200, 160, '#b98a4c', '#7a5128', '#38210f'); c.fill(); c.save(); c.clip();
  const plate = (x, y, s) => { for (let k = 5; k > 0; k--) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * TAU / 6 + 0.52) * s * k / 5, y + Math.sin(i * TAU / 6 + 0.52) * s * k / 5 * 0.95); c.closePath(); c.fillStyle = shade(k % 2 ? '#8f6231' : '#a87840', r.range(-0.12, 0.06) + (110 - x) / 700); c.fill(); c.strokeStyle = 'rgba(45,24,8,.55)'; c.lineWidth = k === 5 ? 4 : 1; c.stroke(); } };
  for (const [x, y] of [[110, 34], [57, 62], [163, 62], [110, 94], [18, 100], [202, 100], [57, 124], [163, 124], [110, 154], [16, 158], [204, 158]]) plate(x, y, 33); glow(c, 62, 34, 70, '255,235,180', 0.5); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); grain(c, 440, 340, 9, 12);
}));
function layerOnce(f) { let l; return () => (l = l || f()); }
const skin = '#8d9a62';
function wrinkles(c, pts) { c.strokeStyle = 'rgba(50,60,25,.42)'; c.lineWidth = 1.6; c.lineCap = 'round'; for (const [x, y, w, d] of pts) { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + d, x + w, y); c.stroke(); } }
export function clerk(c, { t = 0, mood = 0, hide = 0, up = 0, blink = 0, talk = 0, write = 0 }) {
  const cx = 360, breath = Math.sin(t * 1.4) * 1.6; c.drawImage(shell(), cx - 110, 66 - breath, 220, 170 + breath);
  // Waistcoat and tie sit on the front of the shell.
  c.beginPath(); c.moveTo(cx - 62, 236); c.quadraticCurveTo(cx - 64, 172, cx - 34, 150); c.lineTo(cx + 34, 150); c.quadraticCurveTo(cx + 64, 172, cx + 62, 236); c.closePath(); c.fillStyle = lin(c, cx - 60, 0, cx + 60, 0, '#7a3340', '#5a2130', '#2f0f18'); c.fill(); c.beginPath(); c.moveTo(cx - 26, 150); c.lineTo(cx, 214); c.lineTo(cx + 26, 150); c.closePath(); c.fillStyle = '#f1e8d2'; c.fill(); c.fillStyle = '#d6b04c'; for (const y of [220, 232]) { c.beginPath(); c.arc(cx + 3, y, 2.6, 0, TAU); c.fill(); }
  const hy = 104 + hide * 62 - up * 16 + breath, tilt = Math.sin(t * 0.7) * 0.03 + talk * Math.sin(t * 9) * 0.02;
  c.fillStyle = 'rgba(25,12,5,.65)'; c.beginPath(); c.ellipse(cx, 152, 38, 15, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(cx - 23, hy + 16); c.quadraticCurveTo(cx - 28, 140, cx - 29, 158); c.quadraticCurveTo(cx, 172, cx + 29, 158); c.quadraticCurveTo(cx + 28, 140, cx + 23, hy + 16); c.closePath(); c.fillStyle = lin(c, cx - 28, 0, cx + 28, 0, shade(skin, 0.25), skin, shade(skin, -0.45)); c.fill(); for (let y = hy + 34; y < 158; y += 8) wrinkles(c, [[cx, y, 22, 6]]);
  c.beginPath(); c.moveTo(cx - 30, 154); c.lineTo(cx, 170); c.lineTo(cx + 30, 154); c.lineTo(cx + 24, 176); c.lineTo(cx, 170); c.lineTo(cx - 24, 176); c.closePath(); c.fillStyle = '#fbf5e4'; c.fill(); c.strokeStyle = 'rgba(80,60,40,.4)'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(cx - 5, 169); c.lineTo(cx + 5, 169); c.lineTo(cx + 8, 202); c.lineTo(cx, 211); c.lineTo(cx - 8, 202); c.closePath(); c.fillStyle = lin(c, cx - 8, 0, cx + 8, 0, '#3f8f86', '#1b4d4a'); c.fill();
  // Hiding: the head is clipped away below the collar, so it sinks into the shell.
  c.save(); c.beginPath(); c.rect(cx - 90, -40, 180, 200); c.clip(); c.translate(cx, hy); c.rotate(tilt);
  ball(c, 0, 0, 46, 38, skin); ball(c, 0, 17, 40, 21, shade(skin, 0.08)); wrinkles(c, [[0, -29, 20, -3], [0, -23, 26, -4], [-35, 12, 6, 6], [35, 12, 6, 6]]);
  c.beginPath(); const m = mood * 5; c.moveTo(-24, 20 - m * 0.6); c.quadraticCurveTo(0, 20 + m * 1.6 + talk * 3, 24, 20 - m * 0.6); c.strokeStyle = '#3c431f'; c.lineWidth = 2.6; c.stroke(); if (talk) { c.beginPath(); c.ellipse(0, 23, 11, 2 + 4 * Math.abs(Math.sin(t * 11)), 0, 0, TAU); c.fillStyle = '#4d1f1c'; c.fill(); } for (const x of [-4, 4]) { c.fillStyle = '#4a5128'; c.beginPath(); c.arc(x, 7, 1.5, 0, TAU); c.fill(); }
  // Heavy eyes behind half-moon spectacles.
  for (const s of [-1, 1]) {
    const x = s * 19; c.fillStyle = '#f6efd9'; c.beginPath(); c.ellipse(x, -7, 12, 10.5, 0, 0, TAU); c.fill(); ball(c, x + Math.sin(t * 0.5) * 2 + (write ? -1 : 0), -5 + write * 3, 5.2, 5.6, '#4a2f16'); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - 2, -8, 1.6, 0, TAU); c.fill();
    const lid = blink ? 1 : Math.max(0.12, 0.48 - Math.abs(up) * 0.36 - mood * 0.05); c.save(); c.beginPath(); c.ellipse(x, -7, 12.8, 11.4, 0, 0, TAU); c.clip(); c.fillStyle = lin(c, 0, -19, 0, 4, shade(skin, 0.12), shade(skin, -0.18)); c.fillRect(x - 14, -20, 28, 23 * lid + 1); c.strokeStyle = 'rgba(40,45,20,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 14, 3 + 23 * (lid - 1) + 1); c.lineTo(x + 14, 3 + 23 * (lid - 1) + 1); c.stroke(); c.restore();
    c.fillStyle = 'rgba(205,235,245,.25)'; c.strokeStyle = '#d9ae55'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 15, -2); c.arc(x, -2, 15, Math.PI, 0, true); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#eee8d2'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 9, -23 + (mood < 0 ? 5 : 0) - up * 5); c.quadraticCurveTo(s * 20, -30 - up * 5, s * 32, -21 - up * 3); c.stroke();
  } c.strokeStyle = '#d9ae55'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-5, -2); c.lineTo(5, -2); c.stroke();
  // Green visor.
  c.beginPath(); c.moveTo(-46, -22); c.quadraticCurveTo(0, -60, 46, -22); c.quadraticCurveTo(0, -38, -46, -22); c.fillStyle = 'rgba(38,140,92,.88)'; c.fill(); c.strokeStyle = '#0f4a30'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-28, -36); c.quadraticCurveTo(-8, -47, 10, -45); c.stroke(); c.restore();
}
export function arms(c, { t = 0, write = 0, slam = 0 }) {
  const cx = 360, pen = write ? Math.sin(t * 22) * 5 : 0;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx + 5, 246, 96, 9, 0, 0, TAU); c.fill(); c.save(); c.translate(cx, 240); c.rotate(-0.02); c.fillStyle = lin(c, -60, -10, 60, 8, '#fffaf0', '#e2d5b8'); c.fillRect(-58, -11, 116, 20); c.fillStyle = 'rgba(60,50,40,.6)'; for (let i = 0; i < 4; i++) c.fillRect(-48, -8 + i * 4, 40 + (i * 37) % 48, 1.2); c.restore();
  for (const s of [-1, 1]) { const y = s > 0 ? -slam * 60 : 0, x = cx + s * 72 + (s > 0 ? pen - slam * 14 : 0); c.strokeStyle = '#f1e8d2'; c.lineCap = 'round'; c.lineWidth = 25; c.beginPath(); c.moveTo(cx + s * 88, 196); c.lineTo(cx + s * 90, 218 + y * 0.6); c.stroke(); c.strokeStyle = '#2f5d58'; c.lineWidth = 27; c.beginPath(); c.moveTo(cx + s * 89, 204 + y * 0.4); c.lineTo(cx + s * 89, 206 + y * 0.4); c.stroke(); ball(c, x, 232 + y, 26, 13, skin, s * 0.2); for (let i = 0; i < 3; i++) ball(c, x - s * 20 + i * 3 * s, 226 + i * 6 + y, 4, 2.6, '#e8dcc0'); }
  const y = 232 - slam * 60, x = cx + 54 + pen - slam * 14; if (slam || !write) { ball(c, x - 2, y - 26, 9, 9, '#7c2f28'); box(c, x - 6, y - 20, 9, 16, 2, '#7c2f28'); box(c, x - 18, y - 5, 33, 13, 3, '#4a1b17'); } else { c.strokeStyle = '#d6a742'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 6, y + 8); c.lineTo(x + 13, y - 32); c.stroke(); }
}
export function mug(c, t, calm) { // tea, long cold in every other universe
  box(c, 226, 214, 34, 32, 6, '#d8cdb4'); c.strokeStyle = '#c9bda2'; c.lineWidth = 6; c.beginPath(); c.arc(224, 230, 9, 1.6, 4.7); c.stroke(); ball(c, 243, 216, 15, 4, '#6b3a18'); if (calm) return;
  for (let i = 0; i < 4; i++) { const u = (t * 0.28 + i / 4) % 1; c.globalAlpha = Math.sin(u * Math.PI) * 0.16; ball(c, 243 + Math.sin(t + i * 2 + u * 4) * 7, 208 - u * 62, 7 + u * 12, 9 + u * 9, '#ffffff'); } c.globalAlpha = 1;
}
export function motes(c, t) { for (let i = 0; i < 16; i++) { const x = (i * 97 + t * (4 + i % 5)) % W, y = 30 + (i * 53) % 150 + Math.sin(t * 0.6 + i) * 8; c.fillStyle = `rgba(255,235,180,${0.12 + 0.18 * Math.abs(Math.sin(t * 0.8 + i))})`; c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); } }

// Fibrous listing paper, tileable from top to bottom by mirroring.
export function paperUrl() {
  const half = layer(420, 260, (c) => {
    const r = rng(31); c.fillStyle = '#f7efdc'; c.fillRect(0, 0, 420, 260);
    for (let i = 0; i < 26; i++) glow(c, r.range(0, 420), r.range(0, 260), r.range(30, 90), r.pick(['190,160,110', '255,255,250']), r.range(0.05, 0.14));
    for (let i = 0; i < 420; i++) { const x = r.range(0, 420), y = r.range(0, 260), a = r.range(0, TAU), l = r.range(3, 12); c.strokeStyle = r.pick(['rgba(130,100,60,.2)', 'rgba(255,255,255,.6)', 'rgba(90,110,130,.13)']); c.lineWidth = 0.7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.6) * l * 1.5, y + Math.sin(a + 0.6) * l * 1.5); c.stroke(); }
    grain(c, 420, 260, 6, 11);
  });
  return layer(420, 520, (c) => { c.drawImage(half, 0, 0); c.save(); c.translate(0, 520); c.scale(1, -1); c.drawImage(half, 0, 0); c.restore(); c.fillStyle = 'rgba(120,90,50,.16)'; c.fillRect(0, 259, 420, 1); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, 260, 420, 1); }).toDataURL('image/jpeg', 0.82);
}
