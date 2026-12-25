import { counter, kettle, steam, sprite, W, H, SLOTS } from './art.js';
export function thumb(ctx, w, h) {
  const s = h / H; ctx.save(); ctx.translate(w / 2 - 440 * s, 0); ctx.scale(s, s); ctx.drawImage(counter(), 0, 0, W, H); steam(ctx, 0.8, 7); kettle(ctx, 0, 1, 0, 0);
  ctx.drawImage(sprite('calendar blue', 260), SLOTS[1].x - 58, SLOTS[1].y - 62, 116, 116); ctx.drawImage(sprite('robot teal', 260), 590, 128, 110, 110); ctx.restore();
}
