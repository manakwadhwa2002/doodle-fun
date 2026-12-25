import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { TOTAL, LOTS, CLUES, makeSale, priceOf, reasons, roomText, points, limits, step, nice, mean, money, verdict, rank } from './logic.js';
import { W, H, hall, rain, rail, lot as drawLot, bidder, gavel, price as card, sprite } from './art.js';

const app = mount({ slug: 'gavel-guess', how: [
  'Guess what each lot sells for. Every lot, person and price is made up.',
  'Start from the estimate. It ignores all the clues.',
  'Underlined words change the price, always in the same way.',
  'After each sale you see the sum. Your notes keep it.',
  'Keys: Left and Right adjust, Down halves, Up doubles, Enter bids, N notes.',
] });
document.head.append(el('style', { textContent: `
#controls.sale{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;margin:14px 0;position:relative}
.pad{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;align-content:start}
.cat{min-height:284px;padding:12px 15px;border-radius:6px;color:#2a1c11;background:linear-gradient(170deg,#fffaf0,#eadfc6);box-shadow:0 8px 20px #0007,inset 5px 0 0 #7a2430;line-height:1.36;font-size:1rem}
.cat h2{margin:0;font-size:1.12rem;line-height:1.25;outline-offset:3px}.cat p{margin:5px 0 0}.cat u{font-weight:750;text-decoration-thickness:2px;text-underline-offset:2px;text-decoration-color:#a5301e}
.cat .est{font-weight:800}.cat table{width:100%;border-collapse:collapse;margin-top:4px;font-size:.95rem;line-height:1.25}.cat td{padding:3.5px 0;vertical-align:top;border-top:1px solid #0002}.cat td+td{text-align:right;font-weight:800;white-space:nowrap;padding-left:10px}.cat td small{display:block;font-size:.84rem;color:#5b4732}.cat ul{list-style:none;margin:6px 0 0;padding:0;columns:2;column-gap:18px;font-size:.92rem;line-height:1.22}.cat li{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid #0002;break-inside:avoid}.cat li b{white-space:nowrap}
.bid{display:grid;grid-template-columns:54px 50px 1fr 50px 54px;gap:6px;align-items:center}.bid button{padding:4px;font-size:1.05rem}.bid output{text-align:center;font-size:1.7rem;font-weight:800;line-height:1.1;white-space:nowrap}
.sale input{width:100%;height:30px;margin:0;accent-color:#d9ab55}
.act{display:grid;grid-template-columns:1fr 1.7fr;gap:9px}.act button{padding:8px 6px}
.sale .off{visibility:hidden}.sale .fake{margin:0;text-align:center;font-size:.88rem;color:var(--dim)}
#r-detail table{width:100%;border-collapse:collapse;font-size:.92rem;line-height:1.3}#r-detail td{padding:3px 0;border-top:1px solid #0002}#r-detail td+td{text-align:right;white-space:nowrap;padding-left:8px}
@media(max-width:380px){.cat{padding:9px 11px;font-size:.93rem;line-height:1.3;min-height:270px}.cat h2{font-size:1.02rem}#controls.sale{gap:7px;margin:12px 0}.bid{grid-template-columns:44px 44px minmax(0,1fr) 44px 44px;gap:4px}.bid output{font-size:1.25rem}}
@media(max-height:500px) and (min-width:560px){.game .play{grid-template-columns:minmax(0,4fr) minmax(0,6fr);max-width:900px;column-gap:20px}#controls.sale{gap:6px;margin:0}.cat{min-height:176px;font-size:.92rem;line-height:1.3;padding:8px 12px}.play h1{display:none}.cat table{font-size:.88rem;line-height:1.15}.cat td{padding:2px 0}.cat td small{display:inline;margin-left:6px}.sale .fake{font-size:.8rem}.sale input,.sale .off{display:none}.pad{gap:6px}}
@media(max-width:559px){#status{min-height:1.5em}.cat td{padding:3px 0}.cat td small{display:inline;margin-left:7px}}
@media(max-width:559px) and (max-height:780px){.play{--below:410px!important}.play h1,.sale input,.sale .off{display:none}.cat{min-height:236px;padding:7px 11px;font-size:.9rem;line-height:1.25}.cat h2{font-size:.98rem}.cat p{margin-top:3px}.cat table{font-size:.87rem;line-height:1.15}.cat td{padding:2.5px 0}.cat td small{display:inline;margin-left:6px;font-size:.78rem}.cat ul{font-size:.82rem;column-gap:12px}.cat li{padding:3px 0}#controls.sale,.pad{gap:6px}#controls.sale{margin:8px 0}}
@media(min-width:640px) and (min-height:501px){#controls.sale{grid-template-columns:minmax(0,1fr) 216px;gap:12px}.cat{min-height:276px;font-size:.95rem;line-height:1.32}.cat table{font-size:.9rem;line-height:1.15}.cat td{padding:2.5px 0}.bid{grid-template-columns:1fr 1fr 1fr 1fr;gap:6px}.bid output{grid-area:1/1/2/5;font-size:2.1rem;padding:8px 0 4px}.act{grid-template-columns:1fr}.act button:last-child{grid-row:1;min-height:56px}}` }));
app.stage.closest('.play').style.setProperty('--below', '205px');
const { canvas, ctx } = board(app.stage, W, H, ''); canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
const cat = el('div', { className: 'cat' }), out = el('output'), range = el('input', { type: 'range', min: 0, max: 1000, step: 1 }); range.setAttribute('aria-label', 'Your bid');
const nudge = (t, f, name) => { const b = el('button', { className: 'quiet', textContent: t, onclick: () => shift(f) }); b.setAttribute('aria-label', name); return b; };
const half = nudge('½', 0.5, 'Half'), less = nudge('−', 1 / 1.1, 'A little less'), more = nudge('+', 1.1, 'A little more'), twice = nudge('×2', 2, 'Double'), row = el('div', { className: 'bid' }, half, less, out, more, twice);
const notesB = el('button', { className: 'quiet' }), go = el('button'); app.controls.className = 'sale';
app.controls.append(cat, el('div', { className: 'pad' }, row, range, el('div', { className: 'act' }, notesB, go), el('p', { className: 'fake', textContent: 'A made-up sale. No real lots, people or prices.' })));

const calm = reducedMotion(), back = hall(), params = new URLSearchParams(location.search);
let sale, n, bid, done, notes, stage, showNotes, clock = 0, t0 = 0, guard = 0, hit = 0, paddles = {}, over;
const now = () => sale[n], guide = () => LOTS[now().id].guide;
function start() { const seed = params.get('seed') || `${Date.now()}:${Math.random()}`; canvas.dataset.seed = seed; sale = makeSale(seed); n = 0; done = []; notes = new Map(); over = false; open(); }
function open() {
  stage = 'bid'; bid = guide(); showNotes = false; hit = 0; guard = performance.now() + 400; sprite(now().id); page(); paint();
  const l = now(); app.status(`Lot ${n + 1} of ${TOTAL}: estimate ${money(guide())}`); canvas.setAttribute('aria-label', `On the plinth: ${LOTS[l.id].name}`);
  app.announce(`Lot ${n + 1}. ${LOTS[l.id].name}. ${text(l).replace(/\*/g, '')} Estimate ${money(guide())}.`);
}
const text = (l) => [LOTS[l.id].text, ...l.clues.filter((k) => l.said[k]).map((k) => l.said[k])].join(' ') + ` ${roomText(l)}`;
const marked = (t, tag = 'p') => el(tag, {}, ...t.split('*').map((s, i) => (i % 2 ? el('u', { textContent: s }) : s)));
const times = (x) => (x === 1 ? 'no effect' : x === 0.5 ? '½' : `×${x}`);
const tr = (a, small, b, cls = '') => el('tr', { className: cls }, el('td', {}, a, ...(small ? [el('small', { textContent: small })] : [])), el('td', { textContent: b }));
function page() {
  const l = now(), L = LOTS[l.id], head = el('h2', { tabIndex: -1, textContent: `${n + 1}. ${L.name}` });
  if (showNotes) cat.replaceChildren(el('h2', { tabIndex: -1, textContent: 'Your pencil notes' }), notes.size ? el('ul', {}, ...[...notes].map(([k, x]) => el('li', {}, CLUES[k].key, el('b', { textContent: times(x) })))) : el('p', { textContent: 'Nothing yet. The first sale will teach you something.' }));
  else if (stage === 'bid' || stage === 'sell') cat.replaceChildren(head, marked([L.text, ...l.clues.filter((k) => l.said[k]).map((k) => l.said[k])].join(' ')), marked(roomText(l)), el('p', { className: 'est', textContent: `Printed estimate ${money(L.guide)}` }));
  else { const d = done[n]; cat.replaceChildren(el('h2', { tabIndex: -1, textContent: `Sold for ${money(d.price)}. You said ${money(d.bid)}.` }), el('p', { textContent: `${d.pts} points. ${verdict(d.pts)}` }), el('table', {}, tr('Estimate', '', money(L.guide)), ...reasons(l).map((q) => tr(q.key, q.note, times(q.x))), tr('Mood of the room', '', l.mood >= 1.03 ? 'a bit up' : l.mood <= 0.97 ? 'a bit down' : 'even'))); }
  notesB.textContent = showNotes ? 'Back to lot' : `Notes (${notes.size})`; notesB.setAttribute('aria-pressed', String(showNotes));
  go.textContent = stage === 'bid' ? 'Place bid' : stage === 'sell' ? 'Selling...' : n + 1 === TOTAL ? 'Settle up' : 'Next lot'; const lock = stage !== 'bid'; row.classList.toggle('off', lock); range.classList.toggle('off', lock); go.setAttribute('aria-disabled', String(stage === 'sell'));
}
const place = (v) => { const [lo, hi] = limits(guide()); return Math.round(1000 * Math.log(v / lo) / Math.log(hi / lo)); };
function paint(slide = true) { out.textContent = money(bid); if (slide) range.value = place(bid); range.setAttribute('aria-valuetext', money(bid)); }
function shift(f) { if (stage !== 'bid') return; const v = step(bid, f, guide()); if (v === bid) return; bid = v; paint(); tone(f > 1 ? 560 : 430, 0.05, { type: 'triangle', gain: 0.06 }); }
range.oninput = () => { if (stage !== 'bid') return; const [lo, hi] = limits(guide()); bid = nice(lo * (hi / lo) ** (range.value / 1000)); paint(false); };
notesB.onclick = () => { showNotes = !showNotes; page(); app.announce(showNotes ? `Notes. ${[...notes].map(([k, x]) => `${CLUES[k].key}: ${x === 1 ? 'no effect' : x === 0.5 ? 'half' : `times ${x}`}`).join('. ') || 'Nothing yet.'}` : 'Back to the lot.'); };
go.onclick = () => {
  if (over || stage === 'sell' || performance.now() < guard) return;
  if (stage === 'bid') { stage = 'sell'; showNotes = false; t0 = clock; const p = priceOf(now()); done[n] = { bid, price: p, pts: points(bid, p) }; app.status(`Lot ${n + 1} of ${TOTAL}: selling`); page(); if (calm) sold(); return; }
  if (n + 1 === TOTAL) end(); else { n++; open(); if (cat.getBoundingClientRect().top < 0) scrollTo({ top: 0 }); }
};
function sold() {
  stage = 'sold'; guard = performance.now() + 400; hit = 1; const l = now(), d = done[n]; for (const q of reasons(l)) if (q.x !== 1) notes.set(q.k, q.x);
  noise(0.09, { freq: 420, gain: 0.7 }); noise(0.14, { freq: 160, gain: 0.6 }); if (d.pts >= 80) { tone(523, 0.14, { type: 'triangle', delay: 0.2 }); tone(784, 0.25, { type: 'triangle', delay: 0.31 }); }
  page(); app.status(`Lot ${n + 1} of ${TOTAL}: ${d.pts} points`); app.announce(`Sold for ${money(d.price)}. You said ${money(d.bid)}. ${d.pts} points. ${reasons(l).map((q) => `${q.key}: ${q.x === 1 ? 'no effect' : q.x === 0.5 ? 'half' : `times ${q.x}`}. ${q.note}`).join(' ')}`);
}
function end() {
  over = true; const m = mean(done.map((d) => d.pts)), [name, line] = rank(m), near = done.filter((d) => d.pts >= 85).length, own = done.reduce((s, d) => s + (d.bid >= d.price ? d.bid : 0), 0), won = done.filter((d) => d.bid >= d.price).length;
  app.finish({ score: m, headline: `${m} points: ${name}`, detail: el('div', {}, el('p', { textContent: `${line} ${won ? `At your prices you now own ${won} of these, for ${money(own)}. Collection is by Tuesday.` : 'You were outbid on everything. Your hallway is grateful.'}` }), el('table', {}, ...sale.map((l, i) => el('tr', {}, el('td', { textContent: LOTS[l.id].name }), el('td', { textContent: `${done[i].pts}` }))))),
    format: (v) => `${v} points`, onReplay: start, share: `${m} points at an auction that does not exist: ${name}.\n${near} of ${TOTAL} lots close enough to frighten the dealer.` });
}
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || over || document.querySelector('dialog[open]')) return; const f = { ArrowLeft: 1 / 1.1, ArrowRight: 1.1, ArrowDown: 0.5, ArrowUp: 2 }[e.key];
  if (f) { e.preventDefault(); if (!(e.repeat && (f === 2 || f === 0.5))) shift(f); } else if (e.key.toLowerCase() === 'n' && !e.repeat) notesB.click(); else if (e.key === 'Enter' && !e.repeat && !e.target.closest('button,a')) { e.preventDefault(); go.click(); }
});

const LONG = 1.9;
function seats() { const l = now(), c = (k) => l.clues.includes(k); if (c('rain')) return []; const s = []; if (c('rivals') || l.alone === 'colonel') s.push('colonel'); if (c('dealer')) s.push('dealer'); if (c('phone')) s.push('phone'); if (c('rivals') || l.alone === 'vane') s.push('vane'); return s; }
function draw() {
  if (!sale) return; const l = now(), t = calm ? 0 : clock, k = stage === 'sell' ? Math.min(1, (clock - t0) / LONG) : stage === 'sold' ? 1 : 0, p = done[n]?.price;
  ctx.drawImage(back, 0, 0, W, H); if (l.clues.includes('rain')) rain(ctx, t); drawLot(ctx, l.id, l.clues, t);
  const s = seats(), gap = 292 / Math.max(1, s.length); s.forEach((w, i) => { const want = stage === 'sell' && Math.floor(k * 8) % s.length === i ? 1 : 0; paddles[w] = calm ? 0 : (paddles[w] || 0) + (want - (paddles[w] || 0)) * 0.25; bidder(ctx, w, 412 + gap * (i + 0.5), paddles[w], t, calm); }); rail(ctx);
  gavel(ctx, stage === 'sold' ? Math.max(0, Math.min(1, 1 - (1 - hit) * 0.75)) : stage === 'sell' ? Math.max(0, (k - 0.92) / 0.08) : 0.15);
  if (stage === 'sell') card(ctx, money(nice(p * (0.22 + 0.78 * k ** 0.7))), false); else if (stage === 'sold') card(ctx, money(p), true);
}
function frame(dt) {
  if (!document.querySelector('dialog[open]')) { clock += dt; hit = Math.max(0, hit - dt * 0.7); if (stage === 'sell') { const a = Math.floor((clock - dt - t0) / LONG * 8), b = Math.floor((clock - t0) / LONG * 8); if (a !== b) tone(300 + b * 40, 0.05, { type: 'triangle', gain: 0.05 }); if (clock - t0 >= LONG) sold(); } } draw();
}
start(); animate(frame); new ResizeObserver(() => draw()).observe(canvas);
