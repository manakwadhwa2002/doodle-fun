import test from 'node:test'; import assert from 'node:assert/strict';
import { ITEMS, ITEM, SECTIONS, START, QUIET, FACTS, create, buy, sell, tick, left, owned, flow, interest, balances, money, short, span, worth } from '../src/games/billion-burner/logic.js';
import { rng } from '../src/shared/rng.js';
const small = ITEMS.filter((i) => i.section === 0).sort((a, b) => b.price - a.price), good = (s) => { const f = flow(s); return f.rent <= f.bills; };
const can = (s, i) => left(s, i) > 0 && i.price <= s.cash;
// Each bot picks one thing to do; it acts once every `pace` weeks, about as fast as a person scrolls and taps.
const by = (list, f) => (s) => list.filter((i) => can(s, i)).sort((a, b) => f(b) - f(a))[0];
const burn = ITEMS.filter((i) => i.week < 0), gone = ITEMS.filter((i) => !i.week && i.sell === null && i.section > 1), nice = ITEMS.filter((i) => i.section === 4), big = ITEMS.filter((i) => i.section > 0);
const price = (i) => i.price, first = (...f) => (s) => { for (const g of f) { const x = g(s); if (x) return x; } return null; };
const late = (s) => (s.cash > 2e9 ? by(nice, price)(s) : null), heavy = burn.filter((i) => i.price > 1e9 || i.week < -3e7);
const BOTS = {
  overheads: first(by(burn, (i) => -i.week), by(gone, price)), // bills first, never anything sensible
  parked: first(by(heavy, (i) => -i.week), by(gone, price), late), // the same, then sinks the rest in property
  sprint: first(by(heavy, (i) => -i.week), late, by(gone, price)),
  sensible: first(by(nice, price), by(gone, price), by(burn, price)),
  biggest: by(big, price),
  random: (s) => { const l = big.filter((i) => can(s, i)); return l.length ? s.bot.pick(l) : null; },
};
function play(seed, bot, pace = 1.7, cap = 3000) {
  const s = create(seed); s.bot = rng(`b${seed}`); let next = 6;
  while (!s.over && s.week < cap) {
    for (; next <= s.week && !s.over; next += pace) {
      if (s.cash < QUIET) { // small change by hand
        if (!good(s)) { sell(s, s.lots.find((x) => ITEM[x.id].week > 0).id); continue; }
        const it = small.find((i) => i.price <= s.cash); if (it) buy(s, it.id); continue;
      }
      const it = BOTS[bot](s); if (it && (good(s) || it.stock < Infinity)) buy(s, it.id, Math.min(it.stock === Infinity ? 100 : 10, Math.floor(s.cash / it.price)));
      else if (!good(s)) sell(s, s.lots.find((x) => ITEM[x.id].week > 0).id); // nothing left to buy and still getting richer
    }
    tick(s); assert.ok(balances(s)); assert.ok(Number.isSafeInteger(s.cash) && s.cash >= 0);
  }
  return s;
}
test('every way of playing ends at exactly zero, and ways of playing differ', () => {
  const avg = {};
  for (const bot of Object.keys(BOTS)) {
    const w = Array.from({ length: 150 }, (_, n) => { const s = play(`e${n}`, bot); assert.ok(s.over && s.cash === 0 && balances(s), `${bot} ${n}: ${money(s.cash)} at week ${s.week}`); return s.week; }).sort((a, b) => a - b);
    avg[bot] = w.reduce((a, b) => a + b) / w.length; console.log(bot, avg[bot].toFixed(0), 'weeks, middle half', w[37], 'to', w[112], 'worst', w[149]);
  }
  const best = Math.min(...Object.values(avg)), strong = Object.values(avg).filter((v) => v < best * 1.3);
  assert.ok(strong.length >= 2, 'at least two good plans'); assert.ok(avg.random > best * 1.2); assert.ok(avg.sensible > best * 1.6);
});
test('no short cut: no single thing is worth 40%, and doing nothing makes it grow', () => {
  assert.ok(ITEMS.every((i) => i.price < START * 0.4));
  const s = create('idle'); for (let i = 0; i < 52; i++) tick(s); assert.ok(s.cash > START * 1.04 && !s.over);
  // Endless items are too cheap to be a plan: a hundred at a time still needs thousands of taps.
  assert.ok(ITEMS.filter((i) => i.stock === Infinity).every((i) => START / (i.price * 100) > 4000));
});
test('a forgotten page can still be finished: interest and rent are capped below the bills', () => {
  const s = create('nap'); for (const i of nice) buy(s, i.id, i.stock); for (let i = 0; i < 5000; i++) tick(s);
  assert.ok(s.cash > START * 10); while (!good(s)) sell(s, s.lots.find((x) => ITEM[x.id].week > 0).id); const top = s.cash;
  for (const i of heavy) buy(s, i.id, i.stock); for (let i = 0; i < 50; i++) tick(s); assert.ok(s.cash < top); const f = flow(s); assert.ok(f.bills - f.rent > 5 * interest(s.cash));
});
test('exact sums: interest, bills, resale, and the receipt', () => {
  assert.equal(interest(START), 96153846); assert.equal(interest(QUIET - 1), 0);
  const s = create('x'); tick(s); assert.equal(s.cash, START + 96153846);
  buy(s, 'navy'); const before = s.cash; tick(s); assert.equal(s.cash, before + interest(before) - 170000000);
  assert.equal(buy(s, 'navy').why, 'stock'); assert.equal(sell(s, 'navy'), 5500000000); assert.equal(left(s, ITEM.navy), 0);
  for (let i = 0; i < 10; i++) tick(s); assert.equal(left(s, ITEM.navy), 1); assert.ok(balances(s));
  buy(s, 'house'); for (let i = 0; i < 52; i++) tick(s); assert.equal(worth(s, s.lots.find((l) => l.id === 'house')), 44520000); assert.equal(sell(s, 'sandwich'), null);
});
test('bills larger than the balance take half, then stop under $100', () => {
  const s = create('h'); buy(s, 'navy'); s.cash = 100000;
  tick(s); assert.equal(s.cash, Math.ceil((100000 + interest(100000)) / 2)); for (let i = 0; i < 30; i++) tick(s); assert.ok(s.cash > 0 && s.cash < QUIET); const c = s.cash; tick(s); assert.equal(s.cash, c);
});
test('zero does not count while rent beats bills', () => {
  const s = create('z'); buy(s, 'flats'); s.cash = 1; assert.deepEqual(buy(s, 'thought'), { n: 1, cost: 1, over: false, stuck: true }); assert.equal(s.over, false);
  tick(s); assert.equal(s.cash, 26500000); s.cash = 25000001; buy(s, 'lawsuit'); assert.equal(s.cash, 1); assert.equal(buy(s, 'thought').over, true); assert.deepEqual(tick(s), []);
});
test('any balance under $100 can be cleared in a few taps', () => {
  let worst = 0;
  for (let c = 1; c < QUIET; c++) { let k = c, taps = 0; for (const i of small) { const n = Math.floor(k / i.price); k -= n * i.price; taps += Math.floor(n / 10) + n % 10; } assert.equal(k, 0); worst = Math.max(worst, taps); }
  console.log('most taps for small change', worst); assert.ok(worst <= 32);
});
test('money that comes back: paintings always, films sometimes, tax on good deeds', () => {
  const s = create('p'); buy(s, 'painting'); buy(s, 'hospital'); const got = {}; for (let i = 0; i < 30; i++) for (const e of tick(s)) if (e.type === 'back') got[e.id] = e.pays;
  assert.deepEqual(got, { hospital: 1750000000, painting: 14850000000 }); assert.equal(owned(s, 'painting'), 0);
  let hits = 0; for (let n = 0; n < 400; n++) { const f = create(`f${n}`); buy(f, 'film'); hits += f.lots[0].pays > 0; } assert.ok(hits > 120 && hits < 200);
});
test('selling straight back never prints money, and the shop waits before restocking', () => {
  for (const it of ITEMS.filter((i) => i.sell !== null)) { const s = create('l'); buy(s, it.id); sell(s, it.id); assert.ok(s.cash <= START, it.id); if (it.stock === 1) assert.equal(buy(s, it.id).why, 'stock'); }
});
test('words: formats, names and remarks', () => {
  assert.equal(money(START), '$1,000,000,000.00'); assert.equal(money(7), '$0.07'); assert.equal(short(8), '$0.08'); assert.equal(short(190000), '$1,900'); assert.equal(short(250000000), '$2.5 million'); assert.equal(short(START), '$1 billion');
  assert.equal(span(1), '1 week'); assert.equal(span(52), '1 year'); assert.equal(span(157), '3 years 1 week');
  assert.ok(ITEMS.length >= 38 && SECTIONS.length === 6 && new Set(ITEMS.map((i) => i.id)).size === ITEMS.length); assert.ok(ITEMS.every((i) => i.name.length <= 26 && i.quip.length <= 64), ITEMS.filter((i) => i.quip.length > 64).map((i) => i.id).join());
  const s = create('w'); assert.equal(FACTS[0](s), 'This week’s interest would pay the rent for 42 years.'); assert.equal(FACTS[2](s), 'On $60,000 a year, this balance takes 16,666 years to earn.'); assert.equal(FACTS[3](s), 'Counting it at a dollar a second takes 31 years. No breaks.');
  s.cash = 5; for (const f of FACTS) assert.ok(!/NaN|undefined|Infinity/.test(String(f(s))));
});
