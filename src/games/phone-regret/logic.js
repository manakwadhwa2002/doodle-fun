import { rng } from '../../shared/rng.js';
export const LAUNCHES = 3;
const p = (name, cost, mm, heat, rest = {}) => ({ name, cost, mm, heat, ...rest });
// cost in pounds, mm of thickness, heat adds up; the rest is read by build().
export const PARTS = {
  body: { name: 'Body', opts: [p('Wafer', 60, 4, 2, { tough: 3, style: 4 }), p('Slab', 45, 7, 1, { tough: 5, style: 1 }), p('Folds twice', 95, 10, 1, { tough: 4, style: 7 }), p('Brick', 25, 13, -2, { tough: 10, style: 0 })] },
  battery: { name: 'Battery', opts: [p('Thimble', 8, 0, 0, { power: 34 }), p('Sensible', 20, 1, 0, { power: 74 }), p('Enormous', 40, 5, 1, { power: 150 }), p('Potato', 1, 5, -1, { power: 52, charm: 3 })] },
  screen: { name: 'Screen', opts: [p('Small', 15, 0, 0, { drain: 1, style: 0 }), p('Edge to edge', 38, 0, 1, { drain: 2, style: 4, tough: -1 }), p('Both sides', 60, 1, 2, { drain: 3, style: 6, tough: -2, charm: 2 }), p('Grey paper', 35, 0, 0, { drain: 0, style: -2, charm: 2 })] },
  cams: { name: 'Cameras', opts: [p('Drawn on', 0, 0, 0, { photo: 0, n: 0, charm: 2 }), p('One', 12, 0, 0, { photo: 4, n: 1, drain: 0 }), p('Three', 35, 1, 0, { photo: 7, n: 3, drain: 1, style: 1 }), p('Eleven', 85, 4, 1, { photo: 10, n: 11, drain: 2, style: 3 })] },
  brain: { name: 'Brain', opts: [p('Elderly', 8, 0, 0, { speed: 2, drain: 0 }), p('Brisk', 35, 0, 1, { speed: 6, drain: 1 }), p('Volcanic', 60, 0, 4, { speed: 10, drain: 3, style: 1 }), p('Sighing AI', 50, 0, 2, { speed: 5, drain: 2, style: 4 })] },
  extra: { name: 'Extra', opts: [p('Nothing', 0, 0, 0), p('Tiny fan', 6, 1, -4, { noise: 1, charm: 1 }), p('Rubber bumper', 6, 2, 1, { tough: 4, style: -2 }), p('Free charger', 14, 0, 0, { kind: 3 })] },
  price: { name: 'Price', opts: [p('£199', 0, 0, 0, { price: 199 }), p('£499', 0, 0, 0, { price: 499 }), p('£899', 0, 0, 0, { price: 899, style: 1 }), p('£1,499', 0, 0, 0, { price: 1499, style: 3 })] },
};
export const KEYS = Object.keys(PARTS);
const clamp = (v, a = 0, b = 10) => Math.max(a, Math.min(b, v));
// Turns the seven choices into what the workbench shows. Parts change each other here.
export function build(pick) {
  const o = KEYS.map((k) => PARTS[k].opts[pick[k]]), sum = (f) => o.reduce((s, x) => s + (x[f] || 0), 0), body = pick.body, stuffed = body === 0 && [2, 3].includes(pick.battery);
  const cost = sum('cost'), mm = sum('mm'), hours = Math.round(sum('power') / (1 + sum('drain') * 0.55)), heat = clamp(sum('heat') + (stuffed ? 3 : 0) + (pick.screen === 2 && body === 2 ? 1 : 0), 0, 12);
  const tough = clamp(sum('tough') - (stuffed ? 1 : 0)), style = clamp(sum('style') + (mm <= 7 ? 3 : mm <= 10 ? 1 : mm >= 18 ? -3 : 0)), price = sum('price'), quality = (clamp(hours / 5) + sum('photo') + sum('speed') + tough + style) / 5;
  const value = clamp(5 + quality * 1.3 - price / 130 + sum('kind') * 0.6);
  return { cost, mm, hours, heat, tough, style, photo: sum('photo'), speed: sum('speed'), n: sum('n'), price, value, charm: sum('charm') + (body === 3 ? 2 : 0), noise: sum('noise'), kind: sum('kind'), stuffed };
}
// What the boss wants. ok() reads the build, so the brief shows a live tick.
export const DEMANDS = {
  thin: { text: 'At most 8 mm thick', ok: (b) => b.mm <= 8, why: 'My pockets are a statement.' },
  slim: { text: 'At most 11 mm thick', ok: (b) => b.mm <= 11, why: 'It must fit under a door. Do not ask.' },
  two: { text: 'At least 40 hours of battery', ok: (b) => b.hours >= 40, why: 'I have lost my charger and my patience.' },
  day: { text: 'At least 24 hours of battery', ok: (b) => b.hours >= 24, why: 'A day has 24 hours. I checked.' },
  eleven: { text: 'Exactly eleven cameras', ok: (b) => b.n === 11, why: 'Ten is for cowards.' },
  three: { text: 'At least three cameras', ok: (b) => b.n >= 3, why: 'One for each of my good sides.' },
  rich: { text: 'Price of £1,499', ok: (b) => b.price === 1499, why: 'If they can afford it, we asked too little.' },
  posh: { text: 'Price of at least £899', ok: (b) => b.price >= 899, why: 'Cheap things make me itch.' },
  cheap: { text: 'Price of £199', ok: (b) => b.price === 199, why: 'I promised my mother.' },
  fast: { text: 'Speed of at least 9', ok: (b) => b.speed >= 9, why: 'It should finish before I ask.' },
  cool: { text: 'Heat of 3 or less', ok: (b) => b.heat <= 3, why: 'The last one ironed my trousers.' },
  tough: { text: 'Toughness of at least 6', ok: (b) => b.tough >= 6, why: 'I throw things. Mostly phones.' },
  style: { text: 'Style of at least 8', ok: (b) => b.style >= 8, why: 'I want strangers to resent me.' },
  quiet: { text: 'No fan', ok: (b) => !b.noise, why: 'I heard it breathing.' },
  fun: { text: 'A potato in it somewhere', ok: (b) => b.potato, why: 'Lunch and progress. Together.' },
};
export const WANTS = { photo: 'photos', hours: 'battery', tough: 'toughness', style: 'style', speed: 'speed', value: 'value', slim: 'thinness', cool: 'a cool phone', charm: 'oddness' };
// Reviewers love two things. Their stars come only from those two and from being burnt.
export const CRITICS = {
  sheep: { name: 'Fleece Weekly', who: 'a sheep', likes: ['style', 'slim'] }, mole: { name: 'The Daily Tunnel', who: 'a mole', likes: ['hours', 'tough'] }, magpie: { name: 'Shiny', who: 'a magpie', likes: ['photo', 'style'] },
  tortoise: { name: 'Eventually', who: 'a tortoise', likes: ['tough', 'value'] }, hare: { name: 'Quick Look', who: 'a hare', likes: ['speed', 'slim'] }, hen: { name: 'Coop & Garden', who: 'a hen', likes: ['value', 'photo'] }, frog: { name: 'Pond Life', who: 'a frog', likes: ['charm', 'cool'] }, owl: { name: 'Night Desk', who: 'an owl', likes: ['hours', 'speed'] },
};
export const PRAISE = { photo: 'It photographed my good side and my other side.', hours: 'I charged it once. I have since moved house.', tough: 'I dropped it. The floor apologised.', style: 'People have started asking my opinion.', speed: 'It answered before I had thought of a question.', value: 'I got change, and I respect that.', slim: 'I lost it behind a stamp.', cool: 'Pleasantly room temperature. Rare.', charm: 'I do not understand it. I will never sell it.' };
export const MOAN = { photo: 'Every photo looks like a memory of a photo.', hours: 'It died while I was reading the box.', tough: 'It cracked when I spoke firmly.', style: 'My aunt asked if it was a remote control.', speed: 'I tapped it on Monday. It rang on Thursday.', value: 'I could have bought a small boat.', slim: 'It comes with its own trousers.', cool: 'I made toast near it. By accident.', charm: 'Perfectly normal. I felt nothing.' };
export const SO = { photo: 'The photos are fine if nobody moves.', hours: 'It lasts until the interesting part of the day.', tough: 'Survives a drop. Not two.', style: 'It looks like a phone. That was the plan.', speed: 'Quick enough for bad news.', value: 'The price is only slightly rude.', slim: 'It fits a pocket, if the pocket is willing.', cool: 'Warm, like a hand you did not ask to hold.', charm: 'It has one odd idea, and hides it well.' };
export const feel = (b, k) => (k === 'hours' ? clamp(b.hours / 4.4) : k === 'slim' ? clamp(17 - b.mm) : k === 'cool' ? clamp(10 - b.heat * 1.5) : k === 'charm' ? clamp(b.charm * 1.7) : b[k]);
export function review(id, b, heard = []) { const [x, y] = CRITICS[id].likes, fx = feel(b, x), fy = feel(b, y), raw = (fx + fy) / 2 - fires(b) * 0.8, stars = clamp(Math.round(raw / 1.6 * 2) / 2, 0.5, 5), k = stars >= 3.5 ? (fx >= fy ? x : y) : (fx <= fy ? x : y); const list = stars >= 4 ? PRAISE : stars >= 2.5 ? SO : MOAN; return { id, stars, text: [list[k], list[k === x ? y : x]].find((t) => !heard.includes(t)) || (stars >= 4 ? 'The others are right, which hurts me.' : stars >= 2.5 ? 'See the other reviews. I was at lunch.' : 'The others were far too kind.') }; }
export const fires = (b) => Math.max(0, b.heat - 5);
export const returns = (b) => Math.round(clamp(6 + fires(b) * 9 + Math.max(0, 5 - b.tough) * 5 + Math.max(0, 5 - b.value) * 5 + Math.max(0, 16 - b.hours) * 1.5, 2, 96));
export function launch(pick, brief) {
  const b = facts(pick), done = brief.want.map((k) => DEMANDS[k].ok(b)), said = brief.critics.reduce((a, c) => [...a, review(c, b, a.map((q) => q.text))], []), stars = said.reduce((s, r) => s + r.stars, 0) / 3, back = returns(b), burnt = fires(b);
  const boss = done.filter(Boolean).length * 12, press = Math.round(clamp((stars - 1.5) / 2.7, 0, 1) * 40), calm = Math.round(24 * clamp(1 - (back - 8) / 40, 0, 1)); return { b, done, said, stars, back, burnt, boss, press, calm, score: boss + press + calm };
}
export const facts = (pick) => ({ ...build(pick), potato: pick.battery === 3 });
export const afford = (pick, brief) => build(pick).cost <= brief.budget;
const ALL = (() => { const out = []; const go = (i, a) => { if (i === KEYS.length) { out.push({ ...a }); return; } for (let v = 0; v < 4; v++) { a[KEYS[i]] = v; go(i + 1, a); } }; go(0, {}); return out; })();
export const everything = () => ALL;
const FAMILY = { thin: 'mm', slim: 'mm', two: 'h', day: 'h', eleven: 'c', three: 'c', rich: 'p', posh: 'p', cheap: 'p' };
export const START = { body: 1, battery: 0, screen: 0, cams: 1, brain: 0, extra: 0, price: 1 };
let table = null;
// Keeps a brief only if several quite different phones do well on it and most do not.
export function makeBrief(r, used) {
  table ||= ALL.map((a) => { const b = facts(a); return { a, b, calm: 24 * clamp(1 - (returns(b) - 8) / 40, 0, 1), st: Object.fromEntries(Object.keys(CRITICS).map((c) => [c, review(c, b).stars])) }; });
  let last;
  for (let n = 0; n < 200; n++) {
    const want = r.shuffle(Object.keys(DEMANDS).filter((k) => !used.has(k))).filter((k, i, a) => !FAMILY[k] || a.findIndex((x) => FAMILY[x] === FAMILY[k]) === i).slice(0, 3), critics = r.shuffle(Object.keys(CRITICS)).slice(0, 3), budget = r.int(15, 27) * 10; last = { want, critics, budget };
    let all = 0, good = 0, best = 0; const vary = KEYS.map(() => new Set());
    for (const t of table) { if (t.b.cost > budget) continue; all++; const s = want.filter((k) => DEMANDS[k].ok(t.b)).length * 12 + 40 * clamp((critics.reduce((x, c) => x + t.st[c], 0) / 3 - 1.5) / 2.7, 0, 1) + t.calm; if (s > best) best = s; if (s >= 82) { good++; KEYS.forEach((k, i) => vary[i].add(t.a[k])); } }
    if (best >= 90 && good >= 10 && good / all < 0.02 && vary.filter((s) => s.size > 1).length >= 5 && !DEMANDS[want[0]].ok(facts(START))) return last;
  }
  return last;
}
export function makeRun(seed) { const r = rng(seed), used = new Set(), out = []; for (let i = 0; i < LAUNCHES; i++) { const b = makeBrief(r, used); b.want.forEach((k) => used.add(k)); out.push(b); } return out; }
export const mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
export const heatWord = (h) => (h <= 1 ? 'Cool' : h <= 3 ? 'Mild' : h <= 5 ? 'Hot' : 'On fire');
export const NAMES = ['Grindle One', 'Grindle One Again', 'Grindle Final'];
export const bossSays = (r) => (r.done.every(Boolean) ? (r.stars >= 3.5 ? 'I had this idea in the bath. Well done, me.' : 'Exactly what I asked for. Who asked for this?') : r.done.some(Boolean) ? 'You did some of what I said. Which some?' : 'Did you read the brief, or lick it?');
export const rank = (m) => (m >= 88 ? ['Head of Phones', 'You have been given a bigger desk and a smaller phone.'] : m >= 72 ? ['Trusted designer', 'The boss now takes credit for you by name.'] : m >= 55 ? ['Safe pair of hands', 'Nobody loved it. Nobody sued.'] : m >= 38 ? ['Returns specialist', 'The warehouse knows your handwriting.'] : ['Person of interest', 'The fire service has asked for a word.']);
