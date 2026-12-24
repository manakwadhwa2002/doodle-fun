import { rng } from '../../shared/rng.js';
export const SIZE = 720, BELL_Y = 210, LAMP_Y = 52, SPEED = 125, RUN = 150, GLOOM = 18.75; // px per gloom, an invented unit
export const ZONES = ['Lemon Shallows', 'Kelp Parlour', 'Violet Dither', 'Quiet Stairs', 'Ember Larder', 'Glow Below'];
// Three creatures per zone. w: drawn width, move: how it travels.
export const CREATURES = [
  { id: 'sprat', name: 'Butter Sprat', zone: 0, w: 92, move: 'dart', note: 'Always travels in pairs. Has lost the other one.' },
  { id: 'parasol', name: 'Parasol Drifter', zone: 0, w: 104, move: 'bob', note: 'Opens indoors. Unlucky since birth.' },
  { id: 'clerk', name: 'Clerkfish', zone: 0, w: 112, move: 'cruise', note: 'Files itself under F.' },
  { id: 'postman', name: 'Ribbon Postman', zone: 1, w: 150, move: 'cruise', note: 'One delivery a year. It is always damp.' },
  { id: 'teapot', name: 'Teapot Snail', zone: 1, w: 104, move: 'bob', note: 'Pours when startled. Rarely hot enough.' },
  { id: 'mitten', name: 'Moss Mitten', zone: 1, w: 116, move: 'cruise', note: 'Left-handed. The right one is a myth.' },
  { id: 'plum', name: 'Lantern Plum', zone: 2, w: 96, move: 'bob', note: 'Ripens in the dark, then regrets it.' },
  { id: 'accordion', name: 'Accordion Eel', zone: 2, w: 156, move: 'cruise', note: 'Knows one tune. Does not take requests.' },
  { id: 'spectacle', name: 'Spectacle Ray', zone: 2, w: 134, move: 'cruise', note: 'Cannot find itself without itself.' },
  { id: 'cathedral', name: 'Cathedral Crab', zone: 3, w: 122, move: 'bob', note: 'Open to visitors on alternate tides.' },
  { id: 'button', name: 'Button Squid', zone: 3, w: 104, move: 'dart', note: 'Holds the sea shut at the back.' },
  { id: 'grandfather', name: 'Grandfather Cog', zone: 3, w: 124, move: 'cruise', note: 'Tells the time. Tells it off, mostly.' },
  { id: 'toaster', name: 'Toaster Clam', zone: 4, w: 106, move: 'bob', note: 'Pops up at breakfast. Nobody asked it to.' },
  { id: 'kiln', name: 'Kiln Shrimp', zone: 4, w: 112, move: 'dart', note: 'Glazed twice. Do not microwave.' },
  { id: 'gravel', name: 'Gravel Whale', zone: 4, w: 158, move: 'cruise', note: 'Entirely gravel. The whale part is a rumour.' },
  { id: 'chandelier', name: 'Chandelier Jelly', zone: 5, w: 124, move: 'bob', note: 'Installed upside down. Too polite to mention it.' },
  { id: 'moth', name: 'Moonless Moth', zone: 5, w: 126, move: 'dart', note: 'Looking for a moon. Will accept your lamp.' },
  { id: 'apology', name: 'Long Apology', zone: 5, w: 176, move: 'cruise', note: 'Still arriving. Very sorry about it.' },
];
export const AIR = { drain: 2.35, bubble: 13, hit: 14, flare: 7 }, FLARE = 2.6, LOG_TIME = 0.9, POINTS = { first: 150, again: 20 };
export const lamp = (s) => (s.flare > 0 ? { half: 0.62, reach: 470 } : { half: 0.29, reach: 370 });
export function create(seed, run = RUN) {
  const r = rng(seed), length = SPEED * run, span = length / 6, things = [], bags = ZONES.map((_, z) => { const c = CREATURES.filter((k) => k.zone === z); return [...r.shuffle(c), ...r.shuffle(c)]; });
  // Rows repeat bubble, creature, hazard, creature; hazards keep clear of the bubble before them.
  let y = 640, n = 0, lastX = SIZE / 2;
  while (y < length - 380) {
    const z = Math.min(5, Math.floor(y / span)), kind = ['bubble', 'creature', 'hazard', 'creature'][n % 4];
    if (kind === 'bubble') { lastX = Math.min(620, Math.max(100, lastX + r.pick([-1, 1]) * r.range(110, 250))); things.push({ kind, x: lastX, y, r: 34 }); if (z < 2 || r() < 0.25) things.push({ kind, x: Math.min(640, Math.max(80, lastX + r.range(-70, 70))), y: y + 95, r: 27 }); }
    if (kind === 'creature') { const c = bags[z].pop() || r.pick(CREATURES.filter((k) => k.zone === z)); const x = r.range(150, 570); things.push({ kind, ...c, x, x0: x, y, y0: y, phase: r.range(0, 6.28), dir: r.pick([-1, 1]), lit: 0, logged: false }); }
    if (kind === 'hazard') {
      if (z > 0 && r() < 0.45) { const side = lastX < SIZE / 2 ? 1 : -1, w = r.range(170, 270 + z * 14); things.push({ kind: 'ledge', side, x: side < 0 ? 0 : SIZE, w, y, h: 62, hit: false }); }
      else { const k = z < 3 ? 1 : 2; for (let i = 0; i < k; i++) { let x = r.range(90, 630); if (Math.abs(x - lastX) < 130) x = lastX < 360 ? lastX + 150 + r.range(0, 80) : lastX - 150 - r.range(0, 80); things.push({ kind: 'burr', x, x0: x, y: y + i * 70, y0: y + i * 70, r: 36, phase: r.range(0, 6.28), sway: 14 + z * 9, hit: false }); } }
    }
    y += kind === 'creature' ? r.range(170, 215) : r.range(150, 185); n++;
  }
  return { t: 0, y: 0, x: SIZE / 2, vx: 0, air: 100, flare: 0, safe: 0, length, things, log: [], score: 0, logged: 0, over: false, bottom: false };
}
// VIEW: the height on screen that decides which zone we are in.
export const VIEW = 400, zoneAt = (s, y = s.y + VIEW) => Math.min(5, Math.max(0, Math.floor(y / (s.length / 6))));
export const depth = (s) => Math.floor(Math.min(1, s.y / s.length) * 1000);
export const total = (s) => s.logged + depth(s);
export function fire(s) { if (s.over || s.flare > 0 || s.air <= AIR.flare + 1) return false; s.air -= AIR.flare; s.flare = FLARE; return true; }
export const leanOf = (s) => Math.max(-0.35, Math.min(0.35, s.vx / 900));
export function inLight(s, o) {
  const dx = o.x - s.x, dy = o.y - s.y - BELL_Y - LAMP_Y, { half, reach } = lamp(s), lean = leanOf(s);
  // A creature's edge is enough, so half its width widens the beam.
  return dy > -20 && Math.hypot(dx, dy) < reach && Math.abs(Math.atan2(dx, Math.max(dy, 1)) - lean) < half + Math.atan2(o.w * 0.3, Math.max(60, dy));
}
export function touching(s, o) {
  const by = s.y + BELL_Y;
  if (o.kind === 'ledge') { const edge = o.side < 0 ? o.w : SIZE - o.w, cy = Math.max(o.y - o.h / 2, Math.min(o.y + o.h / 2, by)); const over = o.side < 0 ? Math.max(0, s.x - edge) : Math.max(0, edge - s.x); return Math.hypot(over, by - cy) < 36; }
  return Math.hypot(o.x - s.x, o.y - by) < o.r + (o.kind === 'bubble' ? 46 : 32);
}
// target: where the player wants the bell, or null; push: -1, 0, 1 from the keyboard.
export function step(s, dt, { target = null, push = 0 } = {}) {
  const events = []; if (s.over) return events;
  s.t += dt; s.y += SPEED * dt; s.flare = Math.max(0, s.flare - dt); s.safe = Math.max(0, s.safe - dt); s.air -= AIR.drain * dt;
  const want = push ? push * 380 : target === null ? 0 : Math.max(-420, Math.min(420, (target - s.x) * 5));
  s.vx += (want - s.vx) * Math.min(1, dt * 7); s.x += s.vx * dt;
  if (s.x < 50 || s.x > SIZE - 50) { s.x = Math.max(50, Math.min(SIZE - 50, s.x)); s.vx = 0; }
  for (const o of s.things) {
    const sy = o.y - s.y; if (sy > 900 || sy < -140 || o.gone) continue;
    if (o.kind === 'burr') { o.x = o.x0 + Math.sin(s.t * 1.1 + o.phase) * o.sway; o.y = o.y0 + Math.cos(s.t * 0.9 + o.phase) * 10; }
    if (o.kind === 'creature') {
      const [a, b] = { dart: [120, 1.25], bob: [34, 0.8], cruise: [95, 0.6] }[o.move], p = s.t * b * o.dir + o.phase;
      const nx = Math.max(90, Math.min(630, o.x0 + Math.sin(p) * a)); if (Math.abs(nx - o.x) > 0.05) o.face = Math.sign(nx - o.x); o.x = nx; o.y = o.y0 + Math.sin(s.t * 1.3 + o.phase) * (o.move === 'bob' ? 22 : 9);
      if (!o.logged) {
        o.lit = inLight(s, o) ? o.lit + dt : Math.max(0, o.lit - dt * 0.5);
        if (o.lit >= LOG_TIME) { o.logged = true; const first = !s.log.includes(o.id), pts = first ? POINTS.first : POINTS.again; if (first) s.log.push(o.id); s.logged += pts; events.push({ type: 'log', o, first, pts }); }
      }
    } else if (touching(s, o)) {
      if (o.kind === 'bubble') { o.gone = true; s.air = Math.min(100, s.air + AIR.bubble * (o.r > 30 ? 1 : 0.6)); events.push({ type: 'air', o }); }
      else if (!o.hit && !s.safe) { o.hit = true; s.safe = 1.2; s.air -= AIR.hit; if (o.kind === 'burr') s.vx = Math.sign(s.x - o.x || 1) * 320; else s.vx = -o.side * 420; events.push({ type: 'hit', o }); }
    }
  }
  if (s.air <= 0) { s.air = 0; s.over = true; } else if (s.y >= s.length) { s.over = s.bottom = true; }
  s.score = total(s); if (s.over) events.push({ type: 'end' });
  return events;
}
