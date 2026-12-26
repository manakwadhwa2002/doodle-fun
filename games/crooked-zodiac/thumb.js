import { backdrop, stars, threads, mildred } from './art.js';
import { W, H } from './logic.js';
export function thumb(ctx, w, h) {
  const p = [[120, 330], [210, 210], [300, 120], [420, 170], [380, 300], [250, 350], [180, 450], [330, 450], [470, 420], [90, 120], [560, 380]], sky = { stars: p.map(([x, y], i) => ({ x, y, size: i === 2 ? 1.7 : 1 })), bright: 2, red: 8 }, lines = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [5, 6], [4, 7], [4, 8]], s = Math.max(w / 640, h / 480);
  ctx.save(); ctx.translate(w / 2 - 360 * s, h / 2 - 290 * s); ctx.scale(s, s); ctx.drawImage(backdrop(2), 0, 0, W, H); threads(ctx, sky, lines, true); stars(ctx, sky, new Set(lines.flat()), 0); ctx.lineCap = 'round'; ctx.strokeStyle = '#3a2220'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(740, 78); ctx.quadraticCurveTo(620, 100, 480, 76); ctx.stroke(); mildred(ctx, 584, 236, 1.42); ctx.restore();
}
