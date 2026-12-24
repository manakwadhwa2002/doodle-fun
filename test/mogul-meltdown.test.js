import test from 'node:test'; import assert from 'node:assert/strict';
import { rng } from '../src/shared/rng.js';
import { create, step, buy, blocked, value, multiplier, meltRate, rank, ITEMS, SETS, RUN, START, CREWS } from '../src/games/mogul-meltdown/logic.js';
const DT = 0.1;
function play(seed, bot) {
  const s = create(seed), r = rng(`bot${seed}`);
  while (!s.over) { const i = bot(s, r); if (i >= 0) buy(s, i); step(s, DT); }
  return s;
}
const open = (s) => s.offers.map((o, i) => i).filter((i) => !blocked(s, s.offers[i]));
// Buys whatever shines most, at once.
const greedy = (s) => open(s).sort((a, b) => value(s, s.offers[b]) - value(s, s.offers[a]))[0] ?? -1;
const random = (s, r) => (r() < 0.05 && open(s).length ? r.pick(open(s)) : -1);
// Weighs price, building time, melt and the rest of the set, and waits for a good offer.
function careful(s) {
  const left = RUN - s.t, best = open(s).map((i) => {
    const o = s.offers[i], n = [...s.jobs, ...s.done].filter((x) => x.set === o.set).length;
    const saved = -(o.melt || 0) * meltRate(s) * Math.max(0, left - o.time) ;
    const future = left > 25 ? 25 * (n + 1) : 0;
    return [(value(s, o) + future + saved) / (o.price + o.time), i];
  }).sort((a, b) => b[0] - a[0])[0];
  return best && best[0] > (left > 20 ? 1 : 0.4) ? best[1] : -1;
}
test('bots: careful clearly beats greedy, greedy beats random', () => {
  const N = 400, mean = (b) => { let t = 0; for (let i = 0; i < N; i++) t += play(`b${i}`, b).score; return t / N; };
  const g = mean(greedy), r = mean(random), c = mean(careful);
  let wins = 0; for (let i = 0; i < N; i++) wins += play(`b${i}`, careful).score > play(`b${i}`, greedy).score;
  console.log({ random: Math.round(r), greedy: Math.round(g), careful: Math.round(c), winsOverGreedy: wins / N });
  assert.ok(c > g * 1.2, `careful ${c} greedy ${g}`); assert.ok(g > r); assert.ok(wins / N > 0.75);
});
test('an untouched fortune melts away near the end of the run', () => {
  const s = play('idle', () => -1); assert.equal(s.score, 0); assert.equal(s.ice, 0); assert.ok(s.t > 70 && s.t <= RUN);
});
test('buying: price leaves the ice, crews limit, set multiplier', () => {
  const s = create('x'); s.offers = ITEMS.slice(0, 3).map((o) => ({ ...o, life: 99, left: 99 }));
  const a = buy(s, 0); assert.equal(s.ice, START - 27); assert.equal(a.gain, 36);
  assert.equal(value(s, s.offers[1]), Math.round(95 * 1.5));
  buy(s, 1); assert.equal(s.jobs.length, CREWS); assert.equal(blocked(s, s.offers[2]), 'busy'); assert.equal(buy(s, 2), null);
  assert.equal(s.score, 0); for (let t = 0; t < 15.05; t += DT) step(s, DT);
  assert.equal(s.score, 36 + 143); assert.equal(multiplier(4), 3);
});
test('melt items change the rate only once finished', () => {
  const s = create('x'); s.offers[0] = { ...ITEMS[3], left: 99 }; const before = meltRate(s); buy(s, 0);
  assert.ok(Math.abs(meltRate({ ...s, ice: START }) - before) < 1e-9);
  s.done.push(...s.jobs); assert.ok(meltRate({ ...s, ice: START }) < before * 0.71);
});
test('too dear, too late and gone are refused', () => {
  const s = create('x'); s.ice = 1; assert.equal(blocked(s, s.offers[0]), 'dear'); s.t = RUN - 1; assert.equal(blocked(s, s.offers[0]), 'late'); assert.equal(blocked(s, null), 'gone');
});
test('every run ends, offers never repeat, five items per set', () => {
  for (const k of Object.keys(SETS)) assert.equal(ITEMS.filter((i) => i.set === k).length, 5);
  for (let i = 0; i < 300; i++) {
    const s = play(`e${i}`, greedy), ids = [...s.done, ...s.jobs, ...s.offers].filter(Boolean).map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length); assert.equal(s.jobs.length, 0); assert.ok(s.t <= RUN + 0.2);
    assert.equal(s.score, s.done.reduce((a, o) => a + o.gain, 0));
  }
  assert.equal(rank(0), 'Owner of a Wet Tray');
});
