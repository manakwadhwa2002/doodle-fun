import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { makeMachine, sideOf, score, restore, PRACTICE, describe, TEST, MUST_SEE, TRAY } from './logic.js';
import { machine, drawItem, eyes, lamp, mark, glare, cell, PORT, EXIT, CELL } from './art.js';

const app = mount({ slug: 'chute-sleuth', how: [
  'Guess left or right for each item: tap a button, swipe the item, or use the arrow keys.',
  'Watch where the items fall to work out the secret rule.',
  'A rule can combine two features: shape, material, size, string or holes.',
  'Tap an item in a tray to read what it is.',
  'Practice is free, then five test items score 10 each. Test early (T) for a bonus if all five are right.',
] });
app.stage.closest('.play').style.setProperty('--below', '285px');
const { canvas, ctx, point } = board(app.stage, 720, 720, 'Sorting machine with two trays. Press the left or right arrow key to guess.');
const bLeft = el('button', { textContent: '◀ Left' }), bRight = el('button', { textContent: 'Right ▶' }), bTest = el('button', { className: 'quiet' });
const what = el('p'), verdict = el('p', { hidden: true }), next = el('button', { hidden: true }), seen = el('ul', { className: 'sr' }), testRow = el('div', {}, bTest);
for (const p of [what, verdict]) p.style.cssText = 'flex-basis:100%;margin:0;text-align:center;text-wrap:balance';
if (innerWidth < 640) what.style.minHeight = '3em';
verdict.style.fontWeight = 600; testRow.style.cssText = 'flex-basis:100%;display:flex;justify-content:center';
seen.setAttribute('aria-label', 'Items sorted so far');
app.controls.append(what, verdict, bLeft, bRight, testRow, next); app.stage.append(seen);

let level, log, cur, m, back, phase, n, trays, marks, item, fly, face, stop, drag, prefix, peek;
const cap = (s) => s[0].toUpperCase() + s.slice(1), sides = ['Left', 'Right'];
const say = (text) => { clearTimeout(peek); what.textContent = text; };
const points = (d, l) => score(d.marks.filter(Boolean).length, PRACTICE[l] - d.seen);

function start() { log = restore(app.kept()); level = Math.max(0, log.length - 1); if (log[level]?.marks?.length === TEST && level < 2) level++; load(); }
// Rebuilds the machine from the log, so a reload carries on where it stopped.
function load() {
  cur = log[level] ||= { seen: 0, marks: null };
  m = makeMachine(app.seed, level); back = machine(level); trays = [[], []]; seen.replaceChildren(); m.practice.slice(0, cur.seen).forEach(file);
  marks = Array.from({ length: TEST }, (_, k) => cur.marks?.[k] ?? null); phase = cur.marks ? 'test' : 'practice'; n = cur.marks ? cur.marks.length : cur.seen;
  face = { x: 0, y: 0.5, lid: 0, want: { x: 0, y: 0.6, lid: 0 }, blink: 2 }; item = fly = null; prefix = '';
  verdict.hidden = next.hidden = true; bLeft.hidden = bRight.hidden = testRow.hidden = false;
  if (n === TEST && phase === 'test') finishMachine(); else serve();
}
function file(x) { const to = sideOf(m.rule, x); trays[to].push(x); seen.append(el('li', { textContent: `${sides[to]}: ${describe(x)}` })); }
function serve() {
  item = (phase === 'test' ? m.test : m.practice)[n]; fly = { kind: 'in', t: 0 };
  // Keeps its space while unavailable, so nothing moves under a finger.
  const early = phase === 'practice' && n >= MUST_SEE; if (!early && document.activeElement === bTest) canvas.focus({ preventScroll: true });
  bTest.style.visibility = early ? '' : 'hidden'; bTest.textContent = `Test me now (+${(m.practice.length - n) * 2})`;
  const step = `${phase === 'test' ? 'Test' : 'Practice'} ${n + 1} of ${phase === 'test' ? TEST : m.practice.length}`;
  app.status(`Machine ${level + 1} of 3 · ${step}`); say(cap(describe(item))); app.announce(`${prefix} ${step}: ${describe(item)}`);
  face.want = { x: 0, y: 0.75, lid: 0 }; run();
}
function guess(side) {
  if (!item || fly) return;
  const to = sideOf(m.rule, item), good = side === to;
  prefix = `${good ? 'Correct' : 'Wrong'}, it went ${to ? 'right' : 'left'}.`;
  if (phase === 'test') { marks[n] = good; cur.marks.push(good); } else if (++cur.seen === m.practice.length) cur.marks = [];
  app.keep(log);
  fly = { kind: 'out', t: 0, to, good, test: phase === 'test' };
  face.want = { x: to ? 1 : -1, y: 0.6, lid: good ? 0 : 0.55 };
  noise(0.12, { freq: 500, gain: 0.25 }); tone(good ? 520 : 200, 0.16, { to: good ? 700 : 140, delay: 0.12, type: 'triangle' });
  run();
}
function landed() {
  noise(0.08, { freq: 1500, gain: 0.18 });
  if (phase === 'practice') file(item);
  item = null; fly = null; n++;
  if (phase === 'practice' && n === m.practice.length) { phase = 'test'; n = 0; }
  else if (phase === 'test' && n === TEST) { finishMachine(); return; }
  serve();
}
function finishMachine() {
  const right = marks.filter(Boolean).length, pts = points(cur, level), bonus = pts - right * 10;
  phase = 'done'; verdict.textContent = m.rule.text; verdict.hidden = false; bLeft.hidden = bRight.hidden = testRow.hidden = true;
  next.textContent = level < 2 ? 'Next machine' : 'See your score'; next.hidden = false; next.focus({ preventScroll: true });
  const text = `${pts} points${bonus ? `, ${bonus} of them for testing early` : ''}`;
  app.status(`Machine ${level + 1} of 3 · ${right} of ${TEST} right`); say(text); app.announce(`${prefix} ${right} of ${TEST} right, ${text}. The rule was: ${m.rule.text}`);
  face.want = { x: 0, y: 0, lid: right === TEST ? 0 : right > 2 ? 0.2 : 0.5 }; if (right === TEST) chime(); run();
}
function early() { if (phase !== 'practice' || n < MUST_SEE || fly) return; cur.marks = []; app.keep(log); phase = 'test'; n = 0; prefix = 'Test started.'; canvas.focus({ preventScroll: true }); serve(); }
next.onclick = () => {
  if (++level < 3) { load(); canvas.focus({ preventScroll: true }); return; }
  stop?.(); stop = null; clearTimeout(timer);
  const right = log.map((d) => d.marks.filter(Boolean).length), total = log.reduce((a, d, l) => a + points(d, l), 0);
  const box = el('div', {}, ...log.map((_, l) => el('p', { textContent: `${l + 1}. ${makeMachine(app.seed, l).rule.text} You got ${right[l]} of ${TEST}.` })));
  app.finish({ score: total, headline: `${total} points`, detail: box, share: `${right.map((r) => '🟩'.repeat(r) + '🟥'.repeat(TEST - r)).join('\n')}\n${total} points`, onReplay: start });
};
bLeft.onclick = () => guess(0); bRight.onclick = () => guess(1); bTest.onclick = early;

// Runs only while something moves; blinks are scheduled so an idle page does no drawing.
let timer;
function run() {
  clearTimeout(timer);
  if (stop) return;
  const calm = reducedMotion();
  stop = animate((dt) => {
    const k = calm ? 1 : 1 - Math.exp(-dt * 14); for (const q of ['x', 'y', 'lid']) face[q] += (face.want[q] - face[q]) * k;
    if (face.blink < 0.2) face.blink += dt;
    if (fly) { fly.t += dt / (fly.kind === 'in' ? 0.32 : 0.62); if (calm) { fly.hold = (fly.hold || 0) + dt; fly.t = fly.kind === 'in' || fly.hold > 0.6 ? 1 : 0.2; } if (fly.t >= 1) { if (fly.kind === 'in') fly = null; else landed(); } }
    draw();
    const still = !fly && face.blink >= 0.2 && ['x', 'y', 'lid'].every((q) => Math.abs(face[q] - face.want[q]) < 0.01);
    if (still) { stop = null; if (!calm) timer = setTimeout(() => { face.blink = 0; run(); }, 2600); return false; }
  });
}
function draw() {
  if (!m) return;
  ctx.drawImage(back, 0, 0, 720, 720);
  trays.forEach((list, s) => list.forEach((x, i) => { const c = cell(s, i); drawItem(ctx, x, c.x, c.y, CELL / 300); }));
  if (item && (!fly || fly.kind === 'in' || fly.hold !== undefined)) {
    const t = fly?.kind === 'in' ? Math.min(1, fly.t) : 1, y = PORT.y - (1 - t * t) * 220 - (t > 0.8 && t < 1 ? Math.sin((t - 0.8) * 5 * Math.PI) * 8 : 0);
    ctx.save(); ctx.beginPath(); ctx.arc(PORT.x, PORT.y, PORT.r, 0, 7); ctx.clip(); drawItem(ctx, item, PORT.x + (drag ? drag.dx : 0), y, 0.68); ctx.restore();
  } else if (item) {
    const t = Math.min(1, fly.t), s = fly.to ? 1 : -1;
    if (t < 0.42) { const q = t / 0.42; ctx.save(); ctx.beginPath(); ctx.arc(PORT.x, PORT.y, PORT.r, 0, 7); ctx.clip(); drawItem(ctx, item, PORT.x + s * q * q * 230, PORT.y + q * 30, 0.68, s * q * 0.9); ctx.restore(); }
    else {
      const q = (t - 0.42) / 0.58, from = EXIT[fly.to], to = fly.test ? { x: from.x, y: 800 } : cell(fly.to, trays[fly.to].length);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 372, 720, 348); ctx.clip();
      drawItem(ctx, item, from.x + (to.x - from.x) * q, from.y - 40 + (to.y - from.y + 40) * q * q, CELL / 300, s * (1 - q) * 1.4); ctx.restore();
    }
  }
  glare(ctx);
  if (item && fly?.kind === 'out') mark(ctx, PORT.x, PORT.y, 44 * Math.min(1, fly.t * 5), fly.good);
  marks.forEach((v, i) => lamp(ctx, i, v));
  eyes(ctx, face.x, face.y, Math.max(face.lid, face.blink < 0.2 ? Math.sin(face.blink * 5 * Math.PI) : 0), level);
}
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button) return;
  const p = point(e);
  if (p.y > 400) {
    for (const s of [0, 1]) trays[s].slice(0, TRAY).forEach((x, i) => { const c = cell(s, i); if (Math.abs(p.x - c.x) < CELL / 2 && Math.abs(p.y - c.y) < 48) { const now = item && cap(describe(item)), text = `${sides[s]} tray: ${describe(x)}`; say(text); app.announce(text); if (now) peek = setTimeout(() => say(now), 4000); } });
  } else if (item && !fly) { canvas.setPointerCapture(e.pointerId); drag = { x: p.x, dx: 0 }; }
};
canvas.onpointermove = (e) => { if (drag && e.isPrimary) { drag.dx = Math.max(-90, Math.min(90, point(e).x - drag.x)); face.want.x = drag.dx / 90; run(); } };
canvas.onpointerup = (e) => { if (!drag || !e.isPrimary) return; const { dx } = drag; drag = null; if (Math.abs(dx) > 45) guess(dx > 0 ? 1 : 0); else { face.want.x = 0; run(); } };
canvas.onpointercancel = () => { drag = null; if (face) { face.want.x = 0; run(); } };
// Works wherever the focus is; a focused button keeps Enter and Space for itself.
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (!e.repeat) guess(e.key === 'ArrowRight' ? 1 : 0); }
  if (e.key === 't' || e.key === 'T') early();
});
start();
new ResizeObserver(draw).observe(canvas);
