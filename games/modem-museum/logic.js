// The nine exhibits: words, puzzles and their rules. No page code here.
import { rng } from '../../shared/rng.js';
export const SLIP = 5; // minutes lost by a mistake; a second of real time is a minute of the night
export const EXHIBITS = [
  { id: 'terminal', name: 'The first word', year: '1969', task: 'Type LOGIN. Press a key only while the lamp is lit.', fact: 'The first message between two ARPANET sites, on 29 October 1969, should have been “login”. The far machine crashed after “lo”.', source: 'UCLA' },
  { id: 'buddies', name: 'Who is there', year: '1971', task: 'One friend is really there. Only one of these notes is true. Who is there?', fact: 'Around 1971 a lab in California wrote a program called “finger”. It showed who was logged in, so nobody had to walk the corridor.', source: 'Stanford' },
  { id: 'letter', name: 'Chain letter', year: '1987', task: 'Warn one desk a turn. Then the letter moves to every desk beside it.', fact: 'In December 1987 a program drew a Christmas tree, then posted itself to everybody in your address list. It jammed networks in several countries.', source: 'RISKS Digest' },
  { id: 'cursor', name: 'Cursor with a tail', year: '1964', task: 'Drag the arrow. Light all four lamps at once with its tail.', fact: 'The first computer mouse was a block of wood with one button and two wheels, built in about 1964.', source: 'Computer History Museum' },
  { id: 'book', name: 'The guest book', year: '1996', task: 'One visitor on this page never came. Which one is a fake?', fact: 'The first dial-up bulletin board opened in Chicago on 16 February 1978. Its makers built it while snowed in.', source: 'IEEE Spectrum' },
  { id: 'popups', name: 'Breeding windows', year: '1997', task: 'The real button has the same shape as the title bar. The others breed.', fact: 'In 2014 the man who wrote the code for an early pop-up advert apologised to everybody. He wrote: “I’m sorry.”', source: 'The Atlantic' },
  { id: 'works', name: 'Under construction', year: '1998', task: 'Finish the page. Tap two pieces to swap them.', fact: 'The first web server was a desk computer at CERN. A note on it in red ink said: “This machine is a server. DO NOT POWER IT DOWN!!”', source: 'CERN' },
  { id: 'modem', name: 'The modem', year: '1999', task: 'Put the phone call in order. Tap a tape to play it next.', fact: 'The long whistle is 2,100 hertz. It tells echo suppressors on the phone line to switch themselves off.', source: 'RFC 4734' },
  { id: 'counter', name: 'You are visitor', year: '2001', task: 'Make the counter show the exact number.', fact: 'One early count found 130 web sites in June 1993, and about 100,000 in January 1996.', source: 'MIT' },
];
export const IDS = EXHIBITS.map((e) => e.id);
export const clock = (m) => { const t = Math.floor(m); return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
export const create = (seed) => ({ seed, done: [], min: 0 });
export const rand = (s, id) => rng(`${s.seed}:${id}`);
export function finishOne(s, id) { if (IDS.includes(id) && !s.done.includes(id)) s.done.push(id); return s.done.length === IDS.length; }
export const pack = (s) => ({ v: 1, seed: s.seed, done: s.done, min: Math.round(s.min) });
export function unpack(d) { return d?.v === 1 && Number.isInteger(d.seed) && d.seed >= 0 && d.seed < 2 ** 32 && Number.isInteger(d.min) && d.min >= 0 && d.min < 1e6 && Array.isArray(d.done) && d.done.length < IDS.length && new Set(d.done).size === d.done.length && d.done.every((i) => IDS.includes(i)) ? { seed: d.seed, done: [...d.done], min: d.min } : null; }

export const LAMP = { on: 1.3, off: 0.9 };
export const lit = (t) => t % (LAMP.on + LAMP.off) < LAMP.on;
export const letters = (r) => r.shuffle([...'LOGINXEA']);

const FRIENDS = ['night_owl_62', 'Captain Biro', 'sadtoast', 'Mrs Modem', 'xX_Alan_Xx', 'TaxGoblin'];
// Each note says that one friend is, or is not, there. Kept only if exactly one answer makes exactly one note true.
export function buddies(r) {
  for (;;) { const names = r.shuffle(FRIENDS).slice(0, 4), notes = names.map((_, i) => { const about = r.int(0, 3); return { about, is: about !== i && r() < 0.55 }; }), ok = names.map((_, c) => c).filter((c) => notes.filter((n) => (n.about === c) === n.is).length === 1); if (ok.length === 1 && new Set(notes.map((n) => `${n.about}${n.is}`)).size === 4) return { names, notes, answer: ok[0], text: notes.map((n, i) => (n.about === i ? 'I am not here. This is a recording.' : n.is ? r.pick([`${names[n.about]} is there. I can hear typing.`, `Ask ${names[n.about]}. There at this hour, as ever.`]) : r.pick([`${names[n.about]} has gone to bed.`, `${names[n.about]}? Not there. Lamp is off.`]))) }; }
}

// Offices, 5 desks wide. '#' is a pillar, 'x' the first letter. `save` desks must stay clean.
export const OFFICES = [
  { map: ['.....', '.#.x.', '.....', '..#..', '.....'], save: 12 }, { map: ['..#..', '.x...', '..#..', '.....', '#....'], save: 12 },
  { map: ['..#..', '.#...', '..x#.', '.....', '.#...'], save: 13 }, { map: ['.....', '..#..', 'x....', '..#..', '.....'], save: 14 },
];
export const office = (r) => { const o = r.pick(OFFICES); return { save: o.save, cells: [...o.map.join('')].map((c) => (c === '#' ? 'wall' : c === 'x' ? 'sick' : 'free')) }; };
const beside = (i) => [i - 5, i + 5, i % 5 ? i - 1 : -1, i % 5 < 4 ? i + 1 : -1].filter((j) => j >= 0 && j < 25);
export const threatened = (cells) => cells.map((c, i) => i).filter((i) => cells[i] === 'free' && beside(i).some((j) => cells[j] === 'sick'));
export function warn(cells, i) { if (cells[i] !== 'free') return null; const next = [...cells]; next[i] = 'warned'; for (const j of threatened(next)) next[j] = 'sick'; return next; }
export const clean = (cells) => cells.filter((c) => c === 'free' || c === 'warned').length;

export const COLS = 7, ROWS = 5, TAIL = 8;
export const step = (a, b) => { const [x, y] = [a % COLS, Math.floor(a / COLS)], [p, q] = [b % COLS, Math.floor(b / COLS)]; return Math.abs(x - p) + Math.abs(y - q); };
export function lamps(r) { for (;;) { const start = r.int(0, 34), set = r.shuffle(Array.from({ length: 35 }, (_, i) => i).filter((i) => i !== start)).slice(0, 4), best = route(set); if (best.length === 7 || best.length === 8) return { start, set }; } }
export function route(set) { // shortest walk through all four, as cells
  let best = null, len = 99; const go = (left, path) => { if (!left.length) { const n = path.slice(1).reduce((k, c, i) => k + step(path[i], c), 0); if (n < len) { len = n; best = path; } return; } left.forEach((c, i) => go(left.filter((_, j) => j !== i), [...path, c])); }; go(set, []);
  const out = [best[0]]; for (const c of best.slice(1)) while (out.at(-1) !== c) { const a = out.at(-1), dx = (c % COLS) - (a % COLS); out.push(dx ? a + Math.sign(dx) : a + COLS * Math.sign(c - a)); } return out;
}
export const follow = (tail, cell) => (step(tail.at(-1), cell) === 1 ? [...tail, cell].slice(-TAIL) : tail);
export const glowing = (tail, set) => set.filter((c) => tail.includes(c)).length;

const REAL = ['1996|Great site!! Nearly all of it has loaded.', '1997|My sister needs the phone now. Bye.', '1995|I printed your page. All 31 sheets.', '1998|Please sign MY guest book. Nobody has.', '1999|I am told it all ends at midnight on the 31st.', '2000|It did not all end. I have 40 tins of beans.', '1996|I typed the address from a magazine. Twice.', '2002|Your counter went up when I sneezed.', '1997|The background is very green and now so am I.', '2001|I put this page on a floppy disk for my father.', '1998|Downloading one song. Started on Tuesday.', '2003|Is this the opening hours of the library?', '1994|Hello from the university! We have the computer until four.', '1999|Sorry, my modem coughed.', '1996|I like the spinning thing. What is it?'];
const FAKE = ['1996|My phone suggested this page.', '1997|Watched your whole site as a film on the train.', '1995|Sent from my watch.', '1998|I pointed my phone at the square code on your poster.', '1996|The app is better.', '2000|My doorbell filmed me typing this.', '1999|Posted this from the plane. The wifi is slow.', '1997|My speaker read this out while I cooked.'];
export function book(r) { const real = r.shuffle(REAL), fake = r.shuffle(FAKE); return [0, 1, 2].map((p) => { const at = r.int(0, 3), rows = real.slice(p * 3, p * 3 + 3); rows.splice(at, 0, fake[p]); return { at, rows: rows.map((l) => { const [year, text] = l.split('|'); return { year, text }; }) }; }); }

export const SHAPES = ['●', '▲', '■', '◆'], SHAPE_NAMES = ['circle', 'triangle', 'square', 'diamond'];
export const ADS = ['You are visitor 1,000,000. Again.', 'Free screensaver of a fish', 'Your clock may be wrong', 'Hot deals on cement', 'Congratulations, probably', 'Download more weather', 'This window is lonely', 'Meet gravel in your area', 'Your mouse is one of a kind', 'Win a second monitor for your first'];
export const LIES = ['Close', 'No thanks', 'X', 'Go away', 'Later', 'OK then'];
export function popup(r, id = 0) { const shape = r.int(0, 3), all = r.shuffle([shape, ...r.shuffle([0, 1, 2, 3].filter((k) => k !== shape)).slice(0, 2)]), says = r.shuffle(LIES); return { id, title: r.pick(ADS), shape, buttons: all.map((k, i) => ({ shape: k, text: says[i] })), x: r(), y: r() }; }

export function works(r) { for (;;) { const p = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]); if (p.filter((v, i) => v !== i).length >= 7) return p; } }
export const swap = (p, a, b) => { const q = [...p]; [q[a], q[b]] = [q[b], q[a]]; return q; };
export const sorted = (p) => p.every((v, i) => v === i);

export const TAPES = [{ id: 'hum', name: 'A steady hum' }, { id: 'beeps', name: 'Seven beeps' }, { id: 'ring', name: 'Ringing' }, { id: 'whistle', name: 'A long whistle' }, { id: 'hiss', name: 'Hiss and gargle' }];
export const tapes = (r) => { for (;;) { const p = r.shuffle([0, 1, 2, 3, 4]); if (p.filter((v, i) => v === i).length <= 1) return p; } };

const VISITS = [['Robots', 'A bus of tourists', 'Your class'], ['Your mother', 'You, twice', 'One bored man'], ['Remove robots', 'Remove yourself', 'Remove your mother']];
export function presses(ops, target) { let seen = new Set([0]), edge = [[0, []]]; for (let n = 0; n < 9; n++) { const next = []; for (const [v, path] of edge) for (let i = 0; i < ops.length; i++) { const w = v + ops[i].by; if (w < 0 || w > 999 || seen.has(w)) continue; seen.add(w); if (w === target) return [...path, i]; next.push([w, [...path, i]]); } edge = next; } return null; }
export function counter(r) { for (;;) { const by = [r.int(11, 19), r.int(3, 8), -r.int(2, 9)]; if (by[1] === -by[2]) continue; const ops = by.map((n, i) => ({ by: n, text: r.pick(VISITS[i]) })), target = r.int(24, 70), best = presses(ops, target); if (best && best.length >= 4 && best.length <= 5 && best.includes(2)) return { ops, target, max: best.length + 3 }; } }
