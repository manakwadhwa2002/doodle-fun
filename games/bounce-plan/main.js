import { mount, board, animate, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { SIZE, BALL, TABLES, TRIES, DT, MAX_SCORE, makeTable, replay, roll, aimAt, direction, points } from './logic.js';
import { tableLayer, bellSprite, bellShadow, bell, ball, trail } from './art.js';

const app = mount({ slug: 'bounce-plan', how: [
  'Ring every bell with one shot of the steel ball.',
  'Drag to aim, then press Shoot. The ball bounces off rails and blocks.',
  'There are three tables, with three tries each. Your best try counts.',
  'Keyboard: left and right arrows aim, Shift for fine steps, Enter shoots.',
  'Score: 10 a bell, plus 10 for each try left once you ring them all.',
] });
const { canvas, ctx, point } = board(app.stage, SIZE, SIZE, 'Ball table. Drag to aim, or use the left and right arrow keys. Enter shoots.');
const button = (text, label, quiet) => { const b = el('button', { textContent: text, className: quiet ? 'quiet' : '' }); if (label) b.setAttribute('aria-label', label); return b; };
const left = button('◀', 'Turn the aim a little to the left', true), go = button('Shoot'), right = button('▶', 'Turn the aim a little to the right', true);
app.controls.append(left, go, right);
const sprite = bellSprite(), names = ['no bells', '1 bell'];
const bells = (n) => names[n] || `${n} bells`;

let i, shots, results, table, back, state, aim, tryNo, best, shot, last, at, rate, stop, dragging = false, held = null, settledAt = 0, telling = null;

function start() {
  stop?.(); const saved = replay(app.seed, app.kept()) || [];
  shots = saved.map((s) => s.aims); results = saved.filter((s) => s.done).map((s) => s.best); i = results.length;
  if (i < TABLES) load(saved[i]); else { i--; load(); shot = roll(table, shots[i].at(-1), true); at = endOf(shot); best = results[i]; finishTable(); }
}
// Every shot is saved as it is taken. `saved` is a table left half way.
function load(saved) {
  table = makeTable(app.seed, i); back = tableLayer(table);
  aim = 2700; tryNo = 1; best = { score: -1, rung: 0, all: table.bells.length }; last = null;
  if (saved) { best = saved.best; tryNo = saved.aims.length + 1; aim = saved.aims.at(-1); last = roll(table, aim, true); }
  ready(); say(saved ? `Best: ${best.rung} of ${best.all}.` : '');
  app.announce(`Table ${i + 1} of ${TABLES}, try ${tryNo} of ${TRIES}. ${bells(table.bells.length)} to ring. ${aimText()}`);

}
function say(text = '') { app.status(`Table ${i + 1}, try ${tryNo} of ${TRIES}. ${text || `Ring ${bells(table.bells.length)}.`}`); }
function ready() { state = 'aim'; shot = null; go.textContent = 'Shoot'; left.hidden = right.hidden = false; draw(); }

function draw(now = 0) {
  ctx.drawImage(back, 0, 0, SIZE, SIZE);
  const f = Math.floor(at), rolling = state === 'roll', shown = state === 'over' ? null : last;
  for (const b of table.bells) bellShadow(ctx, b);
  if (shown) trail(ctx, shown.path, shown.path.length, 'rgba(255,235,220,.26)', 3);
  if (state === 'over' && best.rung < table.bells.length) { const a = roll(table, table.answer, true); trail(ctx, a.path, a.rung.at(-1).n, 'rgba(20,0,6,.5)', 8); trail(ctx, a.path, a.rung.at(-1).n, '#ffe9a6', 4, [13, 12]); }
  if (rolling) trail(ctx, shot.path, f + 1, 'rgba(255,240,225,.34)', 4);
  let p = table.start;
  if (rolling || state === 'over') { const a = shot.path[f], b = shot.path[Math.min(f + 1, shot.path.length - 1)], k = at - f; p = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
  if (state === 'aim') guide();
  ball(ctx, p.x, p.y);
  table.bells.forEach((b, n) => { const hit = shot?.rung.find((r) => r.i === n), age = hit && at >= hit.n ? (state === 'over' ? 9 : (at - hit.n) * DT) : null; bell(ctx, sprite, b, age); });
}
function guide() {
  const d = direction(aim), s = table.start;
  for (const [c, w] of [['rgba(20,0,6,.6)', 9], ['#fff1cf', 5]]) {
    ctx.save(); ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash([12, 15]);
    ctx.beginPath(); ctx.moveTo(s.x + d.x * (BALL + 14), s.y + d.y * (BALL + 14)); ctx.lineTo(s.x + d.x * 112, s.y + d.y * 112); ctx.stroke();
    ctx.setLineDash([]); ctx.translate(s.x + d.x * 134, s.y + d.y * 134); ctx.rotate(Math.atan2(d.y, d.x)); ctx.lineJoin = 'round'; ctx.lineWidth = w - 2;
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-10, -11); ctx.lineTo(-10, 11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
const aimText = () => { const d = ((aim + 2700) % 3600) / 10, off = d > 180 ? d - 360 : d, n = Math.abs(off).toFixed(1).replace('.0', ''); return off ? `Aim ${n} degrees ${off < 0 ? 'left' : 'right'} of straight up.` : 'Aim straight up.'; };
function turn(by) { if (state !== 'aim') return; aim = (aim + by + 3600) % 3600; draw(); clearTimeout(telling); telling = setTimeout(() => { if (state === 'aim') app.announce(aimText()); }, 250); }
const endOf = (s) => Math.min(s.path.length - 1, s.count === table.bells.length ? s.rung.at(-1).n + 130 : Infinity);

function shoot() {
  (shots[i] ??= []).push(aim); app.keep(shots);
  state = 'roll'; shot = roll(table, aim, true); at = 0; rate = 1; dragging = false; release();
  go.textContent = 'Speed up'; left.hidden = right.hidden = true;
  noise(0.08, { freq: 900, gain: 0.3 });
  const end = endOf(shot);
  let rung = 0, hit = 0;
  stop = animate((dt) => {
    at = Math.min(end, at + dt / DT * rate);
    while (rung < shot.rung.length && shot.rung[rung].n <= at) { const f = [784, 988, 1175, 1319, 1568][rung++]; tone(f, 1.1, { gain: 0.13 }); tone(f * 2.76, 0.5, { gain: 0.04 }); say(`${rung} of ${table.bells.length} rung.`); }
    while (hit < shot.hits.length && shot.hits[hit].n <= at) { const h = shot.hits[hit++]; tone(h.kind === 'rail' ? 150 : 260, 0.07, { type: 'triangle', to: 90, gain: 0.05 + 0.16 * h.v / 1150 }); }
    draw();
    if (at >= end) { settle(); return false; }
  });
}
function settle() {
  settledAt = performance.now();
  const n = shot.count, all = table.bells.length, score = points(n, all, tryNo);
  if (score > best.score) best = { score, rung: n, all };
  if (n < all && tryNo < TRIES) {
    last = shot; tryNo++; ready();
    say(`Best: ${best.rung} of ${all}.`); app.announce(`You rang ${bells(n)}. Best so far: ${best.rung} of ${all}. Try ${tryNo} of ${TRIES}.`); return;
  }
  results.push(best); if (n === all) chime(); finishTable();
}
function finishTable() {
  state = 'over'; left.hidden = right.hidden = true; draw();
  const n = best.rung, all = best.all, msg = n === all ? `All ${all} bells: ${best.score} points.` : `Best: ${best.rung} of ${all}. The dashes ring them all.`;
  app.status(msg); app.announce(`${msg} ${best.score} points.`);
  go.textContent = i + 1 < TABLES ? 'Next table' : 'See your score'; go.focus({ preventScroll: true });
}
function next() {
  if (++i < TABLES) { load(); canvas.focus({ preventScroll: true }); return; }
  const total = results.reduce((s, r) => s + r.score, 0);
  app.finish({
    score: total, headline: `${total} out of ${MAX_SCORE}`,
    detail: el('ul', {}, ...results.map((r, n) => el('li', { textContent: `Table ${n + 1}: ${r.rung} of ${r.all} bells, ${r.score} points` }))),
    share: `${results.map((r) => '●'.repeat(r.rung) + '○'.repeat(r.all - r.rung)).join('  ')}\n${total}/${MAX_SCORE}`, onReplay: start,
  });
}
// A late tap on Speed up must not shoot again or skip the result.
go.onclick = () => { if (performance.now() - settledAt < 350) return; if (state === 'aim') shoot(); else if (state === 'roll') rate = 5; else next(); };

// Holding a turn button keeps turning. A click with no pointer (keyboard, screen reader) turns once.
function release() { clearTimeout(held); held = null; }
for (const [b, by] of [[left, -2], [right, 2]]) {
  const again = (wait) => { turn(by); held = setTimeout(() => again(45), wait); };
  b.onpointerdown = (e) => { if (e.button) return; release(); again(320); };
  b.onpointerup = b.onpointercancel = b.onpointerleave = release;
  b.onclick = (e) => { if (e.detail === 0) turn(by); };
  b.oncontextmenu = (e) => e.preventDefault();
}
const point2aim = (e) => { const p = point(e), dx = p.x - table.start.x, dy = p.y - table.start.y; if (Math.hypot(dx, dy) > 24) { aim = aimAt(dx, dy); draw(); } };
canvas.onpointerdown = (e) => { if (state !== 'aim' || !e.isPrimary || e.button) return; canvas.setPointerCapture(e.pointerId); dragging = true; point2aim(e); };
canvas.onpointermove = (e) => { if (dragging && e.isPrimary && state === 'aim') point2aim(e); };
canvas.onpointerup = canvas.onpointercancel = (e) => { if (e.isPrimary) dragging = false; };
// Keys work without focusing the board, but never behind a dialog, with a browser shortcut, or instead of a focused button.
const busy = (e) => document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey;
const onButton = (e) => e.target.closest?.('button,a,input,textarea');
document.addEventListener('keydown', (e) => {
  if (busy(e)) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turn((e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : 10)); }
  else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !onButton(e)) { e.preventDefault(); go.onclick(); }
});
start();
new ResizeObserver(() => { if (state !== 'roll') draw(); }).observe(canvas);
