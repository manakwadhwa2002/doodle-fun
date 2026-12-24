import { rng } from '../../shared/rng.js';

export const HOURS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'], REASONS = ['debt', 'permit', 'regret'], PRAISE = ['tidy', 'wise', 'calm'], BANS = ['m', 'b', 'p'];
export const BLOT = '▓', MAX = 64, STILL = 10, FILL = 45, DRIP = 6, WAIVERS = 2;
// No zeros in the number or in its fee: a zero would ask for no capitals at all.
export const QUEUE = Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => !/0/.test(`${n}${fee(n)}`));
export function fee(n) { return Math.floor(n / 10) * (n % 10); }

const chars = (p) => [...p], digits = (p) => (p.match(/[0-9]/g) || []).map(Number), caps = (p) => (p.match(/[A-Z]/g) || []).length;
const has = (p, list) => list.filter((w) => p.toLowerCase().includes(w)), count = (p, w) => p.toLowerCase().split(w).length - 1;
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

// text: the rule. test: is it met. why: what is wrong now. say: what the clerk mutters when it appears.
export const RULES = [
  { id: 'length', text: () => 'Use at least 6 characters.', test: (p) => chars(p).length >= 6, why: (p) => `You have ${chars(p).length}.`, say: 'Next. Sit. Type.' },
  { id: 'digit', text: () => 'Include a digit.', test: (p) => digits(p).length > 0, say: 'Any digit. For now.' },
  { id: 'capital', text: () => 'Include a capital letter.', test: (p) => caps(p) > 0, say: 'We like authority.' },
  { id: 'symbol', text: () => 'Include a symbol. Punctuation will do.', test: (p) => /[^A-Za-z0-9\s▓]/.test(p), say: 'Something with spikes.' },
  { id: 'day', text: () => 'Include a weekday, so we know when to ignore you.', test: (p) => has(p, DAYS).length > 0, why: () => 'Monday to Friday, in full.', say: 'We are closed that day.' },
  { id: 'ends', text: (e) => `Your first digit and your last digit must add up to ${e.sum}.`, test: (p, e) => { const d = digits(p); return d.length > 1 && d[0] + d.at(-1) === e.sum; }, why: (p) => { const d = digits(p); return d.length > 1 ? `Now ${d[0]} + ${d.at(-1)} = ${d[0] + d.at(-1)}.` : 'You need two digits.'; }, say: 'Finance wanted a turn.' },
  { id: 'reason', text: () => 'State the reason for your visit: debt, permit or regret.', test: (p) => has(p, REASONS).length > 0, say: 'Most people tick regret.' },
  { id: 'queue', text: () => 'Include the number now being served. It will change.', test: (p, e) => p.includes(String(e.serving)), why: (p, e) => `Now serving ${e.serving}.`, say: 'That is not your number.' },
  { id: 'apart', text: () => 'Rule 3 has complained about the noise. No two capitals side by side.', test: (p) => !/[A-Z]{2}/.test(p), why: (p) => `Too close: ${p.match(/[A-Z]{2,}/)?.[0]}.`, say: 'The rules are talking.' },
  { id: 'parity', text: () => 'Use as many odd digits as even ones. Payroll insists.', test: (p) => { const d = digits(p); return d.length > 0 && d.filter((x) => x % 2).length * 2 === d.length; }, why: (p) => { const d = digits(p), o = d.filter((x) => x % 2).length; return `${o} odd, ${d.length - o} even.`; }, say: 'Balance. I had that once.' },
  { id: 'clock', text: () => 'Include the hour on the wall clock, in words. It runs backwards since the cuts.', test: (p, e) => p.toLowerCase().includes(HOURS[e.hour - 1]), why: (p, e) => `The clock says ${e.hour}. Spell it.`, say: 'Nearly yesterday.' },
  { id: 'sorry', text: () => 'Include the word sorry. You know what for.', test: (p) => has(p, ['sorry']).length > 0, say: 'I am waiting.' },
  { id: 'order', text: () => 'Say sorry before you give your reason. Manners.', test: (p) => { const q = p.toLowerCase(), s = q.indexOf('sorry'), at = REASONS.map((w) => q.indexOf(w)).filter((i) => i >= 0); return s >= 0 && at.length > 0 && s < Math.min(...at); }, why: () => 'Your reason comes first at the moment.', say: 'My mother reads these.' },
  { id: 'plant', text: () => 'Use exactly one hyphen for each leaf on the plant.', test: (p, e) => count(p, '-') === e.leaves, why: (p, e) => `${many(e.leaves, 'leaf', 'leaves')}, ${many(count(p, '-'), 'hyphen')}.`, say: 'He is called Gerald.' },
  { id: 'fight', text: () => 'Keep hyphens apart, and away from both ends. They have been fighting.', test: (p) => !/--|^-|-$/.test(p), say: 'Do not let them touch.' },
  { id: 'leak', text: () => 'No smudges. The ceiling leaks: empty the bucket before it overflows. Gerald gets the water.', test: (p) => !p.includes(BLOT), why: (p) => `Replace ${many(count(p, BLOT), 'smudge')}.`, say: 'It is only a small leak.' },
  { id: 'praise', text: () => 'Compliment the clerk: tidy, wise or calm.', test: (p) => has(p, PRAISE).length > 0, say: 'Go on. I can take it.' },
  { id: 'twice', text: () => 'Say the same compliment twice. He did not believe the first one.', test: (p) => PRAISE.some((w) => count(p, w) > 1), say: 'You are just saying that.' },
  { id: 'fee', text: () => 'Include your fee: the two digits now being served, multiplied together.', test: (p, e) => p.includes(String(fee(e.serving))), why: (p, e) => { const [a, b] = String(e.serving); return `Work out ${a} x ${b}.`; }, say: 'Exact change only.' },
  { id: 'ban', text: (e) => `The letter ${e.banned.toUpperCase()} has been suspended pending an inquiry. Remove it.`, test: (p, e) => !p.toLowerCase().includes(e.banned), why: (p, e) => `Seen ${count(p, e.banned)}x. Another choice from an old rule may help.`, say: 'It knows what it did.' },
  { id: 'doubt', text: () => 'Put a question mark in the middle third. We keep our doubts there.', test: (p) => { const c = chars(p); return c.some((x, i) => x === '?' && i >= c.length / 3 && i < c.length * 2 / 3); }, why: (p) => { const n = chars(p).length; return `Between characters ${Math.ceil(n / 3) + 1} and ${Math.ceil(n * 2 / 3)}.`; }, say: 'Is any of this real?' },
  { id: 'rank', text: () => 'Your smallest digit is now your rank. Use exactly that many capitals.', test: (p) => { const d = digits(p); return d.length > 0 && caps(p) === Math.min(...d); }, why: (p) => { const d = digits(p); return `Smallest digit ${d.length ? Math.min(...d) : 'missing'}, ${many(caps(p), 'capital')}.`; }, say: 'I was a nine. Once.' },
  { id: 'denied', text: () => 'Your file is stamped DENIED. Write that backwards so it no longer counts.', test: (p) => has(p, ['deined']).length > 0, why: () => 'Last letter first.', say: 'A legal grey area.' },
  { id: 'boxes', text: (e) => `The form has boxes in rows of ${e.row}. Your length must fill whole rows.`, test: (p, e) => p.length > 0 && chars(p).length % e.row === 0, why: (p, e) => { const n = chars(p).length, m = n % e.row; return `${n} characters: ${e.row - m} more, or ${m} fewer.`; }, say: 'I love a full box.' },
  { id: 'max', text: () => `Rule 1 regrets its tone. Use no more than ${MAX} characters.`, test: (p) => chars(p).length <= MAX, why: (p) => `You have ${chars(p).length}.`, say: 'Rule 1 cried, you know.' },
  { id: 'still', text: () => `Touch nothing for ${STILL} seconds while the clerk looks for the good stamp.`, test: (p, e) => e.still >= STILL, why: (p, e) => `${Math.ceil(STILL - e.still)} seconds left. Do not help.`, say: 'Nobody. Move.' },
];
export const TOTAL = RULES.length, INDEX = Object.fromEntries(RULES.map((r, i) => [r.id, i]));

export function makeGame(seed) {
  const r = rng(seed);
  return { r, shown: 0, waived: new Set(), water: 0, drip: 0, qi: r.int(0, QUEUE.length - 14), env: { sum: r.int(6, 12), serving: 0, hour: r.int(1, 12), leaves: r.int(3, 5), banned: r.pick(BANS), row: r.int(3, 5), still: 0 } };
}
// Shows the next rule. Returns it with the live things that moved.
export function reveal(g, p = '') {
  const n = g.shown++, e = g.env, moved = [];
  if (!e.serving) e.serving = QUEUE[g.qi];
  if (n > INDEX.queue && (n - INDEX.queue) % 2 === 0 && n < TOTAL - 1) { g.qi += 1; e.serving = QUEUE[g.qi]; moved.push('queue'); }
  if (n > INDEX.clock && (n - INDEX.clock) % 3 === 0 && n < TOTAL - 1) { e.hour = e.hour === 1 ? 12 : e.hour - 1; moved.push('clock'); }
  if (n === INDEX.ban) { const used = BANS.filter((c) => p.toLowerCase().includes(c)); if (used.length) e.banned = g.r.pick(used); }
  if (n === INDEX.still) e.still = 0;
  return { rule: RULES[n], moved };
}
export const live = (g, id) => g.shown > INDEX[id];
export const check = (g, p) => RULES.slice(0, g.shown).map((x, i) => g.waived.has(i) || x.test(p, g.env));
export const newest = (ok) => ok.lastIndexOf(false);
// The final wait cannot be waived.
export function waive(g, p) {
  const i = newest(check(g, p)); if (i < 0 || i === INDEX.still || g.waived.size >= WAIVERS) return -1;
  g.waived.add(i); return i;
}
export const score = (g, p) => check(g, p).filter((x, i) => x && !g.waived.has(i)).length;
export const leaking = (g) => live(g, 'leak') && !g.waived.has(INDEX.leak);
// Advances the bucket. Returns the smudged text when a drip lands, else null.
export function leak(g, dt, p) {
  if (!leaking(g)) return null;
  g.water = Math.min(1, g.water + dt / FILL); if (g.water < 1) return null;
  g.drip += dt; if (g.drip < DRIP) return null;
  g.drip = 0; const c = chars(p), at = c.flatMap((x, i) => (x === BLOT ? [] : [i])); if (!at.length) return null;
  c[g.r.pick(at)] = BLOT; return c.join('');
}
export function empty(g) { if (!leaking(g)) return; g.water = 0; g.drip = 0; g.env.leaves = g.env.leaves >= 6 ? 2 : g.env.leaves + 1; }
// Phones replace typed dashes and quotes; line breaks come from pasting. Each stays one character so the caret holds.
export const clean = (t) => t.replace(/[\u2010-\u2015]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\r\n]/g, '');
export function verdict(n, done) {
  if (done) return 'The door opens. Behind it is a form asking for your username.';
  return n < 6 ? 'The clerk had not even put his glasses on.' : n < 13 ? 'Your file goes in the tray marked Later. There is no Later.' : n < 20 ? 'The clerk will remember you. He will not say how.' : 'So close that they have named a chair after you.';
}
