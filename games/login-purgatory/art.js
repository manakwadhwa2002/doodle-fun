import { layer, shade, grain, wood, vignette } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const W = 720, H = 400, DESK = 318;
const TAU = Math.PI * 2, MONO = 'ui-monospace,Menlo,Consolas,monospace';
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const rad = (c, x, y, r, hx, hy, ...s) => { const g = c.createRadialGradient(hx, hy, r * 0.04, x, y, r); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const oval = (c, x, y, a, b, f, t = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, t, 0, TAU); c.fill(); };
const cast = (c, x, y, a, b, k = 0.5) => { c.save(); c.translate(x, y); c.scale(1, b / a); oval(c, 0, 0, a, a, rad(c, 0, 0, a, 0, 0, `rgba(15,8,2,${k})`, `rgba(15,8,2,${k * 0.6})`, 'rgba(15,8,2,0)')); c.restore(); };

export function room() {
  return layer(W * 2, H * 2, (c, w, h) => {
    c.scale(2, 2); const r = rng(41);
    c.fillStyle = lin(c, 0, 0, W, 240, '#d9d2ae', '#c3bd9b', '#a9a585'); c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const x = r.range(0, W), y = r.range(0, 220), s = r.range(30, 110); oval(c, x, y, s, s * 0.6, rad(c, x, y, s, x, y, `rgba(${r.pick(['90,80,40', '255,250,220'])},.09)`, 'rgba(120,110,70,0)')); }
    // Damp stain over the bucket, with tide marks.
    for (const [s, a] of [[84, 0.16], [62, 0.2], [38, 0.26]]) { c.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40 * TAU, q = s * (1 + 0.13 * Math.sin(t * 3 + s) + 0.07 * Math.sin(t * 7)); c.lineTo(520 + Math.cos(t) * q * 1.2, Math.sin(t) * q * 0.62); } c.fillStyle = `rgba(116,82,30,${a})`; c.fill(); c.strokeStyle = 'rgba(92,60,18,.45)'; c.lineWidth = 1.4; c.stroke(); }
    c.fillStyle = lin(c, 0, 196, 0, 330, '#5f7b69', '#3e5748'); c.fillRect(0, 196, W, 140); box(c, 0, 190, W, 9, 0, lin(c, 0, 190, 0, 199, '#a98a5c', '#5e4526'));
    c.strokeStyle = 'rgba(20,35,25,.35)'; c.lineWidth = 2; for (let x = 30; x < W; x += 76) { c.beginPath(); c.moveTo(x, 200); c.lineTo(x, 330); c.stroke(); c.strokeStyle = 'rgba(200,225,200,.12)'; c.beginPath(); c.moveTo(x + 2, 200); c.lineTo(x + 2, 330); c.stroke(); c.strokeStyle = 'rgba(20,35,25,.35)'; }
    // Light through blinds.
    c.save(); c.globalAlpha = 0.17; c.fillStyle = '#fff3c4'; for (let i = 0; i < 9; i++) { c.beginPath(); const y = 8 + i * 21; c.moveTo(20, y); c.lineTo(330, y + 62); c.lineTo(330, y + 73); c.lineTo(20, y + 11); c.fill(); } c.restore();
    // Pigeonholes full of files behind the clerk.
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24; c.shadowOffsetX = 10; c.shadowOffsetY = 14; box(c, 262, 84, 200, 222, 4, '#6a4a2b'); c.restore();
    c.drawImage(wood(400, 444, 9, '#7d5936'), 262, 84, 200, 222);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = 270 + i * 47, y = 92 + j * 53; box(c, x, y, 42, 47, 2, lin(c, x, y, x, y + 47, '#1d1108', '#3b2615'));
      let u = x + 2; while (u < x + 36) { const v = r.range(3, 7), t = r.range(4, 16); c.fillStyle = r.pick(['#cdbd92', '#b9a679', '#8c9a86', '#a7654b', '#e0d5b2']); c.fillRect(u, y + t, v, 47 - t); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(u + v - 1, y + t, 1, 47 - t); u += v + 0.6; }
      box(c, x, y, 42, 9, 0, 'rgba(0,0,0,.35)');
    }
    // Counter.
    c.drawImage(wood(1440, 180, 23, '#80502c'), 0, DESK, W, 90); c.fillStyle = lin(c, 0, DESK, 0, DESK + 34, 'rgba(255,225,170,.4)', 'rgba(255,225,170,0)'); c.fillRect(0, DESK, W, 34);
    box(c, 0, DESK + 62, W, 22, 0, lin(c, 0, DESK + 62, 0, H, '#5a3417', '#2a1608')); c.fillStyle = 'rgba(255,214,150,.45)'; c.fillRect(0, DESK + 61, W, 1.6);
    c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, w, h, 0.4); grain(c, w, h, 5, 11);
  });
}
export function terminal() { // 250 x 270, the tube is empty
  return layer(500, 540, (c) => {
    c.scale(2, 2); const r = rng(8);
    cast(c, 138, 250, 128, 17, 0.6);
    box(c, 40, 206, 160, 34, 6, lin(c, 0, 206, 0, 240, '#8d8160', '#5f5639'));
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 20; c.shadowOffsetX = 12; c.shadowOffsetY = 12; box(c, 12, 8, 218, 202, 17, '#cbbd93'); c.restore();
    box(c, 12, 8, 218, 202, 17, lin(c, 12, 8, 230, 210, '#eee4c2', '#d3c69c', '#a3966c')); box(c, 15, 10, 212, 5, 3, 'rgba(255,255,255,.5)');
    box(c, 27, 22, 188, 146, 15, lin(c, 27, 22, 215, 168, '#6f664a', '#b9ac84')); box(c, 34, 29, 174, 132, 20, '#0b130d');
    box(c, 28, 178, 92, 17, 3, lin(c, 0, 178, 0, 195, '#a89b71', '#c6b98f')); for (let i = 0; i < 9; i++) box(c, 32 + i * 9.6, 181, 4, 11, 1, 'rgba(50,42,20,.6)');
    for (const [x, f] of [[166, '#6b6044'], [190, '#6b6044']]) { oval(c, x + 1, 188, 9, 9, 'rgba(60,48,20,.45)'); oval(c, x, 186, 8, 8, rad(c, x, 186, 8, x - 3, 183, '#d9cda6', f)); c.strokeStyle = '#3a321c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, 186); c.lineTo(x + 4, 181); c.stroke(); }
    // Keyboard.
    c.save(); c.translate(6, 226); c.fillStyle = lin(c, 0, 0, 0, 44, '#e2d6b0', '#a5986d'); c.beginPath(); c.moveTo(18, 0); c.lineTo(212, 0); c.lineTo(230, 36); c.quadraticCurveTo(231, 42, 224, 42); c.lineTo(6, 42); c.quadraticCurveTo(-1, 42, 0, 36); c.fill();
    for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) { const s = 1 + j * 0.055, x = 115 + (i - 6) * 14.4 * s - 6, y = 6 + j * 11; box(c, x, y + 1.6, 12, 8.6, 2, '#5b5133'); box(c, x, y, 12, 8, 2, r() < 0.12 ? '#8b7a51' : lin(c, x, y, x, y + 8, '#f7efd4', '#cdbf95')); } c.restore();
    // Age: yellowing, coffee ring, tape.
    c.strokeStyle = 'rgba(110,66,20,.4)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(176, 13, 20, 5, 0, 0.3, 5.6); c.stroke();
    c.save(); c.translate(202, 158); c.rotate(-0.5); box(c, -22, -7, 44, 14, 1, 'rgba(226,214,160,.75)'); c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0); grain(c, 500, 540, 3, 13);
  });
}
// Text on the green tube, at x, y of the terminal.
export function tube(ctx, x, y, big, small, t, bad) {
  const cx = x + 121, cy = y + 95, col = bad ? '#ffb765' : '#8dff9f'; ctx.save(); ctx.beginPath(); ctx.roundRect(x + 35, y + 30, 172, 130, 20); ctx.clip();
  ctx.fillStyle = rad(ctx, cx, cy, 120, cx, cy, bad ? '#3a2408' : '#123a1d', '#04100a'); ctx.fillRect(x + 34, y + 29, 176, 134);
  ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.font = `700 60px ${MONO}`; ctx.fillText(big, cx, cy + 12); ctx.font = `700 25px ${MONO}`; ctx.fillText(small, cx, cy + 45); ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let k = 0; k < 130; k += 4) ctx.fillRect(x + 34, y + 30 + k, 176, 1.6);
  if (t !== null) { ctx.fillStyle = 'rgba(200,255,210,.08)'; ctx.fillRect(x + 34, y + 30 + (t * 46) % 170 - 30, 176, 22); }
  ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.ellipse(x + 78, y + 50, 46, 15, -0.35, 0, TAU); ctx.fill(); ctx.restore();
}
export function clock(ctx, x, y, hour, tick) {
  cast(ctx, x + 9, y + 12, 54, 54, 0.45); oval(ctx, x, y, 48, 48, lin(ctx, x - 40, y - 40, x + 40, y + 40, '#8c8f86', '#3a3d39')); oval(ctx, x, y, 41, 41, rad(ctx, x, y, 44, x - 14, y - 16, '#fffdf0', '#ece4c8', '#c9bf9d'));
  ctx.strokeStyle = '#2a261c'; ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = i % 3 ? 34 : 30; ctx.lineWidth = i % 3 ? 2 : 4; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * k, y - Math.cos(a) * k); ctx.lineTo(x + Math.sin(a) * 37, y - Math.cos(a) * 37); ctx.stroke(); }
  const hand = (a, l, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - Math.sin(a) * 7, y + Math.cos(a) * 7); ctx.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); ctx.stroke(); };
  hand(hour / 12 * TAU, 21, 6.5, '#1f1b12'); hand(0, 31, 4, '#1f1b12'); if (tick !== null) hand(-Math.floor(tick) / 60 * TAU, 32, 1.6, '#b52d1f'); oval(ctx, x, y, 4, 4, '#b52d1f');
  oval(ctx, x - 14, y - 19, 17, 8, 'rgba(255,255,255,.4)', -0.7);
}
export function sign(ctx, x, y, n, on) { // now serving
  cast(ctx, x + 72, y + 50, 82, 34, 0.35); box(ctx, x, y, 132, 62, 7, lin(ctx, x, y, x, y + 62, '#5c5f5c', '#262826')); box(ctx, x + 6, y + 6, 120, 50, 4, '#160504');
  ctx.textAlign = 'center'; ctx.font = `800 44px ${MONO}`; ctx.fillStyle = 'rgba(255,60,30,.1)'; ctx.fillText('88', x + 66, y + 47); ctx.fillStyle = on ? '#ff5b3b' : '#6b2015'; ctx.shadowColor = '#ff3a1a'; ctx.shadowBlur = on ? 16 : 0; ctx.fillText(on ? n : '--', x + 66, y + 47); ctx.shadowBlur = 0;
}
const SPOT = [[-1, 0.5, 34], [1, 0.62, 36], [-0.55, 1, 37], [0.62, 1.05, 34], [0, 1.25, 36], [-1.05, 0.86, 28]];
export function plant(ctx, x, y, leaves, sway) {
  cast(ctx, x + 8, y + 2, 42, 9); ctx.lineCap = 'round';
  for (let i = 0; i < leaves; i++) {
    const [dx, up, len] = SPOT[i], tx = x + dx * 30 + sway * up * 3, ty = y - 44 - up * 50; ctx.strokeStyle = '#38562a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + dx * 5, y - 42); ctx.quadraticCurveTo(x + dx * 6, ty + 8, tx, ty); ctx.stroke();
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(dx * 1.05 + sway * 0.05); ctx.fillStyle = lin(ctx, -len * 0.4, 0, len * 0.4, 0, '#a9cf6b', '#5f9440', '#2a5426'); ctx.beginPath(); ctx.moveTo(0, 5); ctx.bezierCurveTo(-len * 0.7, -len * 0.2, -len * 0.35, -len, 0, -len * 1.15); ctx.bezierCurveTo(len * 0.35, -len, len * 0.7, -len * 0.2, 0, 5); ctx.fill(); ctx.strokeStyle = '#1f3f1a'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.strokeStyle = 'rgba(225,245,180,.6)'; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -len); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = lin(ctx, x - 28, 0, x + 28, 0, '#dd8c5d', '#b45c33', '#6f3118'); ctx.beginPath(); ctx.moveTo(x - 25, y - 38); ctx.lineTo(x + 25, y - 38); ctx.lineTo(x + 18, y + 2); ctx.quadraticCurveTo(x, y + 7, x - 18, y + 2); ctx.fill(); box(ctx, x - 29, y - 46, 58, 13, 3, lin(ctx, x - 29, 0, x + 29, 0, '#eda274', '#bf663b', '#7a391d')); oval(ctx, x, y - 45, 25, 4, '#2b1a0e');
}
export function bucket(ctx, x, y, level, t) {
  cast(ctx, x + 8, y + 1, 44, 10); ctx.strokeStyle = '#565d60'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y - 50, 35, 20, 0, 0.1, Math.PI - 0.1); ctx.stroke();
  ctx.fillStyle = lin(ctx, x - 36, 0, x + 36, 0, '#80888b', '#e6ecec', '#9ba3a5', '#4c5356'); ctx.beginPath(); ctx.moveTo(x - 35, y - 54); ctx.lineTo(x + 35, y - 54); ctx.lineTo(x + 26, y); ctx.quadraticCurveTo(x, y + 9, x - 26, y); ctx.fill();
  ctx.strokeStyle = 'rgba(40,48,52,.45)'; ctx.lineWidth = 2; for (const k of [0.3, 0.72]) { ctx.beginPath(); ctx.ellipse(x, y - 54 + k * 54, 35 - 9 * k, 7, 0, 0.05, Math.PI - 0.05); ctx.stroke(); }
  // Water level as a gauge painted on the front.
  box(ctx, x - 6, y - 43, 12, 38, 4, '#2b3438'); box(ctx, x - 4, y - 7 - 34 * level, 8, 34 * level, 2, level > 0.75 ? '#ff7a4a' : '#5cc3f0');
  oval(ctx, x, y - 54, 35, 9, '#3a4245'); if (level > 0.55) { oval(ctx, x, y - 53 + (1 - level) * 6, 32, 7, lin(ctx, x - 30, 0, x + 30, 0, '#bfe9f7', '#5ea9c4')); }
  ctx.strokeStyle = '#eef3f3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 54, 35, 9, 0, 2.4, 5.6); ctx.stroke();
  if (level >= 1) { ctx.fillStyle = 'rgba(120,200,230,.65)'; for (const [k, l] of [[-24, 42], [3, 54], [22, 36]]) { ctx.beginPath(); ctx.roundRect(x + k, y - 48, 6, l, 3); ctx.fill(); } oval(ctx, x, y + 8, 52, 8, 'rgba(120,200,230,.4)'); }
  if (t !== null) { const p = (t * (level >= 1 ? 1.6 : 0.8)) % 1, dy = 6 + p * p * (y - 64); ctx.fillStyle = '#9fe0f7'; ctx.beginPath(); ctx.moveTo(x, dy - 11); ctx.quadraticCurveTo(x + 7, dy + 3, x, dy + 5); ctx.quadraticCurveTo(x - 7, dy + 3, x, dy - 11); ctx.fill(); if (p < 0.12) { ctx.strokeStyle = 'rgba(210,245,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 54, 10 + p * 130, 3 + p * 30, 0, 0, TAU); ctx.stroke(); } }
}
export function papers(ctx, x, y, n) {
  const r = rng(77); cast(ctx, x + 4, y + 3, 56, 10, 0.45);
  for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(x + r.range(-5, 5) + (i > 14 ? Math.sin(i) * 4 : 0), y - i * 4.2); ctx.rotate(r.range(-0.05, 0.05)); box(ctx, -42, -4, 84, 5, 1, r.pick(['#f3ead0', '#e4d8b6', '#d8c9a0', '#efe6cf', '#c8d2c4'])); ctx.fillStyle = 'rgba(60,40,15,.4)'; ctx.fillRect(-42, 0.4, 84, 1.2); if (i % 6 === 4) box(ctx, 22, -4, 7, 9, 1, '#b5372a'); ctx.restore(); }
}
const warts = (() => { const r = rng(12), out = []; for (let i = 0; i < 46; i++) out.push([r.range(-1, 1), r.range(-1, 1), r.range(1.6, 5)]); return out; })();
function eye(ctx, x, y, r, lx, ly, lid, mad) {
  oval(ctx, x, y, r + 7, r + 7, rad(ctx, x, y, r + 8, x - 8, y - 10, '#b9c272', '#7d8c43', '#46552a')); oval(ctx, x, y, r, r, rad(ctx, x, y, r, x - 6, y - 8, '#fff6c9', '#f1c650', '#a8661a'));
  const k = r * (0.72 - mad * 0.4); oval(ctx, x + lx * 8, y + ly * 6, k, Math.max(2.6, k * (0.5 - mad * 0.05)), '#14100a'); oval(ctx, x - r * 0.35, y - r * 0.4, r * 0.2, r * 0.14, 'rgba(255,255,255,.95)', -0.6);
  if (mad > 0.5) { ctx.strokeStyle = 'rgba(180,40,20,.55)'; ctx.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.quadraticCurveTo(x + Math.cos(a + 0.2) * r * 0.8, y + Math.sin(a + 0.2) * r * 0.8, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62); ctx.stroke(); } }
  if (lid > 0) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.clip(); ctx.fillStyle = lin(ctx, 0, y - r, 0, y - r + lid * 2 * r, '#a5ae62', '#6e7c3b'); ctx.fillRect(x - r - 2, y - r - 2, r * 2 + 4, lid * 2 * r + 2); ctx.fillStyle = '#39441d'; ctx.fillRect(x - r - 2, y - r + lid * 2 * r - 2, r * 2 + 4, 3); ctx.restore(); }
}
// The clerk. mad 0..1; mood -1 cross, 0 waiting, 1 pleased; stamp 0..1 (1 is on the desk); blink 0..1.
export function clerk(ctx, x, y, { mad = 0, mood = 0, look = 0, stamp = 0, blink = 0, t = 0 } = {}) {
  const shake = mad > 0.55 ? Math.sin(t * 31) * (mad - 0.55) * 3.4 : 0, puff = 0.5 + 0.5 * Math.sin(t * (1.6 + mad * 3)); x += shake; ctx.save(); ctx.lineCap = 'round';
  // Body, shirt and waistcoat.
  const by = y - 92; ctx.save(); ctx.beginPath(); ctx.rect(x - 160, 0, 320, y - 13); ctx.clip(); // the body stands behind the counter
  ctx.fillStyle = lin(ctx, x - 100, by, x + 100, y, '#f3ecd4', '#cfc5a4', '#8e8564'); ctx.beginPath(); ctx.moveTo(x - 108, y + 8); ctx.bezierCurveTo(x - 112, by + 30, x - 72, by - 6, x, by - 8); ctx.bezierCurveTo(x + 72, by - 6, x + 112, by + 30, x + 108, y + 8); ctx.fill();
  for (const s of [-1, 1]) { ctx.fillStyle = lin(ctx, x - 80, 0, x + 80, 0, '#8a4a35', '#672f23', '#3f1a14'); ctx.beginPath(); ctx.moveTo(x + s * 30, by); ctx.bezierCurveTo(x + s * 70, by + 8, x + s * 84, by + 50, x + s * 82, y + 8); ctx.lineTo(x + s * 5, y + 8); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,225,170,.13)'; ctx.lineWidth = 1.4; for (let k = -70; k < 75; k += 11) if (Math.abs(k) > 24) { ctx.beginPath(); ctx.moveTo(x + k * 0.86, by + 26); ctx.lineTo(x + k, y + 6); ctx.stroke(); }
  // Tie, looser as he goes.
  ctx.save(); ctx.translate(x + mad * 7, by + 16 + mad * 9); ctx.rotate(mad * 0.35); ctx.fillStyle = lin(ctx, -12, 0, 12, 0, '#4f7f8c', '#2c5360', '#16323c'); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineTo(6, 13); ctx.lineTo(13, 56); ctx.lineTo(0, 72); ctx.lineTo(-13, 56); ctx.lineTo(-6, 13); ctx.fill(); oval(ctx, 2, 40, 5, 4, 'rgba(230,200,120,.8)'); ctx.restore(); ctx.restore();
  // Throat and head.
  const hy = y - 152, hw = 92, hh = 54, th = 26 + puff * (5 + mad * 12);
  oval(ctx, x, hy + 34, 62, th, rad(ctx, x, hy + 34, 66, x - 18, hy + 24, '#efe5b0', '#cdbf7d', '#7c7a42'));
  const col = mad > 0.75 ? ['#d3bf70', '#97913f', '#4c4d20'] : ['#bdc877', '#7f9145', '#3f5226'];
  ctx.fillStyle = rad(ctx, x + 6, hy + 8, 116, x - 34, hy - 28, col[0], col[1], col[2]); ctx.beginPath(); ctx.moveTo(x - hw, hy + 10); ctx.bezierCurveTo(x - hw, hy - hh * 0.7, x - 48, hy - hh, x, hy - hh); ctx.bezierCurveTo(x + 48, hy - hh, x + hw, hy - hh * 0.7, x + hw, hy + 10); ctx.bezierCurveTo(x + hw, hy + 40, x + 44, hy + 50, x, hy + 50); ctx.bezierCurveTo(x - 44, hy + 50, x - hw, hy + 40, x - hw, hy + 10); ctx.fill();
  for (const [u, v, s] of warts) { if (u * u + v * v > 0.8 || (v > 0.1 && Math.abs(u) < 0.8)) continue; const a = x + u * 86, b = hy - 4 + v * 48; oval(ctx, a + 1, b + 1.5, s, s * 0.85, 'rgba(35,48,15,.5)'); oval(ctx, a, b, s * 0.9, s * 0.75, 'rgba(203,213,135,.75)'); }
  // Mouth.
  ctx.strokeStyle = '#2b2f13'; ctx.lineWidth = 4; ctx.beginPath(); const my = hy + 20;
  if (mad > 0.72) { const n = 12; for (let i = 0; i <= n; i++) ctx.lineTo(x - 66 + i * 11, my + (i % 2 ? 6 : -4) + Math.abs(i - n / 2) * -1.6); } else { const q = mood * 13; ctx.moveTo(x - 70, my - q * 0.5); ctx.bezierCurveTo(x - 36, my + q + 4, x + 36, my + q + 4 - mad * 10, x + 70, my - q * 0.5 - mad * 5); }
  ctx.stroke(); ctx.strokeStyle = 'rgba(235,240,180,.4)'; ctx.lineWidth = 1.6; ctx.translate(0, 4); ctx.stroke(); ctx.translate(0, -4);
  oval(ctx, x - 9, hy + 3, 2.6, 1.8, '#2b2f13'); oval(ctx, x + 9, hy + 3, 2.6, 1.8, '#2b2f13');
  const tired = mood < 0 ? 0.34 : 0.42, lid = (k) => Math.max(blink, tired * (1 - mad * 1.6) + k);
  eye(ctx, x - 48, hy - 44, 23, look - mad * 0.7, 0.3 - mad * 0.6, lid(0), mad); eye(ctx, x + 48, hy - 44, 23 + mad * 4, look + mad * 0.7, 0.3 + mad * 0.5, lid(mad > 0.4 ? 0 : 0.06), mad);
  // Eyeshade: strap, then the green bill.
  ctx.save(); ctx.translate(x, hy - 40); ctx.rotate(mad * -0.2); ctx.translate(0, -mad * 6); ctx.fillStyle = 'rgba(38,120,72,.78)'; ctx.beginPath(); ctx.moveTo(-34, -8); ctx.quadraticCurveTo(0, -20, 34, -8); ctx.quadraticCurveTo(58, 14, 50, 23); ctx.quadraticCurveTo(0, 6, -50, 23); ctx.quadraticCurveTo(-58, 14, -34, -8); ctx.fill(); ctx.strokeStyle = 'rgba(12,56,32,.9)'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = '#2a2015'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-35, -8); ctx.quadraticCurveTo(0, -20, 35, -8); ctx.stroke(); ctx.strokeStyle = 'rgba(220,255,225,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-36, 5); ctx.quadraticCurveTo(-18, -5, 2, -5); ctx.stroke(); ctx.restore();
  // Notes to self.
  const note = (nx, ny, a, w, lines) => { ctx.save(); ctx.translate(nx, ny); ctx.rotate(a); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3; box(ctx, -w / 2, -15, w, 30, 1, '#f7e46f'); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#5a4a12'; ctx.lineWidth = 1.8; for (let i = 0; i < lines; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 5, -7 + i * 7); ctx.lineTo(w / 2 - 6 - i * 5, -7 + i * 7); ctx.stroke(); } ctx.restore(); };
  if (mad > 0.3) note(x + 72, hy + 72, 0.16, 32, 3); if (mad > 0.5) note(x - 66, hy + 78, -0.2, 34, 3); if (mad > 0.68) note(x + 4, hy - 26, -0.12, 30, 2); if (mad > 0.85) note(x - 76, hy + 4, 0.3, 28, 3);
  // Arms: one flat on the desk, one with the stamp.
  const hand = (hx, hyy) => { for (let i = -1; i < 2; i++) oval(ctx, hx + i * 11, hyy + 5, 7, 6, rad(ctx, hx + i * 11, hyy + 5, 8, hx + i * 11 - 3, hyy + 1, '#c3cc7e', '#7c8b40')); oval(ctx, hx, hyy, 19, 11, rad(ctx, hx, hyy, 20, hx - 6, hyy - 5, '#c0ca7a', '#74843c', '#495825')); };
  const sleeve = (x0, y0, x1, y1) => { ctx.strokeStyle = 'rgba(30,20,5,.35)'; ctx.lineWidth = 33; ctx.beginPath(); ctx.moveTo(x0, y0 + 3); ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.2, y1 + 4, x1, y1 + 3); ctx.stroke(); ctx.strokeStyle = '#d8ceac'; ctx.lineWidth = 29; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.2, y1, x1, y1); ctx.stroke(); ctx.strokeStyle = 'rgba(255,252,230,.5)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0 - 5, y0 - 5); ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.2 - 4, y1 - 8, x1, y1 - 8); ctx.stroke(); };
  sleeve(x - 88, y - 42, x - 58, y + 10); hand(x - 34, y + 13);
  const sy = y + 6 - (1 - stamp) * 44; sleeve(x + 88, y - 42, x + 74, sy - 6);
  if (stamp < 1) cast(ctx, x + 60, y + 24, 24, 6, 0.35);
  box(ctx, x + 38, sy + 9, 44, 9, 2, lin(ctx, 0, sy + 9, 0, sy + 18, '#8f2318', '#4d0f08')); box(ctx, x + 40, sy, 40, 11, 3, lin(ctx, x + 40, 0, x + 80, 0, '#c08a52', '#6d4320')); box(ctx, x + 54, sy - 17, 12, 20, 4, lin(ctx, x + 54, 0, x + 66, 0, '#c89158', '#70451f')); oval(ctx, x + 60, sy - 19, 12, 9, rad(ctx, x + 60, sy - 19, 12, x + 56, sy - 23, '#e2b27a', '#7c4d25')); hand(x + 62, sy - 8);
  ctx.restore();
}
// A stamped slip on the counter. k 0..1 fades it in.
export function slip(ctx, x, y, ok, k) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06); ctx.globalAlpha = Math.min(1, k * 3); box(ctx, -56, -17, 112, 36, 2, '#f6eed8'); ctx.strokeStyle = ok ? '#1e6a38' : '#a3251a'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3; ctx.strokeRect(-49, -12, 98, 26); ctx.font = '800 21px ui-rounded,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(ok ? 'FINE' : 'NO', 0, 9); ctx.restore();
}
