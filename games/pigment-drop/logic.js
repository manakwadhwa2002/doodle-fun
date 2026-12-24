import { rng } from '../../shared/rng.js';
export const ROUNDS = 5, LIMIT = 12, UNDOS = 3;
// `s` is how strongly one drop counts in the mix.
export const PIGMENTS = [
  { name: 'Lemon yellow', rgb: [250, 212, 28], s: 1.6 }, { name: 'Madder red', rgb: [196, 32, 48], s: 1 },
  { name: 'Cobalt blue', rgb: [24, 74, 178], s: 1 }, { name: 'Fern green', rgb: [36, 122, 58], s: 1 },
  { name: 'Chalk white', rgb: [250, 248, 242], s: 4 }, { name: 'Soot black', rgb: [30, 28, 30], s: 0.12 },
];
const PLAN = [{ kinds: 2, drops: [3, 4] }, { kinds: 2, drops: [4, 5] }, { kinds: 3, drops: [4, 6] }, { kinds: 3, drops: [6, 8] }, { kinds: 4, drops: [7, 10] }];
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const gam = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
// Kubelka-Munk: a pigment's absorption over scattering, per channel, adds up by amount.
const KS = PIGMENTS.map((p) => p.rgb.map((v) => { const R = lin(v); return (1 - R) ** 2 / (2 * R); }));

// counts: drops of each pigment. Returns sRGB 0-255, or null for an empty bowl.
export function mix(counts) {
  const total = counts.reduce((s, n, p) => s + n * PIGMENTS[p].s, 0);
  if (!total) return null;
  return [0, 1, 2].map((ch) => {
    const q = counts.reduce((s, n, p) => s + n * PIGMENTS[p].s * KS[p][ch], 0) / total;
    return gam(1 + q - Math.sqrt(q * q + 2 * q));
  });
}
export function oklab(rgb) {
  const [r, g, b] = rgb.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export function distance(a, b) { const p = oklab(a), q = oklab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
export function match(a, b) { return a && b ? Math.max(0, Math.round(100 - 300 * distance(a, b))) : 0; }

const NOUNS = {
  grey: ['Pebble', 'Drizzle', 'Pigeon', 'Slate'], brown: ['Teapot', 'Walnut', 'Saddle', 'Gravy'], red: ['Brick', 'Radish', 'Curtain', 'Barn'], pink: ['Sorbet', 'Slipper', 'Peony', 'Blush'],
  orange: ['Marmalade', 'Pumpkin', 'Apricot', 'Ember'], yellow: ['Custard', 'Canary', 'Mustard', 'Haystack'], green: ['Moss', 'Pickle', 'Hedge', 'Pond'], blue: ['Harbour', 'Dungaree', 'Lagoon', 'Teacup'], purple: ['Plum', 'Thistle', 'Velvet', 'Beetroot'],
};
const MOODS = ['Sleepy', 'Proud', 'Damp', 'Polite', 'Dusty', 'Secret', 'Sunday', 'Nervous', 'Lucky', 'Quiet', 'Borrowed', 'Stubborn'];
export function family(rgb) {
  const [L, a, b] = oklab(rgb), C = Math.hypot(a, b), h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
  if (C < 0.03) return 'grey';
  if (h >= 330 || h < 40) return L > 0.62 ? 'pink' : 'red';
  if (h < 75) return C > 0.13 && L > 0.5 ? 'orange' : L > 0.62 ? 'pink' : 'brown';
  if (h < 112) return L > 0.6 ? 'yellow' : 'brown';
  return h < 190 ? 'green' : h < 280 ? 'blue' : 'purple';
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export function makeDay(seed) {
  const r = rng(seed);
  for (;;) { const day = tryDay(r); if (day) return day; }
}
// Gives up after too many rejected recipes, so an unlucky start cannot get stuck.
function tryDay(r) {
  const moods = r.shuffle(MOODS), out = [];
  for (const [i, p] of PLAN.entries()) {
    for (let tries = 0; out.length === i; tries++) {
      if (tries > 300) return null;
      const kinds = r.shuffle([0, 1, 2, 3, 4, 5]).slice(0, p.kinds), recipe = [0, 0, 0, 0, 0, 0], drops = r.int(...p.drops);
      kinds.forEach((k) => recipe[k]++);
      for (let n = p.kinds; n < drops; n++) recipe[r.pick(kinds)]++;
      const rgb = mix(recipe);
      if (recipe.reduce(gcd) !== 1 || recipe[5] > 2 || oklab(rgb)[0] < 0.32) continue;
      // No single pigment comes close, every pigment in the recipe matters, and the day's colours differ.
      if (PIGMENTS.some((q) => match(q.rgb, rgb) > 80)) continue;
      if (kinds.some((k) => match(mix(recipe.map((n, j) => (j === k ? 0 : n))), rgb) > 90)) continue;
      if (out.some((o) => distance(o.rgb, rgb) < 0.12)) continue;
      out.push({ recipe, rgb, kinds: p.kinds, name: `${moods[i]} ${r.pick(NOUNS[family(rgb)])}` });
    }
  }
  return out;
}
// Saved progress, or a fresh start if it is missing or damaged. `cards` holds the drops of each submitted card.
export function resume(kept) {
  const drops = (a) => Array.isArray(a) && a.length <= LIMIT && a.every((k) => Number.isInteger(k) && k >= 0 && k < PIGMENTS.length);
  const { cards, used, undos } = kept || {};
  const ok = Array.isArray(cards) && cards.length <= ROUNDS && cards.every((c) => drops(c) && c.length) && drops(used) && Number.isInteger(undos) && undos >= 0 && undos <= UNDOS;
  return ok ? { cards: cards.map((c) => [...c]), used: [...used], undos } : { cards: [], used: [], undos: UNDOS };
}
