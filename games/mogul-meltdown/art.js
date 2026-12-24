import { layer, shade, grain, vignette } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
import { solid, E } from './items.js';
export const W = 720, H = 480, BASE = { x: 360, y: 412 };
const glow = (x, a, b, r, c, k = 0) => { const g = x.createRadialGradient(a, b, r * k, a, b, r); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };
const lin = (x, x0, y0, x1, y1, ...s) => { const g = x.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => g.addColorStop(i / (s.length - 1), c)); return g; };

// Terrace above an afternoon sea.
export function scene() {
  return layer(W, H, (x) => {
    const r = rng('terrace');
    x.fillStyle = lin(x, 0, 0, 0, 250, '#3d8fc4', '#8cc7dd', '#fbe3b4'); x.fillRect(0, 0, W, 260);
    for (let i = 0; i < 9; i++) { const a = r.range(-40, W), b = r.range(40, 190), s = r.range(0.5, 1.2); for (let k = 0; k < 9; k++) glow(x, a + r.range(-80, 80) * s, b + r.range(-9, 9) * s, r.range(18, 42) * s, 'rgba(255,248,232,.28)'); }
    x.fillStyle = lin(x, 0, 206, 0, 330, '#4aa6b8', '#1c6f8d'); x.fillRect(0, 206, W, 130);
    for (let i = 0; i < 260; i++) { const b = 208 + r() ** 1.6 * 90; x.fillStyle = `rgba(255,250,220,${r.range(0.1, 0.55)})`; x.fillRect(r.range(-20, W), b, r.range(4, 12 + (b - 206) * 0.4), 1 + (b - 206) * 0.012); }
    for (const [a, w, h, c] of [[600, 330, 74, '#6d9aa8'], [40, 260, 50, '#7fa9b2'], [690, 250, 50, '#47808a']]) {
      x.beginPath(); x.moveTo(a - w / 2, 212); for (let i = 0; i <= 40; i++) { const u = i / 40; x.lineTo(a - w / 2 + u * w, 212 - h * Math.sin(u * Math.PI) ** 0.8 * (0.8 + 0.2 * Math.sin(u * 17 + w))); } x.closePath(); x.fillStyle = lin(x, a - w / 2, 150, a + w / 2, 212, shade(c, 0.25), shade(c, -0.15)); x.fill();
    }
    // Stone rail with turned balusters.
    const stone = '#e6d8bf';
    for (let i = 0; i < 16; i++) { const a = 24 + i * 45; solid(x, `M${a - 7} 280C${a - 7} 292 ${a - 13} 300 ${a - 13} 310C${a - 13} 322 ${a - 6} 326 ${a - 8} 338L${a + 8} 338C${a + 6} 326 ${a + 13} 322 ${a + 13} 310C${a + 13} 300 ${a + 7} 292 ${a + 7} 280Z`, stone, { gloss: 0.3 }); }
    x.fillStyle = lin(x, 0, 262, 0, 286, '#fff4dc', '#d9c8a9', '#a08d70'); x.fillRect(0, 262, W, 22); x.fillStyle = 'rgba(70,45,30,.35)'; x.fillRect(0, 284, W, 5);
    // Marble table.
    x.fillStyle = lin(x, 0, 334, 260, H, '#f7efe2', '#e2d2bd', '#b79f88'); x.fillRect(0, 334, W, H);
    x.save(); x.beginPath(); x.rect(0, 334, W, H); x.clip();
    for (let i = 0; i < 24; i++) { let a = r.range(-100, W), b = r.range(330, H); x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 9; k++) { a += r.range(15, 60); b += r.range(-12, 16); x.lineTo(a, b); } x.strokeStyle = r() < 0.5 ? '#8c7466' : '#fffaf0'; x.globalAlpha = r.range(0.08, 0.4); x.lineWidth = r.range(0.7, 4); x.lineJoin = 'round'; x.stroke(); }
    x.restore(); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(0, 333, W, 3); x.fillStyle = 'rgba(60,35,25,.28)'; x.fillRect(0, 326, W, 7);
    vignette(x, W, H, 0.38); grain(x, W, H, 4, 9);
  });
}
export const sun = () => layer(360, 360, (x) => { glow(x, 180, 180, 180, 'rgba(255,226,150,.55)'); glow(x, 180, 180, 90, 'rgba(255,244,205,.95)', 0.2); x.fillStyle = '#fffbe9'; x.beginPath(); x.arc(180, 180, 27, 0, 7); x.fill(); });

export function tray(x) {
  const { x: a, y: b } = BASE;
  x.save(); x.translate(a + 22, b + 20); x.scale(1, 0.3); glow(x, 0, 0, 200, 'rgba(50,28,20,.55)', 0.5); x.restore();
  x.save(); x.shadowColor = 'rgba(40,20,10,.4)'; x.shadowBlur = 10; x.shadowOffsetY = 6; x.fillStyle = '#5d6a74'; x.fill(new Path2D(E(a, b + 9, 166, 42))); x.restore();
  x.fillStyle = lin(x, a - 166, 0, a + 166, 0, '#8d99a3', '#fbfdff', '#96a3ad', '#e8eef2', '#66737d'); x.fill(new Path2D(E(a, b + 4, 166, 42)));
  x.fillStyle = lin(x, a - 140, b - 30, a + 140, b + 34, '#6f7e89', '#c5d1d9', '#f4f8fa', '#8b99a4'); x.fill(new Path2D(E(a, b + 3, 150, 35)));
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.5; x.stroke(new Path2D(E(a, b + 4, 150, 35)));
}
const crown = layer(120, 120, (x) => { x.scale(1.2, 1.2); solid(x, 'M12 84L6 30L28 54L50 18L72 54L94 30L88 84C64 94 36 94 12 84Z', '#ffc53d', { gloss: 0.9 }); for (const [a, b, c] of [[6, 28, '#d8344a'], [50, 16, '#3a8ee0'], [94, 28, '#d8344a'], [30, 78, '#3a8ee0'], [50, 81, '#36a868'], [70, 78, '#3a8ee0']]) solid(x, E(a, b, 6), c, { gloss: 1 }); });

export const iceSize = (k) => ({ w: 236 * k ** 0.34, h: 262 * k ** 0.62 });
const SW = 300, SH = 340, OX = 150, OY = 306;
// The melting block, rebuilt only when it has shrunk enough to notice. k = fortune left, 0..1.
export function iceSprite(k, back) {
  const { w, h } = iceSize(Math.max(k, 0.0015)), age = 1 - k, res = 1.5;
  return layer(SW * res, SH * res, (x) => {
    x.scale(res, res); x.translate(OX, OY);
    const P = (u, v) => [u * w, -v * h], r = rng('ice');
    const A = P(-0.5, 0.07), M = P(0.16, -0.05), C = P(0.5, 0.09), A2 = P(-0.47, 0.93), M2 = P(0.17, 0.84), C2 = P(0.47, 0.95), D = P(-0.1, 1.04);
    const smooth = (pts, rad) => { const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...mid(pts[n - 1], pts[0])); pts.forEach((q, i) => {
      // A radius too big for its corner makes arcTo throw a spike, so limit it.
      const a = mid(pts[(i + n - 1) % n], q), b = mid(q, pts[(i + 1) % n]), la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]);
      const turn = Math.acos(Math.max(-1, Math.min(1, ((a[0] - q[0]) * (b[0] - q[0]) + (a[1] - q[1]) * (b[1] - q[1])) / (la * lb || 1))));
      p.arcTo(...q, ...b, Math.min(rad[i % rad.length], 0.9 * Math.min(la, lb) * Math.tan(turn / 2)));
    }); p.closePath(); return p; };
    // Each outline edge is split and dented; dents deepen as it melts.
    const ring = [A, M, C, C2, D, A2], out = [], dent = 2 + 13 * Math.min(1, age * 1.3) * Math.min(1, h / 90);
    ring.forEach((a, i) => { const b = ring[(i + 1) % 6], side = i === 2 || i === 5; out.push(a); for (const u of side ? [0.25, 0.5, 0.75] : [0.5]) { const d = r.range(-0.2, 1) * dent * (side ? 1 : 0.4), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; out.push([a[0] + (b[0] - a[0]) * u - (b[1] - a[1]) / l * -d * -1, a[1] + (b[1] - a[1]) * u + (b[0] - a[0]) / l * -d]); } });
    const shape = smooth(out, [6 + 20 * age, 14, 10 + 12 * age].map((v) => Math.min(v, h * 0.3)));
    const poly = (...p) => { const q = new Path2D(); p.forEach((a, i) => (i ? q.lineTo(...a) : q.moveTo(...a))); q.closePath(); return q; };
    const pad = (p, a, b) => [p[0] + a, p[1] + b], front = poly(pad(A, -20, 30), pad(M, 0, 30), M2, pad(A2, -20, 0)), side = poly(pad(M, 0, 30), pad(C, 20, 30), pad(C2, 20, 0), M2), top = poly(pad(A2, -20, 0), M2, pad(C2, 20, 0), pad(D, 60, -40), pad(D, -60, -40));
    x.save(); x.clip(shape);
    // Refraction: the scene behind, magnified, mirrored and displaced differently by each face.
    const lens = (face, sx, dx, dy, a) => { x.save(); x.clip(face); x.globalAlpha = a; x.translate(dx, dy); x.scale(sx, 1.25); x.drawImage(back, -BASE.x, -BASE.y + 40, W, H); x.restore(); };
    x.fillStyle = '#bfe3ee'; x.fillRect(-SW, -SH, SW * 2, SH * 2);
    lens(front, -1.2, 60, 60, 0.75); lens(side, 1.7, -190, 95, 0.8); lens(top, -0.8, 0, -120, 0.6);
    const fill = (f, s) => { x.fillStyle = s; x.fill(f); };
    fill(front, lin(x, A2[0], A2[1], M[0], M[1], 'rgba(248,254,255,.72)', 'rgba(190,230,242,.3)', 'rgba(70,150,190,.38)', 'rgba(170,222,236,.5)'));
    fill(side, lin(x, M2[0], M2[1], C[0], C[1], 'rgba(70,150,195,.42)', 'rgba(24,96,148,.55)', 'rgba(110,190,215,.5)'));
    fill(top, lin(x, A2[0], D[1], C2[0], M2[1], 'rgba(255,255,255,.95)', 'rgba(226,246,252,.75)', 'rgba(170,218,234,.75)'));
    // Cloudy heart with the family crown inside.
    x.save(); x.scale(1, h / w); glow(x, -w * 0.12, -w * 0.42, w * 0.42, 'rgba(255,255,255,.55)'); x.restore();
    // Facets of light inside the block.
    for (let i = 0; i < 15; i++) { const [a, b] = P(r.range(-0.5, 0.48), r.range(0, 0.95)), s = r.range(0.08, 0.26) * w; x.beginPath(); x.moveTo(a, b); x.lineTo(a + s, b - s * r.range(0.2, 0.9)); x.lineTo(a + s * r.range(0.1, 0.8), b + s * r.range(0.3, 1.1)); x.closePath(); x.fillStyle = i % 3 ? lin(x, a, b, a + s, b + s, 'rgba(255,255,255,.42)', 'rgba(255,255,255,0)') : lin(x, a, b, a + s, b + s, 'rgba(12,82,132,.3)', 'rgba(12,82,132,0)'); x.fill(); }
    const cs = Math.min(78, w * 0.42, h * 0.62), cx = -w * 0.17, cy = -h * 0.42;
    x.save(); x.globalAlpha = 0.92; for (let i = 0; i < 6; i++) x.drawImage(crown, 0, i * 20, 120, 20, cx - cs / 2 + (i % 2 ? 1 : -1) * 2.5 * k, cy - cs / 2 + i * cs / 6, cs, cs / 6 + 0.7); x.restore();
    x.save(); x.clip(side); x.globalAlpha = 0.45; x.drawImage(crown, w * 0.17, cy - cs * 0.55, cs * 0.55, cs); x.restore();
    // Rising threads of bubbles.
    for (let i = 0; i < 90; i++) { const c = i % 9, [a, b] = P(-0.42 + c * 0.1 + r.range(-0.012, 0.012), r.range(0.08, 0.3 + (c % 4) * 0.16)), s = r.range(0.5, 2); x.fillStyle = `rgba(255,255,255,${r.range(0.25, 0.75)})`; x.fillRect(a, b, s, s * r.range(1, 3.5)); }
    // Cracks: dark line, bright lip and a faint plane falling away from it.
    const cracks = 2 + Math.round(age * 7), cr = rng('cracks');
    for (let i = 0; i < 9; i++) {
      let u = cr.range(-0.42, 0.4), v = i % 3 ? 0.88 : cr.range(0.3, 0.7), dir = cr.range(-2.2, -0.9); const pts = [P(u, v)];
      for (let j = 0; j < 7; j++) { dir += cr.range(-0.55, 0.55); u += Math.cos(dir) * 0.07; v += Math.sin(dir) * 0.075; pts.push(P(u, v)); }
      const twig = P(u + cr.range(-0.16, 0.16), v + cr.range(0, 0.16)); if (i >= cracks) continue;
      const p = new Path2D(); pts.forEach((q, j) => (j ? p.lineTo(...q) : p.moveTo(...q))); p.moveTo(...pts[3]); p.lineTo(...twig);
      const plane = new Path2D(p); plane.lineTo(pts[7][0] + w * 0.1, pts[7][1] + 6); plane.lineTo(pts[0][0] + w * 0.12, pts[0][1] + 10); plane.closePath(); x.fillStyle = lin(x, pts[0][0], pts[0][1], pts[7][0] + w * 0.12, pts[7][1], 'rgba(255,255,255,.34)', 'rgba(255,255,255,.02)'); x.fill(plane);
      x.lineJoin = 'round'; x.strokeStyle = 'rgba(20,84,128,.42)'; x.lineWidth = 2; x.save(); x.translate(1.2, 1.2); x.stroke(p); x.restore(); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 1.1; x.stroke(p);
    }
    // Dark refracted rim, warm bounce from the table, then the bright arrises.
    for (let i = 1; i < 6; i++) { x.save(); x.translate(-i * 0.7, -i * 0.9); x.strokeStyle = 'rgba(16,86,136,.13)'; x.lineWidth = i * 3; x.stroke(shape); x.restore(); }
    x.fillStyle = lin(x, 0, -h * 0.22, 0, 6, 'rgba(255,226,170,0)', 'rgba(255,226,170,.5)'); x.fillRect(-w, -h * 0.22, w * 2, h * 0.3 + 20);
    const edge = (d, lw, c) => { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); d.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.stroke(); };
    const wob = (a, b) => [0, 0.2, 0.42, 0.66, 0.85, 1].map((u, i) => [a[0] + (b[0] - a[0]) * u + Math.sin(i * 2.4) * dent * 0.22, a[1] + (b[1] - a[1]) * u + Math.cos(i * 1.7) * dent * 0.12]);
    for (const d of [wob(M2, M), wob(A2, M2), wob(M2, C2)]) { edge(d, 11, 'rgba(255,255,255,.13)'); edge(d, 6, 'rgba(255,255,255,.22)'); edge(d, 2.4, 'rgba(255,255,255,.92)'); }
    for (let i = 0; i < 4; i++) { x.save(); x.translate(i * 0.7, i * 0.9); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 2 + i * 1.5; x.stroke(shape); x.restore(); }
    // Window-shaped reflections and wet beads.
    const shine = (a, b, c, d, o) => { x.fillStyle = lin(x, ...P(a, d), ...P(b, c), `rgba(255,255,255,${o})`, 'rgba(255,255,255,0)'); const p = new Path2D(); p.moveTo(...P(a, c)); p.quadraticCurveTo(...P(a - 0.025, (c + d) / 2), ...P(a + 0.01, d)); p.lineTo(...P(b + 0.02, d - 0.03)); p.quadraticCurveTo(...P(b - 0.03, (c + d) / 2), ...P(b, c + 0.02)); p.closePath(); x.fill(p); };
    shine(-0.42, -0.33, 0.24, 0.84, 0.95); shine(-0.305, -0.28, 0.42, 0.82, 0.8); shine(0.36, 0.41, 0.4, 0.84, 0.7);
    for (let i = 0; i < 12 + 22 * k; i++) { const [a, b] = P(r.range(-0.46, 0.46), r.range(0.03, 0.82)), s = r.range(1.2, 3.6) * Math.min(1, 0.35 + h / 160); x.fillStyle = 'rgba(16,86,136,.3)'; x.fill(new Path2D(E(a + 0.7, b + 1, s, s * 1.3))); x.fillStyle = 'rgba(232,250,255,.7)'; x.fill(new Path2D(E(a, b, s * 0.85, s * 1.15))); x.fillStyle = '#fff'; x.fillRect(a - s * 0.4, b - s * 0.5, s * 0.5, s * 0.5); }
    x.restore();
  });
}
export function drawIce(x, spr, sc = 1) { x.drawImage(spr, BASE.x - OX * sc, BASE.y - OY * sc, SW * sc, SH * sc); }
export function puddle(x, melted, spr, t) {
  const a = 60 + 205 * melted ** 0.5, b = 14 + 40 * melted ** 0.5, y = BASE.y + 8 + 14 * melted, p = new Path2D();
  for (let i = 0; i <= 60; i++) { const u = (i / 60) * Math.PI * 2, q = 1 + 0.05 * Math.sin(u * 3 + 1) + 0.035 * Math.sin(u * 7 + 2); p.lineTo(BASE.x + Math.cos(u) * a * q, y + Math.sin(u) * b * q); } p.closePath();
  x.save(); x.strokeStyle = 'rgba(70,40,25,.3)'; x.lineWidth = 4; x.translate(2, 3); x.stroke(p); x.translate(-2, -3); x.clip(p);
  x.fillStyle = lin(x, 0, y - b, 0, y + b, 'rgba(120,196,218,.72)', 'rgba(178,226,236,.45)'); x.fillRect(0, y - b * 1.2, W, b * 2.4);
  if (spr) { x.save(); x.globalAlpha = 0.4; x.translate(0, BASE.y * 2 + 14); x.scale(1, -1); drawIce(x, spr); x.restore(); }
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.save(); x.translate(3, 4); x.stroke(p); x.restore();
  for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1, s = [-0.7, 0.62, 0.1][i]; x.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; x.lineWidth = 1.5; x.stroke(new Path2D(E(BASE.x + s * a, y + b * (i === 2 ? 0.7 : 0.25), 4 + 24 * u, 1.5 + 7 * u))); }
  x.restore();
}
export function drip(x, a, b, s) { x.fillStyle = lin(x, a - s, b, a + s, b, '#f4fdff', '#8fd0e4', '#4b9dbd'); const p = new Path2D(); p.moveTo(a, b - s * 2.4); p.bezierCurveTo(a + s * 0.4, b - s, a + s, b - s * 0.4, a + s, b); p.bezierCurveTo(a + s, b + s * 1.3, a - s, b + s * 1.3, a - s, b); p.bezierCurveTo(a - s, b - s * 0.4, a - s * 0.4, b - s, a, b - s * 2.4); x.fill(p); x.fillStyle = '#fff'; x.fillRect(a - s * 0.5, b - s * 0.4, s * 0.45, s * 0.6); }
export function loneCrown(x) { x.save(); x.fillStyle = 'rgba(30,20,20,.3)'; x.fill(new Path2D(E(BASE.x + 6, BASE.y + 6, 40, 9))); x.drawImage(crown, BASE.x - 37, BASE.y - 64, 74, 74); x.restore(); }
// Where finished purchases stand: x, y of the base, size.
export const SPOTS = [[62, 462, 96], [656, 462, 96], [160, 468, 88], [560, 468, 88], [50, 372, 76], [670, 372, 76], [136, 372, 76], [584, 372, 76], [58, 270, 70], [662, 270, 70], [138, 270, 70], [582, 270, 70], [212, 270, 62], [508, 270, 62], [250, 474, 72], [470, 474, 72], [360, 476, 66], [196, 374, 66], [524, 374, 66], [292, 270, 60]];
