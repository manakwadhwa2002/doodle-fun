import { machine, drawItem, eyes, lamp, glare, PORT } from './art.js';
import { ITEMS } from './logic.js';
export function thumb(ctx, w, h) {
  const item = ITEMS.find((x) => x.shape === 'star' && x.material === 'wood' && x.large && x.string && x.holes === 2);
  ctx.save(); ctx.scale(w / 560, w / 560); ctx.translate(-80, -2); ctx.drawImage(machine(0), 0, 0, 720, 720);
  drawItem(ctx, item, PORT.x, PORT.y, 0.68); glare(ctx); [true, true, false, true, null].forEach((v, i) => lamp(ctx, i, v)); eyes(ctx, 0.2, 0.7, 0.06, 0); ctx.restore();
}
