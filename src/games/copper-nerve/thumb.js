import { makeWire, makeRing } from './logic.js';
import { panel, rod, ringAngle, ringShadow, ringBack, ringFront, handle, sparks, flash, contactPoint } from './art.js';
import { rng } from '../../shared/rng.js';
export function thumb(ctx, w, h) {
  const wire = makeWire('thumb', 1), ring = { ...makeRing(wire), i: 300 }, p = wire.points[300], R = wire.ring, k = w / 560, r = rng(4);
  ring.side = wire.clear; const a = ringAngle(ring, wire); ring.x = p.x - Math.sin(a) * ring.side; ring.y = p.y + Math.cos(a) * ring.side;
  ctx.save(); ctx.scale(k, k); ctx.translate(280 - Math.max(280, Math.min(440, ring.x)), 200 - Math.max(270, Math.min(500, ring.y)));
  ctx.drawImage(panel(wire), 0, 0, 720, 720); ringShadow(ctx, ring, a, R); ringBack(ctx, ring, a, R); ctx.drawImage(rod(wire), 0, 0, 720, 720); ringFront(ctx, ring, a, R); handle(ctx, ring, a, R);
  const c = contactPoint(ring, wire); flash(ctx, c.x, c.y, 1);
  sparks(ctx, Array.from({ length: 22 }, () => { const t = r.range(0, 6.283), d = r.range(20, 85); return { x: c.x + Math.cos(t) * d, y: c.y + Math.sin(t) * d, vx: Math.cos(t) * 420, vy: Math.sin(t) * 420, age: r.range(0, 0.5), life: 1 }; }));
  ctx.restore();
}
