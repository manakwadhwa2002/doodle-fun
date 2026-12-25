import { pot, potFront, medal, W, H } from './art.js';
import { get } from './logic.js';
export function thumb(ctx, w, h) { const k = Math.max(w / W, h / H); ctx.save(); ctx.translate((w - W * k) / 2, h - H * k); ctx.scale(k, k); pot(ctx, 1.4); for (const [id, x, y, s, a] of [['lincoln', 262, 150, 190, -0.2], ['fax', 462, 146, 176, 0.18], ['nero', 362, 176, 170, 0.04]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(medal(get(id)), -s / 2, -s / 2, s, s); ctx.restore(); } potFront(ctx, 1.4); ctx.restore(); }
