import { exhibit } from './art.js';
export function thumb(ctx, w, h) { // four cases: the modem in front, others behind
  const cw = w / 2, ch = h / 2; [['popups', 0, 0], ['cursor', 1, 0], ['works', 0, 1], ['modem', 1, 1]].forEach(([id, i, j]) => { const s = Math.max(cw / 240, ch / 170), a = cw / s, b = ch / s; ctx.drawImage(exhibit(id, true), (240 - a), (170 - b) * 1.2, a * 2, b * 2, i * cw, j * ch, cw, ch); }); ctx.fillStyle = '#0d1b1d'; ctx.fillRect(cw - 3, 0, 6, h); ctx.fillRect(0, ch - 3, w, 6);
}
