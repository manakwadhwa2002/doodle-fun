import test from 'node:test'; import assert from 'node:assert/strict';
import { readAge, amounts, makeInvoice, total, dispute, verdict, tidyAnswers, isLeap, daysIn, DISPUTES, LINES, TAX } from '../src/games/final-invoice/logic.js';
import { ADULT, YOUNG, FEE, CLAIMS } from '../src/games/final-invoice/items.js';
import { rng } from '../src/shared/rng.js';
const T = { y: 2026, m: 12, d: 24 }, born = (y, m = null, d = null) => ({ y, m, d }), A = { sleep: 7, cups: 2, snooze: 1 };
const bill = (seed, b = born(1986, 5, 9), a = A, t = T) => makeInvoice(seed, readAge(b, t), a, t);

test('days and years, checked by hand', () => {
  assert.deepEqual([readAge(born(2025, 12, 24), T).days, readAge(born(2025, 12, 24), T).years], [365, 1]);
  assert.equal(readAge(born(2024, 2, 28), { y: 2024, m: 3, d: 1 }).days, 2); assert.equal(readAge(born(2023, 2, 28), { y: 2023, m: 3, d: 1 }).days, 1);
  assert.equal(readAge(born(2000, 1, 1), { y: 2001, m: 1, d: 1 }).days, 366); assert.equal(readAge(born(1970, 1, 1), { y: 2000, m: 1, d: 1 }).days, 10957);
  assert.equal(readAge(born(1986, 12, 25), T).years, 39); assert.equal(readAge(born(1986, 12, 24), T).years, 40);
  assert.ok(isLeap(2000) && isLeap(2024) && !isLeap(1900) && !isLeap(2023)); assert.equal(daysIn(1900, 2), 28); assert.equal(daysIn(2000, 2), 29);
});
test('leap-day birthdays', () => {
  assert.ok(readAge(born(1984, 2, 29), T).leap); assert.equal(readAge(born(1984, 2, 29), { y: 2025, m: 2, d: 28 }).years, 40); assert.equal(readAge(born(1984, 2, 29), { y: 2025, m: 3, d: 1 }).years, 41); assert.equal(readAge(born(1984, 2, 29), { y: 2024, m: 2, d: 29 }).years, 40);
  assert.ok(readAge(born(1984, 2, 29), { y: 2024, m: 2, d: 29 }).birthday); assert.match(readAge(born(1985, 2, 29), T).error, /did not happen/); assert.match(readAge(born(1900, 2, 29), T).error, /did not happen/);
  assert.ok(bill('l', born(1984, 2, 29)).lines.some((l) => l.id === 'leap' && l.qty === 42)); assert.ok(!bill('l').lines.some((l) => l.id === 'leap'));
});
test('today: a birthday brings a gift, and being born today works', () => {
  const s = bill('b', born(1986, 12, 24)); assert.ok(s.lines.some((l) => l.gift && l.amount === -200)); assert.equal(dispute(s, 'gift', 0).result, null); assert.ok(!bill('b').lines.some((l) => l.gift));
  const a = readAge(born(2026, 12, 24), T); assert.deepEqual([a.ok, a.days, a.years, a.young, a.birthday], [true, 0, 0, true, false]); for (const l of bill('n', born(2026, 12, 24)).lines) assert.ok(l.qty >= 1 && l.amount >= 1);
});
test('invalid and future dates', () => {
  for (const [b, e] of [[born(NaN), /four digits/], [born(86), /four digits/], [born(19866), /four digits/], [born(1986.5), /four digits/], [born(2027), /not been born/], [born(2026, 12, 25), /not been born/], [born(1986, 13, 1), /did not happen/], [born(1986, 4, 31), /did not happen/], [born(1986, 4), /both/], [born(1986, null, 4), /both/], [born(1905, 12, 1), /120 years/], [born(1800), /120 years/]]) { const r = readAge(b, T); assert.equal(r.ok, false); assert.match(r.error, e); }
  assert.equal(readAge(born(1906, 1, 1), T).years, 120); assert.ok(readAge(born(1905, 12, 25), T).ok);
});
test('a year alone: middle of the year, never the future, and doubt means the gentle version', () => {
  assert.equal(readAge(born(1986), T).years, 40); assert.equal(readAge(born(2026), { y: 2026, m: 3, d: 1 }).days, 59); assert.equal(readAge(born(2026), { y: 2026, m: 1, d: 1 }).days, 0);
  assert.equal(readAge(born(2008), T).young, true); assert.equal(readAge(born(2008, 12, 24), T).young, false); assert.equal(readAge(born(2008, 12, 25), T).young, true); assert.equal(readAge(born(2007), T).young, false); assert.equal(readAge(born(2008), { y: 2026, m: 12, d: 31 }).young, false);
});
test('quantities for a known birth date', () => {
  const a = readAge(born(1986, 5, 9), T), v = amounts(a, A, T); assert.equal(a.days, 14839);
  const q = (id) => Math.round(ADULT.find((i) => i.id === id).qty(v)); assert.equal(q('sleep'), 103873); assert.equal(q('heart'), 1496); assert.equal(q('sun'), 40); assert.equal(q('air'), 296780); assert.equal(q('fine'), Math.round((14839 / 365.2425 - 18) * 90)); assert.equal(q('meet'), Math.round((14839 / 365.2425 - 18) * 115));
  assert.equal(amounts(readAge(born(1920, 1, 1), T), A, T).workYears, 45); assert.equal(amounts(readAge(born(1920, 1, 1), T), A, T).gadgetYears, 28);
});
test('every line is quantity x price, and the total adds up, at every age', () => {
  for (let y = 1906; y <= 2026; y++) for (const a of [A, { sleep: 5, cups: 0, snooze: 0 }, { sleep: 9, cups: 5, snooze: 4 }]) {
    const s = bill(`a${y}`, born(y, 1, 1), a); assert.equal(new Set(s.lines.map((l) => l.id)).size, s.lines.length); assert.equal(s.lines.length, s.young ? YOUNG.length : LINES);
    for (const l of s.lines) { assert.ok(Number.isSafeInteger(l.qty) && Number.isSafeInteger(l.amount) && l.qty > 0); assert.equal(l.amount, Math.max(1, Math.round(l.qty * l.price))); }
    const t = total(s), sub = s.lines.reduce((n, l) => n + l.amount, 0); assert.equal(t.sub, sub); assert.equal(t.tax, Math.round(sub * TAX)); assert.equal(t.balance, sub + t.tax + t.more); assert.equal(s.opening, t.balance);
  }
});
test('rulings change the charge by the stated amount', () => {
  const s = bill('r'), find = (id, rule) => s.lines.find((l) => l.id === id)?.say.findIndex((a) => a[2] === rule), at = (id) => s.lines.find((l) => l.id === id).amount;
  const go = (id, rule) => dispute(s, id, find(id, rule)); assert.equal(go('queue', 'cancel').result.now, 0); assert.equal(go('sleep', 'cut').result.now, Math.round(at('sleep') / 2)); assert.equal(go('sleep', 'raise').result.now, Math.round(at('sleep') * 1.5)); assert.equal(go('misc', 'credit').result.now, -at('misc') * 4); assert.equal(go('meet', 'none').result.now, at('meet'));
  const one = go('queue', 'cancel').state; assert.equal(dispute(one, 'queue', 0).result, null); assert.equal(one.left, DISPUTES - 1); assert.equal(s.left, DISPUTES);
});
test('contradicting yourself doubles the charge', () => {
  let n = 0; for (let k = 0; k < 60; k++) { const s = bill(`c${k}`), i = (id, c) => s.lines.find((l) => l.id === id)?.say.findIndex((a) => a[1] === c); if (i('sun', 'rested') === undefined) continue; n++;
    const a = dispute(s, 'sleep', i('sleep', 'tired')).state, b = dispute(a, 'sun', i('sun', 'rested')); assert.equal(b.result.ruling, 'caught'); assert.equal(b.result.now, b.result.was * 2); assert.match(b.result.reply, /Sleep/); }
  assert.ok(n > 5); for (const [k, [, o]] of Object.entries(CLAIMS)) assert.equal(CLAIMS[o][1], k);
});
test('a handling fee appears after the third dispute, and six is the limit', () => {
  let s = bill('f'); for (let i = 0; i < 9; i++) { const l = s.lines.find((x) => !x.ruling && x.id !== 'fee'); s = dispute(s, l.id, 0).state; assert.equal(s.lines.some((x) => x.id === 'fee'), i >= 2); } assert.equal(s.used, DISPUTES); assert.equal(s.left, 0);
});
test('texts: three arguments a line, at least one good and one bad, and they fit', () => {
  for (const i of [...ADULT, FEE]) { const r = i.say.map((a) => a[2]); assert.equal(i.say.length, 3); assert.ok(r.some((x) => /cancel|cut|credit/.test(x)) && r.some((x) => /none|raise/.test(x)), i.id); if (r.includes('credit')) assert.ok(i.back); for (const a of i.say) { assert.ok(a[0].length <= 64, a[0]); assert.ok(a[3].length <= 125, `${i.id} ${a[3].length}`); assert.ok(!a[1] || CLAIMS[a[1]]); } assert.ok(i.print.length <= 72 && i.open.length <= 95, `${i.id} ${i.print.length} ${i.open.length}`); }
  for (const i of YOUNG) assert.ok(i.say.every((a) => /cancel|cut/.test(a[2])));
});
const good = (l) => l.say.map((a, k) => [k, { credit: 1 + (l.item.back || 1), cancel: 1, cut: 0.5, none: 0, raise: -0.5 }[a[2]] * l.amount, a]).sort((p, q) => q[1] - p[1])[0];
function careful(s) { while (s.left) { const best = s.lines.filter((l) => !l.ruling && !l.gift).map((l) => ({ l, g: good(l) })).filter(({ g }) => !g[2][1] || s.record[CLAIMS[g[2][1]][1]] === undefined).sort((p, q) => q.g[1] - p.g[1])[0]; s = dispute(s, best.l.id, best.g[0]).state; } return verdict(s); }
test('reading wins: random play barely helps, right answers on random lines help, choosing lines too helps most', () => {
  const avg = [0, 0, 0]; let owed = 0; const N = 400;
  for (let n = 0; n < N; n++) { const r = rng(`w${n}`), b = born(r.int(1940, 2005), r.int(1, 12), r.int(1, 28)); let s = bill(n, b); while (s.left) { const l = r.pick(s.lines.filter((x) => !x.ruling && !x.gift)); s = dispute(s, l.id, r.int(0, 2)).state; } avg[0] += verdict(s).off / N;
    s = bill(n, b); while (s.left) { const l = r.pick(s.lines.filter((x) => !x.ruling && !x.gift)); s = dispute(s, l.id, good(l)[0]).state; } avg[1] += verdict(s).off / N; const v = careful(bill(n, b)); avg[2] += v.off / N; if (v.balance < 0) owed++; }
  console.log('percent off: random, right answers, best lines', avg.map(Math.round), 'universe owes', owed, 'of', N); assert.ok(avg[0] < 25); assert.ok(avg[1] > avg[0] + 20); assert.ok(avg[2] > avg[1] + 15); assert.ok(owed > N * 0.1);
});
test('under 18: short, no debts, nothing to pay', () => { const s = bill('y', born(2015, 3, 3)); assert.ok(s.young && s.lines.length === 5 && s.left === 3); assert.equal(verdict(s).balance, 0); });
test('verdicts and answers', () => { const s = bill('v'); assert.equal(verdict(s).off, 0); assert.equal(verdict({ ...s, lines: s.lines.map((l) => ({ ...l, amount: -5 })) }).title, 'The universe owes you'); assert.equal(verdict({ ...s, lines: s.lines.map((l) => ({ ...l, amount: l.amount * 2 })) }).title, 'You made it worse'); assert.deepEqual(tidyAnswers({ sleep: 99, cups: 'x' }), A); });
