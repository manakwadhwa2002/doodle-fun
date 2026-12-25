import { hall, monarch, frame } from './art.js';
export function thumb(ctx, w, h) { ctx.save(); const k = w / 660; ctx.scale(k, k); ctx.translate(-30, -20); ctx.drawImage(hall(), 0, 0); frame(ctx, 76, 90, 170, 'golf'); frame(ctx, 474, 90, 170, 'earth'); monarch(ctx, 360, 470, 1, 0.8, 1.08); ctx.restore(); }
