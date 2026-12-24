import { scene, live, envelope } from './art.js';
import { UPGRADES } from './logic.js';
export function thumb(ctx, w, h) {
  const owned = UPGRADES.filter((u) => u.stage < 5 || u.id === 'server').map((u) => u.id), s = h / 400; ctx.save(); ctx.scale(s, s); ctx.translate(w / s / 2 - 410, -10);
  ctx.drawImage(scene(5, owned, 5), 0, 0, 720, 460); live(ctx, { st: 5, owned, load: 5, t: 0.6, calm: false, unread: 99, scroll: 0, badge: '9.9m' });
  for (const [a, b, k, t] of [[250, 60, 1.6, -0.4], [330, 40, 1.2, 0.3], [560, 80, 1.5, 0.5], [300, 100, 1.1, 0.7], [610, 40, 1.2, -0.3]]) envelope(ctx, a, b, k, t); ctx.restore();
}
