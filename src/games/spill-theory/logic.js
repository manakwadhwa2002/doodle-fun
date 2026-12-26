// The tank: one material per cell, no temperatures, only contact. Pure: the caller supplies the seed.
export const GW = 120, GH = 90, N = GW * GH, CS = 10, CW = GW / CS, CH = GH / CS, HZ = 50;
// kind: g gas, l liquid, p powder, b block (falls straight), s still. d: density, for sinking and floating.
const M = (id, name, kind, d, x = {}) => ({ id, name, kind, d, ...x });
export const MATS = [
  M('none', 'Nothing', 'g', 0),
  M('sand', 'Sand', 'p', 26, { pour: 0.3 }), M('water', 'Water', 'l', 10, { pour: 0.45 }), M('oil', 'Oil', 'l', 8, { pour: 0.45 }), M('fire', 'Fire', 'g', -2, { pour: 0.12, life: 80 }), M('seeds', 'Seeds', 'p', 12, { pour: 0.02 }), M('ice', 'Ice', 'b', 9, { pour: 0.3, floats: true }),
  M('memos', 'Memos', 'p', 7, { pour: 0.22, slow: 0.45, floats: true }), M('coffee', 'Coffee', 'l', 11, { pour: 0.4 }), M('toner', 'Toner', 'p', 13, { pour: 0.25 }), M('staples', 'Staples', 'p', 60, { pour: 0.14 }), M('air', 'Hot air', 'g', -1, { pour: 0.2, life: 170 }), M('policy', 'Policy', 'l', 14, { pour: 0.35, slow: 0.16 }),
  M('glass', 'Glass', 'b', 25, { note: 'Sand that got a promotion.' }), M('steam', 'Steam', 'g', -3, { life: 210, note: 'Water with ambitions. It will be back.' }), M('smoke', 'Smoke', 'g', -4, { life: 120, note: 'Please do not mention it to the detector.' }), M('ash', 'Ash', 'p', 15, { note: 'The paperless office.' }),
  M('plant', 'Plant', 's', 99, { note: 'It has never asked for a meeting.' }), M('flower', 'Flower', 's', 99, { note: 'Even plants need coffee first.' }), M('ink', 'Ink', 'l', 9, { note: 'Cheaper than the cartridge.' }), M('pulp', 'Pulp', 'p', 9, { floats: true, note: 'Memos, after an honest review.' }), M('card', 'Cardboard', 'b', 17, { note: 'Pulp that sat through a meeting.' }),
  M('report', 'Report', 'b', 18, { note: 'Please find attached. Nobody will.' }), M('tape', 'Red tape', 'b', 30, { note: 'Does not burn. We have tried.' }), M('decaf', 'Decaf', 'l', 11, { note: 'Coffee that has given everything.' }), M('iced', 'Iced coffee', 'l', 11, { note: 'The same, but colder and dearer.' }), M('rust', 'Rust', 'p', 50, { note: 'Staples with experience.' }), M('popcorn', 'Popcorn', 'p', 3, { slow: 0.7, floats: true, note: 'Seeds, under pressure.' }),
];
export const ID = Object.fromEntries(MATS.map((m, i) => [m.id, i])), POUR = MATS.map((m, i) => i).filter((i) => MATS[i].pour), MADE = MATS.map((m, i) => i).filter((i) => i > POUR[POUR.length - 1]);
const { fire: FIRE, plant: PLANT, flower: FLOWER } = ID;
// [a, b, a becomes, b becomes, chance per step]. burn:x means b catches fire and leaves x.
export const RULES = [
  ['fire', 'water', 'none', 'steam', 0.5], ['fire', 'coffee', 'none', 'steam', 0.4], ['fire', 'decaf', 'none', 'steam', 0.4], ['fire', 'iced', 'none', 'coffee', 0.4], ['fire', 'ink', 'none', 'steam', 0.3], ['fire', 'ice', 'none', 'water', 0.4],
  ['fire', 'sand', 'fire', 'glass', 0.1], ['fire', 'seeds', 'fire', 'popcorn', 0.06], ['fire', 'pulp', 'fire', 'card', 0.04],
  ['fire', 'memos', 'fire', 'burn:ash', 0.05], ['fire', 'report', 'fire', 'burn:ash', 0.03], ['fire', 'card', 'fire', 'burn:ash', 0.03], ['fire', 'plant', 'fire', 'burn:ash', 0.04], ['fire', 'flower', 'fire', 'burn:ash', 0.04], ['fire', 'popcorn', 'fire', 'burn:ash', 0.04], ['fire', 'oil', 'fire', 'burn:smoke', 0.035], ['fire', 'toner', 'fire', 'burn:smoke', 0.06],
  ['air', 'ice', 'none', 'water', 0.06], ['air', 'pulp', 'none', 'card', 0.12], ['air', 'policy', 'none', 'tape', 0.03], ['steam', 'ice', 'water', 'ice', 0.1],
  ['ice', 'water', 'water', 'water', 0.003], ['ice', 'coffee', 'water', 'iced', 0.04], ['memos', 'water', 'pulp', 'water', 0.03], ['memos', 'coffee', 'pulp', 'coffee', 0.02], ['pulp', 'memos', 'pulp', 'pulp', 0.015], ['memos', 'ink', 'report', 'report', 0.05],
  ['toner', 'water', 'ink', 'ink', 0.08], ['policy', 'memos', 'tape', 'tape', 0.06], ['policy', 'report', 'tape', 'tape', 0.03], ['tape', 'coffee', 'policy', 'decaf', 0.03], ['staples', 'water', 'rust', 'water', 0.01], ['staples', 'coffee', 'rust', 'coffee', 0.01], ['seeds', 'water', 'plant', 'grow', 0.05], ['plant', 'water', 'plant', 'grow', 0.05], ['plant', 'coffee', 'plant', 'bloom', 0.02],
];
const K = MATS.length, TABLE = new Int16Array(K * K); // rule number + 1, negative when the pair is the other way round
RULES.forEach(([a, b], i) => { TABLE[ID[a] * K + ID[b]] = i + 1; TABLE[ID[b] * K + ID[a]] = -(i + 1); });
const OUT = RULES.map(([, , a, b, p]) => { const burn = b.startsWith('burn:'); return { a: ID[a], b: burn ? FIRE : ID[b] ?? -1, leave: burn ? ID[b.slice(5)] : 0, grow: b === 'grow' ? PLANT : b === 'bloom' ? FLOWER : 0, p }; });
const D = Int8Array.from(MATS, (m) => m.d), KIND = MATS.map((m) => m.kind), GAS = Uint8Array.from(KIND, (k) => (k === 'g' ? 1 : 0)), LIQ = Uint8Array.from(KIND, (k) => (k === 'l' ? 1 : 0)), STILL = Uint8Array.from(KIND, (k) => (k === 's' ? 1 : 0)), POWDER = Uint8Array.from(KIND, (k) => (k === 'p' ? 1 : 0)), FLOATS = Uint8Array.from(MATS, (m) => (m.floats ? 1 : 0)), SLOW = Float32Array.from(MATS, (m) => m.slow || 0), HAS = Uint8Array.from(MATS, (_, a) => (MATS.some((_, b) => TABLE[a * K + b]) ? 1 : 0));
const TALL = 26, BURN = 70;

export function create(seed = 1) {
  return { m: new Uint8Array(N), life: new Uint8Array(N), leave: new Uint8Array(N), tint: new Uint8Array(N), moved: new Uint8Array(N), awake: new Uint8Array(CW * CH).fill(1), next: new Uint8Array(CW * CH), r: (seed * 2654435761 ^ 0x9e3779b9) >>> 0 || 1, tick: 0,
    poured: new Int32Array(K), made: new Int32Array(K), gone: { doused: 0, fire: 0, smoke: 0, air: 0, wiped: 0 }, count: Int32Array.from({ length: K }, (_, i) => (i ? 0 : N)), burnt: new Int32Array(K), cut: 0, rain: 0, seaFire: 0, rest: false };
}
const rand = (s) => { let r = s.r; r ^= r << 13; r ^= r >>> 17; r ^= r << 5; s.r = r >>> 0; return s.r / 4294967296; };
function wake(s, i) { s.rest = false; const x = i % GW, y = (i / GW) | 0; for (let cy = Math.max(0, ((y - 1) / CS) | 0), y1 = Math.min(CH - 1, ((y + 1) / CS) | 0); cy <= y1; cy++) for (let cx = Math.max(0, ((x - 1) / CS) | 0), x1 = Math.min(CW - 1, ((x + 1) / CS) | 0); cx <= x1; cx++) s.next[cy * CW + cx] = 1; }
function put(s, i, k, life = 0, leave = 0) { s.count[s.m[i]]--; s.count[k]++; s.m[i] = k; s.life[i] = life || MATS[k].life || 0; s.leave[i] = leave; s.moved[i] = 1; wake(s, i); }
function swap(s, i, j) { for (const a of [s.m, s.life, s.leave, s.tint]) { const t = a[i]; a[i] = a[j]; a[j] = t; } s.moved[j] = 1; if (s.m[i]) s.moved[i] = 1; wake(s, i); wake(s, j); }
const change = (s, i, k, life, leave) => { if (k !== s.m[i]) { s.made[k]++; put(s, i, k, life || (k === FIRE ? BURN + ((rand(s) * 50) | 0) : 0), leave); } };
// Climb to the top of the plant that touches cell i, and add the drink there. The cell drunk is the cell grown.
function grow(s, i, drink, kind, ask = false) { // ask: only say whether there is room
  for (let n = 0; n < 60; n++) {
    const x = i % GW, up = i - GW; if (s.m[i] === FLOWER || up < 0) return false; const dir = s.tint[i] & 1 ? 1 : -1; let to = -1;
    for (const dx of [0, dir, -dir]) if (x + dx >= 0 && x + dx < GW && (s.m[up + dx] === PLANT || s.m[up + dx] === FLOWER)) { to = up + dx; break; }
    if (to >= 0) { i = to; continue; }
    if (!s.life[i]) return false; const lean = !ask && rand(s) < 0.3 ? dir : 0;
    for (const dx of [lean, 0, dir, -dir]) if (x + dx >= 0 && x + dx < GW) { const j = up + dx; if (s.m[j] && j !== drink && s.m[j] !== s.m[drink]) continue; const left = s.life[i] - 1, was = s.m[j]; if (kind === FLOWER || left < 1) { if (kind !== FLOWER) return false; } if (ask) return true; s.made[kind]++; if (j !== drink && was === 0) put(s, drink, 0); put(s, j, kind, kind === FLOWER ? 1 : left); s.tint[j] = (rand(s) * 256) | 0; return true; }
    return false;
  }
  return false;
}
function react(s, i, j, a) { // true when cell i is used up or changed
  const t = TABLE[a * K + s.m[j]]; if (!t) return false; const o = OUT[Math.abs(t) - 1], x = t > 0 ? i : j, y = t > 0 ? j : i; if (s.moved[j] === 2) return false;
  if (o.grow && s.m[x] === PLANT && !grow(s, x, y, o.grow, true)) return false;
  if (rand(s) >= o.p) { wake(s, i); return false; }
  const ma = s.m[x], mb = s.m[y];
  if (o.grow) { if (ma !== PLANT) change(s, x, PLANT, TALL - ((rand(s) * 9) | 0)); else if (!grow(s, x, y, o.grow)) return false; else wake(s, x); return true; }
  if (ma === FIRE && !o.a) { s.gone.doused++; put(s, x, 0); } else if (!o.a) { s.gone.air++; put(s, x, 0); } else change(s, x, o.a);
  if (o.b === FIRE) { s.burnt[mb]++; if (mb === ID.oil && s.count[ID.water] >= 80) s.seaFire++; } if (ma === ID.tape) s.cut++;
  change(s, y, o.b, 0, o.leave); return ma !== s.m[x] || i === y;
}
function age(s, i, a) { // fire, steam, smoke and hot air all run out
  if (--s.life[i] > 0) { wake(s, i); return false; }
  if (a === ID.steam) { s.rain++; change(s, i, ID.water); } else if (s.leave[i]) { const k = s.leave[i]; s.made[k]++; put(s, i, k); } else { s.gone[a === FIRE ? 'fire' : a === ID.smoke ? 'smoke' : 'air']++; put(s, i, 0); }
  return true;
}
const canSink = (a, b) => D[b] < D[a] && (!b || GAS[b] || LIQ[b] || (FLOATS[b] && b !== a)), canRise = (a, b) => D[b] > D[a] && (!b || GAS[b] || LIQ[b]);
function flow(s, i, x, a, dy, ok, slow = 0) { // look along the row for the nearest way down (or up), then walk to it
  const y = (i / GW) | 0; if (y + dy < 0 || y + dy >= GH) return; let best = 0;
  for (const dir of (s.tick + x) & 1 ? [1, -1] : [-1, 1]) for (let n = 1, lim = best ? Math.abs(best) : GW; n < lim; n++) { const q = x + dir * n; if (q < 0 || q >= GW || !ok(a, s.m[i + dir * n])) break; if (ok(a, s.m[i + dir * n + dy * GW])) { best = dir * n; break; } }
  if (!best) return; if (slow && rand(s) > slow) { wake(s, i); return; } const go = Math.abs(best) <= 4 ? best : Math.sign(best) * 4; swap(s, i, i + go);
}
// Settled blocks sleep. A way down can open far along a row, so now and then every block looks again; if none moves, the tank rests.
export function step(s) {
  if (s.rest) return s; s.tick++; const all = !(s.tick % 60) || !s.awake.some(Boolean); if (all) { s.awake.fill(1); s.rest = true; }
  s.next.fill(0); s.moved.fill(0); const flip = s.tick & 1;
  for (let y = GH - 1; y >= 0; y--) { const row = ((y / CS) | 0) * CW; for (let q = 0; q < CW; q++) { const cx = flip ? q : CW - 1 - q; if (!s.awake[row + cx]) continue; for (let n = 0; n < CS; n++) { const x = cx * CS + (flip ? n : CS - 1 - n), i = y * GW + x, a = s.m[i]; if (a && !s.moved[i]) one(s, i, x, y, a); } } }
  const t = s.awake; s.awake = s.next; s.next = t; return s;
}
function one(s, i, x, y, a) {
  if (HAS[a]) { if (y < GH - 1 && react(s, i, i + GW, a)) return; if (y && react(s, i, i - GW, a)) return; if (x && react(s, i, i - 1, a)) return; if (x < GW - 1 && react(s, i, i + 1, a)) return; }
  if (GAS[a]) {
    if (a === FIRE && !s.leave[i] && y < GH - 1) { const b = s.m[i + GW]; if (b !== FIRE && (!b || GAS[b])) { swap(s, i, i + GW); return; } } // poured fire falls until it finds something; burning things stay put
    if (a === ID.air && s.life[i] > 90) { const b = y < GH - 1 ? s.m[i + GW] : a; if (!b || (GAS[b] && b !== a)) { swap(s, i, i + GW); return; } if (b !== a || y === GH - 1 || s.life[i + GW] <= 90) s.life[i] = 90; else { wake(s, i); return; } } // blown down first, then it rises
    if (s.life[i] && age(s, i, a)) return; if (a === FIRE) return;
    if (y && canRise(a, s.m[i - GW])) { if (rand(s) < 0.4) { const dx = rand(s) < 0.35 ? (rand(s) < 0.5 ? -1 : 1) : 0, j = i - GW + dx; swap(s, i, x + dx >= 0 && x + dx < GW && canRise(a, s.m[j]) ? j : i - GW); } } else flow(s, i, x, a, -1, canRise); return;
  }
  if (STILL[a] || y === GH - 1) return; const b = s.m[i + GW], slow = SLOW[a];
  if (canSink(a, b)) { if (slow && rand(s) > slow) { wake(s, i); return; } swap(s, i, i + GW); return; }
  if (POWDER[a]) { const dir = (s.tick + x) & 1 ? 1 : -1; for (const dx of [dir, -dir]) if (x + dx >= 0 && x + dx < GW && canSink(a, s.m[i + GW + dx]) && canSink(a, s.m[i + dx])) { if (slow && rand(s) > slow) { wake(s, i); return; } swap(s, i, i + GW + dx); return; } return; }
  if (LIQ[a]) flow(s, i, x, a, 1, canSink, slow);
}
export const RADIUS = 3.4, WIPE = 5;
export function pour(s, k, cx, cy, sure = false) { // only empty cells are filled; returns how many
  let n = 0; const R = Math.ceil(RADIUS); for (let y = Math.max(0, cy - R); y <= Math.min(GH - 1, cy + R); y++) for (let x = Math.max(0, cx - R); x <= Math.min(GW - 1, cx + R); x++) { const i = y * GW + x; if (s.m[i] || (x - cx) ** 2 + (y - cy) ** 2 > RADIUS ** 2 || rand(s) > MATS[k].pour && !(sure && !n && y === cy && x === cx)) continue; put(s, i, k); s.tint[i] = (rand(s) * 256) | 0; if (MATS[k].life) s.life[i] = MATS[k].life * (0.7 + rand(s) * 0.4); s.poured[k]++; n++; } return n;
}
export function wipe(s, cx, cy, r = WIPE) { let n = 0; for (let i = 0; i < N; i++) if (s.m[i] && ((i % GW) - cx) ** 2 + (((i / GW) | 0) - cy) ** 2 <= r * r) { put(s, i, 0); n++; } s.gone.wiped += n; return n; }
export const asleep = (s) => s.rest, filled = (s) => N - s.count[0], kinds = (s) => s.count.reduce((n, c, i) => n + (i && c >= 3 ? 1 : 0), 0);
// Work orders. `of` reads a running total; only what happens while the order is on the desk counts.
const made = (id) => (s) => s.made[ID[id]];
const O = (id, need, of, title, text, hint, done, now) => ({ id, need, of, title, text, hint, done, now });
export const ORDERS = [
  O('glass', 40, made('glass'), 'Make glass.', 'Nobody needs glass.', 'Something from a beach, something from a match.', 'Clear thinking at last.'),
  O('plant', 40, made('plant'), 'Grow a plant.', 'The wellness budget was four pounds.', 'Seeds want what you forget to drink.', 'It already has more leave than you.'),
  O('ash', 60, made('ash'), 'Go paperless.', 'By Friday. Do not ask how.', 'Memos burn very well. They contain little.', 'A green office. Well, grey.'),
  O('ink', 60, made('ink'), 'Make ink.', 'The printer says it is out. It lies.', 'Add water to the black powder.', 'The printer now wants cyan.'),
  O('report', 40, made('report'), 'File a report.', 'It will be read by the shredder.', 'Get some ink on some memos. Dry memos only.', 'Filed under F, for filed.'),
  O('rain', 60, (s) => s.rain, 'Make indoor rain.', 'Sales asked for a cloud.', 'Boil water, then wait. It comes down again.', 'The forecast was right for once.'),
  O('iced', 40, made('iced'), 'Serve iced coffee.', 'The client is young.', 'It is exactly what it sounds like.', 'That will be nine pounds.'),
  O('tape', 50, made('tape'), 'Produce red tape.', 'Compliance is running low.', 'Apply policy to memos.', 'Please sign here to accept the tape.'),
  O('cut', 25, (s) => s.cut, 'Cut some red tape.', 'Fire will not help. It never does.', 'Everything loosens up after coffee.', 'A form is needed to confirm this.'),
  O('box', 30, made('card'), 'Make cardboard.', 'Somebody is leaving, or arriving.', 'Soak the memos, then talk at them.', 'It will hold a mug and a plant.'),
  O('rust', 40, made('rust'), 'Age the staples.', 'The audit wants records from 1987.', 'Leave metal in the wet. Be patient.', 'Vintage. The auditors wept.'),
  O('popcorn', 15, made('popcorn'), 'Make popcorn.', 'There is a meeting worth watching.', 'Warm the seeds. Too much, and they burn.', 'Please pass it to the back row.'),
  O('seafire', 60, (s) => s.seaFire, 'Burn oil on water.', 'The safety video says never.', 'A deep pool, then oil on top, then a light.', 'The video has been updated.'),
  O('flower', 6, made('flower'), 'Make plants flower.', 'Reception wants hope by the door.', 'Plants also cannot start without coffee.', 'Reception now wants two.'),
  O('mix', 14, () => 0, 'Mix 14 different things.', 'At once. We call it a strategy.', 'A pinch of each. Keep fire for the end.', 'The strategy is brown.', kinds),
];
export function progress(o, s, base) { return Math.min(o.need, o.now ? o.now(s) : o.of(s) - base); }
export const RANKS = [[15, 'Head of Spills'], [11, 'Senior spiller'], [7, 'Competent spiller'], [3, 'Spiller on probation'], [0, 'Dry hands']];
export const rank = (n) => RANKS.find((r) => n >= r[0])[1];
