import { hall, lot, bidder, rail, gavel, W, H } from './art.js';
export function thumb(ctx, w, h) {
  const s = h / 392; ctx.save(); ctx.scale(s, s); ctx.translate(w / s / 2 - 300, -30); ctx.drawImage(hall(), 0, 0, W, H); lot(ctx, 'swan', ['cursed'], 1); bidder(ctx, 'colonel', 428, 1, 0, true); bidder(ctx, 'vane', 530, 0, 0, true); rail(ctx); gavel(ctx, 0.2); ctx.restore();
}
