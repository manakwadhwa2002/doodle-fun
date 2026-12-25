import { scene, ladder, climber, LADDER, CY } from './art.js';
import { thing } from './things.js';
import { yOf } from './logic.js';
export function thumb(ctx, w, h) {
  ctx.save(); const k = w / 620; ctx.scale(k, k); ctx.translate(-40, -150); const y = yOf(20) + 330; scene(ctx, y, 20.77, 2); ladder(ctx, y); ctx.drawImage(thing('station'), 285, 140, 370, 370); climber(ctx, LADDER, CY - 40, 1.1); ctx.restore();
}
