import { rng } from '../../shared/rng.js';
export const PLACES = 6, KINDS = ['rose', 'daisy', 'tulip', 'thistle', 'lily'], COLOURS = ['red', 'yellow', 'white', 'blue'];
export const PLAN = [1, 1, 1, 1, 2, 2, 2, 2, 'bee', 2, 3, 3, 'wilt', 3, 3, 4, 4, 4], TOTAL = PLAN.length, SNEEZE = 14;
const PLURAL = { rose: 'roses', daisy: 'daisies', tulip: 'tulips', thistle: 'thistles', lily: 'lilies' };
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

// A bouquet is six places, each null or { kind, colour, tall, wilted }.
const idx = [0, 1, 2, 3, 4, 5];
const at = (b, f) => idx.filter((i) => b[i] && f(b[i]));
const count = (b, f) => at(b, f).length;
const kind = (k) => (s) => s.kind === k, colour = (c) => (s) => s.colour === c, tall = (s) => s.tall;
const pairs = (b) => idx.slice(1).filter((i) => b[i] && b[i - 1]).map((i) => [b[i - 1], b[i]]);
const same = (a, b) => a && b && a.kind === b.kind && a.colour === b.colour && a.tall === b.tall;
const uses = (b, key) => new Set(b.filter(Boolean).map((s) => s[key])).size;
const cross = (xs, ys) => xs.flatMap((x) => ys.filter((y) => y !== x).map((y) => [x, y]));

// Each family lists every version of a demand; only versions true of the hidden bouquet are used.
const say = (text, test) => ({ text, test });
const FAMILIES = [
  [1, 'gaps', () => [say('No gaps. I am paying for six stems.', (b) => count(b, () => true) === 6), say('Leave exactly one gap, for conversation.', (b) => count(b, () => true) === 5)]],
  [1, 'kindMin', () => KINDS.flatMap((k) => [2, 3].map((n) => say(`At least ${WORD[n]} ${PLURAL[k]}.`, (b) => count(b, kind(k)) >= n)))],
  [1, 'noKind', () => KINDS.map((k) => say(`No ${PLURAL[k]}. We have history.`, (b) => !count(b, kind(k))))],
  [1, 'colourMin', () => COLOURS.flatMap((c) => [2, 3].map((n) => say(`At least ${WORD[n]} ${c} flowers.`, (b) => count(b, colour(c)) >= n)))],
  [1, 'noColour', () => COLOURS.map((c) => say(`Nothing ${c}. I will not explain.`, (b) => !count(b, colour(c))))],
  [1, 'kinds', () => [2, 3, 4].map((n) => say(`Exactly ${WORD[n]} kinds of flower.`, (b) => uses(b, 'kind') === n))],
  [1, 'tallN', () => [1, 2, 3, 4].map((n) => say(`Exactly ${WORD[n]} tall ${n > 1 ? 'stems' : 'stem'}.`, (b) => count(b, tall) === n))],
  [2, 'end', () => KINDS.flatMap((k) => [say(`A ${k} in place 1, to greet people.`, (b) => b[0]?.kind === k), say(`A ${k} in place 6, where I can see it.`, (b) => b[5]?.kind === k)])],
  [2, 'noKindPair', () => [say('Neighbours must be different kinds. Otherwise they gossip.', (b) => pairs(b).every(([p, q]) => p.kind !== q.kind))]],
  [2, 'noColourPair', () => [say('Neighbours must be different colours.', (b) => pairs(b).every(([p, q]) => p.colour !== q.colour))]],
  [2, 'leftOf', (w) => cross(COLOURS, COLOURS).filter(([c, d]) => count(w, colour(c)) && count(w, colour(d))).map(([c, d]) => say(`Every ${c} flower to the left of every ${d} one.`, (b) => Math.max(-1, ...at(b, colour(c))) < Math.min(9, ...at(b, colour(d)))))],
  [2, 'more', () => cross(COLOURS, COLOURS).map(([c, d]) => say(`More ${c} flowers than ${d} ones.`, (b) => count(b, colour(c)) > count(b, colour(d))))],
  [2, 'halves', () => [say('As many tall stems in places 1 to 3 as in places 4 to 6.', (b) => at(b, tall).filter((i) => i < 3).length === at(b, tall).filter((i) => i > 2).length)]],
  [2, 'beside', (w) => cross(KINDS, KINDS).filter(([k]) => count(w, kind(k))).map(([k, l]) => say(`Every ${k} must have a ${l} next to it.`, (b) => at(b, kind(k)).every((i) => b[i - 1]?.kind === l || b[i + 1]?.kind === l)))],
  [2, 'apart', (w) => cross(KINDS, KINDS).filter(([k, l]) => count(w, kind(k)) && count(w, kind(l))).map(([k, l]) => say(`Never put a ${k} next to a ${l}. There was an incident.`, (b) => pairs(b).every(([p, q]) => !(p.kind === k && q.kind === l) && !(p.kind === l && q.kind === k))))],
  [2, 'kindShort', (w) => KINDS.filter((k) => count(w, kind(k))).map((k) => say(`All ${PLURAL[k]} must be short. They know what they did.`, (b) => at(b, kind(k)).every((i) => !b[i].tall)))],
  [3, 'bookends', () => [say('Places 1 and 6 must hold the same colour, like bookends.', (b) => !!b[0] && b[0].colour === b[5]?.colour)]],
  [3, 'gapTall', () => [say('No two tall stems side by side. I need to see between them.', (b) => pairs(b).every(([p, q]) => !(p.tall && q.tall)))]],
  [3, 'gang', (w) => (count(w, tall) > 1 ? [say('All tall stems in one unbroken group, like a gang.', (b) => { const t = at(b, tall); return t.length > 0 && t.at(-1) - t[0] === t.length - 1; })] : [])],
  [3, 'mirror', () => [say('The heights must read the same from both ends.', (b) => [0, 1, 2].every((i) => !b[i] === !b[5 - i] && b[i]?.tall === b[5 - i]?.tall))]],
  [3, 'odd', () => COLOURS.map((c) => say(`An odd number of ${c} flowers. Even numbers are smug.`, (b) => count(b, colour(c)) % 2 === 1))],
  [3, 'pact', () => COLOURS.flatMap((c) => KINDS.map((k) => say(`As many ${c} flowers as ${PLURAL[k]}, and at least one of each. They have a pact.`, (b) => count(b, kind(k)) > 0 && count(b, colour(c)) === count(b, kind(k)))))],
  [3, 'head', (w) => KINDS.filter((k) => count(w, kind(k)) > 1).map((k) => say(`Exactly one ${k} must be tall. That one is in charge.`, (b) => count(b, (s) => s.kind === k && s.tall) === 1))],
  [3, 'between', () => COLOURS.map((c) => say(`A ${c} flower somewhere between two neighbours that match each other but not it.`, (b) => at(b, colour(c)).some((i) => b[i - 1] && b[i - 1].colour === b[i + 1]?.colour && b[i - 1].colour !== c)))],
  [3, 'drama', () => [say('Places 3 and 4 must differ in kind, colour and height. I want drama.', (b) => !!b[2] && !!b[3] && b[2].kind !== b[3].kind && b[2].colour !== b[3].colour && b[2].tall !== b[3].tall)]],
  [4, 'twins', () => [say('Somewhere, identical twins: same kind, colour and height. Never side by side.', (b) => pairs(b).every(([p, q]) => !same(p, q)) && cross(idx, idx).some(([i, j]) => same(b[i], b[j])))]],
  [4, 'special', () => [say('Exactly one colour may appear only once. It must feel special.', (b) => COLOURS.filter((c) => count(b, colour(c)) === 1).length === 1)]],
  [4, 'sum', (w) => { const sum = (b) => at(b, tall).reduce((s, i) => s + i + 1, 0), n = sum(w); return n ? [say(`Add up the place numbers of the tall stems. I want ${n}. Do not ask.`, (b) => sum(b) === n)] : []; }],
  [4, 'dizzy', () => [say('The flower nearest me must be short. Tall ones make me dizzy.', (b) => { const s = b.filter(Boolean).at(-1); return !!s && !s.tall; })]],
  [4, 'cousins', () => cross(idx, idx).filter(([i, j]) => j > i + 1).map(([i, j]) => say(`Places ${i + 1} and ${j + 1} must share a kind or a colour, but not both. They are cousins.`, (b) => !!b[i] && !!b[j] && (b[i].kind === b[j].kind) !== (b[i].colour === b[j].colour)))],
  [4, 'haunted', (w) => COLOURS.filter((c) => count(w, colour(c))).map((c) => say(`No ${c} flowers in even places. Even places are haunted.`, (b) => at(b, colour(c)).every((i) => i % 2 === 0)))],
  [4, 'inner', () => COLOURS.map((c) => say(`A tall ${c} flower that is not at either end. It must earn its place.`, (b) => at(b, (s) => s.tall && s.colour === c).some((i) => i > 0 && i < 5)))],
];

export function makeGame(seed) {
  for (let tries = 0; ; tries++) {
    const r = rng(`${seed}:${tries}`), kinds = r.shuffle(KINDS).slice(0, r.int(3, 4)), colours = r.shuffle(COLOURS).slice(0, 3), gap = r() < 0.35 ? r.int(1, 4) : -1;
    const witness = idx.map((i) => (i === gap ? null : { kind: r.pick(kinds), colour: r.pick(colours), tall: r() < 0.45 }));
    const pool = FAMILIES.flatMap(([tier, id, list]) => { const ok = list(witness).filter((d) => d.test(witness)); return ok.length ? [{ tier, id, ...r.pick(ok) }] : []; });
    if (![1, 2, 3, 4].every((t) => pool.filter((d) => d.tier === t).length > PLAN.filter((p) => p === t).length)) continue;
    const spot = r.pick(idx.filter((i) => witness[i])), c = witness[spot].colour;
    pool.push({ tier: 'bee', id: 'bee', bee: spot, text: `A bee has moved into place ${spot + 1}. It will only sit on a ${c} flower.`, test: (b) => b[spot]?.colour === c });
    pool.push({ tier: 'wilt', id: 'wilt', text: 'One stem has wilted. Replace it. We shall not speak of it.', test: (b) => !b.some((s) => s?.wilted) });
    return { seed, witness, pool, active: [], r };
  }
}
// Adds the next demand, choosing one the bouquet breaks if there is one. Returns it with the bouquet, which an event may have changed.
export function nextDemand(game, bouquet) {
  const n = game.active.length, free = game.pool.filter((d) => d.tier === PLAN[n] && !game.active.includes(d));
  const broken = free.filter((d) => !d.test(bouquet)), demand = game.r.pick(broken.length ? broken : free);
  let b = bouquet.slice(), event = null;
  if (demand.id === 'wilt') { const i = game.r.pick(idx.filter((k) => b[k])); if (i !== undefined) { b[i] = { ...b[i], wilted: true }; event = { type: 'wilt', places: [i] }; } }
  if (n === SNEEZE) {
    const two = idx.slice(1).filter((i) => b[i] && b[i - 1] && !same(b[i], b[i - 1]));
    if (two.length) { const i = game.r.pick(two); [b[i - 1], b[i]] = [b[i], b[i - 1]]; event = { type: 'sneeze', places: [i - 1, i] }; }
  }
  game.active.push(demand);
  return { demand, bouquet: b, event };
}
export const met = (game, b) => game.active.map((d) => d.test(b));
// A hint puts one place right, so a few hints always open a way through. Null when nothing differs.
export const HINTS = 3;
export function hint(game, b, fixed = []) {
  const i = idx.find((k) => !fixed.includes(k) && !(b[k] && !b[k].wilted ? same(b[k], game.witness[k]) : !b[k] && !game.witness[k]));
  if (i === undefined) return null;
  const out = b.slice(), s = game.witness[i]; out[i] = s && { ...s, wilted: false };
  return { place: i, bouquet: out };
}
// Every change the player can make. A new kind is a fresh stem; other changes leave a wilted stem wilted.
export function edit(b, i, change) {
  const out = b.slice(), s = b[i];
  if (change.remove) out[i] = null;
  else if (change.to !== undefined) [out[i], out[change.to]] = [out[change.to], out[i]];
  else if (change.kind) out[i] = { colour: 'red', tall: false, ...s, ...change, wilted: false };
  else if (s) out[i] = { ...s, ...change };
  return out;
}
export const VERDICTS = [[18, 'She looked at it for a long time. Then she ate it. It was lunch.'], [14, '“Nearly,” she said, and took the vase.'], [9, 'She paid half, in lettuce.'], [4, 'She has asked for the name of another florist.'], [0, 'She left without the vase. She left very slowly.']];
export const verdict = (n) => VERDICTS.find(([least]) => n >= least)[1];
export const describe = (s) => (s ? `${s.wilted ? 'wilted ' : ''}${s.tall ? 'tall' : 'short'} ${s.colour} ${s.kind}` : 'empty');
