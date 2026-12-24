import test from 'node:test'; import assert from 'node:assert/strict';
import { rng } from '../src/shared/rng.js';
import { create, step, fire, inLight, touching, depth, zoneAt, CREATURES, ZONES, SIZE, BELL_Y, SPEED, RUN, AIR, POINTS } from '../src/games/abyss-drop/logic.js';
const DT = 1 / 30;
function dive(seed, bot, run) { const s = create(seed, run), r = rng(`p${seed}`); while (!s.over) step(s, DT, bot(s, r)); return s; }
const near = (s, kinds, far) => s.things.filter((o) => kinds.includes(o.kind) && !o.gone && !o.logged && o.y - s.y > BELL_Y - 20 && o.y - s.y < far).sort((a, b) => a.y - b.y);
const idle = () => ({});
const random = (s, r) => ({ target: Math.floor(s.t) % 2 ? r.range(60, 660) : null });
// Goes for bubbles when air is low, otherwise for creatures, and steps around hazards.
function careful(s) {
  const bad = near(s, ['burr', 'ledge'], BELL_Y + 230)[0], air = near(s, ['bubble'], BELL_Y + 330)[0], c = near(s, ['creature'], 700).find((o) => !s.log.includes(o.id));
  let target = air && (s.air < 80 || !c) ? air.x : c ? c.x : air ? air.x : s.x;
  if (bad?.kind === 'ledge') target = bad.side < 0 ? Math.max(target, bad.w + 70) : Math.min(target, SIZE - bad.w - 70);
  if (bad?.kind === 'burr' && Math.abs(bad.x - target) < 100) target = bad.x + (target > bad.x || bad.x < 160 ? 120 : -120);
  return { target };
}
test('bots: careful reaches the bottom, idle and random run out of air', () => {
  const N = 150, sum = (bot) => { let score = 0, bottom = 0, log = 0; for (let i = 0; i < N; i++) { const s = dive(`d${i}`, bot); score += s.score / N; bottom += s.bottom / N; log += s.log.length / N; } return { score: Math.round(score), bottom: +bottom.toFixed(2), log: +log.toFixed(1) }; };
  const i = sum(idle), r = sum(random), c = sum(careful); console.log({ idle: i, random: r, careful: c });
  assert.ok(c.bottom > 0.9); assert.ok(i.bottom < 0.1); assert.ok(c.score > r.score * 1.4); assert.ok(c.log > 12);
});
test('eighteen distinct creatures, three in each zone', () => {
  assert.equal(new Set(CREATURES.map((c) => c.id)).size, 18); assert.equal(new Set(CREATURES.map((c) => c.note)).size, 18);
  ZONES.forEach((_, z) => assert.equal(CREATURES.filter((c) => c.zone === z).length, 3));
});
test('every full dive offers all creatures in their own zone, and is repeatable', () => {
  for (let i = 0; i < 1000; i++) {
    const s = create(`s${i}`), seen = s.things.filter((o) => o.kind === 'creature'); assert.equal(new Set(seen.map((o) => o.id)).size, 18, `seed ${i}`);
    for (const o of seen) assert.equal(zoneAt(s, o.y), o.zone);
    for (const o of s.things) if (o.kind === 'ledge') assert.ok(o.w < SIZE - 200);
  }
  assert.deepEqual(create('a'), create('a'));
});
test('air: drain, bubbles, hits once, lamp cost', () => {
  const s = create('x'); s.things = [{ kind: 'bubble', x: 360, y: BELL_Y + 10, r: 34 }, { kind: 'burr', x: 360, x0: 360, y: BELL_Y + 300, y0: BELL_Y + 300, r: 36, phase: 0, sway: 0, hit: false }];
  s.air = 50; assert.equal(step(s, DT)[0].type, 'air'); assert.ok(Math.abs(s.air - (50 + AIR.bubble - AIR.drain * DT)) < 1e-9);
  let hits = 0; for (let t = 0; t < 4; t += DT) hits += step(s, DT, { target: 360 }).filter((e) => e.type === 'hit').length; assert.equal(hits, 1);
  s.air = 40; assert.equal(fire(s), true); assert.equal(s.air, 40 - AIR.flare); assert.equal(fire(s), false); s.flare = 0; s.air = 5; assert.equal(fire(s), false);
});
test('logging: needs the beam, first sighting pays more, brighter lamp reaches further', () => {
  const s = create('x'), c = (x, y) => ({ kind: 'creature', ...CREATURES[1], x, x0: x, y, y0: y, phase: 0, dir: 1, lit: 0, logged: false });
  assert.equal(inLight(s, c(360, BELL_Y + 200)), true); assert.equal(inLight(s, c(360, BELL_Y - 100)), false); assert.equal(inLight(s, c(660, BELL_Y + 200)), false);
  assert.equal(inLight(s, c(360, BELL_Y + 450)), false); fire(s); assert.equal(inLight(s, c(360, BELL_Y + 450)), true);
  const d = create('y'); d.things = [c(360, 500), c(360, 900)]; const got = []; for (let t = 0; t < 7; t += DT) got.push(...step(d, DT).filter((e) => e.type === 'log')); assert.deepEqual(got.map((e) => e.pts), [POINTS.first, POINTS.again]);
});
test('ledges block their own side only; walls hold the bell; short dives finish', () => {
  const s = create('x'), l = { kind: 'ledge', side: -1, x: 0, w: 200, y: BELL_Y, h: 62 }; s.x = 210; assert.equal(touching(s, l), true); s.x = 260; assert.equal(touching(s, l), false); assert.equal(touching(s, { ...l, side: 1 }), false);
  const e = create('z', 10); let n = 0; while (!e.over && n++ < 9999) step(e, DT, { push: 1 }); assert.ok(e.x <= SIZE - 50); assert.ok(e.bottom && depth(e) === 1000); assert.equal(SPEED * RUN, create('q').length);
});
