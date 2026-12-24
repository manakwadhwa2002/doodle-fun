import { layer, shade, grain } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
import { solid, line, E, B } from './creatures.js';
export const S = 720;
export const LOOK = [
  { top: '#c9efc4', mid: '#4fbfb4', low: '#1f8f9c', far: '#3aa7a6', near: '#1b7480', mote: '#fff8d0', beam: '#fff3b0' },
  { top: '#3da58c', mid: '#17756d', low: '#0c4a50', far: '#1d7a68', near: '#0a3f3d', mote: '#d5ffd8', beam: '#fff0a8' },
  { top: '#6a55b8', mid: '#40348a', low: '#241d5a', far: '#51419c', near: '#1f1850', mote: '#e6d8ff', beam: '#ffe9b0' },
  { top: '#1f4273', mid: '#122b52', low: '#0a1935', far: '#1f406a', near: '#0b1d3c', mote: '#bcd8ff', beam: '#ffe6ac' },
  { top: '#6b2420', mid: '#421419', low: '#200a12', far: '#5a1f1f', near: '#22090f', mote: '#ffb066', beam: '#ffdf9c' },
  { top: '#0a2036', mid: '#051225', low: '#020814', far: '#0b2338', near: '#030c18', mote: '#7ff3ff', beam: '#ffe9b8' },
];
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const glow = (x, a, b, r, hex, o = 1) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, rgba(hex, o)); g.addColorStop(0.35, rgba(hex, o * 0.4)); g.addColorStop(1, rgba(hex, 0)); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };
const lin = (x, a, b, c, d, ...s) => { const g = x.createLinearGradient(a, b, c, d); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
export const water = (z) => layer(S, S, (x) => {
  const L = LOOK[z], r = rng(`water${z}`); x.fillStyle = lin(x, 0, 0, 0, S, L.top, L.mid, L.low); x.fillRect(0, 0, S, S);
  for (let i = 0; i < 16; i++) glow(x, r.range(0, S), r.range(0, S), r.range(90, 260), i % 2 ? L.top : L.low, 0.22); glow(x, 150, -40, 620, L.top, z < 3 ? 0.75 : 0.3);
  if (z === 4) glow(x, 360, 780, 420, '#ff6a2a', 0.5); if (z === 5) { glow(x, 100, 560, 300, '#1a7f9a', 0.3); glow(x, 640, 250, 280, '#7a2a8a', 0.28); }
  const g = x.createRadialGradient(S / 2, S * 0.45, S * 0.3, S / 2, S / 2, S * 0.78); g.addColorStop(0, 'rgba(0,0,15,0)'); g.addColorStop(1, 'rgba(0,0,15,.42)'); x.fillStyle = g; x.fillRect(0, 0, S, S); grain(x, S, S, z + 1, 6);
});
// Side scenery that repeats every 1000 px down. The far copy is drawn small and paler, so it looks out of focus.
export const TILE = 1000;
export function scenery(z, near) {
  const q = near ? 0.9 : 0.45, L = LOOK[z], c = near ? L.near : L.far, r = rng(`scene${z}${near}`);
  return layer(S * q, TILE * q, (x) => {
    x.scale(q, q); const rim = shade(c, near ? 0.22 : 0.1), reach = near ? 120 : 210;
    const wrap = (y, h, f) => { for (const o of [0, -TILE, TILE]) if (y + o + h > 0 && y + o - h < TILE) { x.save(); x.translate(0, y + o); f(); x.restore(); } };
    const flip = (s, f) => { x.save(); if (s) { x.translate(S, 0); x.scale(-1, 1); } f(); x.restore(); };
    if (z === 0 || z === 2) for (let i = 0; i < 10; i++) {
      const y = i * 100 + r.range(0, 50), seed = r.int(1, 1e6), k = reach * r.range(0.6, 1.1);
      wrap(y, 260, () => flip(i % 2, () => { const b = rng(seed);
        if (z === 0) { // Branching coral.
          const grow = (a, d, ang, len, w) => { if (w < 3) return; const e = a + Math.cos(ang) * len, f = d + Math.sin(ang) * len; line(x, `M${a} ${d}L${e} ${f}`, c, w); line(x, `M${a - 1} ${d - w * 0.28}L${e - 1} ${f - w * 0.28}`, rim, w * 0.22, 0.7); if (w < 6) solid(x, E(e, f, w * 0.9), near ? '#e8806a' : c, { gloss: 0.3 }); for (const s of [-1, 1]) grow(e, f, ang + s * b.range(0.25, 0.65), len * b.range(0.66, 0.9), w * 0.68); }; grow(-12, 40, -0.45, k * 0.42, near ? 24 : 18);
        } else for (let j = 0; j < 3; j++) { // Round lantern fungi on curling stalks.
          const a = b.range(0.35, 1) * k, d = b.range(-60, 60), R = b.range(20, 42); line(x, `M-10 ${d + 80}C${a * 0.5} ${d + 90} ${a} ${d + 60} ${a} ${d}`, c, near ? 11 : 9); solid(x, `M${a - R * 1.3} ${d + 6}C${a - R * 1.2} ${d - R * 1.3} ${a + R * 1.2} ${d - R * 1.3} ${a + R * 1.3} ${d + 6}C${a + R * 0.5} ${d + 16} ${a - R * 0.5} ${d + 16} ${a - R * 1.3} ${d + 6}Z`, near ? '#4a3391' : c, { gloss: 0.35 }); if (near) for (let n = -1; n < 2; n++) glow(x, a + n * R * 0.6, d + 12, 11, '#d59bff', 0.9); }
      }));
    }
    if (z === 1) for (let i = 0; i < (near ? 7 : 12); i++) { // Ribbon weed with pods.
      const s = i % 2, a = r.range(-6, reach), w = r.range(13, 30), ph = r.range(0, 6.28), f = (y) => a + Math.sin(y / TILE * Math.PI * 4 + ph) * 26;
      flip(s, () => { for (let y = 20; y < TILE; y += 52) { const e = f(y), d = (y / 52) % 2 < 1 ? 1 : -1; solid(x, `M${e} ${y}C${e + d * 20} ${y - 34} ${e + d * w * 2.4} ${y - 30} ${e + d * w * 3} ${y - 6}C${e + d * w * 1.8} ${y + 10} ${e + d * 16} ${y + 12} ${e} ${y}Z`, near ? (i % 3 ? '#14564a' : '#2b6b3c') : c, { gloss: 0.12 }); if (near && y % 3 === 0) solid(x, E(e + d * 9, y + 14, 8), '#8f9a3c'); }
        x.beginPath(); for (let y = -10; y <= TILE + 10; y += 20) x.lineTo(f(y), y); x.strokeStyle = c; x.lineWidth = 9; x.stroke(); x.strokeStyle = rim; x.lineWidth = 2; x.stroke(); });
    }
    if (z === 3) for (let i = 0; i < 5; i++) { // Stairs that lead nowhere, and arches.
      const y = i * 200 + 60, k = reach * r.range(0.7, 1.15), n = 5, w = k / n, st = near ? '#233b63' : c;
      wrap(y, 330, () => flip(i % 2, () => { for (let j = 0; j < n; j++) solid(x, B(j * w - 2, j * 22, w + 3, 170 - j * 26), st, { gloss: 0.05 }); for (let j = 0; j < n; j++) solid(x, B(j * w - 2, j * 22 - 6, w + 7, 9), shade6(st, 0.2), { gloss: 0.1 }); if (!near || i % 2 === 0) { solid(x, `M0 -10L0 -150C${k * 0.2} -190 ${k * 0.6} -190 ${k * 0.72} -120L${k * 0.72} ${n * 14}L${k * 0.55} ${n * 13}L${k * 0.55} -110C${k * 0.5} -150 ${k * 0.2} -150 ${k * 0.16} -110L${k * 0.16} -10Z`, st, { gloss: 0.05 }); if (near) { solid(x, E(k * 0.36, -98, 9, 12), '#ffd98a', { gloss: 1 }); line(x, `M${k * 0.36} -140L${k * 0.36} -110`, st, 3); glow(x, k * 0.36, -98, 60, '#ffc968', 0.55); } } }));
    }
    if (z === 4 || z === 5) for (let i = 0; i < 8; i++) {
      const y = i * 125 + r.range(0, 40), k = reach * r.range(0.6, 1.2), seed = r.int(1, 1e6);
      wrap(y, 230, () => flip(i % 2, () => { const b = rng(seed);
        if (z === 4) { // Black crags with ember seams.
          let d = 'M-20 -120'; const p = []; for (let j = 0; j <= 7; j++) { const u = j / 7; p.push([k * Math.sin(u * Math.PI) ** 0.7 * b.range(0.72, 1.1), -110 + u * 230]); } p.forEach((v) => { d += `L${v[0].toFixed(1)} ${v[1].toFixed(1)}`; }); solid(x, d + 'L-20 130Z', near ? '#3a1518' : c, { gloss: 0.08 });
          if (near) for (let j = 1; j < 6; j += 2) { const [a, e] = p[j], w = `M${a * 0.1} ${e - 12}L${a * 0.4} ${e + 8}L${a * 0.62} ${e - 6}L${a * 0.88} ${e + 5}`; line(x, w, '#ff4a1a', 9, 0.25); line(x, w, '#ff8a2b', 4, 0.8); line(x, w, '#ffe08a', 1.5); }
        } else { // Drooping fronds tipped with light.
          for (let j = 0; j < 5; j++) { const a = k * b.range(0.3, 1.1), e = b.range(-60, 90), hue = b.pick(['#4ff0ff', '#ff7be0', '#7dffb8']); line(x, `M-10 ${e - 40}C${a * 0.5} ${e - 90} ${a} ${e - 60} ${a} ${e}`, near ? '#0d3145' : c, near ? 9 : 7); for (let u = 0.2; u < 1.01; u += 0.2) { const v = 1 - u, px = v ** 3 * -10 + 3 * v * v * u * a * 0.5 + 3 * v * u * u * a + u ** 3 * a, py = v ** 3 * (e - 40) + 3 * v * v * u * (e - 90) + 3 * v * u * u * (e - 60) + u ** 3 * e; glow(x, px, py, near ? 9 + u * 13 : 7, hue, near ? 0.95 : 0.4); } if (near) solid(x, E(a, e + 4, 8, 10), hue, { gloss: 1 }); }
        }
      }));
    }
  });
}
const shade6 = (hex, a) => '#' + shade(hex, a).match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('');
export const shafts = () => layer(S, S, (x) => { for (const [a, w, o] of [[30, 90, 0.5], [170, 46, 0.36], [270, 120, 0.42], [430, 40, 0.3], [530, 84, 0.34]]) for (let k = 0; k < 6; k++) { const e = w * (1 - k / 6); x.fillStyle = lin(x, 0, 0, 0, S * 0.95, `rgba(255,250,205,${o / 5})`, 'rgba(255,250,205,0)'); x.beginPath(); x.moveTo(a - e * 0.4, 0); x.lineTo(a + e * 0.4, 0); x.lineTo(a + 250 + e * 1.3, S); x.lineTo(a + 250 - e * 1.3, S); x.fill(); } });
export function cone(half, reach, hex, power) {
  const w = Math.ceil(Math.sin(half) * reach * 2 + 60);
  return layer(w, reach, (x) => { x.translate(w / 2, 0); for (let k = 0; k < 14; k++) { const a = half * (1.1 - k * 0.065), g = x.createRadialGradient(0, 0, 8, 0, 0, reach); g.addColorStop(0, rgba(hex, power * 0.11)); g.addColorStop(0.55, rgba(hex, power * 0.05)); g.addColorStop(1, rgba(hex, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, reach, Math.PI / 2 - a, Math.PI / 2 + a); x.fill(); } });
}
export const BELL = { w: 150, h: 180, ox: 75, oy: 92 };
export const bell = () => layer(300, 360, (x) => {
  x.scale(2, 2); const brass = '#eda026', dark = '#8d5a1c';
  line(x, 'M75 6C62 6 62 24 75 24C88 24 88 6 75 6Z', dark, 6); line(x, 'M72 7C64 9 65 20 72 22', '#ffe2a0', 2);
  solid(x, 'M34 128C30 60 40 26 75 24C110 26 120 60 116 128Z', brass, { gloss: 0.9 }); solid(x, 'M26 124L124 124L130 142L20 142Z', dark); solid(x, B(24, 122, 102, 8), '#f0bd5c');
  solid(x, 'M33 100L117 100L117 110L33 110Z', '#b87b26', { gloss: 0.2 }); solid(x, 'M46 40C60 34 90 34 104 40L107 47C92 41 58 41 43 47Z', '#b87b26', { gloss: 0.2 });
  for (let a = 40; a < 114; a += 9) { solid(x, E(a, 105, 2.3), '#ffe2a0'); } for (let a = 30; a < 124; a += 10) solid(x, E(a, 126, 2.2), '#8d5a1c'); for (const [a, b] of [[52, 41], [64, 38.5], [75, 38], [86, 38.5], [98, 41]]) solid(x, E(a, b, 2), '#ffe2a0');
  // Porthole with a lit cabin and its passenger.
  solid(x, E(75, 73, 27), dark); solid(x, E(75, 73, 24), '#f0bd5c'); x.save(); x.clip(new Path2D(E(75, 73, 19))); const g = x.createRadialGradient(68, 64, 2, 75, 73, 24); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd36b'); g.addColorStop(1, '#c4701c'); x.fillStyle = g; x.fillRect(50, 48, 50, 50);
  x.fillStyle = '#3b2413'; x.fill(new Path2D(E(77, 76, 7.5, 8.5) + E(77, 96, 15, 13))); x.fill(new Path2D('M66 71C68 62 86 62 88 71L92 73L64 73Z')); x.fillStyle = 'rgba(255,255,255,.65)'; x.fill(new Path2D('M60 66C63 58 69 55 75 55L73 60C68 61 65 64 63 69Z')); x.restore(); line(x, E(75, 73, 19), '#6b4212', 2);
  for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4 + 0.4; solid(x, E(75 + Math.cos(t) * 21.5, 73 + Math.sin(t) * 21.5, 2), '#8d5a1c'); }
  solid(x, 'M116 66C130 66 130 88 118 90L116 90Z', '#b87b26'); solid(x, 'M34 66C20 66 20 88 32 90L34 90Z', '#b87b26'); solid(x, 'M62 142L88 142L94 156L56 156Z', '#6b4212'); solid(x, E(75, 157, 18, 6), '#fff3c0', { gloss: 1 });
});
export const bubble = () => layer(120, 120, (x) => { const g = x.createRadialGradient(60, 60, 10, 60, 60, 52); g.addColorStop(0, 'rgba(200,245,255,.10)'); g.addColorStop(0.75, 'rgba(190,240,255,.28)'); g.addColorStop(0.95, 'rgba(240,255,255,.95)'); g.addColorStop(1, 'rgba(240,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 120, 120); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(40, 36, 14, 8, -0.7, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(82, 84, 9, 4, -0.7, 0, 7); x.fill(); });
// A burr: spines, a scowl, and pale tips so it reads as a hazard in every zone.
export const burr = () => layer(220, 220, (x) => { const r = rng('burr'); x.translate(110, 110); x.scale(2, 2); for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283, a = r.range(40, 50), c = Math.cos(t), s = Math.sin(t); solid(x, `M${-s * 5 + c * 20} ${c * 5 + s * 20}L${c * a} ${s * a}L${s * 5 + c * 20} ${-c * 5 + s * 20}Z`, i % 2 ? '#c22f45' : '#8e1f3c', { gloss: 0 }); line(x, `M${c * a * 0.84} ${s * a * 0.84}L${c * a} ${s * a}`, '#ffe3d0', 2.4); } solid(x, E(0, 0, 27), '#6e1b38', { gloss: 0.5 }); for (const s of [-1, 1]) { solid(x, E(s * 10, 1, 6.5), '#ffe9a8', { gloss: 0 }); x.fillStyle = '#1b0611'; x.fill(new Path2D(E(s * 9, 3, 2.8))); line(x, `M${s * 18} -9L${s * 4} -4`, '#2a0815', 4); } line(x, 'M-9 15C-4 11 4 11 9 15', '#2a0815', 3); });
export const ledge = (w, h, z) => layer(w + 20, h + 60, (x) => { const c = ['#8a7f63', '#4d6b4a', '#6a55a8', '#4a6590', '#7a3428', '#274b63'][z], r = rng(`l${Math.round(w)}`); let up = 'M0 22', dn = ''; for (let a = 0; a <= w; a += w / 7) { const k = a / w; up += `L${a.toFixed(1)} ${(24 + r.range(-7, 7) + k * 8).toFixed(1)}`; dn = `L${a.toFixed(1)} ${(24 + h - k * k * h * 0.6 + r.range(-6, 8)).toFixed(1)}` + dn; } solid(x, `${up}L${w + 8} ${26 + h * 0.3}${dn}Z`, c, { gloss: 0.1 }); for (let a = 10; a < w; a += 24) line(x, `M${a} ${40 + r.range(0, 14)}L${a + 14} ${44 + r.range(0, 14)}`, shade(c, -0.45), 2, 0.6); for (let a = 8; a < w - 6; a += 15) solid(x, `M${a} 30L${a + 6} ${r.range(4, 14)}L${a + 12} 32Z`, '#ffd9b0', { gloss: 0 }); });
// Sea surface with the barge above it. Drawn with y = 0 at the water line.
export function surface(x, t) {
  x.fillStyle = lin(x, 0, -100, 0, 0, '#8fd0e6', '#fdf0c4'); x.fillRect(0, -140, S, 142); solid(x, 'M190 -44L530 -44L496 22L224 22Z', '#9b5630', { gloss: 0.2 }); solid(x, B(184, -52, 352, 11), '#d9ab6a'); solid(x, B(214, 6, 292, 5), '#f2e3c2', { gloss: 0 }); solid(x, 'M330 -52L346 -96L374 -96L390 -52Z', '#5c6670', { gloss: 0.2 }); solid(x, E(360, -72, 19), '#d99a35');
  x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(0, 3); for (let a = 0; a <= S; a += 12) x.lineTo(a, Math.sin(a * 0.03 + t * 1.4) * 4 + Math.sin(a * 0.071 - t) * 2); for (let a = S; a >= 0; a -= 12) x.lineTo(a, 8 + Math.sin(a * 0.045 + t * 1.1) * 4); x.fill(); x.fillStyle = lin(x, 0, 4, 0, 90, 'rgba(255,255,230,.5)', 'rgba(255,255,230,0)'); x.fillRect(0, 5, S, 90);
}
export const floor = () => layer(S, 350, (x) => { x.translate(0, 50); const r = rng('floor'); let d = 'M-60 40'; for (let a = -60; a <= S + 60; a += 30) d += `L${a} ${30 + Math.sin(a * 0.013) * 14 - 50 * Math.exp(-(((a - 360) / 190) ** 2)) + r.range(-3, 3)}`; solid(x, d + `L${S + 60} 360L-60 360Z`, '#24506a', { gloss: 0.05 }); for (let i = 0; i < 260; i++) solid(x, E(r.range(0, S), r.range(70, 296), r.range(2, 9), r.range(1.5, 5)), r.pick(['#2f6480', '#183a50', '#3f7a90']), { gloss: 0.2 }); for (let i = 0; i < 24; i++) glow(x, r.range(0, S), r.range(60, 280), r.range(8, 22), r.pick(['#4ff0ff', '#ff7be0', '#7dffb8']), 0.7); });
// The seabed opens one eye. k: 0 shut, 1 open. Centre at 0, 0.
export function bigEye(x, k, look = 0) {
  const lid = new Path2D(); lid.moveTo(-170, 0); lid.quadraticCurveTo(0, -150 * k - 4, 170, 0); lid.quadraticCurveTo(0, 130 * k + 4, -170, 0); x.save(); x.strokeStyle = '#0a2233'; x.lineWidth = 22; x.stroke(lid); x.strokeStyle = '#4b8aa3'; x.lineWidth = 5; x.translate(-2, -5); x.stroke(lid); x.translate(2, 5); x.clip(lid);
  x.fillStyle = lin(x, -170, -80, 170, 80, '#fff6cf', '#e8c77a', '#8a5a2a'); x.fillRect(-180, -90, 360, 180); const g = x.createRadialGradient(look - 14, -14, 8, look, 0, 72); g.addColorStop(0, '#fff2a0'); g.addColorStop(0.45, '#27c7b8'); g.addColorStop(0.85, '#0b5b78'); g.addColorStop(1, '#052436'); x.fillStyle = g; x.beginPath(); x.arc(look, 0, 72, 0, 7); x.fill();
  for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283; x.strokeStyle = i % 2 ? 'rgba(255,255,210,.35)' : 'rgba(3,40,60,.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(look + Math.cos(t) * 30, Math.sin(t) * 30); x.lineTo(look + Math.cos(t) * 66, Math.sin(t) * 66); x.stroke(); } x.fillStyle = '#02070d'; x.beginPath(); x.ellipse(look, 0, 15, 46, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(look - 26, -28, 13, 8, -0.7, 0, 7); x.fill(); x.fillStyle = lin(x, 0, -80, 0, 10, 'rgba(0,15,30,.75)', 'rgba(0,15,30,0)'); x.fillRect(-180, -90, 360, 100); x.restore();
}
// Draws a sprite in slices so that the body ripples.
export function ripple(x, img, w, h, t, amp, n = 12) { const sw = img.width / n; for (let i = 0; i < n; i++) x.drawImage(img, i * sw, 0, sw, img.height, -w / 2 + i * w / n, -h / 2 + Math.sin(t - i * 0.42) * amp * (1 - i / n * 0.85), w / n + 0.6, h); }
