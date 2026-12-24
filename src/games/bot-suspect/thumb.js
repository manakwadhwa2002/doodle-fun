import { kiosk, machine, W, H } from './art.js';
export function thumb(ctx, w, h) {
  const s = h / 262; ctx.save(); ctx.scale(s, s); ctx.translate(w / s / 2 - 330, -14); ctx.drawImage(kiosk(), 0, 0, W, H); machine(ctx, { h: 42, stage: 3, mood: -0.7, lookX: 0.5, lookY: 0.4, busy: 0.7 }); ctx.restore();
}
