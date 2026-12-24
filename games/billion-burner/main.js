import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { SECTIONS, ITEMS, ITEM, START, QUIET, FACTS, create, buy, sell, tick, left, owned, flow, pay, interest, worth, money as full, short, span, rank, group } from './logic.js';
import { W, H, SPOTS, room, money, note, accountant, desk } from './art.js';
import { sprite } from './items.js';

const params = new URLSearchParams(location.search), speed = Math.min(20, Math.max(1, Number(params.get('speed')) || 1));
const practice = params.has('speed') || params.has('seed'); // test modes save nothing
const app = mount({ slug: 'billion-burner', how: [
  'Your aunt left you $1,000,000,000. The will says all of it must go.',
  'Reach exactly $0.00, as fast as you can. Each second is a week.',
  'The money fights back: interest, rent, tax refunds, luck.',
  'Buy things that cost you every week. Avoid things that pay you.',
  'Zero only counts if your bills are bigger than your rent.',
] });
document.head.append(el('style', { textContent: `
.play{max-width:720px}.board{border-radius:14px 14px 0 0;touch-action:auto}#status{margin-bottom:8px;min-height:1.5em}
.ledger{position:sticky;top:0;z-index:5;margin:0 -8px;padding:8px 14px 8px;color:#f4ead2;background:linear-gradient(#2c2019,#1c1410);border-radius:0 0 14px 14px;box-shadow:inset 0 1px 0 #ffffff2e,inset 0 0 0 1px #a0703f,0 10px 22px #000a}
.bal{font:800 clamp(1.32rem,6.9vw,2.1rem)/1.15 ui-monospace,Menlo,Consolas,monospace;letter-spacing:-.05em;font-variant-numeric:tabular-nums;color:#ffe3a0;white-space:nowrap}
.net{font-size:.92rem;line-height:1.35;font-weight:650;min-height:1.35em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.net.up{color:#ffb59d}.net.down{color:#bfe6a8}
.quip{font:italic 1rem/1.3 Georgia,"Times New Roman",serif;height:2.6em;display:flex;align-items:center;margin:3px 0 6px}
.ledger #controls{margin:0;gap:6px;flex-wrap:nowrap}.ledger #controls button{padding:4px 0;flex:1 0 46px;color:#f4ead2;background:#ffffff14;box-shadow:inset 0 0 0 1px #ffffff33}
.ledger #controls button[aria-pressed=true]{background:#ffe3a0;color:#2a1804}
.ledger select{flex:3 1 130px;min-width:0;min-height:44px;font:inherit;font-weight:650;color:#f4ead2;background:#3a2b21;border:1px solid #ffffff44;border-radius:12px;padding:4px 8px}
.cat{margin:14px -4px 0;padding:18px 10px 24px;color:#2a1c11;border-radius:6px;background:linear-gradient(90deg,#00000022,#0000 5%,#0000 95%,#0000001c),linear-gradient(165deg,#fbf3df,#efe0c0);box-shadow:0 1px 0 #fff inset,0 18px 40px #0009,6px 6px 0 -2px #dccaa4,12px 12px 0 -4px #c7b286}
.cat .cover{text-align:center;font:400 1rem/1.3 Georgia,serif;margin:0 0 4px}.cat .cover b{display:block;font-size:1.5rem;letter-spacing:.01em}
.cat h2{font:700 1.3rem/1.2 Georgia,serif;margin:20px 0 8px;padding:7px 4px 5px;border-top:3px double #6b3f24;border-bottom:1px solid #6b3f2466;scroll-margin-top:190px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0 10px}
.cat h2 small{font:italic 400 .92rem Georgia,serif;color:#5f4630}.cat h2:focus{outline:none}
.cat ul{list-style:none;margin:0;padding:0;display:grid;gap:0 14px}
.cat li{display:grid;grid-template-columns:82px minmax(0,1fr) 82px;gap:0 8px;align-items:center;min-height:108px;padding:6px 0;border-bottom:1px dotted #8a6a4699;position:relative}
.cat canvas{width:82px;height:82px}.cat .nm{display:block;font-weight:750;line-height:1.2}.cat .pr{display:block;font:700 1rem/1.35 Georgia,serif}
.cat .fx{display:block;font-size:.84rem;line-height:1.25;font-weight:650;color:#54412f}.cat .fx.burn{color:#8c2413}.cat .fx.pays{color:#14566a}
.cat .own{display:block;font-size:.8rem;line-height:1.25;min-height:1.25em;color:#54412f}
.cat .btns{display:grid;gap:6px}.cat button{padding:4px 2px;font-size:.92rem;scroll-margin:200px 0 20px;white-space:nowrap}
.cat .buy{color:#fff6e4;background:linear-gradient(#a83a28,#7d2417);box-shadow:inset 0 1px 0 #ffffff55,inset 0 -3px 0 #55150c,0 2px 4px #0005}.cat .buy[aria-disabled=true]{background:#8d7f6c;box-shadow:none;color:#fff;cursor:default}
.cat .sell{color:#2a1c11;background:#0000000d;box-shadow:inset 0 0 0 1px #6b3f2480}.cat :focus-visible{outline-color:#1c5f78}
.cat li.pop:after{content:"SOLD";position:absolute;left:4px;top:34px;font:800 1.25rem Georgia,serif;letter-spacing:.08em;color:#b0261a;border:3px solid;border-radius:6px;padding:0 6px;transform:rotate(-13deg);animation:stamp .8s ease-out forwards;pointer-events:none}
@keyframes stamp{0%{opacity:0;transform:rotate(-13deg) scale(1.8)}18%{opacity:1;transform:rotate(-13deg) scale(1)}70%{opacity:1}100%{opacity:0}}
.till{max-height:46vh;overflow:auto;margin:8px 0;padding:12px;background:#fffdf6;box-shadow:0 1px 5px #0004;font:.8rem/1.5 ui-monospace,Menlo,Consolas,monospace}
.till p{margin:0;text-align:center}.till hr{border:0;border-top:1px dashed #777;margin:6px 0}.till div{display:flex;justify-content:space-between;gap:8px;border:0}.till div span:last-child{white-space:nowrap}.till .sum{font-weight:800}
.ps{font:italic 1.02rem/1.4 Georgia,serif;margin:8px 0 0}
@media(max-width:360px){.cat li{grid-template-columns:62px minmax(0,1fr) 76px}.cat canvas{width:62px;height:62px}.quip{font-size:.94rem}}
@media(min-width:640px) and (min-height:501px){.ledger{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:0 14px;align-items:center}.bal{font-size:1.72rem}.quip{grid-area:1/2;margin:0}.ledger #controls{grid-area:2/2}.cat ul{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.cat{padding:18px 16px 24px}.cat h2{scroll-margin-top:130px}.cat button{scroll-margin-top:140px}}
/* phone on its side: money on the left, catalogue on the right */
@media(max-height:500px) and (min-width:560px){.play{max-width:844px;grid-template-columns:minmax(0,41%) minmax(0,1fr);grid-template-rows:auto auto auto 1fr;column-gap:22px}.play h1,#status,#stage,.ledger{grid-column:1;grid-row:auto}.ledger{align-self:start;padding-top:4px}.bal{font-size:1.45rem}.quip{font-size:.94rem;margin:0 0 3px}.cat{grid-area:1/2/5/3;margin-top:0;padding-top:10px}.cat h2{scroll-margin-top:8px}.cat button{scroll-margin-top:10px}}
` }));
const view = board(app.stage, W, H, 'A strongroom with ten pallets of money and an accountant.'), { canvas, ctx } = view; canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
const still = reducedMotion(), back = room();
// The ledger stays at the top of the screen while the catalogue scrolls under it.
const bal = el('div', { className: 'bal' }), net = el('div', { className: 'net' }), quip = el('div', { className: 'quip' });
const ledger = el('section', { className: 'ledger', ariaLabel: 'Balance' }); app.controls.before(ledger); ledger.append(bal, quip, net, app.controls);
let qty = 1; const qtyB = [1, 10, 100].map((n) => el('button', { textContent: `×${n}`, ariaLabel: `Buy ${n} at a time`, onclick: () => { qty = n; refresh(); } }));
const jump = el('select', { ariaLabel: 'Go to a section' }, ...SECTIONS.map(([t], i) => el('option', { value: i, textContent: t })));
jump.onchange = () => { const h = heads[jump.value]; h.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); };
app.controls.append(...qtyB, jump);

const effect = (it) => it.back ? (it.back.chance < 1 ? ['pays', 'Gone, unless it is a hit'] : it.sell !== null ? ['pays', '▲ Comes back at a profit'] : ['pays', 'Gone, but 25% tax refund'])
  : it.week < 0 ? ['burn', `▼ Costs ${short(it.week)} a week`] : it.week > 0 ? ['pays', `▲ Pays ${short(it.week)} a week and rising`] : it.sell === 1 ? ['pays', '▲ Goes up in value'] : ['', it.sell ? 'Loses value at once' : 'Gone for good'];
const heads = [], cards = {}, cat = el('section', { className: 'cat', ariaLabel: 'Catalogue' }, el('p', { className: 'cover' }, el('b', { textContent: 'The Disposal Catalogue' }), 'All prices are rough estimates. So are we.'));
const ORDER = [3, 5, 2, 4, 1, 0]; jump.replaceChildren(...ORDER.map((i) => el('option', { value: i, textContent: SECTIONS[i][0] })));
for (const i of ORDER) {
  heads[i] = el('h2', { tabIndex: -1 }, SECTIONS[i][0], el('small', { textContent: SECTIONS[i][1] }));
  cat.append(heads[i], el('ul', {}, ...ITEMS.filter((it) => it.section === i).map((it) => {
    const pic = el('canvas', { width: 176, height: 176, ariaHidden: 'true' }), [cls, text] = effect(it), own = el('span', { className: 'own' }), b = el('button', { className: 'buy' }), s = el('button', { className: 'sell', textContent: 'Sell' });
    b.dataset.id = s.dataset.id = it.id; b.onclick = () => purchase(it); s.onclick = () => unload(it);
    const li = el('li', {}, pic, el('div', {}, el('span', { className: 'nm', textContent: it.name }), el('span', { className: 'pr', textContent: short(it.price) }), el('span', { className: `fx ${cls}`, textContent: text }), own), el('div', { className: 'btns' }, b, s));
    cards[it.id] = { li, own, b, s, pic }; return li;
  })));
}
app.controls.closest('.play').append(cat);
// Pictures are drawn a few at a time so the page appears at once.
const todo = ORDER.flatMap((i) => ITEMS.filter((it) => it.section === i)); (function paint() { for (const it of todo.splice(0, 4)) cards[it.id].pic.getContext('2d').drawImage(sprite(it.id), 0, 0); if (todo.length) setTimeout(paint, 0); })();

let s, acc, shown, seen, notes, mood, clock, talk, held, factAt, factNo, ending, marks;
function start() {
  s = create(params.get('seed') || Math.random()); acc = 0; shown = s.cash; seen = new Set(); notes = []; mood = 0; clock = 0; talk = 0; held = 0; factAt = 7; factNo = 0; ending = 0; marks = new Set(); qty = 1;
  say('I am your aunt’s accountant. Please buy something.', 4); refresh(); if (location.hash !== '#stay') scrollTo(0, 0); draw(0);
}
const tiny = (c) => short(c).replace(' million', 'm');
const set = (n, t) => { if (n.textContent !== t) n.textContent = t; };
function say(t, secs = 4.5, aloud = false) { set(quip, t); held = clock + secs; talk = Math.min(1.6, t.length / 34); if (aloud) app.announce(`${t} Balance ${full(s.cash)}.`); }
function refresh() {
  app.status(`Week ${s.week}. Goal: exactly $0.00`);
  const f = flow(s), i = interest(s.cash), n = i + f.rent - f.bills, quiet = s.cash < QUIET && f.rent <= f.bills;
  net.className = `net ${quiet ? '' : n > 0 ? 'up' : 'down'}`; set(net, quiet ? 'Too small for interest or bills' : `${n > 0 ? '▲ Growing' : '▼ Shrinking'} ${short(n)} a week`);
  qtyB.forEach((b, k) => b.setAttribute('aria-pressed', String(qty === [1, 10, 100][k])));
  for (const it of ITEMS) {
    const c = cards[it.id], stock = left(s, it), k = Math.min(qty, Math.max(1, stock)), why = stock < 1 ? 'Sold out' : it.price * k > s.cash ? 'Too dear' : '', has = owned(s, it.id), got = s.bought[it.id] || 0;
    set(c.b, why || (k > 1 ? `Buy ${k}` : 'Buy')); const dis = String(!!why); if (c.b.ariaDisabled !== dis) c.b.setAttribute('aria-disabled', dis);
    const lab = `${why || `Buy ${k}`}: ${it.name}, ${short(it.price * k)}`; if (c.b.ariaLabel !== lab) c.b.ariaLabel = lab;
    const lot = has && s.lots.find((l) => l.id === it.id), show = has && it.sell !== null; c.s.style.visibility = show ? '' : 'hidden';
    set(c.own, !got ? '' : !has ? `Bought ${group(got)}` : lot.due !== null ? `Own ${has} · ${lot.due - s.week} week${lot.due - s.week === 1 ? '' : 's'} to go` : it.week > 0 ? `Own ${has} · now pays ${tiny(s.lots.reduce((t, l) => t + (l.id === it.id ? pay(s, l) : 0), 0))}` : it.sell ? `Own ${has} · sells for ${tiny(worth(s, lot))}` : `Own ${has}`);
    if (show) { const t = `Sell one: ${it.name}, for ${short(worth(s, lot))}`; if (c.s.ariaLabel !== t) c.s.ariaLabel = t; }
  }
}
function purchase(it) {
  if (ending || s.over) return; const k = Math.min(qty, Math.max(1, left(s, it))), was = s.cash, got = buy(s, it.id, k), c = cards[it.id];
  if (got.why) { say(got.why === 'stock' ? 'There are no more. You have had them all.' : `You cannot afford that. ${s.cash < 1e10 ? 'Well done.' : 'Yet, oddly.'}`, 3, true); tone(170, 0.12, { gain: 0.07 }); return; }
  c.li.classList.remove('pop'); void c.li.offsetWidth; c.li.classList.add('pop');
  noise(0.1, { freq: 2600, gain: 0.22 }); tone(it.price > 1e9 ? 130 : 260, 0.16, { type: 'triangle', to: it.price > 1e9 ? 60 : 190, delay: 0.03 });
  mood = it.week > 0 || it.sell === 1 ? -1 : 0.8; const n = still ? 0 : Math.min(34, 2 + Math.round(6 * Math.log10(1 + got.cost / 1e7)));
  for (let i = 0; i < n; i++) { const [a, b] = SPOTS[Math.min(9, Math.floor(was / 1e10))] || SPOTS[0]; notes.push({ x: a + 20 + Math.random() * 70, y: b - 30 - Math.random() * 40, vx: (Math.random() - 0.35) * 260, vy: -90 - Math.random() * 190, t: Math.random() * 6, g: 60, out: true }); }
  if (got.over) { win(); return; }
  if (got.stuck) say('Zero! But your rent beats your bills, so more is coming. Sell something that pays.', 6, true);
  else if (!seen.has(it.id)) { seen.add(it.id); say(it.quip, 5, true); } else { say(k > 1 ? `${group(got.n)} more. ${short(got.cost)}.` : `Another one. ${short(got.cost)}.`, 2, true); }
  refresh();
}
function unload(it) {
  if (ending) return; const got = sell(s, it.id); if (got === null) return; const c = cards[it.id];
  say(got ? `Sold. ${short(got)} came straight back.` : 'You walked away. It cost nothing, for once.', 4, true); mood = got ? -0.8 : 0.3; tone(420, 0.1, { type: 'triangle' }); tone(630, 0.14, { type: 'triangle', delay: 0.07 }); refresh();
  if (c.s.style.visibility === 'hidden') c.b.focus({ preventScroll: true });
}
const MARKS = [[5e10, 'Halfway. That was the easy half.'], [1e10, 'Under a hundred million. You are becoming normal rich.'], [1e8, 'Under a million. Welcome back to worrying.'], [QUIET, 'Under $100. The bank has lost interest. See Small change.']];
const HIT = { film: ['The spoon film is a hit. I am devastated.', 'The spoon film flopped. Congratulations.'], painting: ['A collector took the rectangle back. At a profit.'] };
function report(e) {
  if (e.type === 'over') win();
  if (e.type === 'half' && !marks.has('half')) { marks.add('half'); say('You cannot cover the bills, so they take half of what is left.', 6, true); }
  if (e.type === 'windfall') { mood = -1; say(`${e.text} +${short(e.pays)}.`, 6, true); rain(14); chime(false); }
  if (e.type === 'back') { const t = HIT[e.id] ? HIT[e.id][e.pays ? 0 : 1] : `Tax refund for the ${ITEM[e.id].name.toLowerCase()}.`; mood = e.pays ? -1 : 1; say(e.pays ? `${t} +${short(e.pays)}.` : t, 6, true); if (e.pays) { rain(20); chime(false); } }
}
const rain = (n) => { if (!still) for (let i = 0; i < n; i++) notes.push({ x: 20 + Math.random() * 480, y: -10 - Math.random() * 60, vx: (Math.random() - 0.5) * 30, vy: 50 + Math.random() * 40, t: Math.random() * 6, g: 22, floor: 90 + Math.random() * 60 }); };
function week() {
  tick(s).forEach(report); if (s.over) return;
  if (interest(s.cash) + flow(s).rent > 2e7) rain(1);
  for (const [n, t] of MARKS) if (s.cash < n && s.cash > 0 && !marks.has(n)) { marks.add(n); say(t, 6, true); break; }
  if (clock > held && clock > factAt) {
    const f = flow(s); if (f.rent > f.bills && s.sum.spent > 0) say(`You are paid more than you owe. Buy bigger bills, or sell.`, 6);
    else for (let k = 0; k < FACTS.length; k++) { const t = FACTS[factNo++ % FACTS.length](s); if (t) { say(t, 6); break; } }
    factAt = clock + 10;
  }
  refresh();
}
function win() { refresh(); app.status(`Zero, in ${span(s.week)}.`); say('Zero. Exactly zero. I need to sit down.', 9, true); mood = 1; ending = 1.5; }
function receipt() {
  const row = (a, b, c = '') => el('div', { className: c }, el('span', { textContent: a }), el('span', { textContent: b })), t = s.sum;
  const items = ITEMS.filter((i) => s.paid[i.id]).sort((a, b) => s.paid[b.id] - s.paid[a.id]), came = [['Inheritance', START], ['Interest', t.interest], ['Rent', t.rent], ['Came back', t.back], ['Luck, bad', t.windfall], ['Things sold', t.sold]].filter(([, v]) => v), total = came.reduce((n, [, v]) => n + v, 0);
  const bills = t.bills ? [row('Weekly bills', full(t.bills))] : [];
  return el('div', { className: 'till', tabIndex: 0, ariaLabel: 'Receipt' }, el('p', { textContent: 'ESTATE OF YOUR AUNT' }), el('p', { textContent: `Closed after ${span(s.week)}` }), el('hr'), ...items.map((i) => row(`${s.bought[i.id] > 1 ? `${group(s.bought[i.id])} × ` : ''}${i.name}`, full(s.paid[i.id]))), ...bills, row('MONEY OUT', full(t.spent + t.bills), 'sum'), el('hr'), ...came.map(([a, v]) => row(a, full(v))), row('MONEY IN', full(total), 'sum'), el('hr'), row('LEFT', full(s.cash), 'sum'));
}
function finish() {
  const extra = s.sum.interest + s.sum.rent + s.sum.back + s.sum.windfall, r = rank(s.week), most = ITEMS.filter((i) => s.paid[i.id]).sort((a, b) => s.paid[b.id] - s.paid[a.id])[0];
  app.finish({ score: s.week, lowerIsBetter: true, format: span, save: !practice, headline: `Broke in ${span(s.week)}`,
    detail: el('div', {}, el('p', { textContent: `${r}. The money made another ${short(extra)} while you tried.` }), receipt(), el('p', { className: 'ps', textContent: '“Well done, dear. That was the petty cash. The rest arrives on Monday. Your aunt.”' })),
    share: `I lost $1,000,000,000 in ${span(s.week)}. It earned ${short(extra)} while I was trying.\nBiggest mistake: ${most.name.toLowerCase()}.\n${r}.`, onReplay: start });
}
function draw(dt) {
  shown += (s.cash - shown) * Math.min(1, dt * 7); if (still || Math.abs(shown - s.cash) < Math.max(1, s.cash * 1e-6) || s.cash < QUIET) shown = s.cash;
  set(bal, full(Math.round(shown)));
  ctx.drawImage(back, 0, 0, W, H); money(ctx, shown);
  for (const n of notes) if (!n.out) note(ctx, n.x, n.y, n.t);
  const b = clock % 3.7; accountant(ctx, mood, !still && b < 0.16 ? Math.sin(b / 0.16 * Math.PI) : 0, still ? 0 : Math.sin(clock * 1.6) * 0.8, talk > 0 && !still ? Math.abs(Math.sin(clock * 8)) : 0); ctx.drawImage(desk, 570, 164, 150, 60);
  for (const n of notes) if (n.out) note(ctx, n.x, n.y, n.t, 1.15);
}
animate((dt) => {
  if (!document.querySelector('dialog[open]')) {
    clock += dt; talk -= dt; mood *= 1 - dt * 0.25;
    if (!s.over) for (acc += dt * speed; acc >= 1 && !s.over; acc--) week();
    for (const n of notes) { n.vy += n.g * dt * (n.out ? 4 : 1); n.x += n.vx * dt; n.y += n.vy * dt; n.t += dt * 3; } notes = notes.filter((n) => n.y < (n.floor || H + 20));
    if (ending > 0 && (ending -= dt) <= 0) finish();
  }
  draw(dt);
});
// Arrow keys walk through the catalogue once a product button has the focus.
cat.addEventListener('keydown', (e) => {
  const id = e.target.dataset?.id, d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!id) return;
  if (d) { const all = [...cat.querySelectorAll('.buy')], t = all[all.indexOf(cards[id].b) + d]; if (t) { e.preventDefault(); t.focus(); } }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const t = cards[id][e.target.className === 'buy' ? 's' : 'b']; if (t.style.visibility !== 'hidden') { e.preventDefault(); t.focus(); } }
});
start(); view.onresize = () => draw(0);
