import { rng } from '../../shared/rng.js';
export const SHAPES = ['round', 'square', 'triangle', 'star'], MATERIALS = ['wood', 'metal', 'glass', 'stone'];
export const PRACTICE = [7, 10, 12], TEST = 5, MUST_SEE = 3, TRAY = 9;
export const LEFT = 0, RIGHT = 1;

export const ITEMS = [];
for (const shape of SHAPES) for (const material of MATERIALS) for (const large of [false, true]) for (const string of [false, true]) for (let holes = 0; holes < 4; holes++)
  ITEMS.push({ id: ITEMS.length, shape, material, large, string, holes });

// One question about an item. `noun` finishes "Items that ...".
const LITERALS = [
  ...SHAPES.map((s) => ({ attr: 'shape', noun: s === 'round' ? 'are round' : s === 'square' ? 'are square' : `are ${s}s`, is: (x) => x.shape === s })),
  ...MATERIALS.map((m) => ({ attr: 'material', noun: m === 'wood' ? 'are wooden' : `are ${m}`, is: (x) => x.material === m })),
  { attr: 'size', noun: 'are large', is: (x) => x.large }, { attr: 'size', noun: 'are small', is: (x) => !x.large },
  { attr: 'string', noun: 'have a string', is: (x) => x.string }, { attr: 'string', noun: 'have no string', is: (x) => !x.string },
  { attr: 'holes', noun: 'have no holes', is: (x) => x.holes === 0 },
  { attr: 'holes', noun: 'have two or more holes', is: (x) => x.holes > 1 },
  { attr: 'holes', noun: 'have an odd number of holes', is: (x) => x.holes % 2 === 1 },
];
const side = ['left', 'right'];
const pair = (a, b, word) => `${a.noun} ${word} ${a.noun.split(' ')[0] === b.noun.split(' ')[0] ? b.noun.slice(b.noun.indexOf(' ') + 1) : b.noun}`;
function build() {
  const seen = new Set(), pools = [[], [], []];
  // `to` is where items go when `is` holds. Rules that treat every item alike are kept once.
  const add = (level, is, to, text) => {
    const map = Uint8Array.from(ITEMS, (x) => (is(x) ? to : 1 - to)), key = map.join('');
    if (seen.has(key)) return;
    seen.add(key); pools[level].push({ level, map, text });
  };
  for (const to of [LEFT, RIGHT]) {
    const go = side[to], other = side[1 - to];
    for (const a of LITERALS) add(0, a.is, to, `Items that ${a.noun} go ${go}. The rest go ${other}.`);
    LITERALS.forEach((a, i) => LITERALS.slice(i + 1).forEach((b) => {
      if (a.attr === b.attr) return;
      add(1, (x) => a.is(x) && b.is(x), to, `Items that ${pair(a, b, 'and')} go ${go}. The rest go ${other}.`);
      add(1, (x) => a.is(x) || b.is(x), to, `Items that ${pair(a, b, 'or')} (or both) go ${go}. The rest go ${other}.`);
    }));
    for (const [gate, yes, no] of [['large', 'Large items', 'Small items'], ['string', 'Items with a string', 'Items without a string']])
      for (const a of LITERALS) for (const b of LITERALS) {
        if (a === b || [a.attr, b.attr].some((k) => k === 'size' || k === 'string')) continue;
        add(2, (x) => (x[gate] ? a : b).is(x), to, `${yes} go ${go} if they ${a.noun}. ${no} go ${go} if they ${b.noun}. The rest go ${other}.`);
      }
  }
  return pools;
}
export const POOLS = build();
export const sideOf = (rule, item) => rule.map[item.id];

export function makeMachine(seed, level) {
  const pool = POOLS.slice(0, level + 1).flat();
  for (let tries = 0; ; tries++) {
    const r = rng(`${seed}:${level}:${tries}`), rule = r.pick(POOLS[level]);
    let alive = pool.filter((p) => p !== rule);
    const practice = [], used = new Set(), count = [0, 0];
    while (practice.length < PRACTICE[level]) {
      let best = null;
      for (let k = 0; k < 36; k++) {
        const x = r.pick(ITEMS), s = sideOf(rule, x);
        if (used.has(x.id) || count[s] === TRAY) continue;
        let out = 0; for (const p of alive) if (p.map[x.id] !== s) out++;
        // Prefer telling items; a small bonus keeps both trays filling up.
        const v = alive.length ? out / alive.length + (count[s] <= count[1 - s] ? 0.12 : 0) : r();
        if (!best || v > best.v) best = { x, s, v };
      }
      if (!best) break;
      used.add(best.x.id); count[best.s]++; practice.push(best.x);
      alive = alive.filter((p) => p.map[best.x.id] === best.s);
    }
    if (alive.length || Math.min(...count) < 2 || practice.length < PRACTICE[level]) continue;
    const left = r.shuffle(ITEMS.filter((x) => !used.has(x.id))), nl = r.int(2, 3);
    const test = r.shuffle([...left.filter((x) => !sideOf(rule, x)).slice(0, nl), ...left.filter((x) => sideOf(rule, x)).slice(0, TEST - nl)]);
    if (test.length === TEST) return { level, rule, practice, test, tries };
  }
}
// Saved progress: one { seen, marks } per machine started; marks is null until its test begins. Anything odd starts afresh.
export function restore(data) {
  const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const ok = Array.isArray(data) && data.length <= PRACTICE.length && data.every((d, i) => d && (d.marks === null ? i === data.length - 1 && whole(d.seen, 0, PRACTICE[i] - 1)
    : Array.isArray(d.marks) && whole(d.seen, MUST_SEE, PRACTICE[i]) && d.marks.every((v) => typeof v === 'boolean') && (d.marks.length === TEST || (d.marks.length < TEST && i === data.length - 1))));
  return ok ? data.map((d) => ({ seen: d.seen, marks: d.marks && d.marks.slice() })) : [];
}
export const score = (right, skipped) => right * 10 + (right === TEST ? skipped * 2 : 0);
const HOLES = ['no holes', 'one hole', 'two holes', 'three holes'], MADE = { wood: 'wooden', metal: 'metal', glass: 'glass', stone: 'stone' };
export const describe = (x) => `${x.large ? 'large' : 'small'} ${MADE[x.material]} ${x.shape === 'round' ? 'disc' : x.shape}, ${HOLES[x.holes]}, ${x.string ? 'string' : 'no string'}`;
