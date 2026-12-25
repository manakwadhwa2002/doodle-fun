import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { GOALS, NOTES, LAST, SPLIT, MOON, height, side, strip, create, needBet, placeBet, startFold, step, stop as stopRun, iron, score, rank, lengthText } from './logic.js';
import { W, H, BENCH, bench, windowView, lin } from './art.js';
import { thing } from './things.js';

const params = new URLSearchParams(location.search), practice = params.has('seed') || params.has('fold'); // test modes save nothing
const app = mount({ slug: 'stubborn-paper', how: [
  'The rockets are cancelled. There is one sheet of A4, 0.1 mm thick.',
  'Each fold doubles its thickness. Bet on which fold passes each thing.',
  'Hold the board or Fold, and slide left or right to keep the halves in line.',
  'Crooked folds add creases. At 100 the stack springs open and the folding bonus is lost.',
  'Stop whenever you like. Bets are always paid.',
] });
document.head.append(el('style', { textContent: `.play{--below:min(372px,62svh)}#controls{display:block;margin:12px 0 10px}
#card{min-height:6.9em;padding:9px 14px;border-radius:12px;color:var(--card-ink);background:linear-gradient(165deg,#fffaf0,#ecdcbd);font-size:.95rem;line-height:1.34}#card b{display:block;font-size:1.04rem}
#desk{min-height:108px;margin-top:10px;display:flex;flex-direction:column;justify-content:center;gap:8px}#desk .row{display:flex;gap:8px;margin:0}#desk .row button{flex:1 1 0;padding:8px 6px}
#hold{flex:1.7 1 0!important;touch-action:none;user-select:none;-webkit-user-select:none;min-height:56px}#desk button[aria-disabled=true]{filter:grayscale(.8);opacity:.6}
#desk .pick{display:flex;gap:8px;align-items:center}#desk .pick input{flex:1;min-width:0;height:44px;accent-color:#e3a93f}#desk .pick button{flex:none}
@media(max-width:380px){#card{font-size:.86rem;min-height:8.2em;padding:7px 10px}#status{min-height:1.5em!important}}
.tally{list-style:none;margin:10px 0;padding:0}.tally li{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px solid #0002;line-height:1.3}` }));
const view = board(app.stage, W, H, 'A desk with a folded sheet, and a window that shows how tall it is. Hold Space to fold, left and right arrows to keep it straight.'), { canvas, ctx, point } = view, calm = reducedMotion(), font = 'ui-rounded,system-ui,sans-serif';
const card = el('div', { id: 'card' }), desk = el('div', { id: 'desk' }); app.controls.append(card, desk);
const jobs = GOALS.map((g) => () => thing(g.id)); (function next() { const j = jobs.shift(); if (j) { j(); setTimeout(next, 20); } })();
let look, s, mode, stop, clock, keys, grip, held, pulse, rest, scale, high, burst, pops, sure, shake, holdBtn;
const open = () => document.querySelector('dialog[open]'), n0 = (v) => v.toLocaleString('en'), cap = (t) => t[0].toUpperCase() + t.slice(1);
const letGo = () => { keys = new Set(); grip = null; held = false; };
function start() {
  const seed = params.get('seed') || `${Date.now()}:${Math.random()}`; s = create(seed); canvas.dataset.seed = seed; const from = Math.min(LAST - 1, Math.max(0, Number(params.get('fold')) || 0)); s.n = from; s.goal = GOALS.findIndex((g) => g.fold > from); s.pot = from * (from + 1) / 2;
  clock = 0; rest = 0; burst = 0; pops = []; shake = 0; pulse = 0; high = height(s.n); scale = Math.log(goal().m * 1.3); letGo(); bet(true); stop?.(); stop = animate(tick);
}
const goal = () => GOALS[Math.min(s.goal, GOALS.length - 1)], show = (title, text) => card.replaceChildren(el('b', { textContent: title }), el('span', { textContent: text }));
const count = () => app.status(`Fold ${s.n}: ${n0(s.sure)} from bets, ${n0(s.pot)} bonus`);
function bet(first = false) {
  mode = 'bet'; sure = 0; const g = look = goal(), lo = s.n + 1, hi = Math.min(LAST, s.n + 24); if (first) app.status('Place your bet, then fold.'); else count(); show(`Next: ${g.name}, ${g.size}`, `The sheet is ${lengthText(height(s.n))} thick now. Which fold will take it past?`); app.announce(card.textContent);
  const input = el('input', { type: 'range', min: lo, max: hi, value: lo, step: 1 }), go = el('button', { id: 'bet' }), say = () => { go.textContent = `Bet on fold ${input.value}`; input.setAttribute('aria-valuetext', `Fold ${input.value}`); }; input.setAttribute('aria-label', 'Fold number'); input.oninput = say; say();
  const by = (d) => { const b = el('button', { className: 'quiet', textContent: d < 0 ? '−' : '+' }); b.setAttribute('aria-label', d < 0 ? 'One fold fewer' : 'One fold more'); b.onclick = () => { input.value = Number(input.value) + d; say(); }; return b; };
  go.onclick = () => { placeBet(s, Number(input.value)); tone(660, 0.12, { type: 'triangle' }); fold(true); }; desk.replaceChildren(el('div', { className: 'pick' }, by(-1), input, by(1)), el('div', { className: 'row' }, go)); if (!first) input.focus({ preventScroll: true });
}
function fold(fresh) {
  mode = 'fold'; rest = 0.15; count(); show(`You bet on fold ${s.bet}`, NOTES[s.n] || `To pass ${goal().name}. Hold to fold, and slide to keep the edges in line. Let go to rest.`); holdBtn = el('button', { id: 'hold', textContent: 'Hold to fold' }); const ir = el('button', { className: 'quiet', id: 'iron' }), st = el('button', { className: 'quiet', id: 'stop', textContent: 'Stop' });
  holdBtn.onpointerdown = (e) => { if (e.button) return; holdBtn.setPointerCapture(e.pointerId); held = true; grip = { x: e.clientX, now: e.clientX, w: 46 }; }; holdBtn.onpointermove = (e) => { if (grip) grip.now = e.clientX; }; holdBtn.onpointerup = holdBtn.onpointercancel = holdBtn.onlostpointercapture = () => { held = false; grip = null; }; holdBtn.oncontextmenu = (e) => e.preventDefault(); holdBtn.onclick = (e) => { if (!e.detail) pulse = 1; };
  ir.onclick = () => { if (iron(s)) { noise(0.5, { freq: 3000, gain: 0.12 }); pop('Ironed', '#c9ffd6'); app.announce(`Ironed. Creases ${s.damage}.`); label(); } }; st.onclick = () => { if (s.folding || !s.n) return; if (clock < sure) { stopRun(s); end(); } else { sure = clock + 3; st.textContent = 'Sure?'; app.announce('Press again to stop here.'); } };
  desk.replaceChildren(el('div', { className: 'row' }, holdBtn), el('div', { className: 'row' }, ir, st)); label(); if (fresh) holdBtn.focus({ preventScroll: true });
}
function label() { const ir = document.getElementById('iron'), st = document.getElementById('stop'); if (!ir) return; ir.textContent = `Iron it (${s.irons} left)`; ir.setAttribute('aria-disabled', String(!s.irons || !s.damage || s.folding)); st.setAttribute('aria-disabled', String(s.folding || !s.n)); if (clock > sure && st.textContent !== 'Stop') st.textContent = 'Stop'; }
function passed(e) {
  mode = 'passed'; letGo(); const g = e.g; count(); show(`Fold ${g.fold} passes ${g.name}: ${lengthText(height(s.n))}`, `You said ${g.fold + e.off}${e.off ? ` (${Math.abs(e.off)} too ${e.off > 0 ? 'late' : 'early'})` : ', exactly right'}: +${e.pay}. ${g.done}`); app.announce(card.textContent); chime(true); if (e.pay) pop(`+${e.pay}`, '#ffe58a');
  const go = el('button', { textContent: 'Carry on' }), st = el('button', { className: g.fold >= MOON ? '' : 'quiet', textContent: 'Stop here' }); go.id = 'on'; st.onclick = () => { stopRun(s); end(); }; go.onclick = () => bet(); if (s.over) desk.replaceChildren(); else { desk.replaceChildren(el('div', { className: 'row' }, go, st)); go.focus({ preventScroll: true }); }
}
const pop = (t, c) => { for (const p of pops) p.up = (p.up || 0) + 44; pops.push({ t, c, a: 0 }); };
function handle(e) {
  if (e.type === 'fold') { noise(0.14, { freq: 900 + s.n * 12, gain: 0.3 }); tone(180 * 2 ** ((s.n % 24) / 12), 0.12, { type: 'triangle', gain: 0.07 }); if (!e.clean) pop(`+${e.cost} creases`, '#ffb199'); else if (s.bet !== null) pop('Clean', '#c9ffd6'); count(); if (NOTES[s.n] && s.bet !== null) { show(`Fold ${s.n}: ${lengthText(height(s.n))}`, NOTES[s.n]); app.announce(NOTES[s.n]); } else if (!(s.n % 5)) app.announce(`Fold ${s.n}. ${lengthText(height(s.n))}. Creases ${s.damage}.`); rest = 0.16; }
  if (e.type === 'slip') { shake = 0.3; noise(0.3, { freq: 300, gain: 0.45 }); pop('Slipped', '#ff9a86'); }
  if (e.type === 'pass') passed(e);
  if (e.type === 'end') end();
}
function end() { mode = 'over'; letGo(); burst = 0.01; if (s.why === 'split') { noise(0.7, { freq: 1500, gain: 0.5 }); chime(false); app.status('It sprang open. Paper everywhere.'); } else app.status(s.why === 'end' ? 'The universe is full of paper.' : 'Stopped. Stay where you are.'); }
function finish() {
  const t = score(s), far = s.n >= MOON, li = (a, b) => el('li', {}, el('span', { textContent: a }), el('strong', { textContent: b })), g = [...GOALS].reverse().find((q) => q.fold <= s.n), real = strip(s.n);
  const how = s.why === 'split' ? `It sprang open after fold ${s.n}, at ${lengthText(height(s.n))}. The bonus of ${n0(s.pot)} went with it.` : `${s.n} fold${s.n === 1 ? '' : 's'}: ${lengthText(height(s.n))}${g ? `, past ${g.name}` : ''}.`, wide = side(s.n), note = s.n > 1 ? `The sheet on top is ${wide < 1e-12 ? 'narrower than anything we can measure' : `${lengthText(wide)} wide`}. To do it with a real strip of paper you would need one ${lengthText(real)} long.` : '';
  app.finish({ score: t, save: !practice, headline: `${rank(s.n)}: ${n0(t)}`, format: n0, share: `I folded a sheet of paper ${s.n} times. It is ${lengthText(height(s.n))} thick${s.why === 'split' ? ', or was' : ''}. ${n0(t)} points.`,
    detail: el('div', {}, el('p', { textContent: how }), el('ul', { className: 'tally' }, ...s.bets.map((b) => li(`${cap(GOALS.find((q) => q.id === b.id).name)}: fold ${b.fold}, you said ${b.bet}`, n0(b.pay))), li('Folding bonus', n0(s.why === 'split' ? 0 : s.pot))), el('p', { textContent: `${note}${far ? ' It came to 0.1 mm this morning.' : ''}` })), onReplay: () => { start(); document.getElementById('bet').focus({ preventScroll: true }); } });
}
const DIR = { ArrowLeft: -1, ArrowRight: 1, KeyA: -1, KeyD: 1 };
addEventListener('keydown', (e) => {
  if (e.metaKey) keys.clear(); if (open() || e.metaKey || e.ctrlKey || e.altKey || mode !== 'fold') return; const other = e.target.closest?.('button,a,input') && e.target !== holdBtn;
  if (DIR[e.code]) { e.preventDefault(); keys.add(e.code); } else if ((e.key === ' ' || e.key === 'Enter') && !other) { e.preventDefault(); if (!e.repeat) keys.add('fold'); }
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (e.key === ' ' || e.key === 'Enter') { keys.delete('fold'); if (e.target === holdBtn) e.preventDefault(); } }); addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
canvas.onpointerdown = (e) => { if (!e.isPrimary || e.button || mode !== 'fold') return; canvas.setPointerCapture(e.pointerId); const p = point(e); held = true; grip = { x: p.x, now: p.x, w: 90, board: true }; }; canvas.onpointermove = (e) => { if (e.isPrimary && grip?.board) grip.now = point(e).x; }; canvas.onpointerup = canvas.onpointercancel = (e) => { if (e.isPrimary && grip?.board) { held = false; grip = null; } };
function steer() { let v = 0; for (const k of keys) v += DIR[k] || 0; if (!v && grip) v = (grip.now - grip.x) / grip.w; return Math.max(-1, Math.min(1, v)); }
function tick(dt) {
  if (!open() && !document.hidden) {
    clock += dt; shake = Math.max(0, shake - dt); for (const p of pops) p.a += dt; pops = pops.filter((p) => p.a < 1.1);
    if (mode === 'fold') { if (!s.folding) { rest -= dt; if ((held || keys.has('fold') || pulse) && rest <= 0) { pulse = 0; startFold(s); } } else for (const e of step(s, dt, steer())) handle(e); if (mode === 'fold') label(); }
    else if (mode === 'over' && burst) { burst += dt; if (burst > (s.why === 'split' ? 1.5 : 0.7)) { burst = 0; draw(1.5); finish(); return false; } }
    const k = 1 - Math.exp(-dt * (calm ? 60 : 5)); scale += (Math.log(Math.max(look.m * 1.3, mode === 'fold' ? 0 : height(s.n) * 1.12)) - scale) * k; high += (height(s.n) - high) * (1 - Math.exp(-dt * 12)); if (Math.abs(high / height(s.n) - 1) < 0.002) high = height(s.n);
  }
  draw(burst); return true;
}
function text(t, x, y, size, c = '#fff', align = 'left', max = 999) { ctx.font = `800 ${size}px ${font}`; while (size > 30 && ctx.measureText(t).width > max) ctx.font = `800 ${--size}px ${font}`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.18; ctx.strokeStyle = 'rgba(12,26,30,.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); }
function draw(split = 0) {
  const t = calm ? 0 : clock; ctx.save(); if (shake && !calm) ctx.translate(Math.sin(clock * 60) * 14 * shake, 0); bench(ctx, { n: s.n, u: s.u, x: s.x, damage: s.damage, t, folding: s.folding, split: s.why === 'split' ? Math.max(0.05, split || 1.5) : 0 }); ctx.restore();
  windowView(ctx, { view: Math.exp(scale), high, goals: GOALS.filter((g, i) => i <= GOALS.indexOf(look) && i >= GOALS.indexOf(look) - 2), now: look, t }); text(`Fold ${s.n}`, 18, 50, 44, '#ffe58a'); ctx.fillStyle = 'rgba(8,30,28,.7)'; ctx.beginPath(); ctx.roundRect(16, 64, 274, 44, 22); ctx.fill(); const hot = s.damage > 60; ctx.fillStyle = lin(ctx, 0, 64, 0, 108, hot ? '#ffb7a2' : '#ffe9ae', hot ? '#e2492f' : '#dba23a', hot ? '#8f2415' : '#855a14'); if (s.damage) { ctx.beginPath(); ctx.roundRect(16, 64, Math.max(44, 274 * s.damage / SPLIT), 44, 22); ctx.fill(); } text(`Creases ${s.damage}`, 153, 98, 34, '#fff', 'center');
  text(lengthText(height(s.n)), (BENCH + 8 + W - 8) / 2, 62, 46, '#fff', 'center', 372); for (const p of pops) { ctx.globalAlpha = Math.min(1, (1.1 - p.a) * 3); text(p.t, 153, 300 - (p.up || 0) - (calm ? 0 : p.a * 50), 38, p.c, 'center', 290); } ctx.globalAlpha = 1;
}
start(); view.onresize = () => draw(burst);
if (practice) window.origami = () => ({ mode, n: s.n, x: s.x, folding: s.folding, damage: s.damage, irons: s.irons, over: s.over, bet: s.bet, score: score(s) }); // for the browser checks
