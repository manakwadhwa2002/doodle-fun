import { rng } from '../../shared/rng.js';
export const SIZE = 720, REACH = 300, LIMIT = 16, KEEP = 6, TOP = 290, DT = 1 / 120;
const SPRING = 4.6, DAMP = 0.3, TRICK = 0.3;
// Width and height are the space an object takes on the shelf. `odd` is its rarer, misleading version.
export const ITEMS = [
  { type: 'anvil', name: 'Anvil', kg: 9, odd: ['Hollow anvil', 1], w: 108, h: 62 },
  { type: 'feather', name: 'Feather', kg: 1, odd: ['Lead feather', 8], w: 104, h: 34 },
  { type: 'teapot', name: 'Teapot', kg: 3, odd: ['Teapot full of coins', 7], w: 104, h: 74 },
  { type: 'cactus', name: 'Cactus', kg: 4, odd: ['Inflatable cactus', 1], w: 62, h: 104 },
  { type: 'boot', name: 'Boot', kg: 2, odd: ['Concrete boot', 8], w: 88, h: 88 },
  { type: 'pumpkin', name: 'Pumpkin', kg: 5, odd: ['Paper pumpkin', 1], w: 96, h: 80 },
  { type: 'case', name: 'Trombone case', kg: 6, odd: ['Empty trombone case', 2], w: 150, h: 54 },
  { type: 'bowl', name: 'Goldfish bowl', kg: 5, odd: ['Lazy goldfish bowl', 3], w: 88, h: 80 },
  { type: 'duck', name: 'Rubber duck', kg: 1, odd: ['Solid gold duck', 9], w: 82, h: 74 },
  { type: 'cake', name: 'Cake', kg: 3, odd: ['Cast-iron cake', 8], w: 92, h: 66 },
];
// An endless line of objects: each kind turns up once per ten, and the first one is always honest.
export function makeQueue(seed) {
  const r = rng(seed); let bag = [], last = null, n = 0;
  return () => {
    if (!bag.length) { do bag = r.shuffle(ITEMS); while (bag.at(-1) === last); }
    const it = last = bag.pop(), odd = r() < TRICK && n > 0; n++;
    return { ...it, usual: it.kg, label: it.name, trick: odd, name: odd ? it.odd[0] : it.name, kg: odd ? it.odd[1] : it.kg };
  };
}
const touch = (a, b) => Math.abs(a.u - b.u) < (a.w + b.w) / 2 - 8;
// Height an object rests at, given everything placed before it.
export const restY = (placed, it) => placed.reduce((y, p) => (touch(p, it) ? Math.max(y, p.y + p.h) : y), 0);
const inside = (it, u) => Math.max(-REACH + it.w / 2, Math.min(REACH - it.w / 2, u));
// Where an object dropped at `u` ends up. If its middle has nothing under it, it slips off to the side it leans towards.
export function land(placed, it, u) {
  let me = { ...it, u: inside(it, u) };
  for (let k = 0; k < 4; k++) {
    me.y = restY(placed, me);
    if (me.y === 0) return me;
    const under = placed.filter((p) => touch(p, me) && p.y + p.h > me.y - 12);
    const left = under.some((p) => p.u - p.w / 2 <= me.u + 4), right = under.some((p) => p.u + p.w / 2 >= me.u - 4);
    if (left && right) return me;
    const p = under[0], side = me.u < p.u ? -1 : 1, to = p.u + side * ((p.w + me.w) / 2 - 8);
    if (inside(me, to) !== to) return me; // no shelf left on that side, so it stays leaning
    me = { ...me, u: to };
  }
  me.y = restY(placed, me);
  return me;
}
export const fits = (spot) => spot.y + spot.h <= TOP;
export const torque = (items) => items.reduce((s, i) => s + i.kg * i.u / 100, 0);
// Degrees of lean for each unit of torque. The pivot loosens every eight objects, up to a fixed end.
export const looseness = (held) => 0.62 + 0.09 * Math.min(8, Math.floor(held / 8));
// A damped spring pulls the shelf towards the lean its load asks for. One fixed step.
export function step(s, target) {
  const a = SPRING * SPRING * (target - s.lean) - 2 * DAMP * SPRING * s.speed;
  s.speed += a * DT; s.lean += s.speed * DT;
}
export const knock = (it) => it.kg * it.u / 100 * 0.35; // extra push from the landing itself
// The furthest the shelf leans while it settles. Used to check fairness.
export function peak(s, target, seconds = 1.4) {
  const c = { ...s }; let far = 0;
  for (let i = 0; i < seconds / DT; i++) { step(c, target); if (Math.abs(c.lean) > Math.abs(far)) far = c.lean; }
  return { far: Math.abs(far), end: c };
}
// One whole turn without drawing: land, settle, then the oldest object leaves if the shelf is full.
export function turn(state, it, u) {
  const spot = land(state.items, it, u), items = [...state.items, spot], loose = looseness(state.held);
  let p = peak({ lean: state.lean, speed: state.speed + knock(spot) }, torque(items) * loose);
  if (p.far > LIMIT) return { ...state, fell: true };
  if (items.length <= KEEP) return { items, held: state.held + 1, ...p.end };
  const rest = restack(items.slice(1).map((o) => ({ ...o })));
  p = peak(p.end, torque(rest) * loose);
  return p.far > LIMIT ? { ...state, fell: true } : { items: rest, held: state.held + 1, ...p.end };
}
// After something leaves, the rest drop, and anything left without support slips down beside its neighbour.
export function restack(items) { items.forEach((it, i) => { const { u, y } = land(items.slice(0, i), it, it.u); it.u = u; it.y = y; }); return items; }
