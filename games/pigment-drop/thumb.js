import { table, card, paint, wells, drop } from './art.js';
import { PIGMENTS, mix } from './logic.js';
export function thumb(ctx, w, h) {
  const recipe = [0, 1, 0, 0, 1, 0], target = mix([1, 2, 0, 0, 2, 0]), c = (p) => PIGMENTS[p].rgb;
  ctx.save(); ctx.scale(h / 540, h / 540); ctx.translate(-12, 0);
  ctx.fillStyle = '#7d8b84'; ctx.fillRect(0, 0, 800, 540); ctx.drawImage(table(), 0, 0); ctx.drawImage(card(target, 2), 0, 0);
  paint(ctx, mix(recipe), 0.86, 0, { rgb: c(0), k: 0.42 }); wells(ctx, [c(1), c(4), c(0), c(2), c(3)]); drop(ctx, c(0), 0.55); ctx.restore();
}
