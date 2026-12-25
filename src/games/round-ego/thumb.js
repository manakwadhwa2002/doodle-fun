import { studio, critic, ink, W, H } from './art.js';
export function thumb(ctx, w, h) {
  ctx.drawImage(studio(), 0, 0, W, H, 0, 0, w, w); const p = Array.from({ length: 90 }, (_, i) => { const a = i / 86 * 6.283 - 1.2, r = 1 + 0.05 * Math.sin(a * 3) + 0.03 * Math.sin(a * 5); return [w * 0.3 + Math.cos(a) * r * h * 0.26, h * 0.46 + Math.sin(a) * r * h * 0.26]; }); ink(ctx, p, 11);
  ctx.save(); ctx.translate(w * 0.47, h * 0.3); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetX = 8; ctx.shadowOffsetY = 10; const s = h * 0.62 / 300; ctx.fillStyle = '#c08d30'; ctx.fillRect(-10, -10, 300 * s + 20, 300 * s + 20); ctx.shadowColor = 'transparent'; ctx.beginPath(); ctx.rect(0, 0, 300 * s, 300 * s); ctx.clip(); ctx.scale(s, s); critic(ctx, { ego: 0.5, mood: -0.4, look: -1 }); ctx.restore();
}
