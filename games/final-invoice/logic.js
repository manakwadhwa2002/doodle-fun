import { ADULT, YOUNG, FEE, CLAIMS } from './items.js';
import { rng } from '../../shared/rng.js';
export const DISPUTES = 6, YOUNG_DISPUTES = 3, LINES = 14, TAX = 0.12, FEE_AFTER = 3, OLDEST = 120, BIRTHDAY_GIFT = 200;
const dayNumber = (y, m, d) => { const t = new Date(0); t.setUTCFullYear(y, m - 1, d); return Math.round(t.getTime() / 864e5); };
export const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysIn = (y, m) => (m === 2 ? (isLeap(y) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31);
// Years completed. Someone born on 29 February turns a year older on 1 March in other years.
const yearsBetween = (b, t) => t.y - b.y - (t.m < b.m || (t.m === b.m && t.d < b.d) ? 1 : 0);

// birth: { y, m, d } where m and d may both be null; today: { y, m, d }.
export function readAge(birth, today) {
  const { y, m, d } = birth, bad = (error) => ({ ok: false, error });
  if (!Number.isInteger(y) || y < 1000 || y > 9999) return bad('Please give a year with four digits.');
  if (!m !== !d) return bad('Please give both day and month, or neither.');
  if (m && (!Number.isInteger(m) || !Number.isInteger(d) || m < 1 || m > 12 || d < 1 || d > daysIn(y, m))) return bad('That date did not happen. We checked.');
  const now = dayNumber(today.y, today.m, today.d);
  if (y > today.y || (m && dayNumber(y, m, d) > now)) return bad('You have not been born yet. Please try later.');
  // With only a year, use the middle of it, or 1 January if that is still to come.
  const b = m ? { y, m, d } : dayNumber(y, 7, 1) <= now ? { y, m: 7, d: 1 } : { y, m: 1, d: 1 }, years = yearsBetween(b, today), days = now - dayNumber(b.y, b.m, b.d);
  if (years > OLDEST) return bad(`Our records only go back ${OLDEST} years.`);
  // A year alone may hide a 17-year-old, so the gentle version wins any doubt.
  const youngest = m ? years : Math.max(0, yearsBetween({ y, m: 12, d: 31 }, today));
  return { ok: true, days, years, young: youngest < 18, exact: !!m, birthday: !!m && years > 0 && m === today.m && d === today.d, leap: m === 2 && d === 29 };
}
export function amounts(age, answers, today) {
  const real = age.days / 365.2425, adultYears = Math.max(0, real - 18);
  return { days: age.days, years: age.years, leap: age.leap, a: answers, adultYears, adultDays: adultYears * 365.2425, workYears: Math.min(45, adultYears), gadgetYears: Math.min(adultYears, today.y - 1998) };
}
export const tidyAnswers = (a = {}) => ({ sleep: [5, 7, 9].includes(a.sleep) ? a.sleep : 7, cups: [0, 2, 5].includes(a.cups) ? a.cups : 2, snooze: [0, 1, 4].includes(a.snooze) ? a.snooze : 1 });
const charge = (item, v, r) => { const price = item.rate ? item.rate(v) : item.price, qty = Math.max(1, Math.round(item.qty(v))), amount = Math.max(1, Math.round(qty * price)); return { id: item.id, item, qty, price, first: amount, amount, ruling: null, say: r.shuffle(item.say) }; };

export function makeInvoice(seed, age, answers, today) {
  const r = rng(`invoice:${seed}`), v = amounts(age, tidyAnswers(answers), today), pool = (age.young ? YOUNG : ADULT).filter((i) => !i.when || i.when(v));
  const kept = pool.filter((i) => i.keep), rest = r.shuffle(pool.filter((i) => !i.keep)), chosen = age.young ? pool : [...kept, ...rest.slice(0, Math.max(0, LINES - kept.length))];
  const order = [...r.shuffle(chosen.filter((i) => !i.late)), ...chosen.filter((i) => i.late)], lines = order.map((i) => charge(i, v, r));
  if (age.birthday && !age.young) lines.push({ id: 'gift', gift: true, item: { name: 'Birthday discount, today only', unit: 'gift', print: 'From all of us. Gerald did not sign.' }, qty: 1, price: -BIRTHDAY_GIFT, first: -BIRTHDAY_GIFT, amount: -BIRTHDAY_GIFT, ruling: null, say: [] });
  const s = { seed, young: age.young, lines, left: age.young ? YOUNG_DISPUTES : DISPUTES, used: 0, record: {}, log: [] };
  return { ...s, opening: total(s).balance };
}
export function total(s) {
  const sub = s.lines.reduce((n, l) => n + l.amount, 0), tax = Math.round(Math.max(0, sub) * TAX), more = Math.round(tax * TAX);
  return { sub, tax, more, balance: sub + tax + more };
}
// Argue about one line. Returns the new state and what the clerk decided.
export function dispute(s, id, k) {
  const at = s.lines.findIndex((l) => l.id === id), line = s.lines[at], arg = line?.say[k];
  if (!arg || line.ruling || s.left < 1) return { state: s, result: null };
  const [, claim, plain] = arg, against = claim && CLAIMS[claim][1], caught = !!against && s.record[against] !== undefined, ruling = caught ? 'caught' : plain;
  const amount = { cancel: 0, cut: Math.round(line.amount / 2), none: line.amount, raise: Math.round(line.amount * 1.5), caught: line.amount * 2, credit: -Math.round(line.amount * (line.item.back || 1)) }[ruling];
  const reply = caught ? `One moment. About “${s.record[against]}” you told me: ${CLAIMS[against][0]}. Now it is: ${CLAIMS[claim][0]}. I wrote it down in ink. Double.` : arg[3];
  const lines = s.lines.slice(); lines[at] = { ...line, amount, ruling };
  const used = s.used + 1, record = claim && !caught && s.record[claim] === undefined ? { ...s.record, [claim]: line.item.name } : s.record;
  let added = null; if (!s.young && used === FEE_AFTER) { added = { ...charge({ ...FEE, qty: () => FEE_AFTER }, null, rng(`${s.seed}:fee`)) }; lines.push(added); }
  const state = { ...s, lines, used, left: s.left - 1, record, log: [...s.log, { id, ruling }] };
  return { state, result: { ruling, was: line.amount, now: amount, reply, claim: claim ? CLAIMS[claim][0] : '', added } };
}
export const claims = (s) => Object.keys(s.record).map((k) => CLAIMS[k][0]);
export function verdict(s) {
  const { balance } = total(s), off = s.opening ? Math.round((s.opening - balance) / s.opening * 100) : 0, won = s.log.filter((l) => ['cancel', 'cut', 'credit'].includes(l.ruling)).length, caught = s.log.filter((l) => l.ruling === 'caught').length;
  if (s.young) return { off: 100, won, caught, balance: 0, title: 'Nothing to pay', text: 'We do not bill anyone under 18. The clerk stamped it, folded it into a boat and wished you a good day. Come back when you have lost a charger.' };
  const rank = balance < 0 ? ['The universe owes you', 'It will pay in small coins, over geological time. The clerk has asked for your autograph.'] : off >= 80 ? ['Feared at the counter', 'There is a photograph of you in the staff room. It says “Send Gerald”.'] : off >= 60 ? ['A credit to yourself', 'The clerk has gone to lie down. You did that, with reading.'] : off >= 35 ? ['Partly forgiven', 'A respectable result. The rest is payable in sighs, one at a time.'] : off >= 10 ? ['Paying mostly in full', 'You argued with feeling. The small print was hoping for reading.'] : off >= 0 ? ['Paid as printed', 'The universe thanks you for your trust. Few read the small print. Fewer say nothing.'] : ['You made it worse', 'You came to complain and left with a larger bill. The clerk calls it a family tradition.'];
  return { off, won, caught, balance, title: rank[0], text: rank[1] };
}
