import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { tone, noise, chime } from '../../shared/audio.js';
import { PIGMENTS, ROUNDS, LIMIT, UNDOS, makeDay, mix, match, resume } from './logic.js';
import { W, H, table, card, cardText, paint, wells, drop, jar } from './art.js';

const app = mount({ slug: 'pigment-drop', how: [
  'Add drops of pigment until the bowl matches the painted card.',
  'The number on the card is your match so far. 100% is exact.',
  'A bowl holds 12 drops, and you get 3 undos. Only the proportions matter.',
  'Press Done when you are happy. Five cards a day, 100 points each.',
  'Keyboard: 1 to 6 add a drop, Backspace undoes, Tab and Enter work too.',
] });
const { canvas, ctx } = board(app.stage, W, H, 'Paint bowl and target card');
canvas.tabIndex = -1; canvas.setAttribute('role', 'img');
document.head.append(el('style', { textContent: `
.pots{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;width:100%}
.pots button{flex-direction:column;padding:6px 2px 8px;font-size:.86rem;line-height:1.15;min-width:0}
.pots button:active{transform:translateY(2px)}
.pots canvas{width:66px;height:55px;margin-bottom:3px}
.acts{display:flex;gap:10px}
.after{text-align:center}.after p{margin:0 0 12px}
@media(max-width:560px),(max-height:500px){.pots{grid-template-columns:repeat(3,1fr)}.pots canvas{width:58px;height:48px}}` }));

const pots = PIGMENTS.map((p, k) => {
  const pic = el('canvas', { width: 120, height: 100 }); pic.setAttribute('aria-hidden', 'true'); jar(pic.getContext('2d'), p.rgb);
  return el('button', { className: 'quiet', onclick: () => add(k) }, pic, el('span', { textContent: p.name }));
});
const undo = el('button', { className: 'quiet' }), done = el('button', { textContent: 'Done' }), next = el('button'), recipe = el('p');
const grid = el('div', { className: 'pots' }, ...pots), acts = el('div', { className: 'acts' }, undo, done);
const after = el('div', { className: 'after' }, recipe, next);
app.controls.append(grid, acts, after);

const base = table(), day = makeDay(app.seed);
let i, cards, target, paper, used, undos, state, shown, level, stop, view = {};
const tally = (drops) => PIGMENTS.map((_, k) => drops.filter((u) => u === k).length), counts = () => tally(used);
const fill = () => 0.62 + 0.3 * used.length / LIMIT;
const pct = () => match(mix(counts()), target.rgb);

function draw() {
  ctx.drawImage(base, 0, 0, W, H); ctx.drawImage(paper, 0, 0, W, H);
  if (shown) paint(ctx, shown, level, 0, view.swirl, view.target);
  wells(ctx, used.map((k) => PIGMENTS[k].rgb));
  cardText(ctx, target.name.split(' '), used.length ? pct() : null);
  if (view.drop) drop(ctx, view.drop.rgb, view.drop.k);
}
function buttons() {
  const on = state === 'mix'; grid.hidden = acts.hidden = !on; after.hidden = on;
  for (const p of pots) p.disabled = used.length >= LIMIT;
  undo.disabled = !undos || !used.length; undo.textContent = `Undo (${undos} left)`; done.disabled = !used.length;
}
const brief = () => app.status(`${i + 1} of ${ROUNDS}: ${target.kinds} pigments · ${used.length ? `${used.length} of ${LIMIT} drops` : 'empty bowl'}`);
function settle() { stop?.(); stop = null; view = {}; shown = used.length ? mix(counts()) : null; level = fill(); }
function load() {
  target = day[i]; paper = card(target.rgb, i + 1); used = []; undos = UNDOS; state = 'mix'; settle(); buttons(); brief(); draw();
  canvas.setAttribute('aria-label', `Paint bowl, empty. Target: ${target.name}.`);
  app.announce(`Card ${i + 1} of ${ROUNDS}: ${target.name}, made from ${target.kinds} pigments.`);
}
function start() {
  const k = resume(app.kept()); cards = k.cards; i = Math.min(cards.length, ROUNDS - 1); load();
  if (cards.length === ROUNDS) { used = [...cards[i]]; settle(); show(); }
  else if (k.used.length || k.undos < UNDOS) { used = k.used; undos = k.undos; settle(); buttons(); brief(); draw(); }
}
const keep = () => app.keep({ cards, used: state === 'mix' ? used : [], undos: state === 'mix' ? undos : UNDOS });

function tell(what) {
  brief(); canvas.setAttribute('aria-label', `Paint bowl. Target: ${target.name}. Match ${pct()}%.`);
  app.announce(`${what}. Match ${pct()}%. ${used.length} of ${LIMIT} drops.`);
}
function add(k) {
  if (state !== 'mix' || used.length >= LIMIT) return;
  settle(); const from = shown, low = from ? level : 0.3; used.push(k); keep();
  const to = mix(counts()), rgb = PIGMENTS[k].rgb;
  buttons(); tell(PIGMENTS[k].name + ' added'); if (used.length === LIMIT) done.focus({ preventScroll: true });
  if (reducedMotion()) { settle(); draw(); return; }
  let hit = false;
  stop = animate((dt, t) => {
    const a = Math.min(1, t / 0.22), b = Math.max(0, Math.min(1, (t - 0.22) / 0.85)), e = 1 - (1 - b) ** 3;
    view.drop = a < 1 ? { rgb, k: a } : null;
    if (a === 1) {
      if (!hit) { hit = true; tone(320 + k * 45, 0.14, { to: 720 + k * 60, gain: 0.12 }); noise(0.09, { freq: 900, gain: 0.1 }); }
      shown = (from || rgb).map((v, c) => v + (to[c] - v) * e); level = low + (fill() - low) * e; view.swirl = { rgb, k: b };
    }
    if (b === 1) settle();
    draw(); return b < 1;
  });
}
function takeBack() {
  if (state !== 'mix' || !undos || !used.length) return;
  const k = used.pop(); undos--; keep(); settle(); buttons(); tone(420, 0.12, { to: 240, gain: 0.08 }); draw(); tell(PIGMENTS[k].name + ' removed');
  if (undo.disabled) pots[k].focus({ preventScroll: true });
}
function submit() {
  if (state !== 'mix' || !used.length) return;
  settle(); cards.push([...used]); show(); keep();
  if (pct() >= 95) chime();
  next.focus({ preventScroll: true }); noise(0.35, { freq: 1500, gain: 0.08 });
  if (!reducedMotion()) stop = animate((dt, t) => { view.target.k = Math.min(1, t / 0.45); draw(); return view.target.k < 1; });
}
function show() {
  state = 'shown'; const pts = pct();
  const list = target.recipe.map((n, k) => n && `${n} ${PIGMENTS[k].name.split(' ')[0].toLowerCase()}`).filter(Boolean).join(', ');
  recipe.textContent = `The card was ${list}.`;
  app.status(`${target.name}: ${pts} points`); app.announce(`${pts} points. ${recipe.textContent}`);
  next.textContent = i + 1 < ROUNDS ? 'Next card' : 'See your score'; buttons();
  view.target = { rgb: target.rgb, k: 1 }; draw();
}
undo.onclick = takeBack; done.onclick = submit;
next.onclick = () => {
  if (++i < ROUNDS) { load(); pots[0].focus({ preventScroll: true }); return; }
  const results = cards.map((c, k) => match(mix(tally(c)), day[k].rgb));
  const total = results.reduce((a, b) => a + b, 0), bars = results.map((s) => (s >= 95 ? '🟩' : s >= 80 ? '🟨' : '🟥')).join('');
  app.finish({ score: total, headline: `${total} out of ${ROUNDS * 100}`, share: `${bars} ${total}/${ROUNDS * 100}`, onReplay: start,
    detail: el('div', {}, ...day.map((t, k) => el('div', { textContent: `${t.name}: ${results[k]}%` }))) });
};
document.addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (/^[1-6]$/.test(e.key)) add(+e.key - 1); else if (e.key === 'Backspace') { e.preventDefault(); takeBack(); }
});
start();
new ResizeObserver(draw).observe(canvas);
