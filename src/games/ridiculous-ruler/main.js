import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { ITEMS, ROUNDS, makeRun, truth, judge, rank, item, log, countText, lengthText, offText } from './logic.js';
import { W, H, FLOOR, LEFT, hall, frame, monarch, lookout, box, line } from './art.js';
import { thing } from './things.js';

const params = new URLSearchParams(location.search), practice = params.has('seed'); // a chosen run is not saved
const app = mount({ slug: 'ridiculous-ruler', how: [
  'The Ruler is thirty centimetres tall and wants the realm measured.',
  'Obey eight decrees: count, compare, or put things in their place.',
  'Guess first. Then the view pulls back and shows the truth.',
  'Each decree is worth 100. On the sliders, close counts.',
  'Being out by ten times is normal. Being out by a billion is remembered.',
] });
document.head.append(el('style', { textContent: `.play{--below:min(436px,64svh)}#controls{display:block;position:relative;z-index:1;margin:12px 0 10px}
#ask{margin:0;min-height:2.7em;font-size:1.08rem;font-weight:700;line-height:1.32;text-wrap:balance}
#desk{min-height:122px;display:flex;flex-direction:column;justify-content:center;gap:4px}
#val{margin:0;text-align:center;font-size:1.3rem;font-weight:800;color:#ffe08a;line-height:1.25;min-height:1.25em}
#desk input{width:100%;height:56px;margin:0;-webkit-appearance:none;appearance:none;background:none;cursor:grab;touch-action:none}
#desk input::-webkit-slider-runnable-track{height:34px;border-radius:5px;border:2px solid #5a3414;background:repeating-linear-gradient(90deg,#3a2210 0 2px,#0000 2px 5%) 0 0/100% 11px no-repeat,linear-gradient(#e9bd77,#c08a45)}
#desk input::-moz-range-track{height:30px;border-radius:5px;border:2px solid #5a3414;background:repeating-linear-gradient(90deg,#3a2210 0 2px,#0000 2px 5%) 0 0/100% 11px no-repeat,linear-gradient(#e9bd77,#c08a45)}
#desk input::-webkit-slider-thumb{-webkit-appearance:none;width:34px;height:52px;margin-top:-11px;border:2px solid #fff3cf;border-radius:9px;background:linear-gradient(#e0555c,#8d1f2a);box-shadow:0 3px 8px #000a}
#desk input::-moz-range-thumb{width:32px;height:48px;border:2px solid #fff3cf;border-radius:9px;background:linear-gradient(#e0555c,#8d1f2a);box-shadow:0 3px 8px #000a}
.four{display:grid;grid-template-columns:1fr 1fr;gap:8px}.four button{justify-content:flex-start;gap:8px;min-height:56px;padding:4px 10px 4px 6px;text-align:left;line-height:1.15;font-size:.95rem;color:var(--card-ink);background:linear-gradient(165deg,#fffaf0,#e6d3ae)}
.four canvas{width:42px;height:42px;flex:none;border-radius:7px;background:#3d5a78}.four button[aria-pressed=true]{background:linear-gradient(#ffe9a6,#e6b54a);box-shadow:0 0 0 3px #fff3cf,0 4px 10px #0007}
#desk .say{margin:0;padding:9px 13px;border-radius:12px;color:var(--card-ink);background:linear-gradient(165deg,#fffaf0,#ecdcbd);line-height:1.34;font-size:.95rem}#desk .say b{display:block;font-size:1.04rem}#desk .say i{display:block;color:#6b4a22}
#go{width:100%;margin-top:10px}#go[aria-disabled=true]{filter:grayscale(.8);opacity:.6}
.tally{list-style:none;margin:10px 0;padding:0}.tally li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px solid #0002;line-height:1.3}
@media(max-width:380px){#ask{font-size:1rem;min-height:3.96em}#desk{min-height:146px}#desk .say{font-size:.88rem;padding:7px 10px}#status{min-height:1.5em!important}.four button{font-size:.86rem}#controls{margin-top:10px}}
@media(max-height:500px) and (min-width:560px){#ask{font-size:1rem}#go{margin-top:6px}}` }));
const view = board(app.stage, W, H, 'The throne room. The Ruler gives a decree; answer with the controls below.'), { canvas, ctx, point } = view, calm = reducedMotion(), font = 'ui-rounded,system-ui,sans-serif';
canvas.tabIndex = -1; canvas.setAttribute('role', 'img');
const ask = el('p', { id: 'ask' }), desk = el('div', { id: 'desk' }), go = el('button', { id: 'go' }); app.controls.append(ask, desk, go);
const jobs = ITEMS.map((i) => () => thing(i.id)); (function next() { const j = jobs.shift(); if (j) { j(); setTimeout(next, 16); } })();
const cap = (t) => t[0].toUpperCase() + t.slice(1), many = (u) => (u.many.includes(',') ? `${u.many},` : u.many), EDGE = 92, RULE = 380;

let run, n, q, mode, answer, result, results, slider, zoom, clock, stop, mood, talk;
function start() {
  const seed = params.get('seed') || `${Date.now()}:${Math.random()}`; run = makeRun(seed); canvas.dataset.seed = seed; n = 0; results = []; clock = 0; mood = 0; stop?.(); stop = animate(tick); decree();
}
const total = () => results.reduce((a, r) => a + r.points, 0);
function question() {
  if (q.kind === 'count') return `${q.finale ? 'Last decree. ' : ''}How many ${many(q.unit)} make ${q.target.the}?`;
  if (q.kind === 'place') return `Where does ${q.target.one} belong between ${q.low.one} and ${q.high.one}?`;
  return `If ${q.big.one} shrank to the size of ${q.as.one}, what size would ${q.other.one} be?`;
}
function decree() {
  q = run[n]; mode = 'ask'; answer = null; result = null; talk = 1.6; mood = 0; app.status(`Decree ${n + 1} of ${ROUNDS}: ${total()} points`); ask.textContent = question(); app.announce(ask.textContent); button('Measure it', true);
  if (q.kind === 'model') { slider = null; desk.replaceChildren(el('div', { className: 'four' }, ...q.options.map((o) => { const pic = el('canvas', { width: 126, height: 126 }), b = el('button', { type: 'button' }, pic, el('span', { textContent: cap(o.one) })); pic.getContext('2d').drawImage(thing(o.id), 6, 6, 114, 114); b.dataset.id = o.id; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { if (mode !== 'ask') return; answer = o.id; for (const k of desk.querySelectorAll('button')) k.setAttribute('aria-pressed', String(k === b)); tone(520, 0.08, { type: 'triangle' }); button('Measure it'); }; return b; }))); }
  else {
    slider = el('input', { type: 'range', min: 0, max: 1000, step: 1, value: q.kind === 'place' ? 500 : 0 }); const val = el('p', { id: 'val', textContent: q.kind === 'place' ? 'Each step multiplies by the same amount.' : 'Slide to guess' });
    if (q.kind === 'place') val.style.fontSize = '1rem'; slider.setAttribute('aria-label', q.kind === 'place' ? `Position between ${q.low.one} and ${q.high.one}` : `Number of ${q.unit.many}`); const words = () => (q.kind === 'place' ? `${Math.round(slider.value / 10)} percent of the way` : `${countText(10 ** (slider.value / 1000 * q.span))} ${q.unit.many}`); slider.setAttribute('aria-valuetext', words());
    slider.oninput = () => { if (mode !== 'ask') return; answer = slider.value / 1000 * (q.kind === 'count' ? q.span : 1); if (q.kind === 'count') val.textContent = countText(10 ** answer); slider.setAttribute('aria-valuetext', words()); button('Measure it'); };
    slider.onkeydown = (e) => { if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); go.focus({ preventScroll: true }); act(); } }; desk.replaceChildren(val, slider);
  }
}
function button(t, off = false) { if (go.textContent !== t) go.textContent = t; go.setAttribute('aria-disabled', String(off)); }
function act() {
  if (mode === 'ask') { if (answer === null) { app.announce('Guess first.'); return; } measure(); } else if (mode === 'zoom') reveal(); else if (mode === 'told') { if (++n < ROUNDS) decree(); else finish(); }
}
go.onclick = act;
function measure() {
  mode = 'zoom'; result = judge(q, answer); results.push({ q, points: result.points }); app.status(`Decree ${n + 1} of ${ROUNDS}: measuring`); button('Skip the view');
  const [a, b] = (q.kind === 'count' ? [q.unit, q.target] : q.kind === 'place' ? [q.low, q.high] : [q.answer, q.as].sort((x, y) => x.m - y.m)), keep = q.kind === 'place' ? [a, q.target, b] : [a, b], shown = [...keep]; let last = 0;
  for (const i of ITEMS) { if (i.m <= a.m || i.m >= b.m || keep.includes(i)) continue; if (i.m >= last * 2.7 && keep.every((k) => Math.abs(log(k.m / i.m)) > log(2.7))) { shown.push(i); last = i.m; } } shown.sort((x, y) => x.m - y.m);
  zoom = { a, b, shown, t: 0, from: log(a.m * 2.2), to: log(b.m * 2.2), len: calm ? 0.01 : Math.min(7, 1.8 + 0.26 * log(b.m / a.m)) }; noise(0.4, { freq: 700, gain: 0.12 });
  if (slider) slider.style.pointerEvents = 'none';
}
const width = () => { const u = Math.min(1, zoom.t / zoom.len), e = u * u * (3 - 2 * u); return 10 ** (zoom.from + (zoom.to - zoom.from) * e); };
function reveal() {
  mode = 'told'; zoom.t = zoom.len; mood = result.points >= 70 ? 1 : result.points >= 35 ? 0 : -1; talk = 1.8; let head, more;
  if (q.kind === 'count') { head = `${cap(countText(truth(q)))} ${q.unit.many}.`; more = `You said ${countText(10 ** answer)}: ${result.right ? 'as good as exact' : `${offText(result.off)} times too ${result.more ? 'many' : 'few'}`}. ${cap(q.target.one)}: ${q.target.how}.`; }
  else if (q.kind === 'place') { head = result.right ? 'Exactly there.' : `You put it ${offText(result.off)} times too ${result.more ? 'big' : 'small'}.`; more = `${cap(q.target.one)}: ${q.target.how}. That is ${countText(q.target.m / q.low.m)} times ${q.low.one}.`; }
  else { head = `${result.right ? 'Correct' : 'No'}: ${q.answer.one}.`; more = `${cap(q.other.one)} would be about ${lengthText(q.m)}. ${cap(q.answer.one)}: ${q.answer.how}.`; }
  const joke = (q.kind === 'model' ? q.answer : q.target).joke; desk.replaceChildren(el('p', { className: 'say' }, el('b', { textContent: `${head} +${result.points}` }), el('span', { textContent: more }), el('i', { textContent: `“${joke}”` })));
  app.status(`Decree ${n + 1} of ${ROUNDS}: ${total()} points`); app.announce(`${head} ${result.points} points. ${more} ${joke}`); button(n + 1 < ROUNDS ? 'Next decree' : 'Hear the verdict');
  if (mood > 0) chime(true); else if (mood < 0) tone(220, 0.4, { to: 150, type: 'triangle' }); else tone(440, 0.25, { type: 'triangle' });
}
function finish() {
  const t = total(), [, title, note] = rank(t), you = item('you').m; mode = 'over';
  const what = (r) => (r.q.kind === 'count' ? `${cap(r.q.target.one)} in ${r.q.unit.many}` : r.q.kind === 'place' ? `Placing ${r.q.target.one}` : `${cap(r.q.big.one)} as ${r.q.as.one}`);
  app.finish({ score: t, save: !practice, headline: title, format: (v) => `${v} of 800`, share: `The Ridiculous Ruler gave me ${t} of 800. I am now ${title}. ${results.map((r) => (r.points >= 90 ? '♛' : r.points >= 50 ? '◆' : r.points >= 20 ? '◇' : '·')).join('')}`,
    detail: el('div', {}, el('p', { textContent: `${t} of 800. ${note}` }), el('ol', { className: 'tally' }, ...results.map((r) => el('li', {}, el('span', { textContent: what(r) }), el('strong', { textContent: String(r.points) })))), el('p', { textContent: `And you? You are ${countText(you / item('atom').m)} atoms tall, and it would take ${countText(item('all').m / you)} of you to cross the universe. Stand up straight.` })), onReplay: () => { start(); (slider || desk.querySelector('button')).focus({ preventScroll: true }); } });
}
canvas.onpointerdown = (e) => { if (!e.isPrimary || e.button) return; if (mode === 'zoom') { reveal(); return; } if (mode === 'ask' && q.kind === 'place') { canvas.setPointerCapture(e.pointerId); canvas.onpointermove(e); } };
canvas.onpointermove = (e) => { if (mode !== 'ask' || q?.kind !== 'place' || !(e.buttons & 1)) return; slider.value = Math.round(Math.max(0, Math.min(1, (point(e).x - EDGE) / (W - 2 * EDGE))) * 1000); slider.oninput(); };
const open = () => document.querySelector('dialog[open]');
function tick(dt) { if (!open() && !document.hidden) { clock += dt; talk = Math.max(0, talk - dt); if (mode === 'zoom') { zoom.t += dt; if (zoom.t >= zoom.len) reveal(); } } if (mode !== 'over') draw(); }
function text(t, x, y, size, c = '#fff', align = 'center') { ctx.font = `800 ${size}px ${font}`; while (size > 34 && ctx.measureText(t).width > W - 30) ctx.font = `800 ${--size}px ${font}`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = 'rgba(30,8,14,.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); }
function draw() {
  const t = calm ? 1 : clock; if (mode === 'zoom' || (mode === 'told' && q.kind !== 'place')) { far(t); return; }
  ctx.drawImage(hall(), 0, 0, W, H); if (q.kind === 'place') { ruler(t); return; }
  if (q.kind === 'count') { frame(ctx, 62, 108, 190, q.unit.id); frame(ctx, 468, 108, 190, q.target.id); monarch(ctx, 360, 478, t, mood, 0.92, talk); }
  else { frame(ctx, 40, 60, 160, q.big.id); frame(ctx, 40, 262, 160, q.as.id); line(ctx, '#ffe08a', 8, [[120, 236], [120, 246]]); frame(ctx, 520, 60, 160, q.other.id); if (answer) frame(ctx, 520, 262, 160, answer); else frame(ctx, 520, 262, 160, null); for (const x of [120, 600]) { ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(x - 20, 233); ctx.lineTo(x + 20, 233); ctx.lineTo(x, 254); ctx.fill(); } monarch(ctx, 360, 478, t, mood, 0.92, talk); }
}
function ruler(t) {
  monarch(ctx, 360, 336, t, mood, 0.78, talk); const x = (u) => EDGE + u * (W - 2 * EDGE); box(ctx, 26, RULE, W - 52, 62, 8, '#d9a55c'); for (let i = 0; i <= 20; i++) line(ctx, '#4a2a12', i % 5 ? 2 : 4, [[x(i / 20), RULE + 4], [x(i / 20), RULE + (i % 5 ? 16 : 28)]]);
  frame(ctx, 34, 238, 112, q.low.id); frame(ctx, W - 146, 238, 112, q.high.id); const pin = (u, c, up) => { line(ctx, '#2a120a', 9, [[x(u), RULE - 8], [x(u), RULE + 58]]); line(ctx, c, 5, [[x(u), RULE - 8], [x(u), RULE + 58]]); if (up) { const s = 108, cx = Math.max(80, Math.min(W - 80, x(u))); frame(ctx, cx - s / 2, 238, s, q.target.id); } };
  if (mode === 'told') { pin(answer, '#ff6a5e', false); pin(q.at, '#8dffb0', true); text('Truth', Math.max(80, Math.min(W - 80, x(q.at))), 214, 38, '#a9ffc2'); const y = x(answer); text('You', Math.max(60, Math.min(W - 60, y)), 492, 38, '#ffb0a6'); if (!result.right) line(ctx, '#ffe08a', 5, [[x(answer), RULE + 46], [x(q.at), RULE + 46]]); }
  else { pin(slider.value / 1000, '#ff6a5e', true); }
}
function far(t) {
  const v = width(), told = mode === 'told', marks = []; if (told && q.kind === 'count') { const o = q.target.m * LEFT; marks.push({ at: o, m: q.target.m, y: FLOOR - 64, c: '#e0ac3f' }, { at: o, m: 10 ** answer * q.unit.m, y: FLOOR - 32, c: '#c43a40' }); }
  lookout(ctx, v, zoom.shown, marks); if (told) {
    if (q.kind === 'count') { text(`Gold: the truth. Red: you.`, 360, 54, 36, '#fff3cf'); } else text(`${cap(q.big.one)} is now ${q.as.one}.`, 360, 54, 38, '#fff3cf');
    monarch(ctx, 632, 418, t, mood, 0.5, talk);
  } else if (q.kind === 'count') text(`${countText(Math.max(1, v / 2.2 / q.unit.m))} ${q.unit.many}`, 360, 58, 44, '#ffe08a'); else text(lengthText(v), 360, 58, 44, '#ffe08a');
}
start(); view.onresize = draw;
