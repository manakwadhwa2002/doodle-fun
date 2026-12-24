import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { TOTAL, makeRun, caseAt, choose, guest, reference } from './logic.js';
import { W, H, WIN, PIVOT, THROW, machine, windowView, lever, arrows, shutter, capsule, routeAt, bits, knob } from './art.js';
import { VW, VH } from './props.js';

const app = mount({ slug: 'moral-mess', how: [
  'You are on the night shift at the Bureau of Consequences. Each capsule holds a problem.',
  'Pull the lever left or right, or tap an answer. Both are bad.',
  'Keys: left or right arrow to lean, the same arrow or Enter to choose.',
  'Your choices come back later. You are being assessed.',
] });
document.head.append(el('style', { textContent: `
#controls.desk{display:block;margin:18px 0 0}
.desk .slip{margin:0 0 10px;padding:10px 14px;min-height:112px;position:relative;display:flex;flex-direction:column;justify-content:center;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#e9dabb);border-radius:5px;box-shadow:0 5px 14px #0008;line-height:1.38;font-weight:600;outline-offset:2px}
.desk .slip small{font-size:.82rem;font-weight:800;color:#8f2f20}
.desk .two{display:grid;grid-template-columns:1fr 1fr;gap:10px;min-height:92px}
.desk .two button{padding:8px 10px;line-height:1.25;color:#fff7e6;flex-direction:column;gap:2px;text-wrap:balance}
.desk .two .a{background:linear-gradient(#38868b,#1f575c);box-shadow:inset 0 1px 0 #9bd3d0,inset 0 -3px 0 #123a3e,0 4px 10px #0007}
.desk .two .b{background:linear-gradient(#a94c39,#792d1f);box-shadow:inset 0 1px 0 #ecab95,inset 0 -3px 0 #4c170e,0 4px 10px #0007}
.desk .two .on{outline:3px solid #ffd98a;outline-offset:1px}
.desk .two .next{grid-column:1/-1;color:#2a1804}
.ref{line-height:1.42}.ref p{margin:0 0 9px}.ref ul{margin:0 0 9px;padding-left:20px}.ref li{margin-bottom:5px}.ref h3{font-size:1rem;margin:12px 0 4px}
@media(max-width:380px){.desk .slip{min-height:134px;padding:8px 11px;font-size:.97rem}.desk .two button{font-size:.95rem;padding:6px 8px}.desk .two{gap:8px;min-height:86px}#controls.desk{margin-top:15px}.play h1{font-size:1.3rem}#status{min-height:1.5em!important;margin-bottom:9px}}
@media(max-height:500px) and (min-width:640px){.play{max-width:860px;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);grid-template-rows:auto auto 1fr;column-gap:22px}.play h1{grid-area:1/2;font-size:1.25rem}#status{grid-area:2/2;margin:0}#stage{grid-area:1/1/4/2;max-width:calc((100svh - 96px)*1.286)}#controls.desk{grid-area:3/2;margin:4px 0 0}.desk .slip{min-height:104px}header.bar{padding:6px 16px}}
` }));
document.querySelector('.play').style.setProperty('--below', '290px');
const { canvas, ctx, point } = board(app.stage, W, H, 'A brass lever between two windows. Left and right arrow keys lean it, the same arrow again chooses.');
const slip = el('div', { className: 'slip', tabIndex: -1 }), a = el('button', { className: 'a' }), b = el('button', { className: 'b' }), next = el('button', { className: 'next' }), two = el('div', { className: 'two' });
app.controls.className = 'desk'; app.controls.append(slip, two);
const back = machine(), calm = reducedMotion();
let run, now, state, side, since, clock = 0, angle = 0, want = 0, lean = 0, drag = null, parts = [], ready = 0, landed = false;

const KEY = 'df:shift:moral-mess', store = (v) => { try { v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch {} };
function start() { run = makeRun(`${Date.now()}:${Math.random()}`); canvas.dataset.seed = run.seed; show(); }
function resume() { // an unfinished shift survives a reload of this tab
  try { const o = JSON.parse(sessionStorage.getItem(KEY)); if (typeof o.seed !== 'string' || !o.picks.length || o.picks.length >= TOTAL) return false; const r = o.picks.reduce(choose, makeRun(o.seed)); if (r.picks.length !== o.picks.length) return false; run = r; canvas.dataset.seed = run.seed; show(); return true; } catch { return false; }
}
function show() {
  now = caseAt(run); state = 'ask'; since = 0; lean = 0; want = 0; parts = []; landed = false;
  const n = run.picks.length + 1, tag = now.back ? `Returned. See case ${now.back.from}: ${now.back.name}` : '';
  app.status(`Case ${n} of ${TOTAL}`); slip.replaceChildren(...(tag ? [el('small', { textContent: tag })] : []), el('span', { textContent: now.prompt }));
  a.textContent = now.options[0].label; b.textContent = now.options[1].label; two.replaceChildren(a, b); mark(); ready = performance.now() + 250;
  app.announce(`Case ${n}. ${tag} ${now.prompt} Left: ${now.options[0].label} Right: ${now.options[1].label}`);
  noise(0.25, { freq: 900, gain: 0.12 }); tone(now.back ? 220 : 330, 0.18, { type: 'triangle', to: now.back ? 165 : 392 });
}
function mark() { a.classList.toggle('on', lean < 0); b.classList.toggle('on', lean > 0); }
function pull(s) {
  if (state !== 'ask' || performance.now() < ready) return;
  const inside = app.controls.contains(document.activeElement); state = 'drop'; side = s; since = 0; want = s ? THROW : -THROW; lean = 0; drag = null;
  (s ? b : a).classList.add('on'); noise(0.12, { freq: 420, gain: 0.5 }); tone(95, 0.2, { type: 'square', gain: 0.07, to: 60 });
  if (inside) canvas.focus({ preventScroll: true });
}
function land() {
  landed = true; const o = now.options[side]; run = choose(run, side); store(run.picks.length < TOTAL && { seed: run.seed, picks: run.picks }); state = 'after'; ready = performance.now() + 350;
  slip.replaceChildren(el('span', { textContent: o.after })); next.textContent = run.picks.length === TOTAL ? 'Read your reference' : 'Next capsule'; two.replaceChildren(next); app.announce(o.after);
  noise(0.3, { freq: 700, gain: 0.35 }); tone(180, 0.3, { type: 'triangle', to: 90, gain: 0.14 });
  const { x, y } = WIN[side]; for (let i = 0; i < (calm ? 0 : 26); i++) parts.push({ kind: o.fx, x: x + VW / 2 + (Math.random() - 0.5) * 60, y: y + 40, vx: (Math.random() - 0.5) * 330, vy: o.fx === 'steam' ? 20 + Math.random() * 60 : -60 - Math.random() * 190, a: Math.random() * 6, va: (Math.random() - 0.5) * 9, life: 1.3 + Math.random() * 0.7 });
}
function go() {
  if (state !== 'after' || performance.now() < ready) return;
  if (run.picks.length < TOTAL) { const f = document.activeElement === next; show(); if (f) canvas.focus({ preventScroll: true }); } else finish();
}
function finish() {
  state = 'done'; const r = reference(run), ul = el('ul', {}, ...r.clashes.map((t) => el('li', { textContent: t })));
  app.finish({ score: run.picks.length, headline: r.title, save: false,
    detail: el('div', { className: 'ref' }, el('p', { textContent: 'To whom it may concern:' }), ...r.lines.map((t) => el('p', { textContent: t })), el('h3', { textContent: 'Contradictions on file' }), ul, el('p', { textContent: r.advice })),
    share: `My reference from the Bureau of Consequences: ${r.title}.\n${r.clashes[0]}`, onReplay: start });
  document.getElementById('r-stats').textContent = 'No two shifts get the same files.'; document.getElementById('result').scrollTop = 0;
}
a.onclick = () => pull(0); b.onclick = () => pull(1); next.onclick = go;

function frame(dt) {
  clock += dt; since += dt;
  const target = drag ? drag.a : state === 'ask' ? lean * 0.3 : want; angle += (target - angle) * (calm ? 1 : Math.min(1, dt * (drag ? 30 : 13)));
  if (state === 'drop' && since > (calm ? 0.1 : 0.95)) { since = 0; land(); }
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.kind === 'steam' ? -60 : 480) * dt; p.a += p.va * dt; p.life -= dt; } parts = parts.filter((p) => p.life > 0);
  draw();
}
const ease = (u) => u * u * (3 - 2 * u);
function draw() {
  if (!run) return; ctx.drawImage(back, 0, 0, W, H); const t = calm ? 0.7 : clock, i = landed ? run.picks.length - 1 : run.picks.length, g = guest(run, i);
  const tilt = drag ? drag.a / THROW : lean;
  for (const s of [0, 1]) {
    windowView(ctx, s, now.options[s].scene, t, { calm, guest: g?.side === s ? g : null, hit: landed && s === side ? since : null });
    if (state !== 'ask' && s !== side) shutter(ctx, s, calm ? 1 : (landed ? 0.95 + since : since) * 2.2 - 0.25);
    else if (state === 'ask' && !calm && since < 0.4) shutter(ctx, s, 1 - since / 0.4);
    if (state === 'ask' && Math.abs(tilt) > 0.15 && (tilt > 0) === !!s) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(WIN[s].x + 2, WIN[s].y + 2, VW - 4, VH - 4, 10); ctx.stroke(); }
  }
  if (state === 'ask') { const u = calm ? 1 : Math.min(1, since / 0.35); capsule(ctx, 360, -30 + 70 * ease(u) + (calm ? 0 : Math.sin(clock * 7) * 0.8), 0.95); } else if (state === 'drop' && since > 0.12) { const p = routeAt(side, ease(Math.min(1, (since - 0.12) / 0.8))); capsule(ctx, p.x, p.y, 0.95, p.a); }
  arrows(ctx, tilt, clock); lever(ctx, angle); bits(ctx, parts);
}
// Pull the lever, or tap a window's arrow plate. A short pull springs back.
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button) return; const p = point(e);
  if (state === 'after') { go(); return; } if (state !== 'ask' || p.y < 352) return;
  if (Math.abs(p.x - PIVOT.x) > 180 && p.y > 415) { pull(p.x > PIVOT.x ? 1 : 0); return; }
  const k = knob(angle); if (Math.hypot(p.x - k.x, p.y - k.y) > 120 && Math.abs(p.x - PIVOT.x) > 60) return;
  canvas.setPointerCapture(e.pointerId); drag = { x: p.x, a: 0 }; lean = 0; mark(); noise(0.05, { freq: 2000, gain: 0.15 });
};
canvas.onpointermove = (e) => {
  if (!e.isPrimary) return; if (!drag) { const p = point(e); canvas.style.cursor = state === 'ask' && p.y > 352 ? 'grab' : 'default'; return; }
  drag.a = Math.max(-THROW, Math.min(THROW, (point(e).x - drag.x) / 150)); a.classList.toggle('on', drag.a < -0.12); b.classList.toggle('on', drag.a > 0.12);
};
canvas.onpointerup = (e) => { if (!drag || !e.isPrimary) return; const v = drag.a; drag = null; mark(); if (Math.abs(v) > THROW * 0.66) pull(v > 0 ? 1 : 0); };
canvas.onpointercancel = () => { drag = null; mark(); };
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0, onButton = e.target.closest?.('button,a');
  if (d && state === 'ask') { e.preventDefault(); if (lean === d) pull(d > 0 ? 1 : 0); else { lean = d; mark(); tone(260, 0.06, { gain: 0.06 }); app.announce(`Leaning ${d < 0 ? 'left' : 'right'}: ${now.options[d > 0 ? 1 : 0].label}`); } } else if (e.key === 'Enter' && !onButton) { e.preventDefault(); if (state === 'ask' && lean) pull(lean > 0 ? 1 : 0); else go(); }
});
if (!resume()) start(); animate(frame); new ResizeObserver(draw).observe(canvas);
