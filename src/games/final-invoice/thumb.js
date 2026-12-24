import { hall, counter, clerk, arms, mug } from './art.js';
export function thumb(ctx, w, h) {
  ctx.save(); const k = w / 460; ctx.scale(k, k); ctx.translate(-150, 0); ctx.drawImage(hall(), 0, 0, 720, 300); clerk(ctx, { t: 1, mood: -0.6, up: 0.4 }); ctx.drawImage(counter(), 0, 0, 720, 300); arms(ctx, { t: 1 }); mug(ctx, 1, false);
  const y = 290, b = h / k; ctx.fillStyle = '#f7efdc'; ctx.fillRect(150, y, 460, b - y); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(150, y, 460, 6);
  ctx.font = '700 17px ui-monospace,Menlo,monospace'; ctx.fillStyle = '#33291c'; [['Meetings', '2,277'], ['Chargers lost', '638']].forEach(([a, n], i) => { ctx.textAlign = 'left'; ctx.fillText(a, 192, y + 27 + i * 24); ctx.textAlign = 'right'; ctx.fillText(n, 568, y + 27 + i * 24); });
  ctx.restore();
}
