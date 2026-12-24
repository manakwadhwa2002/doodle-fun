import { W, H, machine, windowView, lever, arrows, capsule, routeAt } from './art.js';
export function thumb(ctx, w, h) {
  ctx.save(); const k = h / H; ctx.scale(k, k); ctx.translate((w / k - W) / 2, 0); ctx.fillStyle = '#143530'; ctx.fillRect(-60, 0, W + 120, H); ctx.drawImage(machine(), 0, 0, W, H);
  windowView(ctx, 0, 'rain: trolley@95 car@210', 0.6); windowView(ctx, 1, 'kitchen: lunch@80 me@200/shock', 0.6); const p = routeAt(1, 0.3); capsule(ctx, p.x, p.y, 0.9, p.a); arrows(ctx, 1, 0); lever(ctx, 0.5); ctx.restore();
}
