import { scene, comet, glow, H } from './art.js';
import { JOBS } from './jobs.js';
import { impact } from './logic.js';
export function thumb(ctx, w, h) {
  const job = JOBS[8], s = h / H, d = { size: 60, matter: 'stone', speed: 40, angle: 42, aim: 1960 }, c = impact(job, { ...d, size: 9, angle: 60, aim: 780 }); ctx.save(); ctx.translate(w / 2 - 330 * s, 0); ctx.scale(s, s);
  scene(ctx, { job, crater: c, grow: 1, heat: 0.6 }); glow(ctx, 330, 130, 190, '255,190,110', 0.35); comet(ctx, 330, 130, d, 0, true, 2.3); ctx.restore();
}
