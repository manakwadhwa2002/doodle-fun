// Stand-in players for the climb. Each returns the input for one step.
import { STOPS, REPAIRS, GREEN, ZONE } from '../../src/games/orbit-overtime/logic.js';
export function careful(s, { fast = false, skip = false } = {}) {
  const k = s.task;
  if (k) {
    if (k.kind === 'swing') return { tap: !k.cool && Math.abs(k.mark - k.zone) < ZONE * 0.6 };
    if (k.kind === 'press') return { hold: k.gauge < (GREEN[0] + GREEN[1]) / 2 };
    return { at: k.aim };
  }
  if (s.mode === 'walk') {
    const g = REPAIRS[s.repairs], dx = g.x - s.x, dy = g.y - s.wy, want = 70, d = Math.hypot(dx, dy) || 1, ex = dx / d * want - s.vx, ey = dy / d * want - s.vy;
    return { tx: Math.abs(ex) > 12 ? Math.sign(ex) : 0, ty: Math.abs(ey) > 12 ? Math.sign(ey) : 0 };
  }
  if (s.near >= 0 && !skip) return { tap: true };
  if (s.near >= 0) return { move: s.held || s.wait ? 0 : 1, fast };
  return { move: 1, fast };
}
export const clumsy = (r) => (s) => {
  if (s.task) return { tap: r() < 0.03, hold: Math.floor(s.t * 1.1) % 2 === 0, move: Math.sign(Math.sin(s.t * 2)) };
  if (s.mode === 'walk') return { tx: Math.sin(s.t * 1.3), ty: Math.cos(s.t * 0.9) };
  return careful(s);
};
export const total = STOPS.length;
