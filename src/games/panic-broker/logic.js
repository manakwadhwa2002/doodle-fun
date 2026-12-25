import { rng } from '../../shared/rng.js';
import { FIRMS, NEWS, SHOUT } from './words.js';
export const START = 1000, LENGTH = 15, SHARES = 5, LOTS = 5, LOT = START / LOTS, FEE = 0.01;
// Facts move what a firm is worth, and the price gets there slowly. Noise moves only the price, and it goes back.
const FACT = [0.13, 0.21], FUZZ = [0.09, 0.16], OLD = [0.03, 0.06], STORM = [0.05, 0.09], OPEN = 0.4;
const back = { fact: [0.35, 0.25], fuzz: [-0.6, -0.4], old: [-0.7, -0.3], storm: [-0.6, -0.4] }; // share of the move at the first and the second bell
// The whole story is written from the seed, so it does not depend on what the player does.
export function story(seed) {
  const r = rng(`${seed}:market`), firms = r.shuffle(FIRMS).slice(0, SHARES), days = [], facts = [], used = new Set(), line = (kind, f) => { const all = NEWS[kind], free = all.filter((t) => !used.has(kind + t + f.id)), t = r.pick(free.length ? free : all); used.add(kind + t + f.id); return t.replaceAll('%', f.name).replaceAll('#', f.item); };
  let bag = [];
  for (let d = 0; d < LENGTH; d++) {
    const names = r.shuffle([...firms.keys()]), news = [], busy = new Set(days.at(-1)?.news.filter((n) => n.firm >= 0 && n.type !== 'old').map((n) => n.firm)), take = () => { const i = names.findIndex((n) => !busy.has(n)); return names.splice(i < 0 ? 0 : i, 1)[0]; };
    const wanted = d === 0 ? ['fact', 'fuzz'] : ['fact', 'fuzz', r.pick(['fuzz', 'fact', 'old', 'old', 'storm'])];
    for (const type of wanted) {
      if (type === 'storm') { news.push({ type, firm: -1, up: false, size: r.range(...STORM), text: r.pick(NEWS.storm) }); continue; }
      const past = type === 'old' ? facts.filter((f) => f.day < d - 1 && f.day > d - 6 && names.includes(f.firm)) : []; if (type === 'old' && !past.length) continue;
      if (type === 'old') { const f = r.pick(past); names.splice(names.indexOf(f.firm), 1); news.push({ type, firm: f.firm, up: f.up, size: r.range(...OLD), text: r.pick(NEWS.old) + f.text }); continue; }
      if (!bag.length) bag = r.shuffle([true, true, false, false]); const up = bag.pop(), firm = take(), text = line(type + (up ? 'Up' : 'Down'), firms[firm]); news.push({ type, firm, up, size: r.range(...(type === 'fact' ? FACT : FUZZ)), text }); if (type === 'fact') facts.push({ day: d, firm, up, text });
    }
    const loud = news.find((n) => n.type === 'storm') || news.find((n) => n.type === 'fuzz' && r() < 0.8) || news[0], shout = loud.type === 'storm' ? r.pick(SHOUT.storm) : r.pick(SHOUT[loud.up ? 'buy' : 'sell']).replaceAll('%', firms[loud.firm].name.toUpperCase());
    days.push({ news: r.shuffle(news), shout, loud: loud.firm, loudUp: loud.up, drift: firms.map(() => r.range(-0.012, 0.012)) });
  }
  return { firms, days };
}
const signed = (n) => (n.up ? n.size : -n.size), hits = (n, i) => n.firm === i || n.firm < 0;
// Prices at every opening and every bell, from the story alone.
export function prices(st) {
  const p = st.firms.map((_, i) => 80 + ((i * 37) % 5) * 12), open = [], close = [];
  st.days.forEach((day, d) => {
    for (let i = 0; i < SHARES; i++) for (const n of day.news) if (hits(n, i)) p[i] *= 1 + signed(n) * (n.type === 'fact' ? OPEN : 1);
    open.push([...p]);
    for (let i = 0; i < SHARES; i++) { for (const [ago, when] of [[0, 0], [1, 1]]) for (const n of st.days[d - ago]?.news || []) if (hits(n, i)) p[i] *= 1 + signed(n) * back[n.type][when]; p[i] *= 1 + day.drift[i]; }
    close.push([...p]);
  });
  return { open, close };
}
export function create(seed) { const st = story(seed); return { seed, ...st, ...prices(st), day: 0, evening: false, cash: START, own: Array(SHARES).fill(0), log: [], history: [START] }; }
export const price = (s, i) => (s.evening ? s.close : s.open)[s.day][i];
export const before = (s, i) => (s.evening ? s.open[s.day][i] : s.day ? s.close[s.day - 1][i] : s.open[0][i]);
export const worth = (s) => s.cash + s.own.reduce((n, q, i) => n + q * price(s, i), 0);
export const lots = (s, i) => Math.min(LOTS, Math.ceil(s.own[i] * price(s, i) / LOT - 0.02));
export function buy(s, i) { if (s.evening || s.day >= LENGTH || s.cash < 10) return false; const spend = Math.min(LOT, s.cash); s.cash -= spend; if (s.cash < 0.01) s.cash = 0; s.own[i] += spend * (1 - FEE) / price(s, i); s.log.push(i + 1); return true; }
export function sell(s, i) { if (s.evening || s.day >= LENGTH || !s.own[i]) return false; const all = s.own[i] * price(s, i), take = all < LOT * 1.3 ? all : LOT; s.own[i] = take === all ? 0 : s.own[i] - take / price(s, i); s.cash += take * (1 - FEE); s.log.push(-i - 1); return true; }
export function bell(s) { if (s.evening) return false; s.evening = true; s.log.push(0); s.history.push(worth(s)); return true; }
export function morning(s) { if (!s.evening || s.day === LENGTH - 1) return false; s.evening = false; s.day++; return true; }
export const over = (s) => s.evening && s.day === LENGTH - 1;

// How others would have done with the same news.
const all = (s, i, f) => { while (f(s, i)); };
export const STYLES = {
  informed(s) { const n = s.days[s.day].news, late = (s.days[s.day - 1]?.news || []).filter((q) => q.type === 'fact'), bad = [...n.filter((q) => q.type === 'fact' && !q.up), ...n.filter((q) => q.type === 'fuzz' && q.up), ...late.filter((q) => !q.up)].map((q) => q.firm), good = [...n.filter((q) => q.type === 'fuzz' && !q.up), ...n.filter((q) => q.type === 'fact' && q.up), ...late.filter((q) => q.up)].map((q) => q.firm).filter((i) => !bad.includes(i)); s.own.forEach((q, i) => { if (q && !good.includes(i)) all(s, i, sell); }); for (let k = 0; k < 6 && good.length; k++) buy(s, good[k % good.length]); },
  colleague(s) { const d = s.days[s.day]; if (d.loud < 0) { s.own.forEach((_, i) => all(s, i, sell)); return; } if (d.loudUp) { s.own.forEach((_, i) => i !== d.loud && all(s, i, sell)); all(s, d.loud, buy); } else all(s, d.loud, sell); },
  panic(s) { s.own.forEach((_, i) => { if (price(s, i) < before(s, i) * 0.98) all(s, i, sell); }); s.own.forEach((_, i) => { if (price(s, i) > before(s, i) * 1.03) all(s, i, buy); }); },
  holder(s) { if (!s.day) s.own.forEach((_, i) => buy(s, i)); },
  tin() {},
};
export function run(seed, style) { const s = create(seed); for (;;) { style(s); bell(s); if (over(s)) return worth(s); morning(s); } }
export const pack = (s) => ({ v: 1, seed: s.seed, log: s.log, evening: s.evening });
export function unpack(d) { // played again from the seed, so nothing but legal moves can be loaded
  if (d?.v !== 1 || !Number.isInteger(d.seed) || d.seed < 0 || d.seed >= 2 ** 32 || !Array.isArray(d.log) || d.log.length > 4000) return null;
  const s = create(d.seed); for (const m of d.log) { if (!Number.isInteger(m) || Math.abs(m) > SHARES) return null; if (s.evening && !morning(s)) return null; if (!(m === 0 ? bell(s) : m > 0 ? buy(s, m - 1) : sell(s, -m - 1))) return null; }
  if (d.evening === false && s.evening) morning(s); return over(s) ? null : s;
}
