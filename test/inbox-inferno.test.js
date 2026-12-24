import test from 'node:test'; import assert from 'node:assert/strict';
import { UPGRADES, EVENTS, TITLES, HOLD, create, offers, stats, income, tap, step, answer, buy, last, away, pack, unpack, big, clock, stageOf } from '../src/games/inbox-inferno/logic.js';
import { rng } from '../src/shared/rng.js';
// hold: share of the time spent replying. pick: which affordable offer to take. slow: seconds before noticing one.
function play(seed, { hold = 0.6, pick = 'cheap', slow = 3, yes = null, cap = 4000 } = {}) {
  const s = create(seed), r = rng(`b${seed}`); let seen = 0, wait = 0, longest = 0, gap = 0;
  while (s.phase !== 'out' && s.time < cap) {
    step(s, 0.1, s.time % 10 < hold * 10); if (s.event && s.event.left < 10) answer(s, yes ?? r() < 0.5); if (s.phase === 'last') last(s, false);
    if (s.phase === 'work') gap += 0.1; const can = offers(s).filter((o) => o.cost <= s.kudos); wait = can.length ? wait + 0.1 : 0;
    if (wait >= slow) { buy(s, (pick === 'cheap' ? can[0] : pick === 'dear' ? can.at(-1) : r.pick(can)).id); wait = 0; longest = Math.max(longest, gap); gap = 0; }
    seen = Math.max(seen, stageOf(s.owned)); assert.ok(Number.isFinite(s.kudos + s.unread) && s.kudos >= 0 && s.unread >= 0);
  }
  return { s, seen, longest };
}
test('a normal player gets out in 8 to 12 minutes; every other way of playing also ends', () => {
  for (const [name, o, lo, hi] of [['normal', {}, 8, 12], ['random buys', { pick: 'random' }, 8, 13], ['dearest first', { pick: 'dear' }, 8, 13], ['always holding', { hold: 1 }, 6, 11], ['rarely replies', { hold: 0.2 }, 9, 18], ['always no', { yes: false }, 8, 13], ['always yes', { yes: true }, 7, 12]]) {
    const all = Array.from({ length: 25 }, (_, n) => play(n * 77 + 1, o)), t = all.map((x) => x.s.time / 60).sort((a, b) => a - b);
    console.log(name, t[0].toFixed(1), t[12].toFixed(1), t[24].toFixed(1), 'minutes; longest wait', Math.max(...all.map((x) => x.longest)).toFixed(0), 's'); assert.ok(all.every((x) => x.s.phase === 'out' && x.seen === TITLES.length - 1 && x.s.owned.length === UPGRADES.length), name); assert.ok(t[12] >= lo && t[12] <= hi, `${name} ${t[12]}`);
  }
  assert.equal(play(5, { hold: 0, cap: 9000 }).s.phase, 'out'); // hands off entirely
});
test('there is always something to buy until the letter, and never more than four', () => {
  for (let n = 0; n < 300; n++) { const s = create(n), r = rng(`o${n}`); while (s.phase === 'work') { const o = offers(s); assert.ok(o.length > 0 && o.length <= 4); s.kudos = 1e12; assert.ok(buy(s, r.pick(o).id)); } assert.equal(s.owned.length, UPGRADES.length); assert.equal(s.owned.at(-1), 'letter'); }
});
test('each tool brings more mail, except the window and the letter', () => { for (const u of UPGRADES) assert.ok(u.m > 1 || ['window', 'letter'].includes(u.id), u.id); });
test('mail cannot be cleared before it arrives, and buying needs the money', () => {
  const s = create(1); s.unread = 0.5; tap(s); assert.equal(s.unread, 0); assert.equal(s.kudos, 0.5); assert.equal(tap(s), 0); assert.equal(buy(s, 'coffee'), null); assert.equal(buy(s, 'letter'), null); assert.equal(answer(s, true), null); assert.equal(last(s, false), false);
  let k = 0; const h = create(2); h.unread = 1e6; for (let i = 0; i < 100; i++) k += step(h, 0.1, true).filter((e) => e.type === 'reply').length; assert.ok(Math.abs(k - HOLD * 10) <= 1);
});
test('the last inbox empties without a finger, and answering the last email brings nine more', () => {
  const s = create(3); while (s.phase === 'work') { s.kudos = 1e12; buy(s, offers(s)[0].id); } s.unread = s.from = 1e7; let t = 0; while (s.phase === 'notice') { step(s, 0.1); t += 0.1; } assert.ok(t < 45); assert.equal(s.unread, 1);
  assert.ok(last(s, true)); assert.equal(s.unread, 9); for (let i = 0; i < 12; i++) tap(s); assert.equal(s.phase, 'last'); last(s, false); assert.equal(s.phase, 'out'); assert.deepEqual(step(s, 1, true), []);
});
test('events: all five come first, both answers are safe', () => {
  for (let n = 0; n < 60; n++) for (const yes of [true, false]) { const s = create(n), seen = []; for (let i = 0; i < 4600 && s.n < 6; i++) { for (const e of step(s, 0.1)) if (e.type === 'event') { seen.push(e.kind); answer(s, yes); } assert.ok(stats(s).p > 0 && income(s) >= 0); } assert.equal(new Set(seen.slice(0, 5)).size, 5); }
  for (const e of Object.values(EVENTS)) assert.ok(e.title.length <= 42 && e.yes.length <= 20 && e.no.length <= 20);
});
test('time away: small, capped, only while employed', () => {
  const { s } = play(9, { cap: 300 }), a = { ...s }, b = { ...s }; assert.equal(away(a, 30), null); away(a, 3600); away(b, 1e9); assert.equal(a.kudos, b.kudos); assert.ok(a.kudos - s.kudos <= 180 * income(s) * 2); const q = play(9).s; assert.equal(away(q, 9999), null);
});
test('saves: a round trip keeps everything, damaged ones are refused', () => {
  const { s } = play(4, { cap: 260 }), good = JSON.parse(JSON.stringify(pack(s))), back = unpack(good); assert.deepEqual(pack(back), good); assert.ok(offers(back).length);
  for (const bad of [null, 5, 'x', [], {}, { ...good, v: 2 }, { ...good, kudos: 'lots' }, { ...good, kudos: -1 }, { ...good, unread: null }, { ...good, time: Infinity }, { ...good, owned: ['letter'] }, { ...good, owned: ['coffee', 'coffee'] }, { ...good, owned: 'coffee' }, { ...good, owned: [null] }, { ...good, phase: 'out' }, { ...good, phase: 'notice' }, { ...good, seed: -4 }]) assert.equal(unpack(bad), null);
});
test('numbers and words', () => {
  assert.deepEqual([0, 950, 999, 1000, 12400, 999600, 3.1e6, 1e8, 2.5e9].map(big), ['0', '950', '999', '1k', '12.4k', '1m', '3.1m', '100m', '2.5bn']); assert.equal(clock(605), '10m 05s');
  assert.ok(UPGRADES.every((u) => u.name.length <= 21 && u.note.length <= 56), UPGRADES.filter((u) => u.note.length > 56 || u.name.length > 21).map((u) => u.id).join());
});
