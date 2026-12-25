import { ITEMS } from './items.js';
import { rng } from '../../shared/rng.js';
export { ITEMS };
export const item = (id) => ITEMS.find((i) => i.id === id), log = Math.log10;
const UNITS = ITEMS.filter((i) => i.many), WAYS = ['moonway', 'sunway', 'neptune', 'star', 'andro'], THINGS = ITEMS.filter((i) => !WAYS.includes(i.id)); // distances are never an answer to choose
// Three kinds of decree:
//  count: how many `unit` make one `target`? Slider from 1 to 10^span.
//  model: if `big` shrank (or grew) to `as`, what would `other` become? Four choices.
//  place: put `target` on a ruler from `low` to `high`, where equal steps multiply equally.
export const PLAN = ['count', 'model', 'place', 'count', 'model', 'place', 'count', 'finale'], ROUNDS = PLAN.length;
export const CLOSE = 1.35, FAR = 5;
export function modelAnswer(big, as, other) { const m = other.m * as.m / big.m; return { m, near: [...THINGS].sort((a, b) => Math.abs(log(a.m / m)) - Math.abs(log(b.m / m)))[0] }; }
export const MODELS = (() => { // every fair "if this were that" question
  const out = [], tame = ITEMS.filter((i) => i.m >= 5e-4 && i.m <= 400 && i.id !== 'goal');
  for (const big of ITEMS) for (const as of tame) for (const other of ITEMS) {
    if (big === other || as === big || as === other || big.m < 300) continue; const r = Math.abs(log(big.m / other.m)); if (r < 0.7 || r > 13 || log(big.m / as.m) < 1) continue;
    const { m, near } = modelAnswer(big, as, other); if (near === big || near === other || near === as || Math.abs(log(near.m / m)) > log(CLOSE)) continue; out.push({ kind: 'model', big, as, other, m, answer: near });
  }
  return out;
})();
export function makeRun(seed) {
  const r = rng(`ruler:${seed}`), used = new Set(), fresh = (...l) => l.every((i) => !used.has(i.id)), take = (...l) => l.forEach((i) => used.add(i.id));
  const pick = (list, ids) => { const ok = list.filter((q) => fresh(...ids(q))), q = r.pick(ok.length ? ok : list); take(...ids(q)); return q; };
  const counts = (lo, hi) => UNITS.flatMap((unit) => ITEMS.filter((t) => { const d = log(t.m / unit.m); return d >= lo && d <= hi && t.id !== 'all'; }).map((target) => ({ kind: 'count', unit, target })));
  const limits = [[1.2, 4, 0.02], [3, 7.5, 0], [5, 11.5, 0]]; let n = 0;
  return PLAN.map((k) => {
    if (k === 'model') {
      const q = pick(MODELS, (x) => [x.big, x.other, x.as]), wrong = []; used.add(q.answer.id);
      for (const i of r.shuffle(THINGS.filter((x) => x !== q.big && x !== q.other && x !== q.as))) if (wrong.length < 3 && [q.answer, ...wrong].every((w) => Math.abs(log(w.m / i.m)) >= log(FAR)) && Math.abs(log(i.m / q.m)) < 7) wrong.push(i);
      for (const i of THINGS) if (wrong.length < 3 && i !== q.big && i !== q.other && i !== q.as && [q.answer, ...wrong].every((w) => Math.abs(log(w.m / i.m)) >= log(FAR))) wrong.push(i);
      return { ...q, options: r.shuffle([q.answer, ...wrong]) };
    }
    if (k === 'place') {
      const trips = []; for (const low of ITEMS) for (const high of ITEMS) { const d = log(high.m / low.m); if (d < 6 || d > 18) continue; for (const target of ITEMS) { const u = log(target.m / low.m) / d; if (u > 0.12 && u < 0.88) trips.push({ kind: 'place', low, high, target, at: u, span: d }); } }
      return pick(trips, (x) => [x.low, x.high, x.target]);
    }
    if (k === 'finale') { const unit = r.pick(UNITS.filter((u) => u.m >= 0.04 && !used.has(u.id)).concat(item('loo')).slice(0, 6)); return { kind: 'count', finale: true, unit, target: item('all'), span: 32 }; }
    const [lo, hi] = limits[n++], q = pick(counts(lo, hi), (x) => [x.unit, x.target]), d = log(q.target.m / q.unit.m); return { ...q, span: Math.min(14, Math.ceil(d + r.range(0.8, 2.6))) };
  });
}
export const truth = (q) => (q.kind === 'count' ? q.target.m / q.unit.m : q.kind === 'place' ? q.at : q.answer.id);
// answer: count -> decades (0..span), place -> 0..1, model -> item id
export function judge(q, a) {
  if (q.kind === 'model') return { points: a === q.answer.id ? 100 : 0, off: a === q.answer.id ? 1 : Math.max(item(a).m / q.answer.m, q.answer.m / item(a).m), more: item(a).m > q.answer.m, right: a === q.answer.id };
  const err = q.kind === 'count' ? a - log(truth(q)) : (a - q.at) * q.span, f = Math.abs(err) / q.span, right = Math.abs(err) < 0.05 || f < 0.015;
  return { points: right ? 100 : Math.round(100 * 0.5 ** (f * 6)), off: 10 ** Math.abs(err), more: err > 0, right };
}
export const RANKS = [[700, 'Keeper of the Royal Inch', 'You may touch the ruler. Once.'], [580, 'Lord High Estimator', 'Your guesses will be framed.'], [450, 'Viscount Roughly', 'You are now a unit of vagueness.'], [300, 'Court Guesser', 'The jester has asked for his job back.'], [0, 'Sent to measure the moat', 'With a stick of spaghetti.']];
export const rank = (n) => RANKS.find((r) => n >= r[0]);
const NAMES = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion'];
const two = (n) => Number(n.toPrecision(2));
export function countText(n) { let v = two(n); if (v < 1e6) return v.toLocaleString('en'); let k = Math.min(NAMES.length - 1, Math.floor(log(v) / 3 + 1e-9) - 2); return `${two(v / 10 ** (6 + 3 * k)).toLocaleString('en')} ${NAMES[k]}`; }
export const LY = 9.4607e15;
export function lengthText(m) {
  const t = (v, u) => `${two(v).toLocaleString('en', { maximumFractionDigits: 2 })} ${u}`;
  if (m < 1e-6 * 0.9995) return t(m * 1e9, 'nm'); if (m < 1e-3 * 0.9995) return t(m * 1e6, 'µm'); if (m < 0.00995) return t(m * 1e3, 'mm'); if (m < 0.995) return t(m * 100, 'cm'); if (m < 995) return t(m, 'm'); if (m < 9.95e8) return t(m / 1000, 'km'); if (m < 9.95e11) return t(m / 1e9, 'million km'); if (m < LY * 0.995) return t(m / 1e12, 'billion km');
  const y = m / LY; return y < 1e6 * 0.995 ? t(y, two(y) === 1 ? 'light-year' : 'light-years') : y < 1e9 * 0.995 ? t(y / 1e6, 'million light-years') : t(y / 1e9, 'billion light-years');
}
export const offText = (off) => (off < 9.5 ? off.toFixed(1).replace(/\.0$/, '') : countText(off));
