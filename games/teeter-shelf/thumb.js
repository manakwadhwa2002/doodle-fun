import { ITEMS, SIZE, land } from './logic.js';
import { drawItem } from './items.js';
import { backdrop, shelfSprite, shelf, needle, onShelf, contact } from './art.js';
export function thumb(ctx, w, h) {
  const items = [], lean = 7;
  for (const [type, u] of [['anvil', 215], ['teapot', 88], ['pumpkin', -20], ['case', -160], ['duck', -190], ['cactus', -125], ['cake', 215]]) items.push(land(items, ITEMS.find((i) => i.type === type), u));
  const k = w / 660; ctx.save(); ctx.scale(k, k); ctx.translate(-30, h / k - 690);
  ctx.drawImage(backdrop(), 0, 0, SIZE, SIZE); needle(ctx, lean); shelf(ctx, shelfSprite(), lean);
  onShelf(ctx, lean); for (const it of items) { ctx.save(); ctx.translate(it.u, -it.y); if (!it.y) contact(ctx, it.w); drawItem(ctx, it); ctx.restore(); }
  ctx.restore();
}
