import { layer, shade, grain, vignette, sphere } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
import { W, H } from './logic.js';
const TAU = Math.PI * 2;
const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const rad = (c, x, y, r, hx, hy, ...s) => { const g = c.createRadialGradient(hx, hy, r * 0.03, x, y, r); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const oval = (c, x, y, a, b, f, t = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, t, 0, TAU); c.fill(); };
const shape = (c, f, path) => { c.fillStyle = f; c.beginPath(); path(c); c.fill(); };
const curve = (c, col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); f(c); c.stroke(); };
export function backdrop(n) { // n changes the paint a little for each client
  return layer(W * 1.6, H * 1.6, (c, w, h) => {
    c.scale(1.6, 1.6); c.lineCap = 'round'; const r = rng(900 + n), tone = [['#0d1436', '#263a72', '#8a5a8c'], ['#0c1a34', '#1f4a6d', '#4f8a8c'], ['#17123a', '#43307a', '#b0607a'], ['#0a1830', '#23407a', '#6a6fb0'], ['#141034', '#33306c', '#c07a5e']][n % 5];
    c.fillStyle = lin(c, 0, 0, 0, 540, ...tone); c.fillRect(0, 0, W, H);
    // Painted strokes and one pale river of light.
    for (let i = 0; i < 260; i++) { const x = r.range(-40, W), y = r.range(-10, 520), band = Math.exp(-(((y - 420 + x * 0.52) / 110) ** 2)); curve(c, r() < 0.25 + band * 0.6 ? `rgba(205,210,255,${0.02 + band * 0.06})` : 'rgba(5,8,40,.09)', r.range(6, 22), (q) => { q.moveTo(x, y); q.quadraticCurveTo(x + 40, y - 34 + r.range(-8, 8), x + r.range(70, 130), y - r.range(30, 60)); }); }
    for (let i = 0; i < 230; i++) oval(c, r.range(0, W), r.range(0, 500), r.range(0.5, 1.2), r.range(0.5, 1.2), `rgba(230,235,255,${r.range(0.12, 0.4)})`);
    for (const [y, a, f, g] of [[508, 16, '#2c3560', '#1a2145'], [534, 12, '#1b2342', '#0f1530'], [560, 9, '#10172c', '#070b18']]) { const p = r.range(0, 6); shape(c, lin(c, 0, y - 20, 0, H, f, g), (q) => { q.moveTo(0, H); for (let x = 0; x <= W; x += 12) q.lineTo(x, y + Math.sin(x * 0.009 + p) * a + Math.sin(x * 0.023 + p * 2) * a * 0.4); q.lineTo(W, H); }); }
    // Mildred's tent, lit from inside, with somebody hanging in it.
    c.save(); c.translate(618, 566); c.save(); c.translate(0, -14); c.scale(1, 0.5); oval(c, 0, 0, 120, 120, rad(c, 0, 0, 120, 0, 0, 'rgba(255,190,90,.5)', 'rgba(255,170,80,.14)', 'rgba(255,170,80,0)')); c.restore(); shape(c, lin(c, -50, 0, 50, 0, '#ffd98a', '#e58f4a', '#8a3f3a'), (q) => { q.moveTo(-54, 14); q.quadraticCurveTo(-22, -20, 0, -62); q.quadraticCurveTo(22, -20, 54, 14); }); for (const k of [-0.62, 0.62]) curve(c, 'rgba(110,40,50,.6)', 4, (q) => { q.moveTo(0, -60); q.quadraticCurveTo(k * 22, -18, k * 52, 14); }); shape(c, '#fff0b8', (q) => { q.moveTo(-13, 14); q.lineTo(0, -34); q.lineTo(13, 14); }); shape(c, '#4a2c44', (q) => { q.moveTo(-1, -26); q.lineTo(1, -26); q.quadraticCurveTo(9, -14, 0, 0); q.quadraticCurveTo(-9, -14, -1, -26); }); shape(c, '#c43f4a', (q) => { q.moveTo(0, -62); q.lineTo(17, -69); q.lineTo(0, -76); }); curve(c, '#2a1a24', 2.4, (q) => { q.moveTo(0, -56); q.lineTo(0, -77); }); c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, w, h, 0.35); grain(c, w, h, n + 3, 9);
  });
}
const glow = {}; // cached star pictures: plain, bright, red
const star = (k) => (glow[k] ||= layer(160, 160, (c) => {
  c.translate(80, 80); const col = k === 'red' ? ['#ffb49a', '#ff6a4a', 'rgba(230,60,50,0)'] : k === 'bright' ? ['#ffffff', '#fff0b0', 'rgba(255,220,130,0)'] : ['#ffffff', '#cfdcff', 'rgba(150,180,255,0)']; oval(c, 0, 0, 62, 62, rad(c, 0, 0, 62, 0, 0, col[1], k === 'bright' ? 'rgba(255,235,170,.35)' : 'rgba(180,200,255,.16)', col[2])); c.fillStyle = col[0];
  const spikes = k === 'bright' ? 8 : 4, long = k === 'bright' ? 66 : 34; c.beginPath(); for (let i = 0; i < spikes * 2; i++) { const a = i / spikes * Math.PI, d = i % 2 ? 9 : k === 'bright' && i % 4 ? long * 0.5 : long; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fill(); oval(c, 0, 0, 13, 13, col[0]);
  if (k === 'red') curve(c, '#ff8a66', 7, (q) => q.ellipse(0, 0, 38, 13, -0.35, 0, TAU));
}));
export function stars(c, sky, used, t) {
  sky.stars.forEach((s, i) => { const k = i === sky.bright ? 'bright' : i === sky.red ? 'red' : 'plain', d = 76 * s.size * (used.has(i) ? 1.18 : 1); c.globalAlpha = 0.93 + 0.07 * Math.sin(t * (0.9 + (i % 5) * 0.13) + i * 2.3); c.drawImage(star(k), s.x - d / 2, s.y - d / 2, d, d); }); c.globalAlpha = 1;
}
export function threads(c, sky, lines, done) { c.lineCap = 'round'; for (const [col, w] of done ? [['rgba(255,214,130,.25)', 17], ['rgba(255,224,150,.95)', 5.5], ['#fffbe8', 2]] : [['rgba(160,190,255,.2)', 12], ['rgba(225,234,255,.92)', 4]]) for (const [a, b] of lines) curve(c, col, w, (q) => { q.moveTo(sky.stars[a].x, sky.stars[a].y); q.lineTo(sky.stars[b].x, sky.stars[b].y); }); }
export function reach(c, a, p, ok) { c.save(); c.setLineDash([9, 11]); c.lineCap = 'round'; curve(c, ok ? 'rgba(255,224,150,.85)' : 'rgba(255,130,110,.9)', 4, (q) => { q.moveTo(a.x, a.y); q.lineTo(p.x, p.y); }); c.restore(); }
export function halo(c, s, col, r = 31) { curve(c, 'rgba(5,8,30,.6)', 7, (q) => q.arc(s.x, s.y, r, 0, TAU)); curve(c, col, 3.6, (q) => q.arc(s.x, s.y, r, 0, TAU)); }
export function title(c, name) { c.fillStyle = 'rgba(6,9,28,.72)'; c.beginPath(); c.roundRect(24, 528, W - 48, 58, 10); c.fill(); c.fillStyle = '#ffe9b0'; c.font = '700 38px Georgia,serif'; c.textAlign = 'center'; c.fillText(name, W / 2, 570, W - 80); }
// A drawing made of [x1,y1,x2,y2] lines, fitted into a box.
export function mini(c, lines, x, y, w, h) {
  const xs = lines.flatMap((l) => [l[0], l[2]]), ys = lines.flatMap((l) => [l[1], l[3]]), x0 = Math.min(...xs), y0 = Math.min(...ys), dx = Math.max(...xs) - x0, dy = Math.max(...ys) - y0, s = Math.min(w / Math.max(dx, 1), h / Math.max(dy, 1), w / 200), at = (px, py) => [x + w / 2 + (px - x0 - dx / 2) * s, y + h / 2 + (py - y0 - dy / 2) * s]; c.lineCap = 'round';
  for (const [col, k] of [['rgba(255,214,130,.25)', 0.05], ['#ffe3a0', 0.017]]) for (const l of lines) curve(c, col, w * k, (q) => { q.moveTo(...at(l[0], l[1])); q.lineTo(...at(l[2], l[3])); }); for (const l of lines) for (const [a, b] of [[l[0], l[1]], [l[2], l[3]]]) oval(c, ...at(a, b), w * 0.026, w * 0.026, '#fff');
}
// Mildred, a bat, seen the right way up; she is hung upside down where she is used.
function bat(c) {
  c.lineCap = c.lineJoin = 'round'; for (const s of [-1, 1]) { shape(c, lin(c, 0, 0, s * 50, 70, '#6d4a72', '#3a2546'), (q) => { q.moveTo(s * 8, 22); q.bezierCurveTo(s * 50, 12, s * 58, 60, s * 34, 104); q.quadraticCurveTo(s * 24, 84, s * 12, 112); q.quadraticCurveTo(s * 4, 90, 0, 108); q.lineTo(0, 22); }); curve(c, 'rgba(255,220,255,.18)', 2.4, (q) => { q.moveTo(s * 12, 26); q.quadraticCurveTo(s * 38, 48, s * 32, 98); }); }
  shape(c, '#8f3f56', (q) => { q.moveTo(-30, 20); q.quadraticCurveTo(0, 40, 30, 20); q.quadraticCurveTo(26, 46, 4, 58); q.lineTo(0, 74); q.lineTo(-5, 58); q.quadraticCurveTo(-26, 46, -30, 20); }); for (let i = -3; i < 4; i++) oval(c, i * 7, 36 + 4 * Math.cos(i * 0.5), 1.8, 1.8, '#ffd98a');
  for (const s of [-1, 1]) { shape(c, lin(c, 0, -60, 0, -10, '#8a6290', '#553a60'), (q) => { q.moveTo(s * 5, -18); q.quadraticCurveTo(s * 14, -58, s * 34, -62); q.quadraticCurveTo(s * 42, -30, s * 26, -2); }); shape(c, '#d99aa6', (q) => { q.moveTo(s * 13, -18); q.quadraticCurveTo(s * 20, -46, s * 31, -51); q.quadraticCurveTo(s * 34, -28, s * 24, -10); }); }
  oval(c, 0, 0, 30, 27, rad(c, 0, 0, 34, -10, -12, '#b48aba', '#7a5684', '#432c4e')); oval(c, 0, 11, 14, 9, '#c9a2c4');
  for (const s of [-1, 1]) { oval(c, s * 12, -3, 9.4, 9.4, '#fdf6dc'); oval(c, s * 12, -1, 4, 4.6, '#1d1422'); shape(c, '#7a5684', (q) => { q.arc(s * 12, -3, 10, Math.PI, TAU); q.lineTo(s * 12 + 10, -2); q.lineTo(s * 12 - 10, -2); }); curve(c, '#e4b94f', 2.4, (q) => q.arc(s * 12, -3, 11, 0, TAU)); } curve(c, '#e4b94f', 2.4, (q) => { q.moveTo(-1.5, -4); q.lineTo(1.5, -4); });
  oval(c, 0, 8, 4.4, 3, '#4a2c44'); curve(c, '#4a2c44', 2.2, (q) => { q.moveTo(-6, 15); q.lineTo(6, 14); }); for (const s of [-1, 1]) shape(c, '#fff', (q) => { q.moveTo(s * 4 - 2, 15); q.lineTo(s * 4 + 2, 15); q.lineTo(s * 4, 20); });
}
export function mildred(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, -s); bat(c); c.restore(); }
export const portrait = () => layer(168, 192, (c) => { c.scale(1.2, 1.2); c.beginPath(); c.roundRect(0, 0, 140, 160, 12); c.clip(); c.fillStyle = lin(c, 0, 0, 0, 160, '#7a3a44', '#c9803f', '#f0c27c'); c.fillRect(0, 0, 140, 160); for (let i = 0; i < 7; i++) shape(c, 'rgba(90,20,40,.22)', (q) => { q.moveTo(70, -30); q.lineTo(i * 24 - 8, 160); q.lineTo(i * 24 + 4, 160); }); curve(c, '#4a2a18', 9, (q) => { q.moveTo(-5, 11); q.lineTo(145, 7); }); for (const x of [58, 82]) curve(c, '#432c4e', 5, (q) => { q.moveTo(x, 4); q.lineTo(x, 16); }); mildred(c, 70, 104, 0.92); });
export function tile(c, x, y, w, h, n) { c.save(); c.beginPath(); c.roundRect(x, y, w, h, 9); c.clip(); c.fillStyle = lin(c, x, y, x, y + h, '#121a40', n % 2 ? '#2f4a7c' : '#4a3a78'); c.fillRect(x, y, w, h); const r = rng(n + 60); for (let i = 0; i < 26; i++) oval(c, x + r() * w, y + r() * h, 1.1, 1.1, 'rgba(230,235,255,.4)'); c.restore(); }
// The picture players can save.
export function card(signs, score, rank) {
  return layer(1080, 1080, (c) => {
    c.fillStyle = lin(c, 0, 0, 0, 1080, '#0d1436', '#33306c', '#8a5a8c'); c.fillRect(0, 0, 1080, 1080); const r = rng(77); for (let i = 0; i < 300; i++) oval(c, r() * 1080, r() * 1080, 1.6, 1.6, 'rgba(230,235,255,.35)'); curve(c, '#e4b94f', 5, (q) => q.roundRect(26, 26, 1028, 1028, 26)); c.textAlign = 'center'; c.fillStyle = '#ffe9b0'; c.font = '700 74px Georgia,serif'; c.fillText('Crooked Zodiac', 540, 122); c.fillStyle = '#e9e4f5'; c.font = '600 38px Georgia,serif'; c.fillText(`${score} points: ${rank}`, 540, 180, 960);
    signs.forEach((s, i) => { const x = i < 3 ? 62 + i * 324 : 62 + (i - 3) * 324, y = i < 3 ? 220 : 620; tile(c, x, y, 308, 290, i); mini(c, s.lines, x + 40, y + 40, 228, 210); c.fillStyle = '#fff6da'; c.font = '700 30px Georgia,serif'; const [the, ...rest] = s.name.split(' '), cut = Math.ceil(rest.length / 2); c.fillText(`${the} ${rest.slice(0, cut).join(' ')}`, x + 154, y + 326, 300); c.fillText(rest.slice(cut).join(' '), x + 154, y + 360, 300); });
    curve(c, '#4a2a18', 13, (q) => { q.moveTo(724, 634); q.lineTo(1016, 626); }); for (const x of [853, 888]) curve(c, '#432c4e', 8, (q) => { q.moveTo(x, 624); q.lineTo(x, 646); }); mildred(c, 870, 815, 1.7); c.fillStyle = '#d9d2ec'; c.font = 'italic 27px Georgia,serif'; c.fillText('"All nonsense. Yours, M."', 870, 960, 300); c.font = '600 27px Georgia,serif'; c.fillText('Invented stars, invented signs.', 540, 1032);
  });
}
