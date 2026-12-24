import { mount, board, animate } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { SIZE, REACH, LIMIT, KEEP, DT, makeQueue, land, fits, torque, looseness, step, knock, restack } from './logic.js';
import { drawItem } from './items.js';
import { PIVOT, THICK, HANG, backdrop, shelfSprite, shelf, needle, onShelf, contact, tag, hook, plate, ghost } from './art.js';

const app = mount({ slug: 'teeter-shelf', how: [
  'Balance as many objects as you can on the shelf.',
  'Slide the hanging object and let go to drop it. Keys: arrows and Enter.',
  'The weight you are told is a guess. The tag shows the real one.',
  `The shelf keeps ${KEEP}. Next to leave: the one with the red arrow.`,
  'Score: one point for each object held before it all slides off.',
] });
const { canvas, ctx, point } = board(app.stage, SIZE, SIZE, 'Balancing shelf. Slide the object left or right and drop it, or use the arrow keys and Enter.');
const back = backdrop(), plank = shelfSprite(), GRAVITY = 2400;
let items, held, sway, next, hand, handX, phase, clock, leaving, drop, last, carry, stop, refused, down = false, early = false, pressX = 0, age = 0;

function start() {
  next = makeQueue(`${Date.now()}`); items = []; held = 0; sway = { lean: 0, speed: 0 }; leaving = drop = last = null; carry = 0; handX = SIZE / 2;
  take('New shelf.'); stop?.(); stop = animate(tick);
}
const label = () => app.status(`${held} held. ${hand.label}: about ${hand.usual} kg`);
function take(news) {
  hand = next(); phase = 'aim'; age = 0; refused = false; early = down; // a finger already waiting takes hold straight away
  move(down ? pressX : handX); label(); app.announce(`${news} Next: ${hand.label}, about ${hand.usual} kilos.`);
}
function move(x) { if (refused) { refused = false; label(); } const m = REACH - hand.w / 2; handX = Math.max(SIZE / 2 - m, Math.min(SIZE / 2 + m, x)); }
const spot = () => land(items, hand, handX - SIZE / 2);

function release() {
  if (phase !== 'aim') return;
  const s = spot();
  if (!fits(s)) { refused = true; app.status('That pile is too tall. Try lower down.'); app.announce('That pile is too tall. Try lower down.'); tone(160, 0.12, { type: 'triangle' }); return; }
  phase = 'drop'; drop = { ...s, x: handX, top: HANG + hand.h, v: 0, spin: 0 };
  tone(620, 0.08, { type: 'triangle', to: 380, gain: 0.07 });
}
const shelfY = (u, y) => { const a = sway.lean * Math.PI / 180; return PIVOT.y + u * Math.sin(a) - (THICK + y) * Math.cos(a); };
function touchdown() {
  const it = { ...hand, u: drop.u, y: drop.y, show: drop.y, at: drop.u, age: 0 };
  items.push(it); sway.speed += knock(it); last = it; drop = null; phase = 'settle'; clock = 0;
  noise(0.12 + it.kg * 0.015, { freq: 1500 - it.kg * 130, gain: 0.12 + it.kg * 0.03 }); tone(230 - it.kg * 17, 0.2, { to: 50, gain: 0.05 + it.kg * 0.02 });
  if (it.trick) { tone(700, 0.12, { delay: 0.16, type: 'triangle' }); tone(990, 0.2, { delay: 0.28, type: 'triangle' }); }
  app.status(`${it.name}: ${it.kg} kg${it.trick ? '!' : ''}`);
}
function tick(dt) {
  carry += dt; age += dt;
  const fell = phase === 'fall';
  for (; carry >= DT; carry -= DT) {
    const target = torque(items) * looseness(held);
    if (!fell) step(sway, target); else { sway.speed += Math.sign(sway.lean) * 60 * DT; sway.lean = Math.max(-34, Math.min(34, sway.lean + sway.speed * DT)); }
  }
  for (const it of items) { it.show = Math.max(it.y, it.show - 420 * dt); it.at += (it.u - it.at) * Math.min(1, dt * 9); it.age += dt; }
  if (phase === 'drop') {
    drop.v += GRAVITY * dt; drop.top += drop.v * dt;
    drop.x += (PIVOT.x + drop.u * Math.cos(sway.lean * Math.PI / 180) - drop.x) * Math.min(1, dt * 14);
    if (drop.top >= shelfY(drop.u, drop.y)) touchdown();
  } else if (phase === 'settle') {
    clock += dt;
    if (clock > 1.05) { if (items.length > KEEP) lift(); else { held++; take(report()); } }
  } else if (phase === 'lift') {
    clock += dt; leaving.top -= 900 * dt * Math.min(1, clock * 4);
    if (clock > 1.05) { leaving = null; held++; take(report()); }
  } else if (fell) { clock += dt; slide(dt); if (clock > 1.9) { draw(); end(); return false; } }
  if (phase !== 'fall' && phase !== 'over' && Math.abs(sway.lean) > LIMIT) topple();
  draw();
}
function lift() {
  phase = 'lift'; clock = 0;
  const it = items.shift(); leaving = { ...it, x: PIVOT.x + it.u * Math.cos(sway.lean * Math.PI / 180), top: shelfY(it.u, it.show) - it.h };
  restack(items); tone(300, 0.3, { to: 640, type: 'triangle', gain: 0.07 });
}
function report() {
  const d = Math.round(Math.abs(sway.lean)), loose = held % 8 === 0 && held <= 64;
  if (loose) tone(180, 0.25, { type: 'square', to: 120, gain: 0.03 });
  return `${last.name}, ${last.kg} kilos. Shelf ${d ? `leans ${sway.lean > 0 ? 'right' : 'left'} ${d} degrees` : 'is level'}. ${held} held.${loose ? ' The pivot is looser now.' : ''}`;
}
function topple() {
  phase = 'fall'; clock = 0; leaving = null;
  const dir = Math.sign(sway.lean); sway.speed = dir * 40;
  for (const it of items) Object.assign(it, { v: 0, off: null });
  drop = null;
  app.status('Over it goes!'); noise(0.5, { freq: 500, gain: 0.3 }); [0.45, 0.7, 0.85, 1.1].forEach((d, i) => tone([190, 330, 140, 420][i], 0.22, { delay: d, to: 60, gain: 0.16, type: 'triangle' }));
}
function slide(dt) {
  const dir = Math.sign(sway.lean), a = sway.lean * Math.PI / 180;
  for (const it of items) {
    if (it.off) { it.off.vy += GRAVITY * dt; it.off.x += it.off.vx * dt; it.off.y += it.off.vy * dt; it.off.a += dir * 3.4 * dt; continue; }
    it.v += dir * 1150 * dt; it.u = it.at += it.v * dt;
    if (Math.abs(it.u) > REACH + 6) it.off = { x: PIVOT.x + it.u * Math.cos(a), y: shelfY(it.u, it.show), vx: it.v * 0.8, vy: 60, a };
  }
}
function end() {
  phase = 'over'; stop = null;
  const worst = last ? `${last.name}, ${last.kg} kg` : '';
  app.finish({
    score: held, headline: `You held ${held} object${held === 1 ? '' : 's'}`,
    detail: `Last one down: ${worst}. ${held < 8 ? 'Try the middle of the shelf when you are not sure.' : held < 25 ? 'A steady hand.' : 'Barely believable.'}`,
    share: `I held ${held} object${held === 1 ? '' : 's'}.\nWhat tipped it: ${last.name.toLowerCase()} (${last.kg} kg)`, onReplay: start,
  });
}
function draw() {
  ctx.drawImage(back, 0, 0, SIZE, SIZE);
  needle(ctx, sway.lean); shelf(ctx, plank, sway.lean);
  const mark = phase !== 'fall' && phase !== 'lift' && items.length >= KEEP ? items[0] : null;
  ctx.save(); onShelf(ctx, sway.lean);
  for (const it of items) if (!it.off) { ctx.save(); ctx.translate(it.at, -it.show); if (it.show < 1) contact(ctx, it.w); drawItem(ctx, it); ctx.restore(); }
  if (phase === 'aim') { const s = spot(); ghost(ctx, s, fits(s)); }
  for (const it of items) if (!it.off) { ctx.save(); ctx.translate(it.at, -it.show); tag(ctx, -it.h * 0.45, it.kg, it === mark, 1 + 0.6 * Math.max(0, 1 - it.age * 4)); ctx.restore(); }
  ctx.restore();
  for (const it of items) if (it.off) { ctx.save(); ctx.translate(it.off.x, it.off.y); ctx.rotate(it.off.a); drawItem(ctx, it); ctx.restore(); }
  if (leaving) { hook(ctx, leaving.x, leaving.top); ctx.save(); ctx.translate(leaving.x, leaving.top + leaving.h); drawItem(ctx, leaving); ctx.restore(); }
  if (phase === 'aim' || phase === 'drop') hook(ctx, handX, HANG);
  if (phase === 'aim') { ctx.save(); ctx.translate(handX, HANG + hand.h); drawItem(ctx, hand); ctx.restore(); }
  if (phase === 'drop') { ctx.save(); ctx.translate(drop.x, drop.top); drawItem(ctx, hand); ctx.restore(); }
  if (last) plate(ctx, `${last.name}, ${last.kg} kg`);
}
canvas.onpointerdown = (e) => { if (!e.isPrimary || e.button) return; canvas.setPointerCapture(e.pointerId); down = true; early = false; pressX = point(e).x; if (phase === 'aim') move(pressX); };
canvas.onpointermove = (e) => { if (!e.isPrimary) return; pressX = point(e).x; if (phase === 'aim' && (down || e.pointerType === 'mouse')) move(pressX); };
// Lifting just as a new object appears was meant for the last one, so it does not drop.
canvas.onpointerup = (e) => { if (!down || !e.isPrimary) return; down = false; if (!early || age > 0.3) release(); };
canvas.onpointercancel = () => { down = false; };
// Keys work without focusing the board, but never behind a dialog, with a browser shortcut, or instead of a focused button.
const busy = (e) => document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey;
const onButton = (e) => e.target.closest?.('button,a,input,textarea');
document.addEventListener('keydown', (e) => {
  if (busy(e)) return;
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d) { e.preventDefault(); if (phase === 'aim') move(handX + d * (e.shiftKey ? 5 : 20)); }
  else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !onButton(e)) { e.preventDefault(); release(); }
});
start();
new ResizeObserver(draw).observe(canvas);
