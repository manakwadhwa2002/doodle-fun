import { room, vase, vaseBack, VASE_AT, stem, tag, snail, bee } from './art.js';
export function thumb(ctx, w) {
  const b = [['rose', 'red', 1], ['daisy', 'white', 0], ['lily', 'yellow', 1], ['thistle', 'blue', 0], ['tulip', 'red', 1], ['daisy', 'yellow', 0]];
  ctx.save(); ctx.scale(w / 560, w / 560); ctx.scale(0.98, 0.98); ctx.translate(-148, 0); ctx.drawImage(room(), 0, 0, 720, 430); vaseBack(ctx);
  b.map(([kind, colour, tall], i) => stem(ctx, i, { kind, colour, tall: !!tall })).forEach((t) => tag(ctx, ...t)); const v = vase(); ctx.drawImage(v, VASE_AT.x, VASE_AT.y, 250, 170); snail(ctx, 624, 398, -1, -0.8); bee(ctx, 512, 74, 0.05); ctx.restore();
}
