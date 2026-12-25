import { rng } from '../../shared/rng.js';

export const TOTAL = 10;
// Clues. x: what they do to the price. words: ways to say it; the part between * is always the same and is underlined on the page.
export const CLUES = {
  wear: { kind: 'state', key: 'honest wear', x: 0.5, note: 'It is broken.', words: ['Some *honest wear*, mostly to the parts that matter.', 'Shows *honest wear* throughout, like the staff.', 'A little *honest wear*. Bring a bag.'] },
  repairs: { kind: 'state', key: 'later repairs', x: 0.7, note: 'Somebody’s uncle had glue.', words: ['With *later repairs* by an enthusiast.', 'Some *later repairs*, some of them recent, one still wet.', 'Has had *later repairs* in a different colour.'] },
  boxed: { kind: 'state', key: 'still in its box', x: 2, note: 'Never enjoyed, so perfect.', words: ['Unused and *still in its box*, as nature intended.', '*Still in its box*. The box is also nice.', 'A gift, clearly unwanted, *still in its box*.'] },
  signed: { kind: 'name', key: 'signed', x: 1.5, note: 'A name costs extra.', words: ['Boldly *signed*, twice, in case.', '*Signed* underneath, in biro.', 'Clearly *signed*, less clearly by whom.'] },
  attributed: { kind: 'name', key: 'attributed to', x: 0.5, note: 'It is not by them.', words: ['*Attributed to* Aldous Fenwick-Pym, by Aldous Fenwick-Pym.', '*Attributed to* the Lower Snodding school. The school denies it.', '*Attributed to* Hester Brack, who has a good lawyer.'] },
  bishop: { kind: 'past', key: 'owned by a bishop', x: 2, note: 'Buyers love a bishop.', words: ['Once *owned by a bishop*, who never mentioned it.', 'Previously *owned by a bishop* and kept in the dark.', '*Owned by a bishop* until the incident.'] },
  skip: { kind: 'past', key: 'found in a skip', x: 0.5, note: 'You can smell the skip.', words: ['*Found in a skip* behind a dentist’s.', '*Found in a skip*, with others like it.', '*Found in a skip* by a man called Neil.'] },
  cursed: { kind: 'past', key: 'said to be cursed', x: 3, note: 'Curses sell, and hide any damage.', words: ['*Said to be cursed* by three separate families.', '*Said to be cursed*. The porter has asked for the day off.', '*Said to be cursed*, though only on weekdays.'] },
  rivals: { kind: 'room', key: 'Colonel Thripp and Mrs Vane', x: 2, note: 'Rivals. Each would rather die than lose.' },
  dealer: { kind: 'room', key: 'Mr Pell, a dealer', x: 1.5, note: 'If he wants it, others want it.' },
  phone: { kind: 'room', key: 'a telephone bidder', x: 1.5, note: 'Nobody can see how foolish they look.' },
  rain: { kind: 'room', key: 'heavy rain', x: 0.5, note: 'Nobody came.' },
};
export const DAMAGE = ['wear', 'repairs'];
// guide: the honest estimate for this kind of thing
export const LOTS = {
  uncle: { name: 'Portrait of a Disappointed Uncle', guide: 120, text: 'Oil on canvas. The eyes follow you, then give up.' },
  umbrella: { name: 'Umbrella for Two People Not Speaking', guide: 40, text: 'Two canopies, one handle, no solution.' },
  swan: { name: 'Gravy Boat in the Form of a Swan', guide: 60, text: 'Pours from the beak. Guests have wept.' },
  bust: { name: 'Bust of the Man Who Nearly Invented Soup', guide: 200, text: 'Marble. He was very close.' },
  barometer: { name: 'Pessimistic Barometer', guide: 90, text: 'Four settings, from Drizzle to I Told You.' },
  teapot: { name: 'Teapot with Two Spouts', guide: 50, text: 'For couples who agree on nothing but tea.' },
  clock: { name: 'Grandmother Clock', guide: 300, text: 'Chimes on the hour and asks when you will visit.' },
  air: { name: 'Jar of Air from a Long Meeting', guide: 20, text: 'Sealed at 4:50 pm. Please do not open it.' },
  fog: { name: 'Fog, Tuesday', guide: 150, text: 'Large landscape. The landscape is behind the fog.' },
  trophy: { name: 'Trophy for Adequate Attendance', guide: 30, text: 'Silver plate. The winner did not collect it.' },
  globe: { name: 'Globe with One Country Missing', guide: 110, text: 'They know what they did.' },
  typewriter: { name: 'Typewriter That Only Complains', guide: 80, text: 'Every letter comes out in capitals.' },
  ship: { name: 'Ship in Too Small a Bottle', guide: 70, text: 'Both the ship and the bottle have regrets.' },
  vase: { name: 'Large, Slightly Ashamed Vase', guide: 180, text: 'Leans away from visitors.' },
};
const FIRST = [['state'], ['past'], ['room'], ['name', 'state'], ['past', 'room'], ['room', 'state']]; // what may be new on lots 1 to 6
const BY = (kind) => Object.keys(CLUES).filter((k) => CLUES[k].kind === kind);

export function nice(v) { if (v < 10) return Math.max(1, Math.round(v)); const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }
export const counts = (lot, k) => !(DAMAGE.includes(k) && lot.clues.includes('cursed'));
export function priceOf(lot) { return Math.max(1, nice(lot.clues.reduce((v, k) => v * (counts(lot, k) ? CLUES[k].x : 1), LOTS[lot.id].guide) * lot.mood)); }
// The sum, line by line, as shown after the hammer.
export const reasons = (lot) => lot.clues.map((k) => ({ k, key: CLUES[k].key, x: counts(lot, k) ? CLUES[k].x : 1, note: counts(lot, k) ? CLUES[k].note : 'Nobody minds damage on a cursed thing.' }));

export function makeSale(seed) {
  const r = rng(seed), ids = r.shuffle(Object.keys(LOTS)).slice(0, TOTAL), seen = new Set(), order = { state: r.shuffle(BY('state')), name: r.shuffle(BY('name')), past: r.shuffle(BY('past')), room: r.shuffle(BY('room')) }, lots = [];
  const fresh = (kind) => order[kind].find((k) => !seen.has(k)), known = (kind) => r.shuffle(order[kind].filter((k) => seen.has(k)));
  ids.forEach((id, i) => {
    const clues = [];
    if (i < 6) for (const kind of FIRST[i]) clues.push(fresh(kind) || known(kind)[0]);
    // Later lots mix three or four clues already met. Try for a price that is not simply the estimate again.
    else for (let t = 0; t < 40; t++) { const kinds = r.shuffle(['state', 'name', 'past', 'room']).slice(0, i < 8 ? 3 : 4), pick = kinds.map((k) => known(k)[0]).filter(Boolean), x = pick.reduce((v, k) => v * (counts({ clues: pick }, k) ? CLUES[k].x : 1), 1); clues.splice(0, 9, ...pick); if (pick.length >= 3 && (x <= 0.6 || x >= 1.7)) break; }
    clues.forEach((k) => seen.add(k));
    // People who are only there for the warmth. One rival alone means nothing.
    const alone = !clues.includes('rivals') && !clues.includes('rain') && r() < 0.5 ? r.pick(['colonel', 'vane']) : null;
    const lot = { id, clues: Object.keys(CLUES).filter((k) => clues.includes(k)), alone, mood: r.range(0.92, 1.09), said: {} };
    for (const k of lot.clues) if (CLUES[k].words) lot.said[k] = r.pick(CLUES[k].words);
    lots.push(lot);
  });
  return lots;
}
export function roomText(lot) {
  const c = (k) => lot.clues.includes(k), who = [];
  if (c('rain')) return '*Heavy rain* outside. The room is nearly empty.';
  if (c('rivals')) who.push('*Colonel Thripp and Mrs Vane*, not looking at each other'); else if (lot.alone) who.push(lot.alone === 'colonel' ? 'Colonel Thripp, alone' : 'Mrs Vane, alone');
  if (c('dealer')) who.push('*Mr Pell, a dealer*, holding a torch'); if (c('phone')) who.push('*a telephone bidder* on the line');
  return who.length ? `In the room: ${who.join('; ')}.` : 'In the room: the usual people, here for the heating.';
}
export const points = (guess, price) => Math.max(0, Math.round(100 * (1 - Math.abs(Math.log2(guess / price)) / 2)));
export const limits = (guide) => [Math.max(1, nice(guide / 20)), nice(guide * 24)];
export const step = (v, f, guide) => { const [lo, hi] = limits(guide); let n = nice(v * f); if (n === v) n = f > 1 ? v + 1 : v - 1; return Math.max(lo, Math.min(hi, n)); };
export const mean = (l) => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0);
export const money = (v) => `£${v.toLocaleString('en-GB')}`;
export function verdict(p) { return p >= 93 ? 'Uncanny. The room has turned round to look at you.' : p >= 80 ? 'A nod from the dealer’s table.' : p >= 60 ? 'Close enough to be annoyed about.' : p >= 35 ? 'Somebody coughed, kindly.' : 'You may have been reading a different catalogue.'; }
export function rank(m) {
  return m >= 90 ? ['Head of valuations', 'You start Monday. The desk is lot 214.'] : m >= 78 ? ['Trusted dealer', 'People now stop talking when you walk past.'] : m >= 62 ? ['Keen amateur', 'You own a torch and are not afraid to use it.'] : m >= 42 ? ['Came for the sandwiches', 'The sandwiches were £4. You guessed £60.'] : ['Accidental bidder', 'You were only scratching your nose.'];
}
