import { wood, vignette } from '../../shared/art.js';
import { makeRound, clip, perfectCut, centroid } from './logic.js';
import { surface, slab } from './art.js';
export function thumb(ctx, w, h) {
  ctx.drawImage(wood(w, h, 3, '#5b7f86'), 0, 0); vignette(ctx, w, h, 0.5);
  const { pts } = makeRound('thumb', 0), [a, b] = perfectCut(pts, centroid(pts)), tex = surface('cheese', 720, 2);
  const nx = -(b.y - a.y), ny = b.x - a.x;
  ctx.save(); ctx.translate(w / 2, h / 2 - 8); ctx.scale(0.62, 0.62); ctx.translate(-360, -360);
  for (const [s, p] of [[1, clip(pts, a, b)], [-1, clip(pts, b, a)]].sort((m, n) => m[0] * ny - n[0] * ny)) { ctx.save(); ctx.translate(nx * 24 * s, ny * 24 * s); slab(ctx, p, tex, 'cheese'); ctx.restore(); }
  ctx.restore();
}
