import test from 'node:test';
import assert from 'node:assert/strict';
import { JOBS, KINDS, MATTER, GRIPES } from '../src/games/comet-complaint/jobs.js';
import { crater, impact, sizeAt, goals, solved, bias, paperwork, kettles, create, launch, advance, total, pack, unpack, LIMITS } from '../src/games/comet-complaint/logic.js';
import { rng } from '../src/shared/rng.js';
const near = (a, b, tol) => assert.ok(Math.abs(a / b - 1) <= tol, `${a} is not within ${tol * 100}% of ${b}`);

test('crater widths match the worked examples in the source paper (table 6)', () => {
  near(crater({ size: 1750, density: 2700, speed: 20, angle: 45, rock: 2750 }).width, 23700, 0.01);
  near(crater({ size: 18000, density: 2700, speed: 20, angle: 45, rock: 2750 }).width, 186000, 0.01);
  near(crater({ size: 40, density: 8000, speed: 10, angle: 45, rock: 2500 }).width, 1200, 0.05); // the paper halves this one's speed in the air
});
test('impact energy matches the same table', () => { near(crater({ size: 1750, density: 2700, speed: 20, angle: 45 }).energy, 1.5e21, 0.03); near(crater({ size: 18000, density: 2700, speed: 20, angle: 45 }).energy, 1.65e24, 0.03); near(crater({ size: 40, density: 8000, speed: 10, angle: 45 }).energy, 1.3e16, 0.05); });
test('simple craters are about a fifth as deep as wide, and simple meets complex near 3.2 km', () => {
  const c = crater({ size: 40, density: 3000, speed: 20, angle: 60 }); near(c.depth / c.width, 0.21, 0.03); let last = 0, jump = 0; for (let s = 5; s < 400; s += 0.5) { const q = crater({ size: s, density: 3000, speed: 30, angle: 60 }); assert.ok(q.width >= last); if (q.complex && !jump) { jump = q.width / last; near(q.width, 3200, 0.06); } last = q.width; } assert.ok(jump >= 1 && jump < 1.03);
});
test('bigger, denser, faster and steeper all dig wider', () => { const b = { size: 50, density: 1000, speed: 30, angle: 45 }, w = crater(b).width; for (const more of [{ size: 60 }, { density: 3000 }, { speed: 40 }, { angle: 80 }]) assert.ok(crater({ ...b, ...more }).width > w); });
test('a low comet hits what stands in its way; a steep one passes over', () => { const j = JOBS[5], d = { size: 5, matter: 'snow', speed: 11, aim: 1600 }; assert.equal(impact(j, { ...d, angle: 30 }).x, 1300); assert.equal(impact(j, { ...d, angle: 70 }).x, 1600); assert.equal(impact(j, { ...d, angle: 90 }).blocker, -1); });
test('the bill adds full cost inside the rim, a quarter within twice the radius, and digging', () => {
  const j = JOBS[2], r = impact(j, { size: 12, matter: 'stone', speed: 20, angle: 60, aim: 2300 }); let sum = 1.5 * (r.width / 1000) ** 2; j.things.forEach((t, i) => { const d = Math.abs(t.x - 2300) / (r.width / 2); assert.equal(r.state[i], d <= 1 ? 2 : d <= 2 ? 1 : 0); sum += KINDS[t.kind][1] * [0, 0.25, 1][r.state[i]]; }); assert.ok(Math.abs(r.bill - sum) < 0.06);
});
const roll = (j, r) => ({ size: sizeAt(r()), matter: j.only || r.pick(Object.keys(MATTER)), speed: j.speed || r.int(...LIMITS.speed), angle: r.int(...LIMITS.angle), aim: r() * j.span });
test('every job can be done, but not by accident', () => {
  JOBS.forEach((j, n) => { const r = rng(`job${n}`); let ok = 0; for (let i = 0; i < 40000; i++) if (solved(j, impact(j, roll(j, r)))) ok++; console.log(`${j.place}: ${(ok / 400).toFixed(2)}% of random comets`); assert.ok(ok > 40 && ok < 14000, `${j.place} ${ok}`); });
});
test('things stand in order, inside the scene, and goals name real ones', () => { for (const j of JOBS) { j.things.forEach((t, i) => { assert.ok(KINDS[t.kind] && t.x > 0 && t.x < j.span && (!i || (t.x - j.things[i - 1].x) / j.span >= 0.075), `${j.place} ${t.kind}`); }); for (const i of [...(j.goal.hit || []), ...(j.goal.spare || [])]) assert.ok(j.things[i]); assert.ok(j.ask.length <= 62 && goals(j).every((g) => !g.ok && g.text.length < 60), j.place); } });
test('the forecast is always wrong, always by the same amount within a job', () => { for (let s = 0; s < 200; s++) for (let j = 0; j < JOBS.length; j++) { const b = bias(s, j); assert.equal(b, bias(s, j)); assert.ok(Math.abs(b - 1) >= 0.12 && b > 0.67 && b < 1.43); } });
test('paperwork: one officer line and two different complaints for any impact', () => { const r = rng('paper'); for (let i = 0; i < 2000; i++) { const j = r.pick(JOBS), p = paperwork(j, impact(j, roll(j, r)), r() < 0.5, i); assert.ok(p.officer && p.complaints.length === 2 && p.complaints[0] !== p.complaints[1]); } assert.equal(new Set(GRIPES).size, GRIPES.length); assert.equal(kettles(335e3 * 2.5e9), '2.5 billion'); });
test('stars, progress and saving', () => {
  const s = create(7), good = { size: 14, matter: 'stone', speed: 20, angle: 60, aim: 1500 }; assert.equal(launch(s, { ...good, size: 300 }).ok, false); assert.equal(advance(s) && s.job, 0); const r = launch(s, good); assert.ok(r.ok, String(r.width)); assert.equal(r.stars, 2); assert.equal(total(s), 2); assert.deepEqual(unpack(JSON.parse(JSON.stringify(pack(s)))), s); advance(s); assert.equal(s.job, 1); assert.equal(s.tries, 0);
  for (const bad of [null, {}, { ...pack(s), job: 10 }, { ...pack(s), stars: [4] }, { ...pack(s), stars: [] }, { ...pack(s), seed: 'a' }]) assert.equal(unpack(bad), null);
});
