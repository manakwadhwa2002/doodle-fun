import { bench, front, rear, boss, tag, heat, W, H } from './art.js';
export function thumb(ctx, w, h) {
  const s = Math.max(w / 560, h / 390), p = { body: 1, battery: 3, screen: 1, cams: 3, brain: 3, extra: 0, price: 3 }; ctx.save(); ctx.translate(w / 2 - 378 * s, h / 2 - 190 * s); ctx.scale(s, s); ctx.drawImage(bench(), 0, 0, W, H); boss(ctx, 584, 236, 1.2, 1, 1); heat(ctx, 210, 190, 7, 1); front(ctx, 208, 198, 1.12, p, 1); rear(ctx, 372, 198, 1.12, p, 1); tag(ctx, 214, 338, '£1,499'); ctx.restore();
}
