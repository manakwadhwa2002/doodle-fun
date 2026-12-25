import { scene, H } from './art.js';
export function thumb(ctx, _, h) { const s = h / H; ctx.save(); ctx.translate(-30 * s, 0); ctx.scale(s, s); scene(ctx, { heat: 1, t: 0, still: true, chart: [1000, 1040, 980, 1080, 940, 1120, 900, 960, 760, 820, 640] }); ctx.restore(); }
