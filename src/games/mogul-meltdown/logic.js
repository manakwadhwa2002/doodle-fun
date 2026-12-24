import { rng } from '../../shared/rng.js';
export const RUN = 90, START = 1000, CREWS = 2, OFFERS = 3;
export const SETS = { music: 'Music', garden: 'Garden', beast: 'Beasts', pomp: 'Pomp' };
// price in kg of ice, worth in splendour, time in seconds, melt: change to the melt rate once finished.
export const ITEMS = [
  { id: 'trumpet', name: 'Trumpet for a snail', set: 'music', price: 27, worth: 36, time: 8 },
  { id: 'piano', name: 'Piano with one key', set: 'music', price: 57, worth: 95, time: 15 },
  { id: 'gong', name: 'Gong that whispers', set: 'music', price: 41, worth: 62, time: 11 },
  { id: 'organ', name: 'Draughty organ', set: 'music', price: 49, worth: 28, time: 9, melt: -0.3 },
  { id: 'kettles', name: 'Choir of kettles', set: 'music', price: 64, worth: 150, time: 14, melt: 0.3 },
  { id: 'cactus', name: 'Cactus in velvet', set: 'garden', price: 25, worth: 34, time: 8 },
  { id: 'lawn', name: 'Lawn for one shoe', set: 'garden', price: 38, worth: 60, time: 11 },
  { id: 'hedge', name: 'Hedge shaped as a hedge', set: 'garden', price: 59, worth: 98, time: 15 },
  { id: 'cloud', name: 'Cloud on a lead', set: 'garden', price: 50, worth: 28, time: 9, melt: -0.3 },
  { id: 'soup', name: 'Soup fountain', set: 'garden', price: 67, worth: 155, time: 14, melt: 0.3 },
  { id: 'worm', name: 'Gold-plated worm', set: 'beast', price: 24, worth: 33, time: 8 },
  { id: 'pea', name: 'Aquarium for a pea', set: 'beast', price: 39, worth: 61, time: 11 },
  { id: 'tortoise', name: 'Tortoise limousine', set: 'beast', price: 62, worth: 102, time: 17 },
  { id: 'penguin', name: 'Penguin with a fan', set: 'beast', price: 48, worth: 26, time: 9, melt: -0.3 },
  { id: 'dragon', name: 'Polite small dragon', set: 'beast', price: 63, worth: 148, time: 14, melt: 0.3 },
  { id: 'egg', name: 'Crown for a boiled egg', set: 'pomp', price: 28, worth: 38, time: 8 },
  { id: 'stairs', name: 'Stairs to nowhere', set: 'pomp', price: 42, worth: 65, time: 12 },
  { id: 'statue', name: 'Statue of your elbow', set: 'pomp', price: 60, worth: 100, time: 15 },
  { id: 'parasol', name: 'Excessive parasol', set: 'pomp', price: 52, worth: 30, time: 9, melt: -0.3 },
  { id: 'volcano', name: 'Desk volcano', set: 'pomp', price: 66, worth: 152, time: 14, melt: 0.3 },
];
export function create(seed) {
  const s = { r: rng(seed), t: 0, ice: START, score: 0, jobs: [], done: [], offers: [], over: false };
  for (let i = 0; i < OFFERS; i++) s.offers[i] = draw(s);
  return s;
}
const taken = (s) => [...s.jobs, ...s.done, ...s.offers].filter(Boolean).map((o) => o.id);
function draw(s) {
  const used = taken(s), pool = ITEMS.filter((i) => !used.includes(i.id));
  if (!pool.length) return null;
  const item = s.r.pick(pool), life = s.r.range(9, 14);
  return { ...item, price: Math.round(item.price * s.r.range(0.65, 1.45)), life, left: life };
}
export const owned = (s, set) => [...s.jobs, ...s.done].filter((o) => o.set === set).length;
// First of a set counts once, then x1.5, x2, x2.5, x3.
export const multiplier = (n) => 1 + 0.5 * n;
export const value = (s, o) => Math.round(o.worth * multiplier(owned(s, o.set)));
export const meltFactor = (s) => Math.min(2.5, Math.max(0.3, s.done.reduce((f, o) => f * (1 + (o.melt || 0)), 1)));
export const meltRate = (s) => (6.6 + 0.011 * s.ice) * (0.7 + 0.7 * s.t / RUN) * meltFactor(s);
// Why an offer cannot be bought right now, or '' if it can.
export function blocked(s, o) {
  if (!o || s.over) return 'gone';
  if (s.t + o.time > RUN) return 'late';
  if (o.price > s.ice) return 'dear';
  return s.jobs.length >= CREWS ? 'busy' : '';
}
export function buy(s, i) {
  const o = s.offers[i];
  if (blocked(s, o)) return null;
  const job = { ...o, gain: value(s, o), left: o.time, slot: s.jobs.length + s.done.length };
  s.ice -= o.price; s.jobs.push(job); s.offers[i] = draw(s);
  return job;
}
// Advances the run and returns what happened: finished jobs, changed offers, the end.
export function step(s, dt) {
  const events = [];
  if (s.over) return events;
  s.ice = Math.max(0, s.ice - meltRate(s) * dt); s.t += dt;
  for (const j of [...s.jobs]) if ((j.left -= dt) <= 1e-6) {
    s.jobs.splice(s.jobs.indexOf(j), 1); s.done.push(j); s.score += j.gain; events.push({ type: 'built', item: j });
  }
  s.offers.forEach((o, i) => { if (o && (o.left -= dt) <= 0) { s.offers[i] = null; s.offers[i] = draw(s); events.push({ type: 'offer', i }); } });
  if (s.t >= RUN - 1e-6 || (s.ice <= 0 && !s.jobs.length)) { s.over = true; events.push({ type: 'end' }); }
  return events;
}
export const RANKS = [[1700, 'Sovereign of the Puddle'], [1250, 'Grand Extravagance'], [850, 'Accomplished Spender'], [400, 'Damp Aristocrat'], [0, 'Owner of a Wet Tray']];
export const rank = (score) => RANKS.find(([n]) => score >= n)[1];
