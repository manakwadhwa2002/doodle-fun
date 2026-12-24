import { water, scenery, shafts, cone, bell, bubble, S } from './art.js';
import { creature } from './creatures.js';
export function thumb(ctx, w, h) {
  ctx.save(); ctx.scale(w / S, w / S); const H = h * S / w, at = (c, x, y, k) => ctx.drawImage(c, x, y, k, k * 0.81);
  ctx.drawImage(water(2), 0, 0); ctx.drawImage(scenery(2, false), 0, -150, S, 1000); ctx.drawImage(scenery(2, true), 0, -60, S, 1000);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(shafts(), 0, 0); ctx.globalAlpha = 1; const c = cone(0.5, 460, '#ffe9b0', 1); ctx.drawImage(c, 330 - c.width / 2, 205); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(327, 0, 6, 50); ctx.drawImage(bell(), 230, 30, 200, 240);
  at(creature('plum', 2).bright, 235, 310, 220); at(creature('spectacle', 2).dark, 500, 130, 190); at(creature('parasol', 0).bright, 60, 190, 150); const b = bubble(); ctx.drawImage(b, 475, 330, 90, 90); ctx.drawImage(b, 560, 285, 54, 54); ctx.drawImage(b, 120, H - 130, 60, 60);
  ctx.restore();
}
