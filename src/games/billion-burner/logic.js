// The money, in whole cents. One tick is one week. Nothing here reads the clock or the page.
import { rng } from '../../shared/rng.js';
const M = 1e6;
// price in dollars; week: change per week for each one owned; stock: how many the shop holds (none = endless);
// sell: share of the price paid back; rise: yearly growth of that; back: { after, pays, chance } money that returns later.
export const SECTIONS = [
  ['Small change', 'For the last few dollars', [
    ['thought', 'A thought', 0.01, {}, 'A penny. For that one it seems high.'],
    ['bag', 'Paper bag', 0.1, {}, 'Reusable, if you believe in yourself.'],
    ['stamp', 'Postage stamp', 0.8, {}, 'For writing to people who also have stamps.'],
    ['coffee', 'Coffee with a leaf on it', 4.5, {}, 'The leaf is extra. It is always extra.'],
    ['sandwich', 'Sandwich', 12, {}, 'One a day and you will be done in 228,000 years.'],
  ]],
  ['Ordinary life', 'What other people do with money', [
    ['tooth', 'Root canal', 1600, {}, 'Finally, something you can feel.'],
    ['rent', 'A month’s rent', 1900, {}, 'You own nothing and it is gone. Textbook.'],
    ['nursery', 'Nursery, one year', 16000, { stock: 50 }, 'You have no children. The nursery did not ask.'],
    ['car', 'Sensible car', 32000, { stock: 20, sell: 0.6 }, 'It lost a third of its value while I said this.'],
    ['wedding', 'Somebody’s wedding', 36000, { stock: 20 }, 'They send their thanks. They do not know who you are.'],
    ['kitchen', 'New kitchen', 48000, { stock: 10 }, 'Handles not included. Nobody warned us about the handles.'],
    ['degree', 'A stranger’s degree', 120000, { stock: 50 }, 'Philosophy. They would like to thank the concept of you.'],
    ['house', 'Ordinary house', 420000, { stock: 20, sell: 1, rise: 0.06 }, 'It is worth more already. I am so sorry.'],
  ]],
  ['Little treats', 'You have earned nothing, and yet', [
    ['dog', 'Dog with a certificate', 4000, { stock: 3, week: -120 }, 'He has better papers than you do.'],
    ['watch', 'Watch', 85000, { stock: 10, sell: 1, rise: 0.1 }, 'It tells the same time as your phone, but to other people.'],
    ['roadster', 'Midlife convertible', 350000, { stock: 10, week: -600, sell: 0.7 }, 'Suits you. I am contractually obliged to say so.'],
    ['horse', 'Racehorse', 2.5 * M, { stock: 4, week: -2500, sell: 0.4 }, 'He faces the right way about half the time.'],
    ['copter', 'Helicopter', 9 * M, { stock: 2, week: -25000, sell: 0.7 }, 'For avoiding traffic, neighbours and perspective.'],
    ['island', 'Private island', 28 * M, { stock: 1, week: -40000, sell: 0.9 }, 'No shops. We may come to regret that.'],
    ['jet', 'Private jet', 68 * M, { stock: 1, week: -170000, sell: 0.8 }, 'It flies empty to collect you. Then empty to park.'],
    ['yacht', 'Very large yacht', 120 * M, { stock: 1, week: -350000, sell: 0.75 }, 'There is a smaller boat inside, for when you need space.'],
  ]],
  ['Terrible ideas', 'These keep costing you', [
    ['lawsuit', 'Lawsuit against the sea', 250000, { stock: 3, week: -420000, sell: 0 }, 'The sea has not responded. Its lawyers have.'],
    ['restaurant', 'Restaurant', 2.5 * M, { stock: 4, week: -30000, sell: 0.3 }, 'Small plates. Smaller margins.'],
    ['app', 'App nobody asked for', 12 * M, { stock: 1, week: -650000, sell: 0.1 }, 'Eleven users. Nine are staff. Two are the same man.'],
    ['team', 'Racing yacht team', 45 * M, { stock: 1, week: -1.4 * M, sell: 0.3 }, 'Forty people and a sail. They call it a campaign, like a war.'],
    ['film', 'Film about a spoon', 60 * M, { stock: 1, back: { after: 24, pays: 2.5, chance: 0.4 } }, 'Three hours. The spoon does its own stunts.'],
    ['airline', 'Small airline', 80 * M, { stock: 1, week: -1.5 * M, sell: 0.4 }, 'The fastest way to lose money that also serves nuts.'],
    ['navy', 'Small navy', 110 * M, { stock: 1, week: -1.7 * M, sell: 0.5 }, 'Four ships. The neighbours have stopped waving.'],
  ]],
  ['Sensible things', 'Careful. These make money', [
    ['vineyard', 'Vineyard', 14 * M, { stock: 2, week: 90000, sell: 1, rise: 0.05 }, 'Notes of oak, cherry and unwanted profit.'],
    ['mud', 'A great deal of mud', 22 * M, { stock: 2, week: 60000, sell: 1, rise: 0.12 }, 'They are not making more of it. That is the problem.'],
    ['flats', 'Block of flats', 45 * M, { stock: 3, week: 260000, sell: 1, rise: 0.06 }, 'Eighty tenants, all paying on time. A disaster.'],
    ['painting', 'Painting of a rectangle', 110 * M, { stock: 1, sell: 1, rise: 0.5, back: { after: 26, pays: 1.35, chance: 1 } }, 'A very good rectangle. Somebody will want it back.'],
    ['stadium', 'Stadium', 320 * M, { stock: 1, week: 1.9 * M, sell: 0.95 }, 'The roof opens. Unfortunately, so do the ticket offices.'],
  ]],
  ['Grand gestures', 'Gone, and people clap', [
    ['firework', 'Fireworks, one evening', 400000, { stock: 10 }, 'Nine minutes. The dogs have written to us.'],
    ['parade', 'Parade for no reason', 1.5 * M, { stock: 3 }, 'Forty thousand people came. None of them asked why.'],
    ['hurricane', 'Naming a hurricane', 3 * M, { stock: 1 }, 'They are not for sale. The man was very convincing.'],
    ['statue', 'Statue of your aunt', 6 * M, { stock: 2 }, 'She is pointing at something. I think it is you.'],
    ['opera', 'Opera about you', 14 * M, { stock: 1 }, 'You die in the second act. The critics were relieved.'],
    ['library', 'Town library', 18 * M, { stock: 1, back: { after: 18, pays: 0.25, chance: 1 } }, 'Silence, for everyone. And a tax refund. Sorry.'],
    ['space', 'Ten minutes in space', 30 * M, { stock: 1 }, 'You saw how small it all is. Then you saw the invoice.'],
    ['school', 'New school', 40 * M, { stock: 1, back: { after: 18, pays: 0.25, chance: 1 } }, 'Admirable. The tax office will insist on thanking you.'],
    ['hospital', 'Hospital wing', 70 * M, { stock: 1, back: { after: 18, pays: 0.25, chance: 1 } }, 'The best thing here. Brace for the tax refund.'],
  ]],
];
export const cents = (d) => Math.round(d * 100);
export const ITEMS = SECTIONS.flatMap(([, , list], section) => list.map(([id, name, price, o, quip]) => ({ id, name, quip, section, stock: Infinity, sell: null, rise: 0, back: null, ...o, price: cents(price), week: cents(o.week || 0) })));
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
// 5% a year on the first billion; no interest or bills under $100; no surprises under $5 million.
export const START = 1e11, QUIET = 1e4, CALM = 5e8, RATE = 5, RESTOCK = 10, GROW = 52;
export const WINDFALLS = [
  ['Tax refund. We did not apply.', (s, r) => cents(r.int(12, 40) * 1e5)],
  ['Loyalty points. One percent back on everything.', (s) => Math.floor(s.sum.spent / 100)],
  ['Your aunt had a second sofa. It was stuffed.', (s, r) => cents(r.int(8, 30) * 1e5)],
  ['You won a raffle by standing near it.', (s, r) => cents(r.int(5, 20) * 1e5)],
  ['A cousin repaid a loan. Out of spite.', (s, r) => cents(r.int(10, 35) * 1e5)],
  ['A bank error in your favour. They insist.', (s, r) => cents(r.int(15, 45) * 1e5)],
  ['A twenty in an old coat. Every bit hurts.', () => 2000],
];
export const interest = (cash) => (cash < QUIET ? 0 : Math.floor(Math.min(cash, START) * RATE / 5200));

export function create(seed) {
  const r = rng(`${seed}`);
  return { r, cash: START, week: 0, over: false, lots: [], bought: {}, paid: {}, shelf: [], sum: { interest: 0, rent: 0, back: 0, windfall: 0, sold: 0, spent: 0, bills: 0 }, falls: r.shuffle(WINDFALLS), next: r.int(16, 24) };
}
export const owned = (s, id) => s.lots.reduce((n, l) => n + (l.id === id), 0);
export const left = (s, it) => it.stock - (s.bought[it.id] || 0) + s.shelf.reduce((n, x) => n + (x.id === it.id && x.due <= s.week), 0);
// Rent doubles after a year and triples after two: money makes money.
export const pay = (s, l) => { const w = ITEM[l.id].week; return w > 0 ? Math.floor(w * (GROW + Math.min(2 * GROW, s.week - l.at)) / GROW) : w; };
export function flow(s) { // weekly rent and bills
  let rent = 0, bills = 0;
  for (const l of s.lots) { const w = pay(s, l); if (w > 0) rent += w; else bills -= w; }
  return { rent, bills };
}
export const worth = (s, l) => { const it = ITEM[l.id]; return Math.floor(it.price * (it.sell || 0) * (1 + it.rise * (s.week - l.at) / 52)); };
const finished = (s) => { if (s.cash !== 0) return false; const f = flow(s); if (f.rent > f.bills) return false; s.over = true; return true; };

// Buys up to `n`. Returns { n, cost, over, stuck }, or { why }. Never spends more than there is.
export function buy(s, id, n = 1) {
  const it = ITEM[id]; if (s.over) return { why: 'over' };
  n = Math.min(n, left(s, it)); if (n < 1) return { why: 'stock' };
  const cost = it.price * n; if (cost > s.cash) return { why: 'cash' };
  s.cash -= cost; s.sum.spent += cost; s.bought[id] = (s.bought[id] || 0) + n; s.paid[id] = (s.paid[id] || 0) + cost;
  if (it.week || it.sell !== null || it.back) for (let i = 0; i < n; i++) {
    const hit = it.back && s.r() < it.back.chance;
    s.lots.push({ id, at: s.week, due: it.back ? s.week + it.back.after : null, pays: hit ? Math.round(it.price * it.back.pays) : 0 });
  }
  const over = finished(s); return { n, cost, over, stuck: s.cash === 0 && !over };
}
export function sell(s, id) {
  const i = s.lots.findIndex((l) => l.id === id); if (s.over || i < 0 || ITEM[id].sell === null) return null;
  const [l] = s.lots.splice(i, 1), got = worth(s, l); s.cash += got; s.sum.sold += got; s.shelf.push({ id, due: s.week + RESTOCK });
  return got;
}
// One week passes. Returns what happened, for the page to report.
export function tick(s) {
  if (s.over) return [];
  s.week++; const out = [], got = interest(s.cash), f = flow(s), net = f.rent - f.bills;
  s.cash += got; s.sum.interest += got;
  if (net > 0) { s.cash += net; s.sum.rent += net; }
  else if (net < 0 && s.cash >= QUIET) { // bills larger than the balance take half of it, so they never get the last of it
    const due = -net <= s.cash ? -net : Math.floor(s.cash / 2); s.cash -= due; s.sum.bills += due; if (due < -net) out.push({ type: 'half', pay: due });
  }
  for (const l of s.lots.filter((x) => x.due !== null && x.due <= s.week)) {
    s.lots.splice(s.lots.indexOf(l), 1); s.cash += l.pays; s.sum.back += l.pays; out.push({ type: 'back', id: l.id, pays: l.pays });
  }
  if (s.week >= s.next) {
    s.next = s.week + s.r.int(18, 28);
    if (s.cash >= CALM) { const fall = s.falls.shift(), pays = fall[1](s, s.r); s.falls.push(fall); s.cash += pays; s.sum.windfall += pays; out.push({ type: 'windfall', text: fall[0], pays }); }
  }
  if (finished(s)) out.push({ type: 'over' });
  return out;
}
// Money in always equals money out; the receipt prints both sides.
export const balances = (s) => START + s.sum.interest + s.sum.rent + s.sum.back + s.sum.windfall + s.sum.sold - s.sum.spent - s.sum.bills === s.cash;

export const group = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
export const money = (c) => `${c < 0 ? '-' : ''}$${group(Math.floor(Math.abs(c) / 100))}.${String(Math.abs(c) % 100).padStart(2, '0')}`;
export function short(c) { // price tags: $0.80, $1,900, $2.5 million
  c = Math.abs(c); const d = c / 100;
  if (d >= 1e9) return `$${+(d / 1e9).toFixed(2)} billion`;
  if (d >= 1e6) return `$${+(d / 1e6).toFixed(d < 1e8 ? 2 : 1)} million`;
  return d < 1000 && c % 100 ? money(c) : `$${group(Math.floor(d))}`;
}
export const span = (w) => { const y = Math.floor(w / 52), k = w % 52, p = (n, t) => `${n} ${t}${n === 1 ? '' : 's'}`; return y ? (k ? `${p(y, 'year')} ${p(k, 'week')}` : p(y, 'year')) : p(k, 'week'); };
export const RANKS = [[85, 'Generational talent for loss'], [125, 'Professionally careless'], [200, 'Comfortably ruined'], [312, 'Reluctantly wealthy'], [Infinity, 'Practically a pension fund']];
export const rank = (w) => RANKS.find(([n]) => w <= n)[1];
// Remarks that make the size plain. Every figure is worked out from the state; false means it does not apply.
export const FACTS = [
  (s) => { const n = Math.floor(interest(s.cash) / ITEM.rent.price); return n > 24 && `This week’s interest would pay the rent for ${Math.floor(n / 12)} years.`; },
  (s) => { const n = Math.floor(s.sum.interest / ITEM.house.price); return n > 1 && `Interest so far: ${short(s.sum.interest)}. That is ${group(n)} houses, for waiting.`; },
  (s) => { const y = Math.floor(s.cash / cents(60000)); return y > 100 && `On $60,000 a year, this balance takes ${group(y)} years to earn.`; },
  (s) => { const y = Math.floor(s.cash / 100 / 31557600); return y > 1 && `Counting it at a dollar a second takes ${y} years. No breaks.`; },
  (s) => { const n = Math.floor(s.cash / ITEM.sandwich.price); return n > 1000 && `You can still afford ${group(n)} sandwiches.`; },
  (s) => { const p = s.sum.spent / START * 100; return p > 0 && p < 1 && `You have spent ${p < 0.01 ? 'under 0.01' : p.toFixed(2)}% of it. I would sit down.`; },
  (s) => { const n = Math.floor(interest(s.cash) / ITEM.degree.price); return n > 1 && `Interest this week: ${n} full degrees. Next week, the same again.`; },
];
