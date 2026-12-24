// The twenty purchases, each drawn in a 100 x 100 box standing on y = 94.
import { layer, shade, grain } from '../../shared/art.js';
export const E = (x, y, a, b = a) => { const k = 0.5523, p = a * k, q = b * k; return `M${x - a} ${y}C${x - a} ${y - q} ${x - p} ${y - b} ${x} ${y - b}C${x + p} ${y - b} ${x + a} ${y - q} ${x + a} ${y}C${x + a} ${y + q} ${x + p} ${y + b} ${x} ${y + b}C${x - p} ${y + b} ${x - a} ${y + q} ${x - a} ${y}Z`; };
export const B = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
// One lit solid. Paths use absolute M L Q C Z only, so number pairs give the bounding box.
export function solid(x, d, c, { gloss = 0.5, round = true, alpha = 1 } = {}) {
  const p = new Path2D(d), n = d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, m = Math.max(3, Math.min(w, h));
  x.save(); x.globalAlpha = alpha;
  const g = x.createLinearGradient(x0, y0, x0 + w * 0.8, y1); g.addColorStop(0, shade(c, 0.35)); g.addColorStop(0.45, c); g.addColorStop(1, shade(c, -0.42));
  x.fillStyle = g; x.fill(p); x.clip(p);
  if (round) for (let k = 1; k < 5; k++) {
    x.save(); x.translate(-k * m * 0.035, -k * m * 0.045); x.strokeStyle = 'rgba(30,8,40,.06)'; x.lineWidth = m * 0.09 * k; x.stroke(p); x.restore();
    x.save(); x.translate(k * m * 0.02, k * m * 0.03); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = m * 0.05 * k; x.stroke(p); x.restore();
  }
  if (gloss) { const s = x.createRadialGradient(x0 + w * 0.3, y0 + h * 0.22, 0, x0 + w * 0.3, y0 + h * 0.22, m * 0.42); s.addColorStop(0, `rgba(255,255,255,${gloss})`); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(x0, y0, w, h); }
  x.restore();
}
export function line(x, d, c, w = 2, a = 1) { x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)); x.restore(); }
const G = '#eab03a', eye = (x, a, b, r = 2.6) => { solid(x, E(a, b, r), '#1c1420', { gloss: 0 }); x.fillStyle = '#fff'; x.fillRect(a - r * 0.5, b - r * 0.6, r * 0.6, r * 0.6); };
const leaves = (x, pts, c, r) => pts.forEach(([a, b], i) => solid(x, E(a, b, r, r * 0.8), shadeHex(c, (i % 4) * 0.05 - 0.08), { gloss: 0.25 }));
const shadeHex = (hex, a) => '#' + shade(hex, a).match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('');
const steam = (x, a, b) => { for (let k = 0; k < 3; k++) line(x, `M${a + k * 5} ${b}C${a - 6 + k * 5} ${b - 7} ${a + 8 + k * 5} ${b - 12} ${a + k * 5} ${b - 20}`, '#fff', 2.4, 0.5); };
const DRAW = {
  trumpet(x) {
    solid(x, 'M20 92C16 84 24 80 34 82L74 84C82 74 78 66 84 62C92 64 90 78 86 90C84 94 78 94 74 94L26 94Z', '#c8a27e');
    solid(x, 'M76 70C74 58 94 58 94 70C94 82 78 82 76 70Z', '#c8a27e'); line(x, 'M80 62L76 53M90 62L95 54', '#a8805c', 2.6); eye(x, 76, 52, 3); eye(x, 95, 53, 3); line(x, 'M81 73C84 76 87 76 90 73', '#6d4a30', 1.8);
    solid(x, E(46, 66, 23, 22), '#a8583c'); line(x, 'M46 66C52 62 54 72 46 74C34 74 34 58 46 55C62 53 66 76 50 82', '#5f2817', 3, 0.8);
    x.save(); x.translate(0, -15); solid(x, 'M10 38L66 38L66 44L10 44Z', G); solid(x, 'M60 41C74 40 82 34 90 24C95 32 95 50 90 58C82 48 74 43 60 43Z', G); solid(x, E(90, 41, 4, 17), '#8a5a14');
    line(x, 'M22 44C22 56 52 56 52 44', '#c08a25', 4); for (const a of [30, 38, 46]) { solid(x, B(a - 2.5, 28, 5, 14), '#f0c763'); solid(x, E(a, 27, 4, 2.2), '#fff2cc'); } x.restore();
  },
  piano(x) {
    solid(x, 'M12 30C30 14 66 26 90 18L90 58L12 58Z', '#3a1f2b', { gloss: 0.7 }); solid(x, B(10, 56, 82, 14), '#532b3c'); solid(x, B(16, 60, 70, 7), '#1d1016');
    solid(x, B(44, 58, 15, 12), '#fdf8ea'); for (const a of [16, 78]) solid(x, `M${a} 70L${a + 9} 70L${a + 6} 94L${a + 3} 94Z`, '#43222f'); line(x, 'M18 34C36 20 66 30 84 24', '#e8b7c4', 1.6, 0.6); solid(x, B(40, 40, 24, 12), '#f4ead2', { gloss: 0 }); line(x, 'M43 44L60 44M43 48L56 48', '#6d5a4a', 1.2);
  },
  gong(x) {
    for (const a of [12, 82]) solid(x, B(a, 14, 7, 80), '#8f2f2a'); solid(x, 'M4 12C20 20 80 20 96 12L94 22C78 26 22 26 6 22Z', '#a83a30'); line(x, 'M34 24L38 36M66 24L62 36', '#e7d6a8', 2);
    solid(x, E(50, 58, 28), G, { gloss: 0.8 }); line(x, E(50, 58, 20), '#8a5a14', 1.6, 0.8); solid(x, E(50, 58, 9), '#e9b84e'); solid(x, B(8, 90, 16, 5), '#6c211d'); solid(x, B(78, 90, 16, 5), '#6c211d');
    line(x, 'M44 72C47 75 53 75 56 72', '#6d430c', 2.4); line(x, 'M50 66L50 77', '#6d430c', 3.4);
  },
  organ(x) {
    [[14, 34], [24, 24], [34, 14], [44, 8], [54, 14], [64, 24], [74, 34]].forEach(([a, b]) => { solid(x, B(a, b, 9, 62 - b), '#b9c6cf', { gloss: 0.8 }); solid(x, `M${a + 1} 54L${a + 4.5} 46L${a + 8} 54Z`, '#36424c'); });
    solid(x, B(8, 60, 82, 34), '#7a4a2a'); solid(x, B(20, 68, 58, 8), '#f8f1de'); for (let a = 25; a < 76; a += 7) solid(x, B(a, 68, 3.5, 5), '#22181a', { gloss: 0 });
    for (const [a, b] of [[2, 40], [70, 14]]) line(x, `M${a} ${b}C${a + 8} ${b - 8} ${a + 14} ${b + 6} ${a + 22} ${b - 2}C${a + 28} ${b - 8} ${a + 22} ${b - 14} ${a + 19} ${b - 8}`, '#bfeaff', 3, 0.95);
  },
  kettles(x) {
    solid(x, B(6, 84, 88, 10), '#6b4226');
    [[26, 66, '#c9563b'], [74, 66, '#3f8f94'], [50, 56, '#d9a137']].forEach(([a, b, c]) => {
      solid(x, `M${a + 14} ${b - 4}L${a + 27} ${b - 16}L${a + 24} ${b - 1}L${a + 14} ${b + 8}Z`, c); line(x, `M${a - 14} ${b - 10}C${a - 14} ${b - 34} ${a + 14} ${b - 34} ${a + 14} ${b - 10}`, '#33251f', 4);
      solid(x, `M${a - 20} ${b + 18}C${a - 24} ${b - 18} ${a + 24} ${b - 18} ${a + 20} ${b + 18}Z`, c, { gloss: 0.8 }); solid(x, E(a, b - 12, 4, 3), '#2f211c'); eye(x, a - 6, b, 2.2); eye(x, a + 6, b, 2.2); solid(x, E(a, b + 9, 4, 5), '#34110c', { gloss: 0 });
    }); steam(x, 38, 22);
  },
  cactus(x) {
    solid(x, 'M28 72L72 72L66 94L34 94Z', '#c46a3c'); solid(x, B(25, 68, 50, 8), '#d98150');
    const c = '#7c2f6d'; solid(x, 'M18 40C18 30 30 30 30 40L30 48L38 48L38 58L28 58C20 58 18 52 18 46Z', c, { gloss: 0.2 }); solid(x, 'M82 30C82 20 70 20 70 30L70 42L62 42L62 52L72 52C80 52 82 46 82 38Z', c, { gloss: 0.2 });
    solid(x, 'M36 70L36 24C36 6 64 6 64 24L64 70Z', c, { gloss: 0.25 }); for (const a of [43, 50, 57]) line(x, `M${a} 14L${a} 68`, '#d58bc6', 1.4, 0.7); solid(x, E(50, 9, 6), '#ffd34d'); solid(x, 'M36 60L50 66L64 60L64 70L50 66L36 70Z', '#f1e0b2');
  },
  lawn(x) {
    solid(x, 'M8 80L92 80L86 94L14 94Z', '#6e4526'); for (let a = 9; a < 92; a += 2.6) line(x, `M${a} 82L${a + Math.sin(a * 3) * 4} ${66 + Math.sin(a) * 5}`, a % 3 > 1 ? '#4fae45' : '#2f7f35', 2.4);
    solid(x, 'M26 34L46 34C46 48 58 52 72 56C82 58 82 66 80 70L26 70Z', '#8c3b2c', { gloss: 0.7 }); solid(x, B(24, 68, 58, 6), '#2c1814'); solid(x, B(25, 70, 14, 9), '#2c1814'); solid(x, E(36, 34, 11, 4), '#3b1610', { gloss: 0 }); line(x, 'M46 44L56 40M50 50L60 46M56 54L66 49', '#f5e8c8', 2.4);
  },
  hedge(x) {
    solid(x, B(20, 82, 60, 12), '#d8cfc0'); const p = []; for (let b = 22; b < 84; b += 9) for (let a = 20; a < 86; a += 9) p.push([a + ((b / 9) & 1) * 3 - 2, b]); leaves(x, p, '#3b8a3e', 7.5);
    solid(x, B(34, 6, 32, 11), '#d8cfc0', { gloss: 0.2 }); leaves(x, [[40, 12], [50, 9], [60, 12]], '#62ad4f', 6); solid(x, B(38, 60, 24, 14), '#f1dfae', { gloss: 0.2 }); line(x, 'M42 65L58 65M42 69L54 69', '#6b5432', 1.6);
  },
  cloud(x) {
    solid(x, B(42, 88, 34, 6), '#6f655b'); solid(x, B(56, 66, 6, 24), '#8b7a68'); line(x, 'M59 68C48 76 40 60 46 50', '#b63a30', 3); solid(x, E(59, 66, 5, 4), G);
    for (const [a, b, r] of [[26, 40, 16], [74, 40, 17], [40, 26, 18], [60, 24, 19], [50, 42, 22]]) solid(x, E(a, b, r, r * 0.86), '#d9e6f2', { gloss: 0.9 });
    solid(x, B(40, 48, 14, 5), '#b63a30'); eye(x, 56, 34); eye(x, 68, 34); line(x, 'M59 41C61 43 64 43 66 41', '#46546b', 1.8); for (const a of [28, 40, 70, 80]) line(x, `M${a} 58L${a - 3} 66`, '#62b4e6', 2.6);
  },
  soup(x) {
    solid(x, 'M34 94L42 72L58 72L66 94Z', '#d5cabb'); solid(x, 'M6 60C10 80 90 80 94 60Z', '#e4dbce'); solid(x, E(50, 60, 44, 8), '#d9682a', { gloss: 0.6 }); solid(x, B(46, 34, 8, 26), '#d5cabb'); solid(x, 'M24 32C28 46 72 46 76 32Z', '#e4dbce'); solid(x, E(50, 32, 26, 5), '#e5752f');
    for (const s of [-1, 1]) { line(x, `M${50 + s * 22} 34C${50 + s * 30} 40 ${50 + s * 30} 50 ${50 + s * 30} 60`, '#ef8b3f', 5); line(x, `M50 24C${50 + s * 6} 12 ${50 + s * 14} 18 ${50 + s * 15} 30`, '#ef8b3f', 4); }
    for (const [a, b] of [[34, 61], [60, 63], [72, 59]]) solid(x, E(a, b, 3.6, 2), '#7fae42'); steam(x, 40, 22);
  },
  worm(x) {
    solid(x, B(16, 82, 68, 12), '#5b2747'); solid(x, E(50, 82, 34, 6), '#8a3f6d'); solid(x, 'M22 80C16 62 30 52 38 64C44 76 52 76 54 62C54 40 62 24 76 26C90 30 88 48 78 46C70 44 70 54 68 66C64 88 42 90 32 76C32 80 26 84 22 80Z', G, { gloss: 0.9 });
    for (const [a, b] of [[28, 62], [36, 72], [46, 77], [57, 72], [61, 58], [63, 46]]) line(x, `M${a - 5} ${b - 4}L${a + 5} ${b + 4}`, '#8c5a10', 1.8, 0.7); eye(x, 78, 34, 3); line(x, 'M80 42C83 42 85 41 86 39', '#7b4a0a', 1.8); x.fillStyle = '#fffbe0'; for (const [a, b] of [[60, 24], [18, 44], [90, 60]]) x.fill(new Path2D(`M${a} ${b - 7}L${a + 1.6} ${b - 1.6}L${a + 7} ${b}L${a + 1.6} ${b + 1.6}L${a} ${b + 7}L${a - 1.6} ${b + 1.6}L${a - 7} ${b}L${a - 1.6} ${b - 1.6}Z`));
  },
  pea(x) {
    solid(x, B(10, 86, 80, 8), '#4b342a'); solid(x, B(14, 22, 72, 64), '#9fd8e6', { alpha: 0.55 }); solid(x, B(16, 32, 68, 54), '#3c9fc0', { alpha: 0.75, gloss: 0.3 }); solid(x, 'M16 80C34 74 60 82 84 76L84 86L16 86Z', '#e6cf96');
    line(x, 'M26 80C20 66 32 60 26 46M74 80C80 68 70 60 76 50', '#2f8a4d', 4); solid(x, E(50, 60, 8), '#7ec23c', { gloss: 0.9 }); for (const [a, b, r] of [[56, 46, 2.5], [60, 39, 1.8], [36, 52, 2]]) line(x, E(a, b, r), '#e9fbff', 1.2); solid(x, B(10, 18, 80, 8), '#6b4a39'); line(x, 'M22 34L22 72M27 34L27 48', '#fff', 3, 0.6);
  },
  tortoise(x) {
    for (const a of [20, 72]) { solid(x, E(a, 86, 9), '#241c22'); solid(x, E(a, 86, 4), '#cfd6da'); } solid(x, 'M82 66C82 56 98 54 98 66C98 74 88 76 82 74Z', '#8aa653'); eye(x, 92, 64, 2.2); solid(x, 'M4 70C8 66 84 66 88 72L88 84L4 84Z', '#2b2f3e', { gloss: 0.8 });
    solid(x, 'M12 68C12 24 78 24 80 68Z', '#4d7a3b', { gloss: 0.6 }); for (const d of ['M36 40L56 40L62 54L46 62L30 54Z', 'M18 62L28 55L34 66L18 67Z', 'M62 56L74 60L76 67L58 66Z']) solid(x, d, '#7da14c', { gloss: 0.3 });
    solid(x, B(12, 72, 14, 7), '#bfe4ef'); solid(x, B(30, 72, 14, 7), '#bfe4ef'); solid(x, B(48, 72, 14, 7), '#bfe4ef'); solid(x, E(86, 76, 3), '#ffe27a', { gloss: 0.9 }); solid(x, B(34, 21, 24, 13), '#1f1a26'); solid(x, B(27, 33, 38, 4), '#2b2433');
  },
  penguin(x) {
    solid(x, E(36, 91, 10, 4), '#e8962e'); solid(x, E(56, 91, 10, 4), '#e8962e'); solid(x, 'M22 60C20 24 32 12 46 12C62 12 72 26 70 60C70 84 62 90 46 90C30 90 22 84 22 60Z', '#26303f', { gloss: 0.5 }); solid(x, 'M30 62C28 40 36 34 46 36C58 34 64 42 62 62C62 80 56 86 46 86C36 86 30 80 30 62Z', '#f4f1e6', { gloss: 0 });
    eye(x, 40, 27); eye(x, 54, 27); solid(x, 'M42 32L54 32L48 40Z', '#f0a63a'); solid(x, 'M66 46C74 46 80 50 80 58L74 60C72 56 68 56 64 56Z', '#26303f');
    for (let k = -3; k < 4; k++) { const a = -0.9 + k * 0.3, b = a + 0.3, p = (t) => `${78 + Math.cos(t) * 27} ${58 + Math.sin(t) * 40}`; solid(x, `M78 58L${p(a)}L${p(b)}Z`, k & 1 ? '#e05a4b' : '#f6d9a4', { round: false, gloss: 0.2 }); } solid(x, E(78, 58, 3.5), G);
  },
  dragon(x) {
    solid(x, 'M30 78C10 84 4 70 10 60C14 72 22 68 30 66Z', '#3f8f5d'); solid(x, 'M36 50C20 30 14 34 6 22C24 18 44 26 48 46Z', '#d8703f', { gloss: 0.3 }); solid(x, 'M26 92C20 60 34 48 50 48C68 50 74 70 68 92Z', '#4aa56a'); solid(x, 'M38 92C36 70 44 60 52 60C62 62 64 76 60 92Z', '#efdc9a', { gloss: 0 }); line(x, 'M40 72L62 72M39 80L63 80', '#bd9f55', 1.6, 0.8);
    solid(x, 'M44 56L46 36L64 40L62 56Z', '#4aa56a', { gloss: 0 }); solid(x, 'M44 34C44 18 66 14 76 24C90 26 92 40 82 44C70 50 44 52 44 34Z', '#4aa56a', { gloss: 0.6 }); solid(x, 'M50 22L46 8L58 18Z', '#efdc9a'); solid(x, 'M62 18L62 5L70 17Z', '#efdc9a'); eye(x, 66, 28, 3.4); line(x, 'M72 40C77 41 81 39 84 36', '#1f5936', 2);
    solid(x, 'M84 38C90 28 96 34 104 28C100 34 106 38 102 44C96 50 88 48 84 38Z', '#ff9a2b', { gloss: 0.8 }); solid(x, 'M87 39C91 34 95 38 99 35C99 42 92 45 87 39Z', '#ffe27a'); solid(x, 'M42 52L52 56L42 60ZM62 52L52 56L62 60Z', '#b63a30');
  },
  egg(x) {
    solid(x, 'M32 72L68 72C68 84 58 84 56 88L66 94L34 94L44 88C42 84 32 84 32 72Z', '#cfd8dd', { gloss: 0.8 }); solid(x, 'M28 60C26 40 38 24 50 24C62 24 74 40 72 60C70 74 60 78 50 78C40 78 30 74 28 60Z', '#f3dcc0', { gloss: 0.8 }); solid(x, B(30, 70, 40, 6), '#b4c0c7');
    solid(x, 'M30 32L24 8L38 20L50 4L62 20L76 8L70 32C60 37 40 37 30 32Z', G, { gloss: 0.8 }); for (const [a, b, c] of [[24, 8, '#c33a4b'], [50, 4, '#3a78c3'], [76, 8, '#c33a4b'], [50, 28, '#3a9b62'], [38, 26, '#c33a4b'], [62, 26, '#3a78c3']]) solid(x, E(a, b, 3.4), c, { gloss: 0.9 }); eye(x, 42, 52); eye(x, 58, 52); line(x, 'M44 62C48 65 52 65 56 62', '#7d4b2b', 2);
  },
  stairs(x) {
    for (let k = 0; k < 6; k++) { solid(x, B(8 + k * 12, 82 - k * 12, 26, 12 + k * 12), '#d9cdbb', { gloss: 0.1 }); solid(x, B(8 + k * 12, 80 - k * 12, 26, 5), '#a8322f', { gloss: 0.4 }); }
    line(x, 'M12 78L12 54L72 0M36 56L36 32M60 32L60 10', G, 3.4); solid(x, E(12, 53, 4), '#f0c763'); line(x, 'M96 20C92 14 96 10 90 6', '#fff', 2, 0.6);
  },
  statue(x) {
    solid(x, B(22, 78, 56, 16), '#8c8578', { gloss: 0.2 }); solid(x, B(28, 72, 44, 8), '#a69e90'); solid(x, B(38, 83, 24, 7), G);
    solid(x, 'M34 72C32 58 24 50 26 38C30 26 44 30 56 34L70 14C76 8 88 14 82 24L66 52C60 60 60 64 60 72Z', '#e9e5dc', { gloss: 0.6 }); solid(x, E(75, 14, 10, 9), '#e9e5dc'); for (const [a, b] of [[69, 6], [76, 3], [83, 6]]) solid(x, E(a, b, 3.4, 6), '#e3ded3'); line(x, 'M30 40C34 36 40 38 42 42M34 46C38 44 41 46 42 48', '#9c9484', 1.8);
  },
  parasol(x) {
    solid(x, B(47, 14, 6, 78), '#e2c79a'); solid(x, 'M32 94C34 84 66 84 68 94Z', '#6f655b');
    ['M4 44C8 14 30 8 50 6L24 46C18 40 10 40 4 44Z', 'M50 6L24 46C30 40 40 40 44 46Z', 'M50 6L44 46C48 41 58 41 62 46Z', 'M50 6L62 46C66 40 74 40 80 46Z', 'M50 6C74 8 92 16 96 44C92 40 86 40 80 46Z'].forEach((d, i) => solid(x, d, i & 1 ? '#f5efe0' : '#2f8fa6', { gloss: 0.25 })); solid(x, E(50, 5, 4), G); line(x, 'M4 44L4 50M24 46L24 53M44 46L44 53M62 46L62 53M80 46L80 53M96 44L96 50', G, 2.4);
  },
  volcano(x) {
    solid(x, B(6, 84, 88, 10), '#7a4a2a'); for (const [a, b, r] of [[42, 18, 11], [58, 14, 13], [50, 6, 9]]) solid(x, E(a, b, r, r * 0.8), '#776d74', { gloss: 0.2 }); solid(x, 'M12 84C28 76 34 50 38 32L62 32C66 52 74 76 88 84Z', '#5b4038', { gloss: 0.2 }); solid(x, E(50, 32, 12, 4), '#ff9a2b', { gloss: 0.9 });
    solid(x, 'M40 33C40 50 34 56 36 68C40 70 42 58 46 50C48 60 46 74 52 78C56 74 54 58 56 48C60 54 60 62 64 64C66 56 60 44 60 33Z', '#ff6a21', { gloss: 0.8 }); line(x, 'M44 36C44 46 41 54 40 62M52 38L51 70', '#ffd75e', 2.4); for (const [a, b] of [[30, 26], [70, 24], [66, 6]]) solid(x, E(a, b, 2.6), '#ffb13b');
  },
};
const cache = new Map();
export function sprite(id, size = 200) {
  const key = id + size;
  if (!cache.has(key)) cache.set(key, layer(size, size, (x) => { x.save(); x.scale(size / 116, size / 116); x.translate(8, 14); DRAW[id](x); x.restore(); grain(x, size, size, 9, 9); }));
  return cache.get(key);
}
// Set badges: shape as well as colour tells them apart.
export const BADGE = {
  music: ['#8d6bd1', 'M8 4L18 2L18 14C18 19 11 19 11 15C11 12 15 12 15 12L15 7L10 8L10 17C10 22 3 22 3 18C3 15 7 15 7 15Z'], garden: ['#3f9a4c', 'M11 22C10 14 2 14 2 4C12 4 12 10 12 12C12 8 14 4 21 3C22 12 14 13 13 22Z'],
  beast: ['#c0632d', 'M12 11C18 11 20 21 15 21C13 21 11 21 9 21C4 21 6 11 12 11ZM3 9L6 7L8 11L5 13ZM8 3L11 3L11 8L8 8ZM13 3L16 3L16 8L13 8ZM18 7L21 9L19 13L16 11Z'], pomp: ['#b8860b', 'M3 20L2 6L8 12L12 3L16 12L22 6L21 20Z'],
};
