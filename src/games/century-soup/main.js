import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { ITEMS, ROUNDS, PAIR, makeRun, judge, best, start as born, end as died, yearText, years, rank } from './logic.js';
import { W, H, medal, pot, potFront, table, lifelines } from './art.js';

const params = new URLSearchParams(location.search), practice = params.has('seed'); // a fixed game saves nothing
const app = mount({ slug: 'century-soup', how: [
  'Time has boiled over. All the centuries are in one pot.',
  'Two things float up. If both were around at the same time, even briefly, they share a bowl.',
  'At a dinner party, invite the largest group who were all alive at the same moment.',
  'One guest from the wrong century and the party pays only a third.',
  'People count from birth to death. Things count from the year they appeared.',
] });
document.head.append(el('style', { textContent: `.play{--below:min(400px,64svh)}#controls{display:block;margin:10px 0}
#card{min-height:6.7em;padding:9px 14px;border-radius:12px;color:var(--card-ink);background:linear-gradient(165deg,#fffaf0,#ecdcbd);font-size:.95rem;line-height:1.34}#card b{display:block;font-size:1.04rem}
#desk{min-height:112px;margin-top:10px}#desk .row{display:flex;gap:8px;margin:0}#desk .row button{flex:1 1 0;min-height:52px;padding:8px 6px}
#guests{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}#guests button{min-width:0;min-height:84px;padding:4px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:.76rem;line-height:1.1;box-shadow:none;border:2px solid #ffffff24;background:#12302f;color:#fbf3df}
#guests canvas{width:44px;height:44px;flex:none}#guests span{overflow-wrap:anywhere;margin:auto 0}#guests button[aria-pressed=true]{background:#e6b04a;color:#2a1804;border-color:#fff3cf}
.party #card{min-height:4.3em}
@media(max-width:380px){#status{min-height:1.5em!important}#card{font-size:.86rem;min-height:7.6em;padding:7px 10px}.party #card{min-height:3.9em}#guests button{min-height:72px;font-size:.7rem}#guests canvas{width:34px;height:34px}#guests{gap:4px}}
@media(max-height:480px){#guests button{min-height:62px;font-size:.7rem}#guests canvas{width:30px;height:30px}#card{font-size:.86rem;min-height:5em;padding:6px 10px}#guests{gap:4px;margin-bottom:6px}#desk .row button{min-height:44px}}
.tally{list-style:none;margin:10px 0;padding:0}.tally li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px solid #0002;line-height:1.3}` }));
const view = board(app.stage, W, H, 'A soup pot with two medals, a dinner table, or a chart of who lived when. The question and answers are below.'), { canvas, ctx } = view, calm = reducedMotion();
const card = el('div', { id: 'card' }), desk = el('div', { id: 'desk' }); app.controls.append(card, desk);
const jobs = [...ITEMS]; (function next() { const i = jobs.shift(); if (i) { medal(i); setTimeout(next, 12); } })();
const open = () => document.querySelector('dialog[open]'), cap = (t) => t[0].toUpperCase() + t.slice(1), and = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
let run, n, points, log, mode, q, picks, show, clock, at, stop;
const say = (title, text) => { card.replaceChildren(el('b', { textContent: title }), el('span', { textContent: text })); };
const status = () => app.status(`Round ${n + 1} of ${ROUNDS}: ${points} points`);
function start() { const seed = params.get('seed') || `${Date.now()}:${Math.random()}`; canvas.dataset.seed = seed; run = makeRun(seed); n = 0; points = 0; log = []; clock = 0; stop?.(); ask(true); stop = animate(tick); }
const button = (text, onclick, id, quiet) => { const b = el('button', { textContent: text, id, className: quiet ? 'quiet' : '' }); b.onclick = onclick; return b; };
function ask(first) {
  q = run[n]; mode = q.kind; at = clock; picks = []; status(); app.controls.classList.toggle('party', mode === 'party');
  if (mode === 'pair') {
    const [a, b] = q.items; if (b.person) say('Were they ever alive at the same time?', `${cap(a.name)}, ${a.what}, and ${b.name}, ${b.what}.`); else say(`Could ${a.name} have ${b.ask}?`, 'Going by the dates alone. One bowl if they overlapped.');
    desk.replaceChildren(el('div', { className: 'row' }, button('Same bowl', () => answer(true), 'yes'), button('Separate bowls', () => answer(false), 'no'))); noise(0.25, { freq: 500, gain: 0.12 });
  } else {
    const grid = el('div', { id: 'guests' }, ...q.items.map((i) => { const c = el('canvas', { width: 104, height: 104 }); c.getContext('2d').drawImage(medal(i), 0, 0, 104, 104); const b = el('button', {}, c, el('span', { textContent: i.tag })); b.dataset.id = i.id; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `${i.name}, ${i.what}`); b.onclick = () => pick(i, b); return b; }));
    say('Dinner party', 'Invite the most people who were all alive at the same moment.'); desk.replaceChildren(grid, el('div', { className: 'row' }, button('Invite at least two', serve, 'serve'))); ready();
  }
  app.announce(card.textContent); if (!first) desk.querySelector('button').focus({ preventScroll: true });
}
function ready() { const b = document.getElementById('serve'); b.setAttribute('aria-disabled', String(picks.length < 2)); b.style.opacity = picks.length < 2 ? 0.6 : 1; b.textContent = picks.length < 2 ? 'Invite at least two' : `Seat these ${picks.length}`; }
function pick(i, b) { const on = !picks.includes(i.id); picks = on ? [...picks, i.id] : picks.filter((x) => x !== i.id); b.setAttribute('aria-pressed', String(on)); tone(on ? 520 + picks.length * 50 : 380, 0.08, { type: 'triangle', gain: 0.08 }); say(cap(i.name), `${cap(i.what)}. ${on ? 'Invited' : 'Uninvited, politely'}.`); ready(); }
function next() { n++; if (n < ROUNDS) ask(); else end(); }
function reveal(r) { points += r.points; status(); mode = 'answer'; at = clock; app.controls.classList.remove('party'); chime(r.right); app.announce(card.textContent); const b = button(n + 1 < ROUNDS ? 'Next' : 'Clear the table', next, 'next'); desk.replaceChildren(el('div', { className: 'row' }, b)); b.focus({ preventScroll: true }); }
function answer(a) {
  const r = judge(q, a), [x, y] = q.items, s = r.shared, note = (y.person && n % 2 ? x : y).note; show = { rows: q.items, group: q.yes ? q.items : [] };
  const fact = q.yes ? `They overlapped by ${years(s)}` : `They missed by ${years(s)}`; say(`${r.right ? 'Right' : 'Not quite'}. ${fact}.${r.right ? ` +${PAIR}` : ''}`, note); log.push([y.person ? `${x.tag} and ${y.tag}` : `${x.tag} and ${y.name}`, r.points]); reveal(r);
}
function serve() {
  if (picks.length < 2) return; const r = judge(q, picks), top = r.right ? r.group : best(q.items), a = Math.max(...r.group.map(born)), b = Math.min(...r.group.map(died)), when = Math.floor(a) === Math.floor(b) ? yearText(a) : `${yearText(a)} to ${yearText(b)}`; show = { rows: [...q.items].sort((x, y) => born(x) - born(y)), group: top };
  const could = `These ${top.length} could have come: ${and(top.map((i) => i.tag))}.`; if (r.right) say(`A full table, ${when}. +${r.points}`, r.group[n % r.group.length].note); else if (r.ok) say(`A nice small party. +${r.points}`, could); else say(`${r.out.length === 1 ? r.out[0].tag : `${r.out.length} guests`} could not come. +${r.points}`, could);
  log.push([r.ok ? `Party: ${r.group.length} of ${q.most} seated` : 'Party: someone from the wrong time', r.points]); reveal(r);
}
function end() {
  mode = 'over'; app.status(`The pot is empty: ${points} points`); app.finish({ score: points, save: !practice, headline: `${rank(points)}: ${points}`, format: (v) => String(v), share: `I sorted out all of history over dinner. ${rank(points)}, ${points} of 750 points.`,
    detail: el('div', {}, el('ul', { className: 'tally' }, ...log.map(([a, b]) => el('li', {}, el('span', { textContent: a }), el('strong', { textContent: String(b) })))), el('p', { textContent: 'You are also in the soup. Somebody will be surprised about you one day.' })), onReplay: () => { start(); desk.querySelector('button').focus({ preventScroll: true }); } });
}
function tick(dt) { if (!open()) clock += dt; draw(); return mode !== 'over'; }
function draw() {
  const t = calm ? 0 : clock, u = calm ? 9 : clock - at; ctx.clearRect(0, 0, W, H);
  if (mode === 'party') table(ctx, q.items.filter((i) => picks.includes(i.id)), t); else if (mode === 'pair') {
    pot(ctx, t); q.items.forEach((i, k) => { const p = Math.min(1, Math.max(0, u - k * 0.15) / 0.5), y = 136 + (1 - p * (2 - p)) * 190 + Math.sin(t * 1.8 + k * 2) * 7; ctx.save(); ctx.translate(k ? 474 : 246, y); ctx.rotate((k ? 0.09 : -0.09) + Math.sin(t * 1.3 + k) * 0.04); ctx.drawImage(medal(i), -104, -104, 208, 208); ctx.restore(); }); potFront(ctx, t);
  } else lifelines(ctx, show.rows, show.group, Math.min(1, u / 0.9));
}
addEventListener('keydown', (e) => { if (open() || e.metaKey || e.ctrlKey || e.altKey || e.repeat || mode !== 'pair') return; const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 's') { e.preventDefault(); answer(true); } else if (k === 'arrowright' || k === 'd') { e.preventDefault(); answer(false); } });
start(); view.onresize = draw;
if (practice) window.soup = () => ({ mode, n, points, picks, items: q.items.map((i) => i.id) }); // for the browser checks
