import { room, sketch, suspect, sign, W, H } from './art.js';
export function thumb(ctx, w, h) {
  const s = Math.max(w / W, h / H); ctx.save(); ctx.translate((w - W * s) / 2, (h - H * s) / 2); ctx.scale(s, s); ctx.drawImage(room(), 0, 0, W, H); sketch(ctx, { hat: 1, eyes: 3, lip: 2, coat: 0, held: 3, tall: 3 }, 1); suspect(ctx, { hat: 4, eyes: 2, lip: 3, coat: 3, held: 0, tall: 2 }, 1); sign(ctx, 'NOT HIM'); ctx.restore();
}
