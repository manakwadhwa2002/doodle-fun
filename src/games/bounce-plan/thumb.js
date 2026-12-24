import { makeTable, roll } from './logic.js';
import { tableLayer, bellSprite, bellShadow, bell, ball, trail } from './art.js';
export function thumb(ctx, w, h) {
  const t = makeTable('thumb', 1), s = roll(t, t.answer, true), n = s.rung.at(-1).n - 9, sprite = bellSprite(), k = w / 720;
  ctx.save(); ctx.scale(k, k); ctx.translate(0, Math.min(0, (h / k - 720) * 0.5));
  ctx.drawImage(tableLayer(t), 0, 0, 720, 720);
  t.bells.forEach((b) => bellShadow(ctx, b));
  trail(ctx, s.path, n, 'rgba(255,240,215,.6)', 5, [14, 13]);
  ball(ctx, s.path[n].x, s.path[n].y);
  t.bells.forEach((b, i) => bell(ctx, sprite, b, i === s.rung.at(-1).i ? null : 9));
  ctx.restore();
}
