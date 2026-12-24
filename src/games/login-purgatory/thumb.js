import { room, terminal, tube, clerk, clock, papers, DESK } from './art.js';
export function thumb(ctx, w, h) {
  const s = h / 372; ctx.save(); ctx.scale(s, s); ctx.translate(w / s / 2 - 290, 0);
  ctx.drawImage(room(), 0, 0, 720, 400); ctx.drawImage(terminal(), 30, 92, 250, 270); tube(ctx, 30, 92, 'NO', 'RULE 14', 1, true);
  clock(ctx, 232, 52, 4, 20); clerk(ctx, 385, DESK + 22, { mad: 0.6, mood: -1, look: -0.5 }); papers(ctx, 522, DESK + 34, 34); ctx.restore();
}
