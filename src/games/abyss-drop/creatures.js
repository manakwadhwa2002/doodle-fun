// Eighteen invented animals, each drawn facing right in a 120 x 96 box centred on (60, 48).
import { layer, shade, grain } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const E = (x, y, a, b = a) => { const k = 0.5523, p = a * k, q = b * k; return `M${x - a} ${y}C${x - a} ${y - q} ${x - p} ${y - b} ${x} ${y - b}C${x + p} ${y - b} ${x + a} ${y - q} ${x + a} ${y}C${x + a} ${y + q} ${x + p} ${y + b} ${x} ${y + b}C${x - p} ${y + b} ${x - a} ${y + q} ${x - a} ${y}Z`; };
export const B = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
// One lit solid. Paths use absolute M L Q C Z only, so number pairs give the bounding box.
export function solid(x, d, c, { gloss = 0.45, alpha = 1 } = {}) {
  const p = new Path2D(d), n = d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, m = Math.max(3, Math.min(w, h));
  x.save(); x.globalAlpha = alpha;
  const g = x.createLinearGradient(x0, y0, x0 + w * 0.6, y1); g.addColorStop(0, shade(c, 0.38)); g.addColorStop(0.45, c); g.addColorStop(1, shade(c, -0.5));
  x.fillStyle = g; x.fill(p); x.clip(p);
  for (let k = 1; k < 5; k++) {
    x.save(); x.translate(-k * m * 0.03, -k * m * 0.045); x.strokeStyle = 'rgba(10,8,50,.07)'; x.lineWidth = m * 0.09 * k; x.stroke(p); x.restore();
    x.save(); x.translate(k * m * 0.015, k * m * 0.03); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = m * 0.045 * k; x.stroke(p); x.restore();
  }
  if (gloss) { const s = x.createRadialGradient(x0 + w * 0.36, y0 + h * 0.2, 0, x0 + w * 0.36, y0 + h * 0.2, m * 0.5); s.addColorStop(0, `rgba(255,255,255,${gloss})`); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(x0, y0, w, h); }
  x.restore();
}
export function line(x, d, c, w = 2, a = 1) { x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)); x.restore(); }
const F = { gloss: 0.15 };
const eye = (x, a, b, r = 5) => { solid(x, E(a, b, r), '#fdf8e6', { gloss: 0 }); x.fillStyle = '#141022'; x.fill(new Path2D(E(a + r * 0.25, b + r * 0.1, r * 0.58))); x.fillStyle = '#fff'; x.fill(new Path2D(E(a, b - r * 0.25, r * 0.22))); };
const glow = (x, a, b, r, c) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, '#fff'); g.addColorStop(0.18, c); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };
const arms = (x, y0, list, c, w) => list.forEach(([a, len, s], i) => line(x, `M${a} ${y0}C${a + s} ${y0 + len * 0.35} ${a - s} ${y0 + len * 0.65} ${a + s * 0.4} ${y0 + len}`, i % 2 ? c : shade(c, 0.2), w, 0.95));
const DRAW = {
  sprat(x) {
    solid(x, 'M36 48L10 28L16 48L10 68Z', '#dfe6ea'); line(x, 'M14 33L26 44M14 63L26 52M18 48L30 48', '#94a3ad', 1.4); solid(x, 'M50 32C58 18 74 20 80 32Z', '#f0b92e', F); solid(x, 'M28 48C40 24 84 20 110 46C88 74 42 74 28 48Z', '#ffd84a', { gloss: 0.8 });
    solid(x, 'M30 48C34 38 42 34 50 32C46 42 46 56 50 66C42 62 34 58 30 48Z', '#dfe6ea'); for (const a of [58, 68, 78]) line(x, `M${a} 32C${a - 5} 42 ${a - 5} 54 ${a} 64`, '#e0a51e', 2, 0.7); solid(x, 'M66 54C74 54 74 66 62 70C60 62 62 56 66 54Z', '#f0b92e', F); eye(x, 94, 42, 6); line(x, 'M99 55C103 55 106 53 108 50', '#9a6a10', 2);
  },
  parasol(x) {
    line(x, 'M60 40L60 82C60 92 74 92 74 82', '#8a5230', 4.5); arms(x, 42, [[28, 34, 7], [40, 44, -7], [80, 44, 7], [92, 34, -7]], '#f7a6b4', 3);
    ['M10 44C14 18 36 8 60 8L34 44C26 36 16 38 10 44Z', 'M60 8L34 44C42 36 52 38 60 44Z', 'M60 8L60 44C68 38 78 36 86 44Z', 'M60 8C84 8 106 18 110 44C104 38 94 36 86 44Z'].forEach((d, i) => solid(x, d, i & 1 ? '#fff0dc' : '#ef6a7c')); solid(x, E(60, 8, 4), '#ffd257'); eye(x, 50, 32, 4.5); eye(x, 72, 32, 4.5);
  },
  clerk(x) {
    solid(x, 'M34 48L8 26C14 40 14 56 8 70Z', '#3c5a86', F); for (let k = 0; k < 3; k++) solid(x, `M${42 + k * 13} ${26 - k * 2}L${45 + k * 13} ${8 + k}L${57 + k * 13} ${8 + k}L${60 + k * 13} ${26 - k * 2}Z`, ['#f3d27a', '#e98c6a', '#8fc4a4'][k], F);
    solid(x, 'M26 48C34 18 92 14 112 46C96 80 40 80 26 48Z', '#5b83b8'); for (const a of [40, 50, 60, 70]) line(x, `M${a} 27C${a - 5} 40 ${a - 5} 56 ${a} 71`, '#dbe8f5', 1.3, 0.7); solid(x, 'M78 60C88 68 100 62 106 54C100 72 88 74 78 72Z', '#f6f1e2', F); solid(x, 'M88 64L94 68L91 86L85 82Z', '#b3323a');
    eye(x, 88, 40, 6.5); eye(x, 104, 41, 5); line(x, E(88, 40, 9) + E(104, 41, 7), '#2a1c14', 2); line(x, 'M79 38L68 34', '#2a1c14', 2);
  },
  postman(x) {
    const d = 'M6 70C18 40 32 42 44 56C56 70 68 64 76 46C82 34 96 28 108 36C118 44 112 58 100 58C90 58 88 64 82 74C68 94 48 88 36 72C28 62 20 66 12 80Z'; solid(x, d, '#3a6fc2'); line(x, 'M10 74C20 50 32 52 42 64C54 78 70 76 80 56C86 44 96 40 104 44', '#f2c14b', 3, 0.9); solid(x, 'M84 36C86 22 108 20 114 34Z', '#27457c'); solid(x, 'M100 32L120 33L116 38L100 38Z', '#1a2f58'); solid(x, E(98, 27, 3), '#ffd257'); eye(x, 102, 44, 5);
    solid(x, B(40, 62, 24, 18), '#9b5f35', F); solid(x, B(44, 52, 18, 12), '#fdf6e4', F); line(x, 'M44 52L53 59L62 52', '#b5a68a', 1.5); solid(x, E(53, 60, 2.4), '#c7343f'); solid(x, B(40, 66, 24, 6), '#7d4826', F);
  },
  teapot(x) {
    solid(x, 'M14 84C24 74 60 76 84 74C92 66 90 54 98 50C108 50 108 72 98 82C92 88 24 90 14 84Z', '#d9b48a'); line(x, 'M99 52L95 38M103 53L108 40', '#b98f63', 3); eye(x, 95, 37, 4); eye(x, 109, 39, 4);
    line(x, 'M30 38C10 32 10 64 30 62', '#c1543f', 6); solid(x, 'M76 56C88 52 86 38 98 30L104 36C96 46 98 62 76 68Z', '#c1543f'); solid(x, 'M24 52C24 24 82 24 82 52C82 80 24 80 24 52Z', '#df6a4d', { gloss: 0.8 }); line(x, 'M54 52C60 48 62 58 54 60C42 60 42 42 56 40C74 40 74 66 54 70', '#8e3423', 3.4, 0.8); solid(x, 'M36 32C40 22 66 22 70 32Z', '#c1543f'); solid(x, E(53, 20, 5), '#ffd257'); line(x, 'M104 26C100 20 108 16 104 9', '#f2fbff', 2.4, 0.7);
  },
  mitten(x) {
    line(x, 'M22 50C12 46 8 58 2 54', '#c63f4a', 3); solid(x, 'M58 28C52 10 74 2 82 14C86 22 80 30 76 36Z', '#4d9450', F); solid(x, 'M24 34C44 24 88 22 106 40C118 54 108 72 92 74C68 80 42 78 24 70Z', '#5fae5a'); for (let b = 34; b < 76; b += 8) line(x, `M34 ${b}L38 ${b + 5}L42 ${b}L46 ${b + 5}L50 ${b}L54 ${b + 5}L58 ${b}L62 ${b + 5}L66 ${b}L70 ${b + 5}L74 ${b}`, '#2f6f38', 1.8, 0.5);
    solid(x, 'M14 32L28 30L28 74L14 72Z', '#f3e7c8', F); for (const b of [40, 48, 56, 64]) line(x, `M15 ${b}L27 ${b}`, '#c9b68b', 1.6); eye(x, 92, 44, 6); line(x, 'M96 60C101 60 105 57 107 54', '#245c2c', 2.4);
  },
  plum(x) {
    line(x, 'M62 22C64 4 92 2 100 18', '#5e7d3c', 3.4); solid(x, 'M58 20C40 6 28 14 24 22C38 28 50 26 58 20Z', '#7fae4d'); solid(x, E(100, 23, 7, 8), '#ffe58a', { gloss: 1 }); solid(x, 'M18 54C18 26 40 16 60 22C82 16 102 30 100 56C98 82 76 90 58 90C38 90 18 80 18 54Z', '#8a3f9e', { gloss: 0.7 }); line(x, 'M60 22C52 42 52 68 58 90', '#4f1d62', 2.4, 0.6);
    eye(x, 72, 48, 8); eye(x, 91, 48, 6.5); line(x, 'M74 66C80 62 88 62 94 66', '#3a1147', 2.8); solid(x, 'M16 56C4 48 2 62 10 68C12 64 16 64 18 62Z', '#6d2d80', F);
  },
  accordion(x) {
    solid(x, 'M2 58C10 40 22 42 32 44L32 62C22 64 14 64 2 58Z', '#2f9c94'); for (let k = 0; k < 6; k++) solid(x, `M${32 + k * 8} 34L${36 + k * 8} 28L${40 + k * 8} 34L${40 + k * 8} 66L${36 + k * 8} 72L${32 + k * 8} 66Z`, k & 1 ? '#f0e1c4' : '#c7374a', F);
    solid(x, B(28, 30, 7, 42), '#2b2438'); solid(x, B(78, 28, 8, 44), '#2b2438'); solid(x, 'M84 34C96 26 118 32 118 48C118 62 98 72 84 66Z', '#3bb5aa'); eye(x, 104, 43, 5.5); line(x, 'M104 57C109 57 113 55 115 52', '#125e58', 2.2); for (const b of [36, 44, 52, 60]) solid(x, E(82, b, 2.4), '#fdf8e6', F);
  },
  spectacle(x) {
    line(x, 'M22 48C12 44 10 56 0 50', '#5a63b8', 3.4); solid(x, 'M20 48C40 40 48 10 70 6C84 20 96 34 116 48C96 62 84 78 70 92C48 84 40 56 20 48Z', '#6f7bd6'); for (const [a, b, r] of [[46, 48, 3], [60, 20, 2.5], [60, 76, 2.5], [38, 48, 2]]) solid(x, E(a, b, r), '#b9c2ff', F);
    for (const b of [32, 64]) { solid(x, E(78, b, 14), '#2b2438'); solid(x, E(78, b, 10.5), '#d8f3ff', { gloss: 0.9 }); } line(x, 'M78 46L78 50', '#2b2438', 5); eye(x, 103, 43, 3.4); eye(x, 103, 53, 3.4);
  },
  cathedral(x) {
    for (const s of [-1, 1]) { for (const k of [0, 1, 2]) line(x, `M${60 + s * 26} ${74 + k * 3}L${60 + s * (42 + k * 4)} ${68 + k * 8}L${60 + s * (40 + k * 6)} ${84 + k * 5}`, '#a34c3d', 4); line(x, `M${60 + s * 28} 66L${60 + s * 48} 56`, '#a34c3d', 6); solid(x, `M${60 + s * 44} 58C${60 + s * 40} 44 ${60 + s * 56} 38 ${60 + s * 58} 50L${60 + s * 52} 50L${60 + s * 56} 58Z`, '#cf6a52'); }
    solid(x, E(60, 72, 32, 14), '#cf6a52'); for (const [a, b, w] of [[32, 30, 12], [76, 30, 12], [50, 14, 20]]) { solid(x, `M${a - 2} ${b}L${a + w / 2} ${b - 15}L${a + w + 2} ${b}Z`, '#53648c'); solid(x, B(a, b, w, 66 - b), '#cbbfa8', F); } solid(x, B(32, 48, 56, 18), '#bdb099', F);
    for (const [a, b, w] of [[56, 28, 8], [35, 38, 6], [79, 38, 6], [44, 52, 7], [57, 50, 7], [69, 52, 7]]) solid(x, `M${a} ${b + 12}L${a} ${b + 4}C${a} ${b - 2} ${a + w} ${b - 2} ${a + w} ${b + 4}L${a + w} ${b + 12}Z`, '#ffcf5a', { gloss: 0.8 }); eye(x, 50, 74, 4.5); eye(x, 70, 74, 4.5);
  },
  button(x) {
    arms(x, 58, [[38, 32, 8], [48, 36, -8], [60, 38, 8], [72, 36, -8], [82, 32, 8]], '#e8b54c', 4); solid(x, 'M32 58C36 50 84 50 88 58C86 68 34 68 32 58Z', '#c9862c', F); solid(x, E(60, 34, 32), '#e8a33a', { gloss: 0.8 }); line(x, E(60, 34, 24), '#99601a', 2.6, 0.8); for (const [a, b] of [[52, 26], [68, 26], [52, 42], [68, 42]]) solid(x, E(a, b, 4.4), '#43250c', { gloss: 0 }); line(x, 'M52 26L68 42M68 26L52 42', '#d8474f', 3); eye(x, 46, 60, 5); eye(x, 74, 60, 5);
  },
  grandfather(x) {
    solid(x, 'M30 46L6 22C10 38 10 56 6 72Z', '#7a4a2a', F); solid(x, 'M44 22C56 4 80 6 88 20Z', '#8f5a34', F); solid(x, 'M22 46C32 14 96 12 114 44C98 78 38 78 22 46Z', '#9c6238'); solid(x, E(60, 44, 23), '#d9a441', { gloss: 0.7 }); solid(x, E(60, 44, 19), '#fdf6e0', F); for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6; line(x, `M${60 + Math.cos(t) * 14} ${44 + Math.sin(t) * 14}L${60 + Math.cos(t) * 17} ${44 + Math.sin(t) * 17}`, '#33251a', 1.8); } line(x, 'M60 44L60 32M60 44L69 48', '#33251a', 2.6);
    line(x, 'M54 68L48 86', '#d9a441', 3); solid(x, E(47, 87, 6.5), '#ffd257', { gloss: 0.9 }); eye(x, 97, 38, 5.5); solid(x, 'M92 50C98 46 104 50 106 48C112 48 116 54 118 58C110 58 106 56 104 54C100 60 92 60 88 58Z', '#f1ece2', F);
  },
  toaster(x) {
    solid(x, 'M12 60C12 88 108 88 108 60C90 66 30 66 12 60Z', '#a8566a'); for (const [a, b, r] of [[36, 12, -4], [62, 8, 4]]) { x.save(); x.translate(a + 11, b + 20); x.rotate(r * 0.03); x.translate(-a - 11, -b - 20); solid(x, `M${a} ${b + 42}L${a} ${b + 14}C${a - 8} ${b - 2} ${a + 32} ${b - 2} ${a + 24} ${b + 14}L${a + 24} ${b + 42}Z`, '#a8642a', F); solid(x, `M${a + 3} ${b + 42}L${a + 3} ${b + 14}C${a - 2} ${b + 3} ${a + 26} ${b + 3} ${a + 21} ${b + 14}L${a + 21} ${b + 42}Z`, '#e9b566', F); x.restore(); }
    eye(x, 43, 32, 4.5); eye(x, 54, 32, 4.5); solid(x, 'M10 58C14 42 34 50 60 50C86 50 106 42 110 58C96 72 24 72 10 58Z', '#cf7c8f', { gloss: 0.7 }); for (const a of [24, 38, 52, 68, 82, 96]) line(x, `M${60 + (a - 60) * 0.55} 82L${a} 62`, '#7b3347', 2, 0.6); solid(x, B(98, 62, 14, 5), '#dfe6ea');
  },
  kiln(x) {
    line(x, 'M96 34C112 26 114 10 104 4M94 32C104 20 100 8 90 6', '#ffb27a', 2.2); for (const a of [44, 54, 64, 74, 84]) line(x, `M${a} 64C${a} 74 ${a + 6} 78 ${a + 2} 86`, '#c9622f', 3);
    [[20, 74, 10, '#3d7f96'], [28, 62, 13, '#4a93aa'], [42, 52, 17, '#58a6bd'], [60, 47, 19, '#66b6cc']].forEach(([a, b, r, c]) => solid(x, E(a, b, r), c, { gloss: 0.8 })); solid(x, 'M60 28C84 20 108 32 106 50C100 66 76 68 62 64Z', '#7cc6da', { gloss: 0.9 }); solid(x, 'M20 80L4 90L10 72L2 66L18 66Z', '#3d7f96'); for (const [a, b, r] of [[42, 52, 6], [60, 47, 7], [28, 62, 4.5]]) { solid(x, E(a, b, r), '#5a1d0c', { gloss: 0 }); solid(x, E(a, b, r * 0.75), '#ff8a2b', { gloss: 0.9 }); } eye(x, 92, 42, 6); line(x, 'M96 56C100 56 103 54 105 51', '#1f5264', 2.2);
  },
  gravel(x) {
    const r = rng('gravel'), p = new Path2D('M4 26C14 20 20 30 24 40C44 18 96 14 116 44C116 72 90 82 64 80C40 78 26 66 20 52C12 54 4 46 6 40Z'); x.save(); x.fillStyle = '#4c4650'; x.fill(p);
    for (let i = 0; i < 330; i++) { const a = r.range(4, 118), b = r.range(16, 84), m = x.getTransform(); if (!x.isPointInPath(p, a * m.a + m.e, b * m.d + m.f)) continue; solid(x, E(a, b, r.range(3, 6.5), r.range(2.6, 5)), r.pick(['#8f8791', '#77707c', '#a79b93', '#6b6f80', '#b8a894', '#8a6f66']), { gloss: 0.25 }); } x.restore();
    eye(x, 97, 46, 5.5); line(x, 'M86 64C98 66 108 62 114 54', '#2b2530', 3); solid(x, 'M58 70C58 84 72 92 82 90C80 80 74 74 68 70Z', '#6b6570', F);
  },
  chandelier(x) {
    line(x, 'M60 4L60 60', '#d9a441', 4); solid(x, 'M26 62C28 88 92 88 94 62C82 70 38 70 26 62Z', '#7ed0e8', { alpha: 0.85, gloss: 0.9 }); solid(x, 'M40 40C42 54 78 54 80 40C72 45 48 45 40 40Z', '#9adff2', { alpha: 0.85, gloss: 0.9 });
    for (const [a, b] of [[26, 58], [48, 62], [72, 62], [94, 58], [40, 36], [60, 38], [80, 36]]) { solid(x, B(a - 2.5, b - 13, 5, 14), '#fdf8e6', F); solid(x, `M${a - 3} ${b - 15}C${a - 3} ${b - 20} ${a} ${b - 22} ${a} ${b - 26}C${a + 1} ${b - 21} ${a + 4} ${b - 19} ${a + 3} ${b - 15}Z`, '#ffcf5a', F); } for (const a of [36, 48, 60, 72, 84]) solid(x, `M${a} 78L${a + 3.5} 85L${a} 94L${a - 3.5} 85Z`, '#e2f8ff', { gloss: 1 }); eye(x, 52, 73, 4.5); eye(x, 69, 73, 4.5);
  },
  moth(x) {
    solid(x, 'M58 50C40 62 26 88 8 82C0 66 28 48 56 44Z', '#5b5a9e'); solid(x, 'M58 50C40 2 14 -2 4 12C6 32 30 46 58 52Z', '#7a78c9'); solid(x, 'M62 50C80 62 94 88 112 82C120 66 92 48 64 44Z', '#5b5a9e'); solid(x, 'M62 50C80 2 106 -2 116 12C114 32 90 46 62 52Z', '#7a78c9');
    for (const s of [-1, 1]) { solid(x, E(60 + s * 34, 22, 9), '#f6f0cf', { gloss: 0.8 }); solid(x, E(60 + s * 37, 20, 7.5), '#7a78c9', { gloss: 0 }); solid(x, E(60 + s * 36, 68, 6), '#f6f0cf', { gloss: 0.8 }); line(x, `M${60 + s * 3} 28C${60 + s * 6} 16 ${60 + s * 14} 12 ${60 + s * 16} 6`, '#d8d4ff', 2.4); } solid(x, 'M52 34C52 24 68 24 68 34L65 80C62 88 58 88 55 80Z', '#d8d4ff'); eye(x, 55, 35, 4.6); eye(x, 66, 35, 4.6);
  },
  apology(x) {
    solid(x, 'M2 60C8 34 24 30 34 46C42 60 48 62 56 48C64 32 78 28 90 34C106 30 120 40 118 54C114 68 98 66 90 58C80 50 74 56 68 66C58 84 40 82 30 66C24 56 16 56 10 70C6 72 2 68 2 60Z', '#35657e'); line(x, 'M8 58C14 44 24 42 30 54C40 72 52 74 62 58C70 44 80 42 92 46', '#8fe6ef', 2, 0.6); eye(x, 104, 45, 5.5); line(x, 'M98 37C102 35 106 36 109 39', '#12303f', 2.6); line(x, 'M104 58C107 55 111 55 113 57', '#12303f', 2.4); solid(x, 'M54 40C54 28 62 24 70 24C68 30 66 34 66 38Z', '#4a86a3', F);
  },
};
// Lights that stay visible in the dark: x, y, radius, colour.
const LIGHTS = {
  plum: [[100, 23, 26, '#ffd970']], spectacle: [[78, 32, 15, '#8fd8ff'], [78, 64, 15, '#8fd8ff']], cathedral: [[60, 34, 14, '#ffc54a'], [38, 44, 10, '#ffc54a'], [82, 44, 10, '#ffc54a'], [60, 56, 13, '#ffc54a']], button: [[60, 34, 18, '#ffb44a']], grandfather: [[60, 44, 24, '#ffe3a0'], [47, 87, 10, '#ffd257']],
  toaster: [[60, 54, 24, '#ff7a3a']], kiln: [[42, 52, 13, '#ff8a2b'], [60, 47, 15, '#ff8a2b'], [28, 62, 10, '#ff8a2b']], gravel: [[60, 44, 10, '#ff7a3a'], [76, 58, 9, '#ff7a3a'], [44, 56, 8, '#ff7a3a']], chandelier: [[26, 36, 13, '#ffcf5a'], [48, 40, 13, '#ffcf5a'], [72, 40, 13, '#ffcf5a'], [94, 36, 13, '#ffcf5a'], [40, 14, 13, '#ffcf5a'], [60, 16, 13, '#ffcf5a'], [80, 14, 13, '#ffcf5a'], [60, 78, 26, '#6fe3ff']],
  moth: [[26, 22, 16, '#cfc8ff'], [94, 22, 16, '#cfc8ff'], [24, 68, 11, '#cfc8ff'], [96, 68, 11, '#cfc8ff']], apology: [[10, 56, 10, '#5ff0ff'], [24, 45, 10, '#5ff0ff'], [36, 62, 10, '#ff8ae0'], [50, 70, 10, '#5ff0ff'], [62, 57, 10, '#ff8ae0'], [76, 44, 10, '#5ff0ff'], [92, 44, 9, '#ff8ae0']],
};
const DIM = ['#2f8f92', '#0f4f4c', '#251f5c', '#0b1b38', '#260a12', '#020a16'], MURK = [0.12, 0.35, 0.6, 0.76, 0.76, 0.86];
const cache = new Map(), S = 2;
// bright: as seen in the lamp. dark: sunk into the water of its zone. glow: its own lights.
export function creature(id, zone = 0) {
  if (!cache.has(id)) {
    const make = (f) => layer(120 * S + 16, 96 * S + 16, (x) => { x.translate(8, 8); x.scale(S, S); f(x); });
    const bright = make((x) => { DRAW[id](x); grain(x, 256, 208, 6, 9); });
    const dark = layer(bright.width, bright.height, (x, w, h) => { x.drawImage(bright, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = MURK[zone]; x.fillStyle = DIM[zone]; x.fillRect(0, 0, w, h); });
    cache.set(id, { bright, dark, glow: LIGHTS[id] ? make((x) => LIGHTS[id].forEach((l) => glow(x, ...l))) : null });
  }
  return cache.get(id);
}
