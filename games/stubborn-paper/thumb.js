import { windowView, bench, W } from './art.js';
import { GOALS } from './logic.js';
export function thumb(ctx, w, h) { const moon = GOALS.find((g) => g.id === 'moon'); ctx.save(); const k = w / 660; ctx.scale(k, k); ctx.translate(-40, -84); ctx.fillStyle = '#39524e'; ctx.fillRect(0, 0, W, 700); bench(ctx, { n: 24, u: 0.55, x: 0.12, damage: 10, t: 1, folding: true }); windowView(ctx, { view: moon.m * 1.25, high: moon.m * 0.78, goals: [moon], now: null, t: 1 }); ctx.restore(); }
