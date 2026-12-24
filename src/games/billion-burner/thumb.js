import { room, money, note, accountant, desk } from './art.js';
import { sprite } from './items.js';
export function thumb(ctx, w, h) {
  const s = h / 220; ctx.save(); ctx.scale(s, s); ctx.translate(w / s - 720, 0); // the accountant's end of the room
  ctx.drawImage(room(), 0, 0, 720, 220); money(ctx, 6.4e10); accountant(ctx, -0.8, 0, 0, 0); ctx.drawImage(desk, 570, 164, 150, 60);
  for (const [a, b, t, k] of [[470, 60, 0.4, 1.5], [520, 105, 2.2, 1.2], [600, 120, 1.1, 1.4], [540, 34, 3.1, 1.1], [490, 128, 5, 1.2]]) note(ctx, a, b, t, k);
  ctx.drawImage(sprite('jet'), 432, 4, 84, 84); ctx.restore();
}
