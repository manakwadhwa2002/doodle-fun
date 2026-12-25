import { rng } from '../../shared/rng.js';
export const SHEET = 1e-4, AREA = 0.21 * 0.297, LAST = 103; // an A4 sheet, 0.1 mm thick
export const height = (n) => SHEET * 2 ** n, side = (n) => Math.sqrt(AREA / 2 ** n), layers = (n) => 2 ** n;
// Shortest real strip that can be folded n times in one direction (B. Gallivan, 2001).
export const strip = (n) => Math.PI * SHEET / 6 * (2 ** n + 4) * (2 ** n - 1);
export const foldFor = (m) => { let n = 0; while (height(n) <= m) n++; return n; };
// The things to pass. Heights in metres; sources are in docs/games/stubborn-paper.md.
export const GOALS = [
  { id: 'brick', m: 0.065, name: 'a brick lying flat', size: '6.5 cm', done: 'Our first building material. Head office is delighted.' },
  { id: 'giraffe', m: 5, name: 'a giraffe', size: 'about 5 m', done: 'It looked at the paper, then at us, then left.' },
  { id: 'tree', m: 116, name: 'the tallest living tree', size: '116 m', done: 'Paper has overtaken tree. There may be feelings.' },
  { id: 'tower', m: 828, name: 'the tallest building', size: '828 m', done: 'By eleven metres. The architects have asked for a recount.' },
  { id: 'peak', m: 8849, name: 'Mount Everest', size: '8,849 m', done: 'No oxygen, no guide, no reason.' },
  { id: 'space', m: 1e5, name: 'the edge of space', size: '100 km up', done: 'Officially a spacecraft. Please update the insurance.' },
  { id: 'earth', m: 1.2756e7, name: 'the width of the Earth', size: '12,756 km', done: 'We are now the larger party. Be gracious.' },
  { id: 'moon', m: 3.844e8, name: 'the Moon', size: '384,400 km away', done: 'You have arrived, by stationery. You may stop. Nobody has asked you to go on.' },
  { id: 'sun', m: 1.496e11, name: 'the Sun', size: '149.6 million km away', done: 'Paper. At the Sun. We did not think this through.' },
  { id: 'neptune', m: 4.515e12, name: 'Neptune’s distance from the Sun', size: '4.5 billion km', done: 'Five folds from the Sun to here. The rockets took years.' },
  { id: 'star', m: 4.018e16, name: 'the next star', size: '4.25 light-years away', done: 'There is somebody at the door, and it is A4.' },
  { id: 'andro', m: 2.37e22, name: 'the Andromeda galaxy', size: '2.5 million light-years away', done: 'It was coming towards us. It has slowed down.' },
  { id: 'all', m: 8.8e26, name: 'the observable universe', size: '93 billion light-years across', done: 'There is nowhere left to file it.' },
].map((g) => ({ ...g, fold: foldFor(g.m) }));
export const MOON = GOALS.find((g) => g.id === 'moon').fold;
// True things that happen on the way: fold -> text
export const NOTES = {
  1: 'Folded once. A greetings card. Many people stop here and are happy.', 3: 'Eight layers. A brochure.', 5: '32 layers. Your letter now resents its envelope.', 7: 'An ordinary sheet gives up around here. Yours has not been told.', 9: '512 layers. That is a ream of paper, in one sheet.',
  12: 'The record for one real sheet: 12 folds, in 2002. It took 1.2 km of toilet paper.', 14: 'Taller than a table, a desk and most excuses: 1.6 m.', 18: 'Each fold in a real strip needs about four times the length. You have A4.', 20: 'A million layers. 105 metres. One football pitch, standing up.', 22: 'Everything so far, doubled. That is all a fold is.',
  23: 'Your sheet is now narrower than it was thick.', 25: 'Half the height of any stack arrives with its last fold.', 28: 'Airliners are going round.', 32: 'Past the space station. They have closed the curtains.', 34: 'The top is now narrower than a gut bacterium. Mind your step.', 39: 'Past the satellites that never seem to move. One just did.', 41: 'One fold ago you were a quarter of the way to where you will be next.',
  44: 'Taller than the Sun is wide.', 47: 'Light needs 47 seconds to climb it.', 53: 'Further than Jupiter is from the Sun.', 58: 'It would take light a whole day to read this from end to end.', 63: 'Your sheet is now narrower than an atom. We admire the commitment.', 67: 'More than a light-year of A4.', 75: 'About 400 light-years. The first light from the bottom step left before the telescope.', 84: 'About twice as tall as our galaxy is wide.', 95: 'Over 400 million light-years. It is still one sheet.', 100: 'A hundred folds. The first one was a greetings card.',
};
export const IRONS = 3, IRON_FIX = 26, SPLIT = 100;
export const trouble = (n) => ({ push: 0.92 + n * 0.02, fall: 0.36 + n * 0.012, time: Math.max(0.9, 1.6 - n * 0.011), steer: 2.8 });
export function create(seed) { const r = rng(`fold:${seed}`); return { r, n: 0, x: 0, damage: 0, irons: IRONS, u: 0, folding: false, t: 0, phase: [r.range(0, 6), r.range(0, 6)], goal: 0, bets: [], bet: null, pot: 0, sure: 0, over: false, why: '', worst: 0, clock: 0 }; }
export const needBet = (s) => !s.over && s.bet === null && s.goal < GOALS.length;
export function placeBet(s, fold) { if (needBet(s) && fold > s.n) s.bet = Math.round(fold); }
export const betPay = (off) => [100, 60, 30, 15][Math.abs(off)] || 0;
export function startFold(s) { if (s.over || s.folding || needBet(s)) return false; s.folding = true; s.u = 0; s.x *= 0.45; s.worst = 0; return true; }
export const cost = (x) => (Math.abs(x) <= 0.16 ? 0 : Math.round(30 * (Math.abs(x) - 0.16) ** 1.25));
export const iron = (s) => { if (s.over || s.folding || !s.irons || !s.damage) return false; s.irons--; s.damage = Math.max(0, s.damage - IRON_FIX); return true; };
export const drift = (s) => 0.62 * Math.sin(s.clock * 1.5 + s.phase[0]) + 0.38 * Math.sin(s.clock * 3.1 + s.phase[1]);
// steer -1..1. x is how far the top half has slid: 0 is a clean fold, 1 falls off.
export function step(s, dt, steer = 0) {
  if (s.over || !s.folding) return []; const k = trouble(s.n), ev = []; s.clock += dt; s.u += dt / k.time; s.x += (drift(s) * k.push + s.x * k.fall + Math.max(-1, Math.min(1, steer)) * k.steer) * dt;
  if (Math.abs(s.x) >= 1) { s.x = Math.sign(s.x) * 0.2; s.damage += 16; ev.push({ type: 'slip' }); if (split(s, ev)) return ev; }
  if (s.u < 1) return ev;
  s.folding = false; s.u = 0; s.n++; s.pot += s.n; const c = cost(s.x); s.damage += c; ev.push({ type: 'fold', n: s.n, cost: c, clean: c === 0 }); if (split(s, ev)) return ev;
  const g = GOALS[s.goal]; if (g && s.n === g.fold) { const off = s.bet - g.fold, pay = betPay(off); s.sure += pay; s.bets.push({ id: g.id, bet: s.bet, fold: g.fold, pay }); if (g.id === 'moon') s.pot += 300; s.goal++; s.bet = null; ev.push({ type: 'pass', g, off, pay }); }
  if (s.n >= LAST) { s.over = true; s.why = 'end'; ev.push({ type: 'end' }); } return ev;
}
function split(s, ev) { if (s.damage < SPLIT) return false; s.damage = SPLIT; s.over = true; s.folding = false; s.why = 'split'; ev.push({ type: 'end' }); return true; }
export function stop(s) { if (s.over || s.folding || !s.n) return false; s.over = true; s.why = 'stop'; return true; }
// Bets are always paid. The folding bonus is only paid if the stack is still in one piece.
export const score = (s) => s.sure + (s.why === 'split' ? 0 : s.pot);
export const RANKS = [[LAST, 'Out of universe'], [88, 'Galactic stationer'], [69, 'Interstellar clerk'], [51, 'Sun-facing colleague'], [MOON, 'One small fold'], [30, 'Technically an astronaut'], [23, 'High-rise folder'], [10, 'Promising napkin'], [0, 'Greetings card']];
export const rank = (n) => RANKS.find((r) => n >= r[0])[1];
const two = (n) => Number(n.toPrecision(3)), fmt = (n) => two(n).toLocaleString('en', { maximumFractionDigits: 2 }); export const LY = 9.4607e15;
export function lengthText(m) {
  if (m < 9.995e-10) return m < 1e-12 ? 'less than a pm' : `${fmt(m * 1e12)} pm`; if (m < 9.995e-7) return `${fmt(m * 1e9)} nm`; if (m < 9.995e-5) return `${fmt(m * 1e6)} µm`; if (m < 0.009995) return `${fmt(m * 1000)} mm`; if (m < 0.9995) return `${fmt(m * 100)} cm`; if (m < 999.5) return `${fmt(m)} m`; if (m < 9.995e8) return `${fmt(m / 1000)} km`; if (m < 9.995e11) return `${fmt(m / 1e9)} million km`; if (m < LY) return `${fmt(m / 1e12)} billion km`;
  const y = m / LY; return y < 999500 ? `${fmt(y)} light-years` : y < 9.995e8 ? `${fmt(y / 1e6)} million ly` : `${fmt(y / 1e9)} billion ly`;
}
