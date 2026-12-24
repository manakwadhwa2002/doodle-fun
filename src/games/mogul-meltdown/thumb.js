import { scene, sun, tray, puddle, iceSprite, drawIce, drip } from './art.js';
import { sprite } from './items.js';
export function thumb(ctx, w, h) {
  const back = scene(), ice = iceSprite(0.8, back), s = h / 400;
  ctx.save(); ctx.scale(s, s); ctx.translate(w / s / 2 - 360, -72);
  ctx.drawImage(back, 0, 0); ctx.drawImage(sun(), -20, -20); tray(ctx); puddle(ctx, 0.25, ice, 0.3); drawIce(ctx, ice); drip(ctx, 262, 330, 5); drip(ctx, 398, 388, 6);
  ctx.drawImage(sprite('egg'), 108, 330, 140, 140); ctx.drawImage(sprite('penguin'), 480, 322, 150, 150);
  ctx.restore();
}
