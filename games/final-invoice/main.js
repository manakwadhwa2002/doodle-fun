import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { readAge, makeInvoice, total, dispute, claims, verdict } from './logic.js';
import { W, H, hall, counter, clerk, arms, mug, motes, paperUrl } from './art.js';

const app = mount({ slug: 'final-invoice', how: [
  'The universe has billed you for your life so far. Get the bill down.',
  'Tap a charge to dispute it, then pick one argument. You have six disputes.',
  'Read the small print: it shows what the clerk will accept.',
  'The clerk remembers. Contradict yourself and the charge doubles.',
  'Some charges are really credits. Settle up when you are done.',
] });
const calm = reducedMotion(), play = document.querySelector('.play'); play.style.setProperty('--below', '210px');
document.head.append(el('style', { textContent: `
#controls.desk{display:block;margin:0;position:relative}
.desk .sheet{position:relative;margin:0 3%;height:var(--sheet,420px);overflow:auto;overscroll-behavior:auto;overflow-anchor:none;color:#33291c;background-color:#f7efdc;background-size:420px 520px;box-shadow:0 14px 30px #0009;font:15px/1.35 ui-monospace,"SF Mono",Menlo,Consolas,monospace;scrollbar-width:thin;scrollbar-color:#b9a57f transparent}
.desk .inner{position:relative;min-height:100%;padding:16px 26px 14px;background:radial-gradient(circle at 11px 11px,#17363a 4.4px,#a8946d 4.6px 5.4px,transparent 5.8px) 0 0/22px 22px repeat-y,radial-gradient(circle at 11px 11px,#17363a 4.4px,#a8946d 4.6px 5.4px,transparent 5.8px) 100% 0/22px 22px repeat-y,linear-gradient(90deg,#0002,transparent 5%,transparent 95%,#0002)}
.desk .lip{position:absolute;z-index:2;left:3%;right:3%;top:0;height:14px;background:linear-gradient(#000a,transparent);pointer-events:none}
.desk h2{font:800 1.12rem/1.2 ui-monospace,Menlo,Consolas,monospace;margin:4px 0 2px;letter-spacing:.02em}.desk .sub{margin:0 0 8px;font-size:.86rem}
.desk ol{list-style:none;margin:0 -4px;padding:0}.desk li:nth-child(odd){background:#4f8f6a1f}
.desk .line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;width:100%;min-height:52px;padding:8px 6px;text-align:left;font:inherit;color:inherit;background:none;border-radius:0;box-shadow:none;border-bottom:1px dashed #9b8a6a;position:relative}
.desk .line:active{transform:none;box-shadow:none}.desk .line b{font-weight:700}.desk .line .amt{font-weight:800;font-variant-numeric:tabular-nums;text-align:right}.desk .line small{font-size:.84rem;grid-column:1/3;color:#574a37}.desk .line .print{font-size:.82rem;font-style:italic}
.desk .line del{opacity:.6;font-weight:500;display:block;font-size:.84rem}.desk .line .red{color:#a02418}.desk .line .green{color:#1d6437}
@media(hover:hover){.desk .line[aria-disabled=false]:hover{background:#ffe08a66}}.desk .line[aria-disabled=true]{cursor:default}
.desk .sheet :focus-visible{outline-color:#7a3d00;outline-offset:-3px}
.stamp{display:inline-block;margin-top:4px;padding:1px 8px;border:3px solid;border-radius:5px;font:900 .84rem/1.3 ui-monospace,Menlo,monospace;transform:rotate(-3deg);color:#a02418;grid-column:1/3;justify-self:start}.stamp.good{color:#1d6437}.stamp.flat{color:#5b4b8a}
.stamp.new{animation:thump .28s cubic-bezier(.2,1.6,.5,1)}@keyframes thump{from{transform:scale(2.6) rotate(-14deg);opacity:0}}
.desk .sum{margin:10px 0 4px;display:grid;grid-template-columns:1fr auto;gap:3px 12px}.desk .sum .all{font-weight:800;font-size:1.08rem;border-top:3px double #33291c;padding-top:5px}.desk .sum span:nth-child(even){text-align:right;font-variant-numeric:tabular-nums}
.desk .foot{display:flex;gap:10px;align-items:center;justify-content:space-between;margin:10px 3% 0;min-height:48px}.desk .foot p{margin:0;line-height:1.2;font-size:.9rem;color:var(--dim)}.desk .foot button{flex:none}.desk .foot strong{display:block;font-size:1.25rem;color:var(--ink);font-variant-numeric:tabular-nums}
.desk .hear{display:flex;flex-direction:column;gap:9px}.desk .hear p{margin:0}.desk .item{font-size:.86rem;padding-bottom:7px;border-bottom:1px dashed #9b8a6a}.desk .item b{font-size:1rem}.desk .talk{position:relative;padding:10px 13px;border-radius:12px;color:#fdf6e4;background:#3b5b52;font:600 1rem/1.38 ui-rounded,system-ui,sans-serif}.desk .talk:before{content:"";position:absolute;top:-8px;left:50%;border:8px solid transparent;border-top:0;border-bottom-color:#3b5b52}
.desk .arg{width:100%;justify-content:flex-start;text-align:left;font:600 1rem/1.28 ui-rounded,system-ui,sans-serif;padding:9px 13px;min-height:50px}.desk .rec{font-size:.82rem}.desk .sheet .quiet{color:#33291c;background:#00000012;box-shadow:inset 0 0 0 1px #0004;font-family:ui-rounded,system-ui,sans-serif}
.desk form{display:flex;flex-direction:column;gap:9px;font-family:ui-rounded,system-ui,sans-serif}.desk .born{display:grid;grid-template-columns:1.1fr .8fr 1.25fr;gap:8px}.desk label{font-weight:700;font-size:.86rem;display:block}.desk input,.desk select{display:block;width:100%;min-height:44px;margin-top:2px;padding:6px 8px;font:600 16px/1.2 ui-monospace,Menlo,monospace;color:#33291c;background:#fffdf5;border:1.5px solid #8c7750;border-radius:6px}
.desk fieldset{border:0;margin:0;padding:0;min-width:0}.desk legend{font-weight:700;font-size:.9rem;padding:0 0 3px}.desk .pick{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.desk .pick button{padding:4px;font:600 .92rem/1.15 ui-rounded,system-ui,sans-serif;color:#33291c;background:#fffdf5;box-shadow:inset 0 0 0 1.5px #a08a60}.desk .pick button[aria-pressed=true]{background:#2f6f63;color:#fff;box-shadow:inset 0 0 0 2px #17443c}
.desk .hush{margin:0;font-size:.82rem;line-height:1.3}.desk .err{margin:0;color:#9b1c10;font-weight:700;min-height:1.3em;font-size:.92rem}.desk .err:empty{display:none}
.bill p{margin:0 0 9px}
@media(max-width:380px){.desk .inner{padding:12px 23px}.desk .sheet{font-size:14px;margin:0}.desk .lip{left:0;right:0}.desk .foot{margin:8px 0 0}.desk form{gap:6px}.desk .pick button{font-size:.86rem}#status{min-height:1.5em!important}.play h1{font-size:1.3rem}}
@media(min-width:760px) and (min-height:501px){.desk .asks{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.desk .asks .pick{grid-template-columns:1fr}.desk .asks .pick button{min-height:44px}}
@media(max-height:500px) and (min-width:560px){.play{grid-template-columns:minmax(0,.8fr) minmax(0,1fr);max-width:860px}#stage{grid-area:3/1/4/2}.play h1{grid-area:1/1}#status{grid-area:2/1}#controls.desk{grid-area:1/2/4/3;align-self:stretch}.desk .sheet,.desk .foot{margin-left:0;margin-right:0}.desk .foot{margin-top:7px}.desk .lip{display:none}}
` }));
const { canvas, ctx } = board(app.stage, W, H, 'A very old tortoise in a green visor, behind the counter of the universe’s accounts department.'); canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
const inner = el('div', { className: 'inner' }), sheet = el('div', { className: 'sheet' }, inner), foot = el('div', { className: 'foot' }), space = hall(), desk = counter();
sheet.style.backgroundImage = `url(${paperUrl()})`; app.controls.className = 'desk'; app.controls.append(sheet, el('div', { className: 'lip' }), foot);
const num = (n) => Math.round(n).toLocaleString('en'), sum = (n) => (n < 0 ? `${num(-n)} owed to you` : num(n)), now = () => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; };
// The sheet fills the rest of the screen, but only a change of width moves it: phone toolbars come and go.
let wide = 0; function fit(force) { if (!force && wide === innerWidth) return; wide = innerWidth; const top = sheet.getBoundingClientRect().top + scrollY; app.controls.style.setProperty('--sheet', `${Math.max(240, Math.min(660, innerHeight - top - 74))}px`); }

let s = null, mood = 0, want = 0, hide = 0, hideTo = 0, up = 0, upTo = 0, talk = 0, write = 0, slam = 0, clock = 0, rows = [], printing = null, busy = 0, over = false;
// Form. Nothing typed here is stored or sent; the fields have no names, so nothing can reach the address bar.
const year = el('input', { type: 'text', inputMode: 'numeric', maxLength: 4, autocomplete: 'off', placeholder: '1986' }), pick = (list) => { const x = el('select', { autocomplete: 'off' }, el('option', { value: '', textContent: '–' }), ...list.map((t, i) => el('option', { value: i + 1, textContent: t }))); return x; };
const day = pick(Array.from({ length: 31 }, (_, i) => i + 1)), month = pick(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']), err = el('p', { className: 'err', id: 'born-err' }); err.setAttribute('role', 'alert'); year.setAttribute('aria-describedby', 'born-err');
const answers = { sleep: 7, cups: 2, snooze: 1 };
const ask = (key, text, opts) => { const bs = opts.map(([v, t]) => { const b = el('button', { type: 'button', textContent: t }); b.setAttribute('aria-pressed', String(answers[key] === v)); b.onclick = () => { answers[key] = v; bs.forEach((x, i) => x.setAttribute('aria-pressed', String(opts[i][0] === v))); tone(500, 0.06, { gain: 0.05 }); }; return b; }); return el('fieldset', {}, el('legend', { textContent: text }), el('div', { className: 'pick' }, ...bs)); };
const form = el('form', {}, el('h2', { textContent: 'Account details' }), el('div', { className: 'born' }, el('label', {}, 'Birth year', year), el('label', {}, 'Day', day), el('label', {}, 'Month', month)), err,
  el('div', { className: 'asks' }, ask('sleep', 'Sleep, most nights', [[5, 'Not much'], [7, 'Enough'], [9, 'Lots']]), ask('cups', 'Tea or coffee, daily', [[0, 'None'], [2, 'A couple'], [5, 'Do not ask']]), ask('snooze', 'Snooze button', [[0, 'Never'], [1, 'Once'], [4, 'Repeatedly']])),
  el('p', { className: 'hush', textContent: 'Day and month are optional. Answers only change the estimates.' })); form.id = 'account';
const print = el('button', { type: 'submit', className: 'print-it', textContent: 'Print invoice' }); print.setAttribute('form', 'account');
form.onsubmit = (e) => { e.preventDefault(); const t = now(), age = readAge({ y: /^\d{4}$/.test(year.value.trim()) ? +year.value : NaN, m: +month.value || null, d: +day.value || null }, t); if (!age.ok) { err.textContent = age.error; year.focus(); mood = -1; want = -0.4; tone(170, 0.2, { gain: 0.08 }); return; } err.textContent = ''; const seed = `${Date.now()}:${Math.random()}`; canvas.dataset.seed = seed; open(makeInvoice(seed, age, answers, t)); };
function start() { s = null; over = false; rows = []; printing = null; busy = 0; want = 0; hideTo = 0; upTo = 0; talk = 0; app.status('Your account needs attention.'); inner.replaceChildren(form); foot.replaceChildren(el('p', { textContent: 'Your birth date is never saved, sent or shared.' }), print); sheet.scrollTop = 0; fit(true); }

const LABEL = { cancel: ['Cancelled', 'good'], cut: ['Halved', 'good'], credit: ['Credit found', 'good'], none: ['No change', 'flat'], raise: ['Increased', ''], caught: ['Contradiction: doubled', ''] };
function row(l) {
  const li = el('li'), b = el('button', { type: 'button', className: 'line' }), locked = l.ruling || l.gift || s.left < 1; b.dataset.id = l.id; b.setAttribute('aria-disabled', String(!!locked));
  const amt = el('span', { className: 'amt' }); if (l.ruling && l.amount !== l.first) amt.append(el('del', { textContent: num(l.first) }), el('span', { className: l.amount < l.first ? 'green' : 'red', textContent: num(l.amount) })); else amt.textContent = num(l.amount);
  b.append(el('b', { textContent: l.item.name }), amt, el('small', { textContent: `${num(l.qty)} ${l.item.unit} x ${l.price.toLocaleString('en', { maximumFractionDigits: 3 })}` }), el('small', { className: 'print', textContent: l.item.print }));
  if (l.ruling) b.append(el('span', { className: `stamp ${LABEL[l.ruling][1]}`, textContent: LABEL[l.ruling][0] })); b.onclick = () => { if (!printing) hear(l.id); }; li.append(b); return li;
}
const list = el('ol');
function totals() { const t = total(s); return el('div', { className: 'sum' }, ...[['Subtotal', num(t.sub)], ['Existence tax, 12%', num(t.tax)], ['Tax on that tax, 12%', num(t.more)]].flatMap(([a, b]) => [el('span', { textContent: a }), el('span', { textContent: b })]), ...[t.balance < 0 ? 'Owed to you' : 'Balance, in sighs', num(Math.abs(t.balance))].map((x) => el('span', { className: 'all', textContent: x }))); }
function open(state) {
  s = state; inner.replaceChildren(el('h2', { textContent: 'Final invoice' }), el('p', { className: 'sub', textContent: `Universe, Accounts Department. One life, used. All figures are rough estimates, in sighs.${s.young ? ' Junior rate.' : ''}` }), list); list.replaceChildren(); footer(true);
  rows = s.lines.map(row); sheet.scrollTop = 0; app.status('Printing. It is a long one.'); app.announce('Printing your invoice.'); want = 0; write = 1; document.activeElement?.blur?.(); sheet.tabIndex = -1; sheet.focus({ preventScroll: true }); scrollTo({ top: 0 });
  printing = { n: 0, t: 0 }; if (calm) while (printing) feed();
}
function feed() { // one more line out of the printer
  if (printing.n < rows.length) { list.append(rows[printing.n++]); sheet.scrollTop = sheet.scrollHeight; noise(0.09, { freq: 2600, gain: 0.1 }); return; }
  printing = null; write = 0; inner.append(totals()); footer(); ready(); app.announce(`${s.lines.length} charges. Balance in sighs: ${sum(total(s).balance)}. ${s.left} disputes. Choose a charge.`); upTo = 0.5; setTimeout(() => { upTo = 0; }, 700); sheet.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
}
const ready = () => app.status(s.left ? `Disputes left: ${s.left}` : 'No disputes left. Settle up.');
function footer(quiet) {
  const b = total(s).balance, left = el('p', {}, b < 0 ? 'The universe owes you' : 'You owe, in sighs', el('strong', { textContent: num(Math.abs(b)) })), done = el('button', { textContent: 'Settle up', disabled: !!quiet }); let sure = 0; done.onclick = () => { if (s.left && !sure) { sure = 1; done.textContent = 'Sure? Tap again'; app.announce(`${s.left} disputes left. Press again to settle.`); setTimeout(() => { sure = 0; done.textContent = 'Settle up'; }, 4000); } else settle(); }; foot.replaceChildren(left, done);
}
function record() { const c = claims(s); return el('p', { className: 'rec', textContent: c.length ? `On record, you are: ${c.join(', ')}.` : 'On record about you: nothing yet.' }); }
let at = null;
function hear(id) {
  const l = s.lines.find((x) => x.id === id); if (over || performance.now() < busy) return;
  if (l.gift || l.ruling || s.left < 1) { app.announce(l.gift ? 'It is a gift.' : l.ruling ? 'Already decided.' : 'No disputes left.'); tone(170, 0.1, { gain: 0.05 }); return; }
  at = { id, y: sheet.scrollTop }; const args = l.say.map((a, k) => el('button', { type: 'button', className: 'arg', textContent: a[0], onclick: () => argue(id, k) })), back = el('button', { type: 'button', className: 'quiet', textContent: 'Back, no charge', onclick: () => leave() });
  inner.replaceChildren(el('div', { className: 'hear' }, el('p', { className: 'item' }, el('b', { textContent: `${l.item.name}: ${num(l.amount)}` }), el('br'), l.item.print), el('p', { className: 'talk', textContent: l.item.open }), ...args, record(), back));
  sheet.scrollTop = 0; busy = performance.now() + 250; talk = 1.4; upTo = 0.35; app.announce(`${l.item.name}. ${l.item.print} The clerk says: ${l.item.open}`); args[0].focus({ preventScroll: true }); tone(210, 0.12, { type: 'triangle', to: 180 });
}
function argue(id, k) {
  if (performance.now() < busy) return; const { state, result: r } = dispute(s, id, k); if (!r) return; s = state; busy = performance.now() + 420; const good = LABEL[r.ruling][1] === 'good', name = s.lines.find((x) => x.id === id).item.name;
  const next = el('button', { type: 'button', textContent: 'Back to the invoice', onclick: () => leave(true) });
  inner.replaceChildren(el('div', { className: 'hear' }, el('p', { className: 'item' }, el('b', { textContent: name }), el('br'), `${num(r.was)} becomes ${sum(r.now)}`), el('p', { className: 'talk', textContent: r.reply }), el('div', {}, el('span', { className: `stamp new ${LABEL[r.ruling][1]}`, textContent: LABEL[r.ruling][0] })), ...(r.added ? [el('p', { className: 'rec', textContent: `New charge: ${r.added.item.name.toLowerCase()}, ${num(r.added.amount)}.` })] : []), record(), next));
  footer(); ready(); sheet.scrollTop = 0; next.focus({ preventScroll: true }); app.announce(`${LABEL[r.ruling][0]}. ${r.reply} ${num(r.was)} becomes ${sum(r.now)}.${r.added ? ' A new charge has been added.' : ''}`);
  slam = 1; talk = 1.8; want = good ? (r.ruling === 'cut' ? 0.5 : 1) : r.ruling === 'none' ? 0 : -1; hideTo = r.ruling === 'cancel' || r.ruling === 'credit' ? 1 : 0; upTo = good ? 0 : r.ruling === 'caught' ? 1 : 0.4; setTimeout(() => { hideTo = 0; }, 1100);
  noise(0.16, { freq: 260, gain: 0.55 }); if (r.ruling === 'credit') chime(); else if (good) tone(660, 0.22, { type: 'triangle', delay: 0.1 }); else if (r.ruling !== 'none') tone(150, 0.3, { type: 'triangle', to: 100, delay: 0.1 });
}
function leave(changed) {
  if (performance.now() < busy) return; busy = performance.now() + 250; upTo = 0; want = Math.max(-0.4, Math.min(0.4, want)); list.replaceChildren(...s.lines.map(row)); inner.replaceChildren(el('h2', { textContent: 'Final invoice' }), el('p', { className: 'sub', textContent: 'All figures are rough estimates, in sighs.' }), list, totals());
  sheet.scrollTop = at.y; const b = list.querySelector(`[data-id="${at.id}"]`); b?.focus({ preventScroll: true }); if (changed && s.left < 1) foot.lastChild.focus({ preventScroll: true });
}
function settle() {
  if (over || printing || !s) return; over = true; const v = verdict(s), t = s.opening, c = claims(s);
  const detail = el('div', { className: 'bill' }, el('p', { textContent: v.text }), ...(s.young ? [] : [el('p', { textContent: `Billed ${num(t)} sighs. ${v.balance < 0 ? `The universe now owes you ${num(-v.balance)}.` : `You now owe ${num(v.balance)}.`}` }), el('p', { textContent: `Disputes won: ${v.won} of ${s.used}.${v.caught ? ` Contradictions: ${v.caught}.` : ''}${c.length ? ` Your file says: ${c.join(', ')}.` : ''}` })]));
  const share = s.young ? 'The universe sent me an invoice. The clerk folded it into a boat.' : v.off >= 0 ? `The universe billed me for my life so far. I argued ${v.off}% off.${v.balance < 0 ? ' It now owes me.' : ''}` : `The universe billed me for my life so far. I argued, and it is now ${-v.off}% more.`;
  app.finish({ score: v.off, save: !s.young, headline: v.title, detail, share, format: (n) => `${n}% off`, onReplay: start });
}
document.addEventListener('keydown', (e) => {
  if (!s || printing || over || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const hearing = inner.querySelector('.hear');
  if (e.key === 'Escape' && hearing) { e.preventDefault(); hearing.querySelector('button:last-of-type')?.click(); return; }
  const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; const bs = [...inner.querySelectorAll('button')], i = bs.indexOf(document.activeElement), n = bs[i < 0 ? 0 : Math.max(0, Math.min(bs.length - 1, i + d))]; e.preventDefault(); n?.focus({ preventScroll: true });
  if (n) { const q = n.getBoundingClientRect(), z = sheet.getBoundingClientRect(); if (q.bottom > z.bottom) sheet.scrollTop += q.bottom - z.bottom + 6; else if (q.top < z.top) sheet.scrollTop -= z.top - q.top + 6; }
});
sheet.addEventListener('pointerdown', () => { if (printing) while (printing) feed(); });
function draw() {
  const t = calm ? 1 : clock; ctx.drawImage(space, 0, 0, W, H); if (!calm) motes(ctx, t);
  clerk(ctx, { t, mood, hide, up, talk: calm ? 0 : Math.min(1, talk), write, blink: !calm && (t % 4.7 < 0.16 || (t % 11 > 8 && t % 11 < 8.7)) ? 1 : 0 }); ctx.drawImage(desk, 0, 0, W, H); mug(ctx, t, calm); arms(ctx, { t, write: calm ? 0 : write, slam: calm ? 0 : Math.sin(Math.max(0, slam) * Math.PI) });
}
animate((dt) => {
  clock += dt; const k = calm ? 1 : Math.min(1, dt * 7); mood += (want - mood) * k; hide += (hideTo - hide) * k; up += (upTo - up) * k; talk = Math.max(0, talk - dt); slam = Math.max(0, slam - dt * 3.4);
  if (printing && (printing.t += dt) > 0.17) { printing.t = 0; feed(); } draw();
});
addEventListener('resize', () => fit()); new ResizeObserver(draw).observe(canvas); start();
