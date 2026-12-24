import { desk, sheet, flap, creases, unit } from './art.js';
import { straight, diagonal, flat, split } from './logic.js';
export function thumb(ctx, w) {
  const f = diagonal('up', 4, -1), { stay, lift } = split(flat(), f), opts = { holes: [2, 9, 7, 14, 12, 19], marks: creases([straight('x', 3, 1)]) };
  ctx.save(); ctx.scale(w / 560, w / 560); ctx.drawImage(desk(), 0, -70, 560, 560); ctx.translate(82, 10); ctx.scale(0.56, 0.56); unit(ctx);
  sheet(ctx, stay, opts); flap(ctx, lift, f, 2.35, opts); ctx.restore();
}
