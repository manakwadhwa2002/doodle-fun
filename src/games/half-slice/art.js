import { layer, shade, grain, wood } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const LOOK = {
  cheese: { c: '#f0b73a', side: '#b9791a' }, soap: { c: '#e88f9b', side: '#a9525f' }, walnut: { c: '#8b5631', side: '#4a2a14' },
  jelly: { c: '#3fae6a', side: '#1c6b3d' }, marble: { c: '#e3e1dc', side: '#97938b' },
};
export function path(ctx, p) { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); }
// Surface texture, drawn once per slab.
export function surface(kind, S, seed) {
  const { c } = LOOK[kind], r = rng(seed);
  if (kind === 'walnut') return wood(S, S, 11, c);
  return layer(S, S, (x) => {
    x.fillStyle = c; x.fillRect(0, 0, S, S);
    if (kind === 'cheese') for (let i = 0; i < 34; i++) {
      const px = r.range(0, S), py = r.range(0, S), R = r.range(7, 34), g = x.createRadialGradient(px + R * 0.3, py + R * 0.35, 0, px, py, R);
      g.addColorStop(0, '#dc9c26'); g.addColorStop(0.75, '#b9771a'); g.addColorStop(1, '#8f5710');
      x.fillStyle = g; x.beginPath(); x.ellipse(px, py, R, R * r.range(0.8, 1), r.range(0, 3), 0, 7); x.fill();
      x.strokeStyle = '#ffe08c99'; x.lineWidth = 2; x.beginPath(); x.arc(px, py, R, 0.2, 2); x.stroke();
    }
    if (kind === 'marble' || kind === 'soap') for (let i = 0; i < 26; i++) {
      let px = r.range(-50, S), py = r.range(0, S); x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 14; k++) { px += r.range(15, 60); py += r.range(-36, 40); x.lineTo(px, py); }
      x.strokeStyle = kind === 'marble' ? '#5b6068' : '#fff'; x.globalAlpha = r.range(0.08, 0.4); x.lineWidth = r.range(0.8, kind === 'soap' ? 14 : 5); x.lineJoin = 'round'; x.stroke(); x.globalAlpha = 1;
    }
    if (kind === 'jelly') for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(220,255,225,${r.range(0.1, 0.35)})`; x.beginPath(); x.arc(r.range(0, S), r.range(0, S), r.range(1.5, 6), 0, 7); x.fill();
    }
    grain(x, S, S, 5, kind === 'jelly' ? 5 : 13);
  });
}
// A thick slab: soft shadow, extruded side, textured top, bevel and sheen.
export function slab(ctx, p, tex, kind) {
  const { side } = LOOK[kind], D = 26;
  ctx.save();
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetX = 20; ctx.shadowOffsetY = 44; path(ctx, p); ctx.fillStyle = side; ctx.fill(); ctx.restore();
  for (let d = D; d > 0; d -= 2) { ctx.save(); ctx.translate(d * 0.35, d); path(ctx, p); ctx.fillStyle = shade(side, -0.4 * d / D); ctx.fill(); ctx.restore(); }
  path(ctx, p); ctx.clip();
  ctx.drawImage(tex, 0, 0, 720, 720);
  const g = ctx.createLinearGradient(120, 90, 600, 640);
  g.addColorStop(0, 'rgba(255,255,255,.38)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.34)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 720, 720);
  ctx.lineJoin = 'round';
  // Soft bevel from stacked thin strokes: canvas blur filters are missing in some Safari versions.
  for (let k = 0; k < 5; k++) {
    ctx.save(); ctx.translate(k * 0.9, k * 1.1); path(ctx, p); ctx.strokeStyle = 'rgba(255,255,255,.17)'; ctx.lineWidth = 3 + k * 1.6; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(-k * 1.1, -k * 1.4); path(ctx, p); ctx.strokeStyle = 'rgba(0,0,0,.09)'; ctx.lineWidth = 3 + k * 2; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
export function pinHead(ctx, { x, y }) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 8;
  const g = ctx.createRadialGradient(x - 5, y - 6, 1, x, y, 16);
  g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#eec060'); g.addColorStop(1, '#7d5010');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill(); ctx.restore();
}
