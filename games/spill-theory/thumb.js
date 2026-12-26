import { room, front, painter, W, H } from './art.js';
import { rng } from '../../shared/rng.js';
import { create, ID, GW, GH } from './logic.js';
export function thumb(ctx, w, h) { // a still life, placed by hand
  const s = create(4); let r = 7; for (let i = 0; i < s.m.length; i++) { r = (r * 1103515245 + 12345) & 0x7fffffff; s.tint[i] = r >> 16; }
  const q = rng(8), set = (x, y, k) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < GW && y < GH) { const i = y * GW + x; s.count[s.m[i]]--; s.m[i] = ID[k]; s.count[ID[k]]++; } };
  for (let x = 0; x < GW; x++) { const dune = 76 - 26 * Math.exp(-(((x - 26) / 20) ** 2)) - 3 * Math.sin(x * 0.12); for (let y = 0; y < GH; y++) { if (y > dune) set(x, y, 'sand'); else if (y > 62) set(x, y, 'water'); else if (y > 56 && x > 40) set(x, y, 'oil'); } }
  for (let x = 66; x < 104; x++) for (let y = 53; y < 57; y++) if (y > 56 - 4 * Math.sin((x - 66) / 38 * Math.PI) * (0.5 + q()) && q() < 0.9) set(x, y, 'fire'); for (let i = 0; i < 90; i++) { const y = q.range(3, 30); set(84 + (30 - y) * 0.5 + q.range(-1, 1) * (4 + (30 - y) * 0.5), y, 'smoke'); }; for (const [x, y0] of [[20, 50], [27, 49], [33, 52]]) { for (let y = y0; y > y0 - 26 + (x % 7); y--) { set(x + Math.sin(y * 0.4 + x) * 1.6, y, 'plant'); if (y % 5 === 0) { set(x + 2, y, 'plant'); set(x + 3, y - 1, 'plant'); } } const t = y0 - 27 + (x % 7); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + a, t + b, 'flower'); }
  for (let i = 0; i < 75; i++) { const y = q.range(0, 55); set(56 + q.range(-1, 1) * (2.5 + y * 0.09), y, 'memos'); } for (let i = 0; i < 26; i++) set(56 + q.range(-1, 1) * 9, 55 + q.int(0, 1), 'memos'); const p = painter(), k = Math.max(w / W, h / H); ctx.save(); ctx.scale(k, k); room(ctx); for (let i = 0; i < 60; i++) p.update(s, 0.05, 1, true, !i); p.draw(ctx); front(ctx); ctx.restore();
}
