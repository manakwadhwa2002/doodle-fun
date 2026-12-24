import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { layer } from '../../shared/art.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { W, H, TRAY, ROUNDS, MAX_GUESS, START_GUESS, makeRound, score, lean, resume } from './logic.js';
import { tray, lid, sprites, crowd, engrave } from './art.js';

const NAMES = { marble: 'marbles', bean: 'coffee beans', ladybird: 'ladybirds', button: 'brass buttons', berry: 'blueberries' };
const app = mount({ slug: 'dot-hunch', how: [
  'Press Ready. The lid opens for a second or two, then shuts.',
  'Set how many things you think you saw, then press Guess.',
  'Five trays a day, 100 points each. Being 10% off costs 20 points.',
  'Keyboard: arrow keys change the number, Enter presses the button or makes your guess.',
] });
const { canvas, ctx } = board(app.stage, W, H, 'A tray with a sliding lid');
canvas.tabIndex = -1; canvas.setAttribute('role', 'img');
document.head.append(el('style', { textContent: `
#controls .hunch{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;width:100%}
.hunch input{flex:1 1 220px;min-width:0;height:44px;margin:0;accent-color:#e4b04f;touch-action:pan-y}
.hunch output{min-width:2.2em;text-align:center;font-size:1.7rem;font-weight:800;font-variant-numeric:tabular-nums}
.hunch .step{width:48px;padding:8px 0;font-size:1.4rem;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.hunch div{display:flex;gap:10px;align-items:center}` }));

const ready = el('button', { textContent: 'Ready' }), next = el('button', { hidden: true });
const range = el('input', { type: 'range', min: 1, max: MAX_GUESS, step: 1 }), num = el('output'), go = el('button', { textContent: 'Guess' });
range.setAttribute('aria-label', 'Your guess');
const less = el('button', { textContent: '−', className: 'step quiet' }), plus = el('button', { textContent: '+', className: 'step quiet' });
less.setAttribute('aria-label', 'One fewer'); plus.setAttribute('aria-label', 'One more');
const form = el('div', { className: 'hunch', hidden: true }, range, el('div', {}, less, num, plus, go));
app.controls.append(ready, form, next);

const cover = lid();
let i, results, round, scene, order, state, open = 0, counted = 0, stop;
const show = (node) => { for (const n of [ready, form, next]) n.hidden = n !== node; };
const setGuess = (v) => { range.value = v; num.textContent = range.value; };

function load() {
  stop?.(); round = makeRound(app.seed, i); state = 'wait'; open = 0; counted = 0;
  const set = sprites(round.kind), base = tray(round.kind);
  scene = layer(W * 2, H * 2, (c) => { c.scale(2, 2); c.drawImage(base, 0, 0); crowd(c, round.items, set); });
  order = [...round.items].sort((a, b) => a.x - b.x);
  setGuess(START_GUESS); show(ready);
  const task = `Tray ${i + 1} of ${ROUNDS}: ${NAMES[round.kind]}`; app.status(task); app.announce(task);
  draw();
}
const keep = (seen) => app.keep({ guesses: results.map((r) => r.guess), seen });
function start() {
  const { guesses, seen } = resume(app.kept());
  results = guesses.map((g, k) => { const { count } = makeRound(app.seed, k); return { guess: g, count, pts: score(g, count) }; });
  i = Math.min(results.length, ROUNDS - 1); load();
  if (seen) { state = 'guess'; draw(); show(form); app.status(`Tray ${i + 1} of ${ROUNDS}: you have seen it. How many?`); }
  else if (results.length === ROUNDS) { state = 'count'; open = 1; reveal(); }
}

function draw() {
  ctx.drawImage(scene, 0, 0, W, H);
  if (state === 'count') {
    ctx.lineWidth = 3;
    for (let k = 0; k < counted; k++) {
      const o = order[k]; ctx.beginPath(); ctx.arc(o.x, o.y, o.r + 1, 0, 7);
      ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.stroke();
    }
  }
  if (open < 1) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(TRAY.x - 8, TRAY.y - 8, TRAY.w + 16, TRAY.h + 16, 18); ctx.clip();
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 26 * canvas.width / W;
    ctx.drawImage(cover, TRAY.x - 8 + open * (TRAY.w + 60), TRAY.y - 8); ctx.restore();
  }
  engrave(ctx, state === 'count' ? `You ${results.at(-1).guess} · True ${counted}` : state === 'flash' ? 'Look!' : 'How many?');
}
// Slides the lid to `to`, then calls done.
function slide(to, done) {
  noise(0.2, { freq: 700, gain: 0.25 });
  if (reducedMotion()) { open = to; draw(); done(); return; }
  const from = open;
  stop = animate((dt, t) => { const k = Math.min(1, t / 0.2); open = from + (to - from) * k; draw(); if (k === 1) { done(); return false; } });
}
function ask() {
  if (state !== 'flash') return;
  state = 'guess'; stop?.();
  slide(0, () => { tone(140, 0.12, { to: 80, gain: 0.2 }); show(form); range.focus({ preventScroll: true }); app.status('How many did you see?'); app.announce('The lid is shut. How many did you see?'); });
}
function flash() {
  if (state !== 'wait') return;
  keep(true); state = 'flash'; ready.hidden = true; app.status('Watch the tray');
  slide(1, () => { stop = animate((dt, t) => { if (t >= round.open) { ask(); return false; } }); });
}
// Leaving the page or opening the help must not hold the lid open.
const shut = () => { if (state === 'flash') { open = 0; ask(); draw(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) shut(); });
document.getElementById('how-open').addEventListener('click', shut);

function reveal() {
  const { guess: g, count, pts } = results.at(-1), off = g - count;
  counted = count; draw(); next.textContent = i + 1 < ROUNDS ? 'Next tray' : 'See your score'; show(next);
  const msg = `${count} ${NAMES[round.kind]}. ${off ? `You were ${Math.abs(off)} ${off < 0 ? 'under' : 'over'}` : 'Exactly right'}: ${pts} points`;
  app.status(msg); app.announce(msg);
}
function guess() {
  if (state !== 'guess') return;
  release(); const g = +range.value, pts = score(g, round.count);
  results.push({ guess: g, count: round.count, pts }); keep(false); state = 'count'; form.hidden = true;
  app.status(`You said ${g}. Counting…`);
  const done = () => {
    reveal(); if (pts >= 90) chime(); next.focus({ preventScroll: true });
  };
  slide(1, () => {
    if (reducedMotion()) { done(); return; }
    const secs = 0.9 + round.count / 250; let ticks = 0;
    stop = animate((dt, t) => {
      const k = Math.min(1, t / secs); counted = Math.floor(k * round.count); draw();
      if (Math.floor(k * 14) > ticks) { ticks++; tone(520 + ticks * 28, 0.05, { type: 'triangle', gain: 0.05 }); }
      if (k === 1) { done(); return false; }
    });
  });
}
function finish() {
  const total = results.reduce((s, r) => s + r.pts, 0), l = lean(results);
  const bars = results.map((r) => (r.pts >= 90 ? '🟩' : r.pts >= 60 ? '🟨' : '🟥')).join('');
  const habit = l ? `You tend to guess ${Math.abs(l)}% ${l < 0 ? 'low' : 'high'}.` : 'You lean neither high nor low.';
  app.finish({ score: total, headline: `${total} out of ${ROUNDS * 100}`, share: `${bars} ${total}/${ROUNDS * 100}`, onReplay: start,
    detail: el('div', {}, el('p', { textContent: habit }), el('p', { textContent: `Tray by tray: ${results.map((r) => r.pts).join(', ')}` })) });
}
ready.onclick = flash; go.onclick = guess;
range.oninput = () => setGuess(range.value);
range.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) guess(); } };
// Holding − or + keeps stepping, faster and faster. A click with no pointer (keyboard, screen reader) steps once.
let held; const release = () => clearTimeout(held);
for (const [b, by] of [[less, -1], [plus, 1]]) {
  const step = () => setGuess(+range.value + by), again = (wait) => { held = setTimeout(() => { step(); again(Math.max(25, Math.min(wait, 140) * 0.9)); }, wait); };
  b.onpointerdown = (e) => { if (e.button || !e.isPrimary) return; release(); step(); again(400); };
  b.onpointerup = b.onpointercancel = b.onpointerleave = release;
  b.oncontextmenu = (e) => e.preventDefault();
  b.onclick = (e) => { if (e.detail === 0) step(); };
}
window.addEventListener('blur', release);
next.onclick = () => { if (++i < ROUNDS) { load(); ready.focus({ preventScroll: true }); } else finish(); };
start();
new ResizeObserver(draw).observe(canvas);
