import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { SIZE, WIRES, PENALTY, KEY_SPEED, makeWire, makeRing, hold as takeHold, advance, finished, progress, total, seconds } from './logic.js';
import { panel, rod, lamps, ringAngle, ringShadow, ringBack, ringFront, handle, holdAngle, sparks, flash, note, contactPoint } from './art.js';

const app = mount({ slug: 'copper-nerve', how: [
  'Guide the ring along the copper wire to the far end.',
  'Drag the red handle, or steer with the arrow keys (Shift goes slower).',
  'Do not let the ring touch the wire.',
  'There are three wires. The ring gets smaller each time.',
  'Score: your total time, plus 1 second a touch. Lower is better.',
] });
const { canvas, ctx, point } = board(app.stage, SIZE, SIZE, 'Copper wire and ring. Drag the handle, or steer with the arrow keys.');
const next = el('button', { textContent: 'Next wire', hidden: true });
app.controls.append(next);
const calm = reducedMotion(), held = new Set(), ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
let seed, i, runs, wire, ring, state, back, copper, clock, touches, target, grab, bits, hurt, hold, quarter, stop;

function start() { seed = `${Date.now()}`; i = 0; runs = []; load(); }
function load() {
  wire = makeWire(seed, i); ring = makeRing(wire); back = panel(wire); copper = rod(wire);
  state = 'ready'; clock = touches = hurt = quarter = 0; target = grab = null; bits = []; held.clear(); next.hidden = true; hold = holdAngle(ringAngle(ring, wire));
  app.status(`Wire ${i + 1} of ${WIRES}. Hold the red handle.`);
  app.announce(`Wire ${i + 1} of ${WIRES}. ${i ? 'It is longer, and the ring is smaller. ' : ''}The clock starts when the ring moves.`);
  stop?.(); stop = animate(tick);
}
function tick(dt) {
  let speed, aim = target;
  if (ARROWS.some((k) => held.has(k)) && state !== 'done') {
    const dx = held.has('ArrowRight') - held.has('ArrowLeft'), dy = held.has('ArrowDown') - held.has('ArrowUp');
    aim = dx || dy ? { x: ring.x + dx * 50, y: ring.y + dy * 50 } : null; speed = KEY_SPEED * (held.has('Shift') ? 0.5 : 1);
  }
  if (aim && state !== 'done') {
    if (state === 'ready' && Math.hypot(aim.x - ring.x, aim.y - ring.y) > 3) { state = 'run'; app.announce('Clock started.'); }
    if (state === 'run') {
      const hit = advance(ring, wire, aim, dt, speed);
      if (hit) touch();
      const q = Math.floor(progress(ring, wire) * 4); if (q > quarter && q < 4) { quarter = q; app.announce(`${['', 'A quarter', 'Half', 'Three quarters'][q]} of the way.`); }
    }
  }
  if (state === 'run') { clock += dt; app.status(`Wire ${i + 1} of ${WIRES}. ${seconds(clock + touches * PENALTY)}, ${touches} touch${touches === 1 ? '' : 'es'}`); if (finished(ring, wire)) finish(); }
  hurt = Math.max(0, hurt - dt); hold += (holdAngle(ringAngle(ring, wire)) - hold) * Math.min(1, dt * 14);
  canvas.dataset.ring = `${ring.x.toFixed(1)} ${ring.y.toFixed(1)} ${ring.i}`; // read by the browser test
  bits = bits.filter((b) => { b.age += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.age < b.life; });
  draw();
}
function touch() {
  touches++; hurt = 0.7; navigator.vibrate?.(60);
  tone(115, 0.26, { type: 'sawtooth', gain: 0.13, to: 95 }); tone(233, 0.2, { type: 'square', gain: 0.04 }); noise(0.16, { freq: 4200, gain: 0.25 });
  const p = contactPoint(ring, wire);
  for (let k = 0; k < (calm ? 6 : 26); k++) { const a = Math.random() * 6.283, v = 90 + Math.random() * 380; bits.push({ ...p, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, age: 0, life: 0.25 + Math.random() * 0.45 }); }
  app.announce('Touch. One second added.');
}
function finish() {
  state = 'done'; target = grab = null; runs.push({ time: clock, touches });
  const msg = `Wire ${i + 1}: ${seconds(total([runs.at(-1)]))} with ${touches || 'no'} touch${touches === 1 ? '' : 'es'}`;
  app.status(msg); app.announce(msg); chime(touches === 0);
  next.textContent = i + 1 < WIRES ? 'Next wire' : 'See your time'; next.hidden = false; next.focus({ preventScroll: true });
}
next.onclick = () => {
  if (++i < WIRES) { load(); canvas.focus({ preventScroll: true }); return; }
  stop(); const score = total(runs), all = runs.reduce((s, r) => s + r.touches, 0);
  app.finish({
    score, headline: `${score.toFixed(1)} seconds`, lowerIsBetter: true, format: seconds,
    detail: el('ul', {}, ...runs.map((r, n) => el('li', { textContent: `Wire ${n + 1}: ${seconds(r.time)}${r.touches ? ` + ${r.touches} s for touches` : ', no touches'}` }))),
    share: `${seconds(score)} with ${all || 'no'} touch${all === 1 ? '' : 'es'}.\nSteady hands wanted.`, onReplay: start,
  });
};
function draw() {
  const shake = hurt > 0.45 && !calm ? (hurt - 0.45) * 22 : 0, angle = ringAngle(ring, wire), R = wire.ring;
  ctx.save(); if (shake) ctx.translate(Math.sin(hurt * 90) * shake, Math.cos(hurt * 70) * shake * 0.6);
  ctx.drawImage(back, 0, 0, SIZE, SIZE);
  lamps(ctx, state === 'done' ? i + 1 : i, hurt > 0 ? 'touch' : 'on');
  ringShadow(ctx, ring, angle, R); ringBack(ctx, ring, angle, R);
  ctx.drawImage(copper, 0, 0, SIZE, SIZE);
  ringFront(ctx, ring, angle, R); handle(ctx, ring, angle, R, grab, hold);
  if (hurt > 0.45) { const p = contactPoint(ring, wire); flash(ctx, p.x, p.y, (hurt - 0.45) * 4); }
  sparks(ctx, bits);
  if (hurt > 0) note(ctx, Math.max(70, Math.min(650, ring.x)), Math.max(110, ring.y - R - 34 - (0.7 - hurt) * 40), '+1 s', hurt / 0.7);
  ctx.restore();
}
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button || state === 'done') return;
  const p = point(e), got = takeHold(ring, p, e.pointerType === 'touch');
  if (!got) { if (state === 'ready') app.status('Hold the red handle, below the ring.'); return; }
  canvas.setPointerCapture(e.pointerId); held.clear(); grab = got;
};
canvas.onpointermove = (e) => { if (!grab || !e.isPrimary) return; const p = point(e); target = { x: p.x + grab.x, y: p.y + grab.y }; };
canvas.onpointerup = canvas.onpointercancel = (e) => { if (e.isPrimary) { grab = null; target = null; } };
// Keys work without focusing the board, but never behind a dialog or with a browser shortcut.
const busy = (e) => document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey;
document.addEventListener('keydown', (e) => {
  if (busy(e) || state === 'done') return;
  if (ARROWS.includes(e.key)) { e.preventDefault(); target = grab = null; held.add(e.key); } else if (e.key === 'Shift') held.add(e.key);
});
document.addEventListener('keyup', (e) => held.delete(e.key));
window.addEventListener('blur', () => held.clear());
start();
new ResizeObserver(() => draw()).observe(canvas);
