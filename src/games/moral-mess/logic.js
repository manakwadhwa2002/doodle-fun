import { CHAINS, SINGLES, LAST, CLASHES } from './cases.js';
import { rng } from '../../shared/rng.js';
export const TOTAL = 24, CHAIN_COUNT = 7, SINGLE_COUNT = 9, GAP = 5;
export const AXES = ['t', 'l', 'm', 'd', 'n'];
export const ALL = [...CHAINS.flatMap((h) => h.cases), ...SINGLES, LAST];
const BY_ID = Object.fromEntries(ALL.map((x) => [x.id, x]));

// Slots are fixed at the start; a "return" slot becomes one of two cases depending on the earlier choice.
export function makeRun(seed) {
  const r = rng(`moral:${seed}`), chains = r.shuffle(CHAINS).slice(0, CHAIN_COUNT), singles = r.shuffle(SINGLES).slice(0, SINGLE_COUNT);
  const slots = Array(TOTAL).fill(null); slots[TOTAL - 1] = { id: 'last' };
  // Openings sit in the first half and returns in the second, in the same order, so each gap is wide enough.
  const pick = (from, to, n) => r.shuffle(Array.from({ length: to - from }, (_, i) => from + i)).slice(0, n).sort((a, b) => a - b);
  let open, back;
  do { open = pick(0, 13, CHAIN_COUNT); back = pick(6, 23, CHAIN_COUNT); } while (open.some((o, i) => back[i] - o < GAP || open.includes(back[i])));
  chains.forEach((h, i) => { slots[open[i]] = { id: h.cases[0].id }; slots[back[i]] = { chain: CHAINS.indexOf(h), from: open[i] }; });
  singles.forEach((s) => { slots[slots.indexOf(null)] = { id: s.id }; });
  return { slots, picks: [], seed };
}
export function caseAt(run, i = run.picks.length) {
  const s = run.slots[i]; if (!s) return null;
  if (s.id) return { ...BY_ID[s.id], back: null };
  const h = CHAINS[s.chain]; return { ...h.cases[1 + run.picks[s.from]], back: { from: s.from + 1, name: h.name } };
}
export function choose(run, side) {
  if (run.picks.length >= TOTAL || (side !== 0 && side !== 1)) return run;
  return { ...run, picks: [...run.picks, side] };
}
// Things set loose by earlier choices. They wander through later scenes.
export function haunts(run, upTo = run.picks.length) {
  const out = [];
  for (let i = 0; i < Math.min(upTo, run.picks.length); i++) { const h = caseAt(run, i).haunt?.[run.picks[i]]; if (h && !out.includes(h)) out.push(h); }
  return out;
}
export function guest(run, i = run.picks.length) { // never beside its own twin
  const here = caseAt(run, i)?.options.map((o) => o.scene).join() || '', h = haunts(run, i - 1).filter((x) => !here.includes(x)), r = rng(`${run.seed}:guest:${i}`);
  return h.length && r() < 0.6 ? { prop: r.pick(h), side: r.int(0, 1) } : null;
}

const history = (run) => run.picks.map((side, i) => { const x = caseAt(run, i); return { key: x.id + side, id: x.id, n: i + 1, ...x.options[side], other: x.options[1 - side] }; });
// Each axis from -1 to 1: what was chosen against the most that could have been.
export function profile(run) {
  const h = history(run), out = {};
  for (const a of AXES) { let sum = 0, most = 0; for (const x of h) { const v = x.w[a] || 0, u = x.other.w[a] || 0; sum += v - (v + u) / 2; most += Math.abs(v - u) / 2; } out[a] = most ? sum / most : 0; }
  return out;
}
const TITLE = { // [first word, second word] for the high and low end of each axis
  t: [['Tactless', 'Truth-Teller'], ['Creative', 'Storyteller']], l: [['Devoted', 'Best Friend'], ['Detached', 'Lone Operator']],
  m: [['Thrifty', 'Penny Keeper'], ['Lavish', 'Open Wallet']], d: [['Dutiful', 'Unpaid Volunteer'], ['Relaxed', 'Early Leaver']], n: [['Fearless', 'Scene-Maker'], ['Nervous', 'Quiet Avoider']],
};
const LINES = {
  t: ['The truth comes out of this person at speed, and rarely at a good time.', 'Facts are treated as a first draft. The second draft is always warmer, and set in Lisbon.'],
  l: ['Friends are carried, funded and forgiven. There is a queue.', 'Friends are liked from a distance, ideally one with a closing door.'],
  m: ['Money enters this person’s pocket and is never seen again.', 'Money leaves this person quickly, as if it had heard something.'],
  d: ['Give this person a dull task and it will be done, silently, with visible suffering.', 'Give this person a dull task and look closely: that is the last you will see of either.'],
  n: ['Walks towards trouble, usually with a follow-up question.', 'Will walk five miles, and wear a hat, to avoid one conversation.'],
};
const ADVICE = {
  t: ['Suited to: smoke alarms, customs, telling you about the spinach.', 'Suited to: estate agency, eulogies, other people’s alibis.'], l: ['Suited to: moving day, airport runs, holding coats.', 'Suited to: lighthouses, night trains, one-person tents.'],
  m: ['Suited to: treasuries, buffets, guarding the biscuits.', 'Suited to: auctions, raffles, standing near a till.'], d: ['Suited to: minutes, rotas, anything with a clipboard.', 'Suited to: hammocks, advisory roles, being “on a call”.'],
  n: ['Suited to: complaints, hawks, asking who paid.', 'Suited to: libraries, hedges, texting “here” from outside the door.'],
};
const AXIS_CLASH = { t: 'On honesty', l: 'On loyalty', m: 'On money', d: 'On duty', n: 'On courage' };

export function clashes(run, limit = 3) {
  const h = history(run), keys = new Set(h.map((x) => x.key)), used = new Set(), out = [];
  for (const [a, b, text] of CLASHES) if (out.length < limit && keys.has(a) && keys.has(b) && !used.has(a) && !used.has(b)) { out.push(text); used.add(a); used.add(b); }
  // Otherwise, the strongest opposite choices on one axis.
  const pairs = AXES.map((a) => { const s = h.filter((x) => x.w[a] && !used.has(x.key)).sort((p, q) => q.w[a] - p.w[a]); return { a, hi: s[0], lo: s[s.length - 1] }; })
    .filter((p) => p.hi && p.hi.w[p.a] >= 2 && p.lo.w[p.a] <= -2).sort((p, q) => q.hi.w[q.a] - q.lo.w[q.a] - (p.hi.w[p.a] - p.lo.w[p.a]));
  for (const { a, hi, lo } of pairs) if (out.length < limit && !used.has(hi.key) && !used.has(lo.key)) {
    const [x, y] = hi.n < lo.n ? [hi, lo] : [lo, hi]; out.push(`${AXIS_CLASH[a]}: you ${x.did}, then ${y.did}.`); used.add(hi.key); used.add(lo.key);
  }
  return out;
}
export function reference(run) {
  const p = profile(run), h = history(run), order = AXES.slice().sort((a, b) => Math.abs(p[b]) - Math.abs(p[a])), end = (a) => (p[a] >= 0 ? 0 : 1);
  const [a, b] = order, proof = (x) => h.filter((q) => (q.w[x] || 0) * (p[x] >= 0 ? 1 : -1) > 0).sort((q, z) => Math.abs(z.w[x]) - Math.abs(q.w[x]))[0];
  const e1 = proof(a), e2 = h.filter((x) => x !== e1 && (x.w[b] || 0) * (p[b] >= 0 ? 1 : -1) > 0).sort((q, z) => Math.abs(z.w[b]) - Math.abs(q.w[b]))[0];
  const found = clashes(run);
  return {
    title: `${TITLE[b][end(b)][0]} ${TITLE[a][end(a)][1]}`,
    lines: [`${LINES[a][end(a)]}${e1 ? ` We refer to case ${e1.n}, when you ${e1.did}.` : ''}`, `${LINES[b][end(b)]}${e2 ? ` In case ${e2.n}, you ${e2.did}.` : ''}`],
    advice: ADVICE[a][end(a)], clashes: found.length ? found : ['None found. The Bureau has never seen this before, and is worried.'], lead: a + end(a), profile: p,
  };
}
