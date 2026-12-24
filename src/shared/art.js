// Shared drawing helpers. Light always comes from the top-left.
import './compat.js';
import { rng } from './rng.js';

export function layer(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  draw(c.getContext('2d'), c.width, c.height);
  return c;
}
export function shade(color, amt) { // '#rrggbb' or 'rgb(r,g,b)'; amt -1..1
  const [r, g, b] = color[0] === '#' ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) : color.match(/[\d.]+/g).map(Number);
  const f = (v) => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
export function grain(ctx, w, h, seed, strength = 14) {
  const r = rng(seed), img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const n = (r() - 0.5) * strength;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}
export function wood(w, h, seed = 1, base = '#8a5a34') {
  return layer(w, h, (ctx) => {
    const r = rng(seed);
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const kx = r.range(0.2, 0.8) * w, ky = r.range(0.25, 0.75) * h, ks = h * 0.09;
    const lines = Math.round(h / 5);
    for (let i = -4; i < lines + 4; i++) {
      const y0 = (i / lines) * h + r.range(-2, 2);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const dy = y0 - ky, g = Math.exp(-(((x - kx) / (ks * 2.6)) ** 2));
        const y = y0 + Math.sin(x * 0.006 + i * 0.11) * 5 + Math.sign(dy || 1) * g * ks * Math.exp(-Math.abs(dy) / (ks * 2.2));
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = r() < 0.5 ? shade(base, -r.range(0.1, 0.42)) : shade(base, r.range(0.03, 0.18));
      ctx.globalAlpha = r.range(0.2, 0.6); ctx.lineWidth = r.range(0.6, 3); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    grain(ctx, ctx.canvas.width, ctx.canvas.height, seed + 7, 16);
  });
}
export function vignette(ctx, w, h, a = 0.45) {
  let g = ctx.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.3, h * 0.2, w * 0.9);
  g.addColorStop(0, 'rgba(255,240,210,.22)'); g.addColorStop(1, 'rgba(255,240,210,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  g = ctx.createRadialGradient(w / 2, h / 2, w * 0.35, w / 2, h / 2, w * 0.8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
export function sphere(ctx, x, y, r, hex) {
  ctx.save();
  const sx = x + r * 0.32, sy = y + r * 0.45, sh = ctx.createRadialGradient(sx, sy, r * 0.5, sx, sy, r * 1.15);
  sh.addColorStop(0, 'rgba(0,0,0,.42)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(sx, sy, r * 1.15, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r);
  g.addColorStop(0, shade(hex, 0.6)); g.addColorStop(0.35, hex); g.addColorStop(0.85, shade(hex, -0.45)); g.addColorStop(1, shade(hex, -0.25));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 0.46, r * 0.2, r * 0.11, -0.7, 0, 7); ctx.fill();
  ctx.restore();
}
