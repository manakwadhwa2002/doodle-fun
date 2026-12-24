import { rng } from '../../shared/rng.js';
export const ROUNDS = 5, OVERRUN = 30;
export const TRICKS = {
  quiet: 'No tricks that time.', quick: 'The ticking ran fast.', slow: 'The ticking ran slow.',
  drift: 'The ticking slowed down as you waited.', bell: 'The bell meant nothing.',
};
const RANGES = [[4, 6], [6, 8], [8, 10], [5, 7], [10, 13]];

function tickTimes(trick, until) {
  const out = []; let gap = { quick: 0.8, slow: 1.25, drift: 0.75 }[trick];
  if (gap) for (let t = gap; t < until; t += gap) { out.push(t); if (trick === 'drift') gap *= 1.07; }
  return out;
}
export function makeRounds(seed, quick = false) {
  const r = rng(seed), tricks = ['quiet', ...r.shuffle(['quick', 'slow', 'drift', 'bell'])];
  return RANGES.map(([lo, hi], i) => {
    let tenths; do tenths = r.int(lo * 10, hi * 10); while (tenths % 5 === 0);
    const target = quick ? 0.3 + i / 10 : tenths / 10, trick = tricks[i];
    return { target, trick, ticks: tickTimes(trick, target + OVERRUN), bell: trick === 'bell' ? target * r.range(0.55, 0.75) : null };
  });
}
const cents = (v) => Math.round(v * 100) / 100;
// Signed: negative is early. Both times are rounded first, so the sums on screen add up.
export function error(elapsed, target) { return cents(cents(elapsed) - target); }
export function total(errors) { return cents(errors.reduce((s, e) => s + Math.abs(e), 0)); }
export function lean(errors) { return cents(errors.reduce((s, e) => s + e, 0) / errors.length); }
