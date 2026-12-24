import { makeRound, TRAY } from './logic.js';
import { tray, sprites, crowd, lid } from './art.js';
export function thumb(ctx, w, h) {
  const kind = 'ladybird', set = sprites(kind), items = makeRound('thumb', 1).items;
  ctx.save(); ctx.scale(w / 560, w / 560); ctx.translate(-62, -18); ctx.scale(0.95, 0.95);
  ctx.drawImage(tray(kind), 0, 0); crowd(ctx, items.map((o) => ({ ...o, r: o.r * 1.12 })), set);
  ctx.beginPath(); ctx.roundRect(TRAY.x - 8, TRAY.y - 8, TRAY.w + 16, TRAY.h + 16, 18); ctx.clip();
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 24; ctx.drawImage(lid(), TRAY.x + 400, TRAY.y - 8);
  ctx.restore();
}
