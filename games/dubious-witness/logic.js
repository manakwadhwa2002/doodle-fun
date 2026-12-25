import { rng } from '../../shared/rng.js';
export const CASES = 6;
// Everyone in this town is a white goose, so only clothes, props and height can differ.
export const PARTS = {
  hat: { name: 'Hat', opts: ['None', 'Bowler', 'Beret', 'Boater', 'Bobble'] },
  eyes: { name: 'Glasses', opts: ['None', 'Round', 'Monocle', 'Shades'] },
  lip: { name: 'Moustache', opts: ['None', 'Pencil', 'Walrus', 'Curly'] },
  coat: { name: 'Coat', opts: ['Green', 'Yellow', 'Navy', 'Red'] },
  held: { name: 'Carrying', opts: ['Trout', 'Loaf', 'Brolly', 'Case'] },
  tall: { name: 'Height', opts: ['2 ft', '3 ft', '4 ft', '5 ft', '6 ft'] },
};
export const KEYS = Object.keys(PARTS);
export const SWAP = [1, 0, 3, 2]; // green/yellow and navy/red, through tinted glasses
export const WITNESSES = {
  pip: { name: 'Pip', hint: 'Aged six', habit: 'Everyone looks a foot taller. The rest is right.', says: ['He was a giant. A GIANT.', 'I am this many. He was more.', 'He was as tall as a door. A small door.'] },
  hatter: { name: 'Felt', hint: 'Sells hats', habit: 'Knows the hat. Makes up the rest.', says: ['The hat, I could draw. The goose, less so.', 'There was a goose under it, presumably.', 'I looked up. I always look up.'] },
  ex: { name: 'Gander', hint: 'Divorced', habit: 'Always describes her former husband.', says: ['It was him. It is always him.', 'I would know that goose anywhere. I was married to it.', 'He still has my good saucepan.'] },
  tint: { name: 'Coco', hint: 'Pink specs', habit: 'Mixes up green and yellow, navy and red. The rest is right.', says: ['These glasses are for indoors.', 'Colours are really a mood, are they not?', 'I saw everything, in a sort of peach.'] },
  hedge: { name: 'Privet', hint: 'In a hedge', habit: 'Right about the head. Guesses below the neck.', says: ['I was trimming. Not watching. Trimming.', 'A hedge is a private matter.', 'I saw him clearly, down to the hedge.'] },
  loud: { name: 'Honk', hint: 'Very sure!', habit: 'Certain means wrong! Unsure means right?', says: ['I am never wrong! Ask my first four wives!', 'I would swear to it! I swear at most things!', 'Write it down! In ink!'] },
};
export const WHO = Object.keys(WITNESSES);
export const CRIMES = ['Somebody returned a casserole dish without washing it.', 'Somebody moved a garden fence four inches. Twice.', 'Somebody took nine free samples and no cheese.', 'Somebody replied to all 600 members of the choir.', 'Somebody reserved a sunbed with a single sock.', 'Somebody entered a shop-bought sponge in the village show.', 'Somebody set every clock in the library to lunch.', 'Somebody taught the vicar\'s parrot the word "allegedly".', 'Somebody parked across two spaces and a flower bed.', 'Somebody finished the communal jigsaw and kept a piece.', 'Somebody left one biscuit so it was not their job to buy more.', 'Somebody clapped between the movements. With confidence.', 'Somebody put a wet spoon in the sugar.', 'Somebody asked a question at 4:59, in a meeting ending at 5.', 'Somebody has been watering the plastic plants.', 'Somebody wrote "wash me" on a clean van.', 'Somebody ironed a map, and now nobody can find the station.', 'Somebody queued twice and called it networking.'];
export const CLOSE = ['I want it noted that the spoon was already damp.', 'I did it. I would do it again on a Tuesday.', 'You have no idea how good it felt.', 'My lawyer is a swan. Good luck.', 'Fine. But that is not my best side.', 'I was going to confess after lunch.', 'Who told you? Was it the hedge?', 'Can the photo be retaken? I blinked.'];
const mode = (who, k, sure) => ({ pip: k === 'tall' ? 'shift' : 'true', hatter: k === 'hat' ? 'true' : 'false', ex: 'none', tint: k === 'coat' ? 'swap' : 'true', hedge: ['hat', 'eyes', 'lip'].includes(k) ? 'true' : 'false', loud: sure ? 'false' : 'true' })[who];
// What a claim really means to somebody who knows the witness; null when it settles nothing.
export function meaning(who, k, c) { const m = mode(who, k, c.sure); return m === 'true' ? c.v : m === 'shift' ? c.v - 1 : m === 'swap' ? SWAP[c.v] : null; }
const COUNT = Object.fromEntries(KEYS.map((k) => [k, PARTS[k].opts.length]));
const other = (r, k, not) => { const v = r.int(0, COUNT[k] - 2); return v >= not ? v + 1 : v; };

function roster(r) {
  const lead = r.shuffle(['pip', 'pip', 'pip', 'tint', 'tint', 'tint']);
  // Mr Felt and Mrs Gander together settle too little; each of the other five pairs may appear.
  for (let n = 0; n < 300; n++) { const s = r.shuffle(['hatter', 'hatter', 'hatter', 'ex', 'ex', 'ex', 'hedge', 'hedge', 'hedge', 'loud', 'loud', 'loud']), pairs = lead.map((_, i) => s.slice(i * 2, i * 2 + 2)); if (pairs.every(([a, b]) => a !== b && !(a + b === 'hatterex' || a + b === 'exhatter'))) return pairs.map((p, i) => r.shuffle([lead[i], ...p])); }
  return lead.map((l, i) => [l, ...[['hatter', 'hedge'], ['ex', 'loud'], ['hatter', 'loud'], ['ex', 'hedge'], ['hatter', 'loud'], ['ex', 'hedge']][i]]);
}
function testify(r, who, truth, ex) {
  const rest = (k) => r.shuffle(KEYS.filter((x) => x !== k)); let ks;
  if (who === 'pip') ks = ['tall', ...rest('tall').slice(0, 3)]; else if (who === 'hatter') ks = ['hat', ...rest('hat').slice(0, 3)]; else if (who === 'tint') ks = ['coat', ...rest('coat').slice(0, 3)];
  else if (who === 'ex') ks = ex.keys; else if (who === 'hedge') ks = [...r.shuffle(['hat', 'eyes', 'lip']).slice(0, r.int(2, 3)), ...r.shuffle(['coat', 'held']).slice(0, r.int(1, 2))]; else ks = r.shuffle(KEYS).slice(0, 4);
  const say = {}; ks.forEach((k, i) => { const sure = who === 'loud' ? i < 2 : undefined, m = mode(who, k, sure), t = truth[k]; say[k] = { v: m === 'true' ? t : m === 'shift' ? t + 1 : m === 'swap' ? SWAP[t] : m === 'none' ? ex.look[k] : other(r, k, t), ...(who === 'loud' ? { sure } : {}) }; });
  return say;
}
export function makeRun(seed) {
  const r = rng(seed), look = () => Object.fromEntries(KEYS.map((k) => [k, r.int(0, COUNT[k] - 1)])), ex = { look: look(), keys: r.shuffle(KEYS).slice(0, 4) }, crimes = r.shuffle(CRIMES), last = r.shuffle(CLOSE);
  return roster(r).map((who, i) => {
    for (let n = 0; ; n++) {
      const truth = look(); if (who.includes('pip')) truth.tall = Math.min(3, truth.tall);
      const says = who.map((w) => testify(r, w, truth, ex)), settled = KEYS.every((k) => who.some((w, j) => says[j][k] && meaning(w, k, says[j][k]) !== null)), traps = KEYS.filter((k) => says.some((s) => s[k] && s[k].v !== truth[k])).length;
      if ((settled && traps >= 4) || n > 4000) return { truth, who, says, crime: crimes[i], close: last[i], quote: who.map((w) => r.pick(WITNESSES[w].says)) };
    }
  });
}
export const start = () => ({ hat: 0, eyes: 0, lip: 0, coat: 0, held: 0, tall: 2 });
// One foot out on height is worth half.
export const mark = (k, guess, truth) => (guess === truth ? 1 : k === 'tall' && Math.abs(guess - truth) === 1 ? 0.5 : 0);
export const scoreCase = (g, t) => Math.round(100 * KEYS.reduce((s, k) => s + mark(k, g[k], t[k]), 0) / KEYS.length);
export const mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
export const claimText = (k, c) => PARTS[k].opts[c.v] + (c.sure === true ? '!' : c.sure === false ? '?' : '');
export const verdict = (s) => (s === 100 ? 'That is him exactly. He asked for a copy.' : s >= 80 ? 'Close enough to arrest. He came quietly.' : s >= 50 ? 'There is a resemblance, in poor light.' : s >= 25 ? 'You have drawn a different goose. She is upset.' : 'This goose does not exist. He has an alibi.');
export const rank = (m) => (m >= 95 ? ['Chief Inspector', 'Witnesses now simply tell you the truth, to save time.'] : m >= 80 ? ['Sharp detective', 'You know who to believe, and it is mostly a six-year-old.'] : m >= 60 ? ['Decent constable', 'Most of the right geese are behind bars.'] : m >= 40 ? ['Hopeful sketcher', 'Several innocent geese have been asked to stay in town.'] : ['Abstract artist', 'The portraits are strong. The arrests are not.']);
