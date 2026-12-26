import { scene, W, H } from './art.js';
export function thumb(ctx, w, h) { const s = Math.max(w / W, h / H); ctx.save(); ctx.scale(s, s); ctx.translate(-Math.min(205, W - w / s), 0); scene(ctx, 9.845, 0); ctx.restore(); }
