import { layer, shade, grain, wood, vignette } from '../../shared/art.js';
import { rng, hash } from '../../shared/rng.js';
export const W = 720, H = 430, SLOT = Array.from({ length: 6 }, (_, i) => 66 + i * 104);
const TAU = Math.PI * 2, HEX = { red: '#cf2b35', yellow: '#f2bb27', white: '#f3ede0', blue: '#3f66cf' }, INK = { red: '#6d0c18', yellow: '#a85c08', white: '#a89a83', blue: '#172a74' };
export const swatch = HEX, MOUTH = { x: 326, y: 322 };
export const headAt = (i, tall) => ({ x: SLOT[i], y: (tall ? 108 : 212) + Math.abs(i - 2.5) * (tall ? 5 : 7) });

function petal(c, len, wide, col, ink, tip = 0.62) { // grows up from the origin
  const g = c.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, shade(ink, 0.05)); g.addColorStop(0.4, col); g.addColorStop(1, shade(col, 0.4));
  c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-wide, -len * 0.35, -wide * 0.9, -len * tip - len * 0.3, 0, -len); c.bezierCurveTo(wide * 0.9, -len * tip - len * 0.3, wide, -len * 0.35, 0, 0); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; c.stroke();
}
function soft(c, on = true) { c.shadowColor = on ? 'rgba(20,5,0,.5)' : 'transparent'; c.shadowBlur = 9; c.shadowOffsetX = 3; c.shadowOffsetY = 5; }
const draw = {
  rose(c, col, ink, r) {
    soft(c); // overlapping petals, smaller and darker towards the heart
    for (let ringN = 0; ringN < 5; ringN++) {
      const n = [6, 6, 5, 4, 3][ringN], R = [37, 30, 23, 16, 9][ringN], q = [27, 24, 20, 15, 11][ringN];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + ringN * 0.55 + r.range(-0.08, 0.08), x = Math.cos(a) * R, y = Math.sin(a) * R * 0.94, g = c.createRadialGradient(x * 0.55, y * 0.55, 2, x, y, q);
        g.addColorStop(0, ink); g.addColorStop(0.55, shade(col, -0.12 - ringN * 0.04)); g.addColorStop(0.9, shade(col, 0.16)); g.addColorStop(1, shade(col, 0.45));
        c.fillStyle = g; c.beginPath(); c.ellipse(x, y, q, q * 0.84, a + 1.57, 0, TAU); c.fill();
      }
    }
    soft(c, false); c.strokeStyle = shade(ink, 0.1); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let t = 0; t < 10; t += 0.3) c.lineTo(Math.cos(t) * t * 1.1, Math.sin(t) * t * 1.05); c.stroke();
    c.strokeStyle = shade(col, 0.45); c.lineWidth = 1.2; c.stroke();
  },
  daisy(c, col, ink, r) {
    soft(c); for (const [n, len, off] of [[14, 60, 0.2], [14, 53, 0]]) for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU + off + r.range(-0.05, 0.05)); petal(c, len + r.range(-4, 3), 10.5, col, ink, 0.7); c.restore(); }
    const g = c.createRadialGradient(-6, -7, 1, 0, 0, 19); g.addColorStop(0, '#b77a3a'); g.addColorStop(0.6, '#5d3415'); g.addColorStop(1, '#2c1506'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); soft(c, false);
    for (let i = 0; i < 130; i++) { const q = Math.sqrt(i / 130) * 16.5, a = i * 2.4; c.fillStyle = i % 3 ? '#d99a3d' : '#f6d27c'; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, 1.1, 0, TAU); c.fill(); }
  },
  tulip(c, col, ink, r) {
    c.translate(0, 40); soft(c);
    const cup = (x, len, wide, turn, dark) => { c.save(); c.translate(x, 0); c.rotate(turn); petal(c, len, wide, shade2(col, dark), ink, 0.5); c.strokeStyle = 'rgba(255,255,255,.17)'; c.lineWidth = 1.2; for (let k = -3; k < 4; k++) { c.beginPath(); c.moveTo(k * 1.5, -8); c.quadraticCurveTo(k * 7, -len * 0.5, k * 2, -len * 0.88); c.stroke(); } c.restore(); };
    cup(-9, 90, 26, -0.1, -0.3); cup(9, 90, 26, 0.1, -0.3); cup(-15, 84, 36, -0.27, -0.12); cup(15, 84, 36, 0.27, -0.2); cup(0, 78, 41, 0, 0); void r;
  },
  thistle(c, col, ink, r) {
    c.translate(0, 8); c.lineCap = 'round'; soft(c);
    for (let i = 0; i < 190; i++) { const a = r.range(-1.25, 1.25), L = r.range(38, 58) * (1 - Math.abs(a) * 0.16), x = Math.sin(a) * L, y = -Math.cos(a) * L; if (i === 40) soft(c, false); c.strokeStyle = r.pick([col, shade(col, 0.4), shade(col, -0.25), ink]); c.lineWidth = r.range(1.4, 3); c.beginPath(); c.moveTo(Math.sin(a) * 6, 4); c.quadraticCurveTo(x * 0.4, y * 0.75, x, y); c.stroke(); }
    soft(c); const g = c.createRadialGradient(-9, 12, 2, 0, 20, 30); g.addColorStop(0, '#b9cc7d'); g.addColorStop(0.5, '#637f3a'); g.addColorStop(1, '#29401b'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 20, 25, 23, 0, 0, TAU); c.fill(); soft(c, false);
    for (let y = 6; y < 40; y += 7) for (let k = -3; k <= 3; k++) { const w = Math.sqrt(Math.max(0, 1 - ((y - 20) / 23) ** 2)) * 25, x = (k + (y % 2) / 2) / 3.4 * w; c.fillStyle = '#d3dfa0'; c.strokeStyle = '#2c431c'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 4, y + 3); c.lineTo(x + x * 0.12, y - 7); c.lineTo(x + 4, y + 3); c.fill(); c.stroke(); }
  },
  lily(c, col, ink, r) {
    soft(c); for (const [n, len, off, w] of [[3, 62, 1.05, 21], [3, 64, 0, 24]]) for (let i = 0; i < n; i++) {
      c.save(); c.rotate(i / n * TAU + off); petal(c, len, w, col, ink, 0.55); c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(3, -len * 0.5, 0, -len * 0.92); c.stroke();
      c.fillStyle = shade(ink, -0.1); for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(r.range(-8, 8), -r.range(14, 36), 1.4, 0, TAU); c.fill(); } c.restore(); soft(c);
    }
    c.shadowColor = 'transparent'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5, x = Math.cos(a) * 21, y = Math.sin(a) * 21; c.strokeStyle = '#dbe6a4'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(x * 0.5, y * 0.5 - 4, x, y); c.stroke(); c.fillStyle = '#8a3d12'; c.beginPath(); c.ellipse(x, y, 5, 2.6, a + 1.57, 0, TAU); c.fill(); }
  },
};
const shade2 = (hex, a) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(v * (1 + a)); return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`; };
const cache = new Map();
export function flower(kind, colour) { // 280px sprite for a 140px flower
  const key = kind + colour;
  if (!cache.has(key)) cache.set(key, layer(280, 280, (c) => { c.scale(2, 2); c.translate(70, 70); draw[kind](c, HEX[colour], INK[colour], rng(hash(key))); c.setTransform(1, 0, 0, 1, 0, 0); grain(c, 280, 280, hash(key) & 255, 9); }));
  return cache.get(key);
}
function leaf(c, x, y, len, a) {
  c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, -len * 0.22, 0, len * 0.22); g.addColorStop(0, '#8fb35c'); g.addColorStop(0.5, '#4d7d38'); g.addColorStop(1, '#244a22');
  c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -len * 0.3, len, 0); c.quadraticCurveTo(len * 0.45, len * 0.26, 0, 0); c.fill(); c.strokeStyle = 'rgba(215,235,170,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(2, 0); c.lineTo(len * 0.9, 0); c.stroke(); c.restore();
}
// One stem. grow 0..1 for a new stem; sway in px; bite 0..1 while it is eaten.
export function stem(ctx, i, s, { grow = 1, sway = 0, bite = 0, chosen = false } = {}) {
  const h = headAt(i, s.tall), mx = MOUTH.x + (i - 2.5) * 17, my = MOUTH.y + 14, k = grow * (1 - bite), droop = s.wilted ? 1 : 0;
  if (k <= 0) return null;
  const side = i < 3 || (s.wilted && i === 5) ? -1 : 1, // a wilted end stem hangs away from the snail
    x = mx + (h.x + sway - mx) * k + droop * side * 8, y = my + (h.y - my) * k + droop * 56, cx = mx + (h.x - mx) * 0.32 * k, cy = my + (h.y - my) * 0.72 * k, tint = s.wilted ? ['#4f4a26', '#8a8048'] : ['#29491f', '#6c9a45'];
  const line = () => { ctx.beginPath(); ctx.moveTo(mx, my); if (droop) { ctx.quadraticCurveTo(cx, cy - 20, h.x, h.y + 6); ctx.quadraticCurveTo(h.x + side * 16, h.y + 14, x, y); } else ctx.quadraticCurveTo(cx, cy, x, y); };
  ctx.save(); ctx.lineCap = 'round'; line(); ctx.strokeStyle = tint[0]; ctx.lineWidth = 9; ctx.stroke(); ctx.translate(-1.5, -1); line(); ctx.strokeStyle = tint[1]; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  if (k > 0.6 && !droop) { const p = (t) => ({ x: (1 - t) ** 2 * mx + 2 * t * (1 - t) * cx + t * t * x, y: (1 - t) ** 2 * my + 2 * t * (1 - t) * cy + t * t * y }), a = p(0.48), b = p(0.66); leaf(ctx, a.x, a.y, 40, side > 0 ? -0.35 : Math.PI + 0.35); if (s.tall) leaf(ctx, b.x, b.y, 32, side > 0 ? -2.5 : -0.6); }
  ctx.save(); ctx.translate(x, y); ctx.rotate((h.x - mx) * 0.0011 + droop * side * 2.1); ctx.scale(k, k * (droop ? 0.82 : 1));
  if (chosen) { const g = ctx.createRadialGradient(0, 0, 30, 0, 0, 74); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 74, 0, TAU); ctx.fill(); }
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(flower(s.kind, s.colour), -66, -66, 132, 132);
  if (droop) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(94,72,32,.42)'; ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.fill(); }
  ctx.restore();
  return k > 0.95 ? [x + (i > 2 ? -34 : 34), y + (s.kind === 'thistle' ? 40 : 34), s.colour] : null; // where its colour tag hangs
}
export function tag(ctx, x, y, colour) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; ctx.fillStyle = '#f6e9c8'; ctx.beginPath(); ctx.roundRect(x - 17, y - 17, 34, 34, 8); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#2a1c11'; ctx.font = '800 29px ui-rounded,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(colour[0].toUpperCase(), x, y + 2); ctx.restore();
}
export const room = () => layer(W * 2, H * 2, (c) => {
  c.scale(2, 2); const r = rng(31);
  c.fillStyle = '#c79a78'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { const x = r.range(0, W), y = r.range(0, 370), q = r.range(20, 110), g = c.createRadialGradient(x, y, 0, x, y, q), v = r() < 0.5 ? '255,232,205' : '110,58,36'; g.addColorStop(0, `rgba(${v},.09)`); g.addColorStop(1, `rgba(${v},0)`); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
  // window light falling across the plaster
  for (const o of [0, 150]) { const g = c.createLinearGradient(0, 40, 0, 360); g.addColorStop(0, 'rgba(255,244,214,.3)'); g.addColorStop(1, 'rgba(255,244,214,.04)'); c.fillStyle = g; c.beginPath(); c.moveTo(40 + o, 40); c.lineTo(165 + o, 40); c.lineTo(305 + o, 370); c.lineTo(180 + o, 370); c.fill(); }
  c.setTransform(1, 0, 0, 1, 0, 0); grain(c, W * 2, H * 2, 6, 13); c.scale(2, 2);
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 12; c.drawImage(wood(W, 44, 8, '#6a4128'), 0, 0); c.restore(); c.fillStyle = 'rgba(255,220,170,.35)'; c.fillRect(0, 42, W, 2);
  c.drawImage(wood(W, 70, 14, '#7c5132'), 0, 366); const e = c.createLinearGradient(0, 366, 0, 430); e.addColorStop(0, 'rgba(255,230,190,.4)'); e.addColorStop(0.08, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = e; c.fillRect(0, 366, W, 64);
  c.font = '800 36px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  SLOT.forEach((x, i) => { c.fillStyle = 'rgba(0,0,0,.75)'; c.fillText(i + 1, x + 1.5, 25); const g = c.createLinearGradient(0, 6, 0, 40); g.addColorStop(0, '#fff0c0'); g.addColorStop(1, '#d19a3f'); c.fillStyle = g; c.fillText(i + 1, x, 23); });
  vignette(c, W, H, 0.4);
});
export function vaseBack(ctx) { ctx.fillStyle = '#0b2226'; ctx.beginPath(); ctx.ellipse(MOUTH.x, MOUTH.y, 66, 13, 0, 0, TAU); ctx.fill(); }
export const vase = () => layer(500, 340, (c) => {
  c.scale(2, 2); c.translate(125 - MOUTH.x, 20 - MOUTH.y); const { x, y } = MOUTH, r = rng(77);
  const body = () => { c.beginPath(); c.moveTo(x - 68, y); c.bezierCurveTo(x - 52, y + 22, x - 92, y + 34, x - 82, y + 62); c.bezierCurveTo(x - 76, y + 86, x - 44, y + 92, x, y + 92); c.bezierCurveTo(x + 44, y + 92, x + 76, y + 86, x + 82, y + 62); c.bezierCurveTo(x + 92, y + 34, x + 52, y + 22, x + 68, y); c.ellipse(x, y, 68, 14, 0, 0, Math.PI); c.closePath(); };
  c.save(); c.shadowColor = 'rgba(10,4,0,.65)'; c.shadowBlur = 30; c.shadowOffsetX = 26; c.shadowOffsetY = 16; body(); c.fillStyle = '#1d5a5e'; c.fill(); c.restore();
  c.save(); body(); c.clip(); const g = c.createLinearGradient(x - 88, 0, x + 88, 0); [[0, '#123c41'], [0.18, '#3b979a'], [0.3, '#a6dedb'], [0.4, '#3f9b9d'], [0.7, '#1c5f65'], [0.92, '#0c2f35'], [1, '#2d6d70']].forEach((s) => g.addColorStop(...s)); c.fillStyle = g; c.fillRect(x - 100, y, 200, 110);
  // glaze running down to bare clay
  c.fillStyle = '#b98a62'; c.beginPath(); c.moveTo(x - 100, y + 110); for (let k = -100; k <= 100; k += 10) c.lineTo(x + k, y + 76 + Math.sin(k * 0.13) * 4 + r.range(-3, 3)); c.lineTo(x + 100, y + 110); c.fill();
  const d = c.createLinearGradient(x - 88, 0, x + 88, 0); d.addColorStop(0, 'rgba(0,0,0,.4)'); d.addColorStop(0.3, 'rgba(255,255,255,.15)'); d.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = d; c.fillRect(x - 100, y + 66, 200, 50);
  c.strokeStyle = 'rgba(5,30,34,.25)'; c.lineWidth = 0.7; for (let i = 0; i < 90; i++) { let a = r.range(x - 90, x + 90), b = r.range(y, y + 74); c.beginPath(); c.moveTo(a, b); for (let k = 0; k < 3; k++) { a += r.range(-10, 10); b += r.range(-8, 8); c.lineTo(a, b); } c.stroke(); }
  c.restore(); c.strokeStyle = '#8fd0cc'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 67, 13, 0, 0.1, Math.PI - 0.1); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x - 50, y + 46, 6, 14, 0.25, 0, TAU); c.fill();
});
export const VASE_AT = { x: MOUTH.x - 125, y: MOUTH.y - 20 };
// The client. look -1..1, mood -1 cross to 1 pleased, chew 0..1.
export function snail(ctx, x, y, look, mood, chew = 0, blink = 0) {
  ctx.save(); ctx.translate(x, y); const skin = '#c9a06d';
  ctx.save(); ctx.shadowColor = 'rgba(10,4,0,.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 7;
  const g = ctx.createLinearGradient(0, -70, 0, 12); g.addColorStop(0, '#ecc994'); g.addColorStop(0.6, skin); g.addColorStop(1, '#7b5531'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(74, 10); ctx.quadraticCurveTo(40, -14, 0, -8); ctx.quadraticCurveTo(-18, -14, -18, -48); ctx.bezierCurveTo(-18, -84, -66, -82, -64, -46); ctx.bezierCurveTo(-63, -16, -62, 10, -30, 10); ctx.closePath(); ctx.fill(); ctx.restore();
  // pearls
  for (let i = 0; i < 6; i++) { const a = i / 5, px = -60 + a * 44, py = -20 + Math.sin(a * Math.PI) * 11, p = ctx.createRadialGradient(px - 1.5, py - 2, 0, px, py, 5); p.addColorStop(0, '#fff'); p.addColorStop(0.5, '#efe6da'); p.addColorStop(1, '#8c7d70'); ctx.fillStyle = p; ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fill(); }
  // shell
  ctx.save(); ctx.shadowColor = 'rgba(10,4,0,.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 5; const s = ctx.createRadialGradient(16, -58, 4, 28, -38, 46); s.addColorStop(0, '#f7c7a0'); s.addColorStop(0.4, '#b9543f'); s.addColorStop(1, '#4a1720'); ctx.fillStyle = s; ctx.beginPath(); ctx.arc(28, -38, 43, 0, TAU); ctx.fill(); ctx.restore();
  for (const [col, w, o] of [['rgba(60,12,18,.75)', 6, 0], ['rgba(255,214,180,.6)', 2.5, -2.5]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); for (let t = 0; t < 15.5; t += 0.2) ctx.lineTo(28 + o + Math.cos(t) * (2 + t * 2.5), -38 + o + Math.sin(t) * (2 + t * 2.5)); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(10, -63, 11, 5, -0.7, 0, TAU); ctx.fill();
  // eye stalks
  for (const [bx, ex, ey] of [[-50, -66, -112], [-32, -26, -118]]) {
    const tx = ex + look * 7, ty = ey - mood * 4; ctx.lineCap = 'round'; ctx.strokeStyle = '#8d6539'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(bx, -66); ctx.quadraticCurveTo(bx, -90, tx, ty); ctx.stroke(); ctx.strokeStyle = '#e4bd86'; ctx.lineWidth = 5; ctx.stroke();
    const w = ctx.createRadialGradient(tx - 5, ty - 5, 1, tx, ty, 15); w.addColorStop(0, '#fff'); w.addColorStop(0.7, '#efe6d2'); w.addColorStop(1, '#a18b68'); ctx.fillStyle = w; ctx.beginPath(); ctx.arc(tx, ty, 14, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1b0f07'; ctx.beginPath(); ctx.arc(tx + look * 5 - 1, ty - 1, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(tx + look * 5 - 3, ty - 3, 2, 0, TAU); ctx.fill();
    const lid = Math.max(blink, mood < 0 ? -mood * 0.46 : 0); if (lid > 0.02) { ctx.save(); ctx.beginPath(); ctx.arc(tx, ty, 15, 0, TAU); ctx.clip(); ctx.translate(tx, ty); ctx.rotate(bx < -40 ? 0.3 : -0.3); ctx.fillStyle = '#c4955c'; ctx.fillRect(-22, -22, 44, 7 + lid * 32); ctx.strokeStyle = '#6d4722'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-22, -15 + lid * 32); ctx.lineTo(22, -15 + lid * 32); ctx.stroke(); ctx.restore(); }
  }
  ctx.strokeStyle = '#5b3413'; ctx.fillStyle = '#5b1c17'; ctx.lineWidth = 3.5; ctx.beginPath(); if (chew > 0.05) { ctx.ellipse(-50, -42, 7, 2 + chew * 8, 0, 0, TAU); ctx.fill(); } else { ctx.moveTo(-60, -42); ctx.quadraticCurveTo(-51, -42 + mood * 9, -41, -43); } ctx.stroke(); ctx.restore();
}
export function bee(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2) * 0.14); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 9;
  const flap = 0.65 + 0.35 * Math.abs(Math.sin(t * 32)); ctx.fillStyle = 'rgba(235,246,255,.75)'; ctx.strokeStyle = 'rgba(90,110,130,.6)'; ctx.lineWidth = 1; for (const [a, q] of [[-0.8, 17], [-0.1, 13]]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(3, -17 * flap, 8, q * flap, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
  const g = ctx.createRadialGradient(-5, -6, 1, 0, 0, 18); g.addColorStop(0, '#ffe58a'); g.addColorStop(0.6, '#dc9a1c'); g.addColorStop(1, '#7a4a08'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 18, 11.5, 0, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.clip(); ctx.fillStyle = '#2a1706'; for (const k of [-9, 0, 9]) ctx.fillRect(k - 2, -14, 5, 28); ctx.restore(); ctx.fillStyle = '#2a1706'; ctx.beginPath(); ctx.arc(-18, -1, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-20, -3, 2, 0, TAU); ctx.fill(); ctx.restore();
}
