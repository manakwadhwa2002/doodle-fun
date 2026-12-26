import { rng, hash } from '../../shared/rng.js';
export const W = 720, H = 600, CLIENTS = 5, STARS = 14, WISHES = 3;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// An invented sky: a jittered grid, so stars never crowd each other.
export function makeSky(r) {
  const cells = r.shuffle(Array.from({ length: 20 }, (_, i) => i)).slice(0, STARS).sort((a, b) => a - b);
  const stars = cells.map((c) => ({ x: Math.round(80 + (c % 5) * 140 + r.range(-24, 24)), y: Math.round(66 + Math.floor(c / 5) * 132 + r.range(-20, 20)), size: r.range(0.55, 0.85) })), [b, d] = r.shuffle(stars.map((_, i) => i));
  stars[b].size = 1.5; stars[d].size = 0.95; return { stars, bright: b, red: d };
}
// The star an arrow key moves to: the nearest roughly that way, else the least sideways one.
export function toward(stars, from, dx, dy) {
  let best = null, least = Infinity, wide = null, most = Infinity;
  stars.forEach((q, i) => { const x = q.x - stars[from].x, y = q.y - stars[from].y, on = x * dx + y * dy, off = Math.abs(x * dy - y * dx); if (i === from || on <= 4) return; if (off <= on * 1.6 && on + off * 1.4 < least) { least = on + off * 1.4; best = i; } if (off + on < most) { most = off + on; wide = i; } }); return best ?? wide;
}
export const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const meet = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
export const ink = (stars, lines) => lines.reduce((s, [a, b]) => s + dist(stars[a], stars[b]), 0);
// How well the shape matches its reflection, 0 to 100, for the best of 36 mirrors through its middle.
export function balance(stars, lines) {
  if (!lines.length) return 0; const pts = [];
  for (const [a, b] of lines) { const p = stars[a], q = stars[b], n = Math.max(2, Math.round(dist(p, q) / 24)); for (let i = 0; i <= n; i++) pts.push([p.x + (q.x - p.x) * i / n, p.y + (q.y - p.y) * i / n]); }
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, size = Math.sqrt(pts.reduce((s, p) => s + (p[0] - cx) ** 2 + (p[1] - cy) ** 2, 0) / pts.length); let best = Infinity;
  for (let k = 0; k < 36; k++) { const t = k / 36 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); let sum = 0; for (const [x, y] of pts) { const dx = x - cx, dy = y - cy, mx = cx + dx * c + dy * s, my = cy + dx * s - dy * c; let m = Infinity; for (const [a, b] of lines) { const p = stars[a], q = stars[b], ux = q.x - p.x, uy = q.y - p.y, h = Math.max(0, Math.min(1, ((mx - p.x) * ux + (my - p.y) * uy) / (ux * ux + uy * uy))), d = (mx - p.x - ux * h) ** 2 + (my - p.y - uy * h) ** 2; if (d < m) m = d; } sum += Math.sqrt(m); } best = Math.min(best, sum / pts.length); }
  return Math.round(100 * Math.max(0, 1 - best / size * 2.2));
}
export function measure(sky, lines, full = true) {
  const { stars } = sky, deg = {}, up = {}, find = (x) => { while (up[x] !== x) x = up[x]; return x; };
  for (const [a, b] of lines) { for (const v of [a, b]) { deg[v] = (deg[v] || 0) + 1; up[v] ??= v; } up[find(a)] = find(b); }
  const used = Object.keys(deg).map(Number), n = used.length, pieces = used.filter((v) => up[v] === v).length, xs = used.map((v) => stars[v].x), ys = used.map((v) => stars[v].y), wide = n ? Math.max(...xs) - Math.min(...xs) : 0, high = n ? Math.max(...ys) - Math.min(...ys) : 0; let crossings = 0;
  lines.forEach(([a, b], i) => { for (let j = 0; j < i; j++) { const [c, d] = lines[j]; if (a !== c && a !== d && b !== c && b !== d && meet(stars[a], stars[b], stars[c], stars[d])) crossings++; } });
  return { stars: n, lines: lines.length, pieces, loops: lines.length - n + pieces, crossings, ends: used.filter((v) => deg[v] === 1).length, hub: Math.max(0, ...Object.values(deg)), wide, high, longest: Math.max(0, ...lines.map(([a, b]) => dist(stars[a], stars[b]))), bright: sky.bright in deg, red: sky.red in deg, ink: ink(stars, lines), balance: full ? balance(stars, lines) : 0 };
}
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'];
export const word = (n) => NUM[n] ?? String(n);
const pl = (n, s) => `${n === 0 ? 'No' : `Exactly ${word(n)}`} ${s}${n === 1 ? '' : 's'}`;
// A wish: family, text, test. Families never repeat for one client.
const W1 = (family, id, text, ok, need) => ({ family, id, text, ok, need });
export const WISH = Object.fromEntries([
  ...[5, 6, 7, 8, 9].map((k) => W1('stars', `stars${k}`, pl(k, 'star'), (f) => f.stars === k)),
  ...[0, 1, 2, 3].map((k) => W1('loops', `loops${k}`, pl(k, 'loop'), (f) => f.lines > 0 && f.loops === k)),
  ...[0, 1, 2, 3].map((k) => W1('cross', `cross${k}`, k ? pl(k, 'crossing') : 'No crossed lines', (f) => f.lines > 0 && f.crossings === k)),
  ...[0, 1, 2, 3, 4].map((k) => W1('ends', `ends${k}`, pl(k, 'loose end'), (f) => f.lines > 0 && f.ends === k)),
  W1('hub', 'hub4', 'A star with four or more lines', (f) => f.hub >= 4), W1('hub', 'hub2', 'No star with over two lines', (f) => f.lines > 0 && f.hub <= 2),
  W1('pieces', 'pieces2', 'Two separate pieces', (f) => f.pieces === 2),
  W1('bright', 'bright', 'Use the brightest star', (f) => f.bright), W1('red', 'red', 'Use the red, ringed star', (f) => f.red), W1('red', 'nored', 'Leave out the red, ringed star', (f) => f.lines > 0 && !f.red),
  W1('shape', 'wide', 'Twice as wide as it is high', (f) => f.lines > 0 && f.wide >= 2 * f.high), W1('shape', 'tall', 'Taller than it is wide', (f) => f.high > f.wide), W1('shape', 'span', 'Reach from far left to far right', (f) => f.wide >= 500),
  W1('long', 'long', 'One very long line', (f) => f.longest >= 330), W1('long', 'short', 'Only short lines', (f) => f.lines > 0 && f.longest <= 190),
  W1('balance', 'balance', 'Balance of 75 or more', (f) => f.balance >= 75, true),
].map((w) => [w.id, w]));
const AIM = ['stars', 'loops', 'cross', 'ends', 'hub', 'pieces'];

function doodle(r, sky) {
  const near = (v, not) => sky.stars.map((s, i) => [i, dist(s, sky.stars[v]) * r.range(0.7, 1.5)]).filter(([i]) => i !== v && !not.includes(i)).sort((a, b) => a[1] - b[1])[0]?.[0], n = r.int(4, 9), used = [r.pick([sky.bright, sky.red, r.int(0, STARS - 1)])], lines = [], have = new Set(), add = (a, b) => { if (a === undefined || b === undefined || a === b || have.has(key(a, b))) return; have.add(key(a, b)); lines.push([a, b]); }, hub = r() < 0.3, split = r() < 0.2;
  while (used.length < n) { const from = hub ? used[0] : r() < 0.72 ? used.at(-1) : r.pick(used); if (split && used.length === 3) { const free = sky.stars.map((_, i) => i).filter((i) => !used.includes(i)), a = r.pick(free), b = near(a, used); add(a, b); used.push(a, b); continue; } const to = r() < 0.12 ? r.pick(sky.stars.map((_, i) => i).filter((i) => !used.includes(i))) : near(from, used); add(from, to); used.push(to); }
  for (let i = r.int(0, 4); i > 0; i--) add(r.pick(used), r.pick(used)); return lines;
}
const pass = (sky, lines, ids) => { const f = measure(sky, lines, ids.includes('balance')); return ids.every((i) => WISH[i].ok(f)); };
// Shortens a drawing while every wish stays true.
function shorten(r, sky, lines, ids) {
  let best = lines, len = ink(sky.stars, lines);
  for (let i = 0; i < 700; i++) { let t = best.slice(); const p = r(), k = r.int(0, t.length - 1); if (p < 0.2 && t.length > 1) t.splice(k, 1); else if (p < 0.8) { const [a, b] = t[k], c = r.int(0, STARS - 1); t[k] = r() < 0.5 ? [a, c] : [c, b]; if (r() < 0.4) { const j = r.int(0, t.length - 1), [d, e] = t[j]; t[j] = r() < 0.5 ? [d, r.int(0, STARS - 1)] : [r.int(0, STARS - 1), e]; } } else { const v = r.int(0, STARS - 1), u = r.int(0, STARS - 1); t = t.map(([a, b]) => [a === v ? u : a, b === v ? u : b]); }
    if (t.some(([a, b]) => a === b) || new Set(t.map(([a, b]) => key(a, b))).size < t.length) continue; const l = ink(sky.stars, t); if (l < len - 0.01 && pass(sky, t, ids)) { best = t; len = l; } }
  return best;
}
export const PEOPLE = [
  ['Clive, a stoat in payroll', 'Make it look like I planned this.'], ['Brenda, a hen between jobs', 'My last sign was just a dot.'], ['Otis, a newt with an app', 'I need a logo by lunch.'], ['Hilary, a moose who emails', 'I expect a reply within the hour.'], ['Rupert, a shrew in sales', 'Something that shouts discount.'], ['Agnes, a snail with savings', 'Take your time. I did.'],
  ['Derek, a weasel on a break', 'I have eleven minutes.'], ['Pauline, a gull in property', 'It must look bigger than it is.'], ['Norris, a mole with meetings', 'I have not seen the sky since March.'], ['Wendy, a yak in transport', 'No delays, please. Ironic, I know.'], ['Humphrey, a retired otter', 'I collect these now. And string.'], ['Yvonne, a llama upstairs', 'My neighbour got a nicer one.'],
  ['Trevor, a pigeon in IT', 'Have you tried moving the stars?'], ['Joyce, a badger who budgets', 'I will need a receipt.'], ['Milo, an intern and a duckling', 'My boss asked for a vibe.'], ['Fergus, a goose on the board', 'I have notes already.'],
];
export function makeClient(r, i, used) {
  for (let n = 0; ; n++) {
    const sky = makeSky(r), first = doodle(r, sky), f = measure(sky, first), fit = r.shuffle(Object.values(WISH).filter((w) => w.ok(f) && (n > 400 || !used.has(w.id)))), pick = [];
    for (const w of [...fit.filter((x) => AIM.includes(x.family)).slice(0, 2), ...fit]) if (pick.length < WISHES && !pick.some((p) => p.family === w.family)) pick.push(w);
    if (pick.length < WISHES || (i === 0 && pick.some((w) => w.need || ['cross2', 'cross3', 'loops3'].includes(w.id)))) continue;
    const ids = pick.map((w) => w.id), drawing = shorten(r, sky, first, ids); if (drawing.length < 4) continue;
    ids.forEach((x) => used.add(x)); const par = ink(sky.stars, drawing); return { sky, wishes: ids, drawing, par, pot: Math.ceil(par * 1.45) };
  }
}
export function makeRun(seed) { const r = rng(seed), used = new Set(), who = r.shuffle(PEOPLE); return Array.from({ length: CLIENTS }, (_, i) => ({ ...makeClient(r, i, used), name: who[i][0], says: who[i][1] })); }
export function judge(client, lines) {
  const f = measure(client.sky, lines), met = client.wishes.map((w) => WISH[w].ok(f)), n = met.filter(Boolean).length, spare = Math.max(0, Math.min(1, (client.pot - f.ink) / (client.pot - client.par))), thrift = Math.round(25 * spare * n / WISHES); return { f, met, n, thrift, score: n * 25 + thrift };
}
export const mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);

// The reading. {n} stars, {m} lines, {k} the number the sentence is about.
export const NOUNS = {
  tangle: ['Extension Lead', 'Headphone Knot', 'Family Tree', 'Travel Refund', 'Group Chat', 'Bus Map', 'Knitting Emergency'], ring: ['Paperweight', 'Doorbell', 'Biscuit Tin', 'Roundabout', 'Dinner Plate', 'Spare Tyre', 'Porthole'],
  rings: ['Spectacles', 'Tandem', 'Filing Cabinet', 'Egg Box', 'Double Sink', 'Radiator', 'Waffle'], line: ['Garden Hose', 'Queue', 'Shoelace', 'Draught Excluder', 'Curtain Rail', 'Loose Cable', 'Ladder'],
  fork: ['Coat Stand', 'Garden Rake', 'Hat Rack', 'Aerial', 'Umbrella Frame', 'Whisk', 'Tent Pole'], hub: ['Ceiling Fan', 'Office Chair', 'Sprinkler', 'Dandelion', 'Junction Box', 'Desk Fan', 'Cartwheel'], parts: ['Lost Glove', 'Flat-Pack Shelf', 'Missing Lid', 'Odd Sock', 'Half Kettle', 'Broken Biscuit', 'Two-Part Form'],
};
export const ADJS = {
  few: ['Minor', 'Modest', 'Unfinished', 'Early', 'Thrifty', 'Part-Time'], many: ['Overstaffed', 'Elaborate', 'Overbooked', 'Municipal', 'Ambitious', 'Crowded'], even: ['Sensible', 'Level', 'Punctual', 'Certified', 'Reasonable', 'Upright'],
  odd: ['Leaning', 'Reluctant', 'Improvised', 'Sideways', 'Wayward', 'Crooked'], bright: ['Glorious', 'Prominent', 'Senior', 'Award-Winning', 'Gilded', 'Loud'], red: ['Overdue', 'Overdrawn', 'Urgent', 'Impatient', 'Final', 'Simmering'],
};
export const WORK = {
  few: ['Only {n} stars. You will do the minimum, and it will be praised as focus.', '{N} stars, like your plan for the week. Two of them are lunch.', 'With {n} stars you are a small team. You are also the whole team.', '{N} stars suggest a short meeting. The stars are wrong.', 'A sign of {n} stars means one good idea, soon, in the wrong room.'],
  mid: ['{N} stars: one for each person copied into your next email.', '{N} stars align. Your calendar does not.', 'With {n} stars you will be asked to "own" something nobody wants.', '{N} stars say a colleague will thank you in advance, then vanish.', 'Your {n} stars point to a promotion. It is somebody else\'s.'],
  many: ['{N} stars is a committee. Expect biscuits and no decision.', '{N} stars, and still nobody has booked the room.', 'So many stars. You will be given a second inbox to help with the first.', '{N} stars: too many cooks, and all of them are managers.', 'With {n} stars you will lead a project. It has been asleep since spring.'],
};
export const MONEY = {
  none: ['No loops, so money leaves and does not come back.', 'Nothing here is closed, least of all your free trial.', 'With no loops, your savings plan is technically a stroll.', 'An open shape. So is your wallet, apparently.', 'No loops: that refund is still "on its way".'],
  one: ['One loop: you will pay for the same thing twice, a month apart.', 'One loop, like a subscription. Exactly like a subscription.', 'A single loop means money coming round again. It will not stop.', 'One neat loop: you will find a coin in a coat, then buy a coat.', 'The loop says to read the small print. It is about you.'],
  more: ['{K} loops: {k} passwords, all of them wrong.', '{K} loops: how often you will be asked to rate your purchase.', '{K} loops: your bank will call it "a fun year".', 'With {k} loops you will build {k} budgets and obey none.', '{K} loops of hold music lie between you and a refund.'],
  cross: ['Lines cross here, and so will you, at the self-checkout.', 'Crossed lines: you will reply all, about money.', 'Where lines cross, two apps will both claim to be your calendar.', 'Crossed lines mean the printer knows. It has always known.', 'These crossings warn of a cable that fits nothing you own.'],
};
export const AGE = {
  parts: ['It comes in {p} pieces, like every shelf you have ever built.', '{P} pieces: you will enter a room and forget which one you are in.', 'Split in {p}. Half of you wants to go out. The other half has slippers.', '{P} pieces, and the instructions are online, behind a login.'],
  bright: ['The brightest star is yours. So is the phone screen at 3 a.m.', 'Your brightest star says you will enjoy a new dishwasher too much.', 'With the brightest star, you will explain a song to a young person.', 'That bright star is a low battery light. It is always a low battery light.'],
  red: ['The red star means an update is waiting. It will wait for bad timing.', 'The red star: you will say "in my day" about last Tuesday.', 'A red star. Something needs charging, and you will find out how.', 'The red star asks you to stop keeping boxes for old phones.'],
  even: ['So balanced. You now own a favourite spoon, and that is fine.', 'A balanced sign: you will go to bed early and tell people.', 'Balanced, like you on one leg putting on a sock.', 'Nicely balanced. You will back up your photos. Once.'],
  odd: ['It leans. So will you, on the kitchen counter, for a sit-down.', 'It leans to one side, like a tablet propped on a cereal box.', 'Lopsided: you will make a small noise when standing up, and mean it.', 'It is crooked, but so is every photo your aunt has sent you.'],
  wide: ['Wide and low: you will park badly and walk away quickly.', 'A wide sign. You will need both hands and a map to fold a map.', 'So wide. One browser tab for every thing you meant to do.', 'It spreads out, like your chargers, none of which fit.'],
  tall: ['Tall and narrow, like a list of songs you no longer recognise.', 'A tall sign: you will put something on a high shelf for ever.', 'It climbs. You will take the lift and call it strategy.', 'Tall, like the pile of manuals you kept "just in case".'],
  ends: ['{E} loose ends, all in a drawer, all labelled "misc".', '{E} loose ends: you will start a hobby and store it.', '{E} loose ends. One is a form you have to print, somehow.', 'With {e} loose ends, you will retire the word "tomorrow".'],
};
export const LUCKY = ['a stapler', 'the good scissors', 'page two', 'a warm mug', 'aisle nine', 'a spare fuse', 'the back seat', 'a blunt pencil', 'an unread manual', 'the 4:15 bus', 'half a sandwich', 'a borrowed pen', 'the number on hold', 'a second jumper', 'decaf', 'an old key', 'the quiet carriage', 'a paper clip'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const fill = (t, f) => { const k = word(f.loops), v = { n: word(f.stars), k, p: word(f.pieces), e: word(f.ends) }; return t.replace(/\{(\w)\}/g, (_, c) => (v[c] ?? cap(v[c.toLowerCase()]))); };
export const parts = (f) => ({ // which lists fit this shape
  noun: f.pieces > 1 ? 'parts' : f.crossings > 1 ? 'tangle' : f.hub >= 4 ? 'hub' : f.loops === 0 ? (f.ends > 2 ? 'fork' : 'line') : f.loops === 1 ? 'ring' : 'rings',
  adjs: [f.stars <= 4 ? 'few' : f.stars >= 8 ? 'many' : null, f.balance >= 70 ? 'even' : f.balance < 45 ? 'odd' : null, f.bright && 'bright', f.red && 'red'].filter(Boolean),
  work: f.stars <= 4 ? 'few' : f.stars <= 7 ? 'mid' : 'many', money: [f.loops === 0 ? 'none' : f.loops === 1 ? 'one' : 'more', ...(f.crossings > 1 ? ['cross'] : [])],
  age: [f.pieces > 1 && 'parts', f.bright && 'bright', f.red && 'red', f.balance >= 70 && 'even', f.balance < 45 && 'odd', f.wide >= 1.8 * f.high && 'wide', f.high >= 1.5 * f.wide && 'tall', f.ends > 1 && 'ends'].filter(Boolean),
});
export function read(sky, lines) {
  const f = measure(sky, lines), r = rng(hash(lines.map(([a, b]) => [sky.stars[a], sky.stars[b]].map((s) => `${s.x},${s.y}`).sort().join('/')).sort().join(';'))), p = parts(f), adj = ADJS[r.pick(p.adjs.length ? p.adjs : ['odd', 'even'])];
  return { f, name: `The ${r.pick(adj)} ${r.pick(NOUNS[p.noun])}`, lines: [fill(r.pick(WORK[p.work]), f), fill(r.pick(MONEY[r.pick(p.money)]), f), fill(r.pick(AGE[r.pick(p.age.length ? p.age : ['odd'])]), f)], lucky: r.pick(LUCKY) };
}
// Every sentence with every number it can carry, for text tests.
export function phrases() {
  const out = { work: [], money: [], age: [], names: [] }, f = (o) => ({ stars: 5, loops: 2, pieces: 2, ends: 2, ...o });
  for (const [b, list] of Object.entries(WORK)) for (const t of list) for (const n of { few: [2, 3, 4], mid: [5, 6, 7], many: [8, 9, 10, 11, 12, 13, 14] }[b]) out.work.push(fill(t, f({ stars: n })));
  for (const list of Object.values(MONEY)) for (const t of list) for (let k = 2; k < 24; k++) out.money.push(fill(t, f({ loops: k }))); for (const list of Object.values(AGE)) for (const t of list) for (let k = 2; k < 14; k++) out.age.push(fill(t, f({ pieces: Math.min(k, 7), ends: k })));
  for (const a of Object.values(ADJS).flat()) for (const n of Object.values(NOUNS).flat()) out.names.push(`The ${a} ${n}`); for (const k in out) out[k] = [...new Set(out[k])]; return out;
}
export const thanks = (j) => (j.score === 100 ? 'The client is thrilled, and I am going back to sleep.' : j.n === 3 ? 'All three wishes. You used a lot of ink, though.' : j.n === 2 ? 'Two wishes out of three. They will leave a mixed review.' : j.n === 1 ? 'One wish. I have told them it is modern.' : 'No wishes at all. I admire that.');
export const rank = (m) => (m >= 95 ? ['Sky architect', 'Mildred has offered you the tent, and the rent.'] : m >= 85 ? ['Senior stargazer', 'The clients nod slowly, as if they understand.'] : m >= 65 ? ['Licensed squiggler', 'Most of it is a sign. Some of it is a scribble.'] : m >= 40 ? ['Trainee mystic', 'The universe has asked for a second draft.'] : ['Cloudy outlook', 'Mildred suggests a career indoors.']);
// Saved signs may be damaged or old; keep only what can be drawn.
export function cleanAlbum(v) { return (Array.isArray(v) ? v : []).filter((s) => s && typeof s.name === 'string' && s.name.length < 60 && Array.isArray(s.lines) && s.lines.length && s.lines.length < 100 && s.lines.every((l) => Array.isArray(l) && l.length === 4 && l.every((x) => Number.isFinite(x) && x >= 0 && x <= W))).slice(0, 12); }
export const flat = (sky, lines) => lines.map(([a, b]) => [sky.stars[a].x, sky.stars[a].y, sky.stars[b].x, sky.stars[b].y]);
