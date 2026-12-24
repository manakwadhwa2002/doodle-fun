import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { layer, wood, vignette } from '../../shared/art.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { SIZE, ROUNDS, makeRound, share, score, clip, centroid, perfectCut } from './logic.js';
import { surface, slab, pinHead } from './art.js';

const app = mount({ slug: 'half-slice', how: [
  'Drag a line across the slab to cut it into two equal halves. Let go to slice.',
  'From the third slab, a brass pin holds the cut in place: you only choose the angle.',
  'Five slabs a day, 100 points each. You lose 4 points for every 1% you are off.',
  'Keyboard: arrow keys move and turn the line, Enter slices.',
] });
const { canvas, ctx, point, ...rest } = board(app.stage, SIZE, SIZE, 'Slab to cut. Drag a line across it, or use the arrow keys and Enter.');
const table = layer(SIZE, SIZE, (c) => { c.drawImage(wood(SIZE, SIZE, 3, '#5b7f86'), 0, 0); vignette(c, SIZE, SIZE); });
const next = el('button', { textContent: 'Next slab', hidden: true });
app.controls.append(next);

let i, results, round, tex, line, state, stop, drag = null;
const keys = { a: 0, d: 0 };

function load() {
  round = makeRound(app.seed, i); tex = surface(round.material, SIZE, i + 1);
  line = null; drag = null; state = 'aim'; next.hidden = true; keys.a = 0.4; keys.d = 0;
  app.status(`Slab ${i + 1} of ${ROUNDS}: ${round.pin ? 'cut through the pin' : 'cut it exactly in half'}`);
  app.announce(`Slab ${i + 1} of ${ROUNDS}. ${round.pin ? 'The cut turns around the pin.' : 'Cut it exactly in half.'}`);
  draw();
}
function start() {
  const k = app.kept(); results = Array.isArray(k) && k.length <= ROUNDS ? k : []; i = results.length;
  if (i < ROUNDS) load(); else { i = ROUNDS - 1; load(); state = 'cut'; line = perfectCut(round.pts, round.pin || centroid(round.pts)); draw(); next.textContent = 'See your score'; next.hidden = false; }
}
function extend([a, b]) {
  const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / L * 1200, uy = (b.y - a.y) / L * 1200;
  return [{ x: a.x - ux, y: a.y - uy }, { x: a.x + ux, y: a.y + uy }];
}
function stroke(l, style, width, dash = []) {
  const [a, b] = extend(l); ctx.save(); ctx.strokeStyle = style; ctx.lineWidth = width; ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore();
}
function draw(gap = 0) {
  ctx.drawImage(table, 0, 0, SIZE, SIZE);
  if (state === 'cut') {
    const [a, b] = line, L = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
    const halves = [[1, clip(round.pts, a, b)], [-1, clip(round.pts, b, a)]].sort((m, n) => m[0] * ny - n[0] * ny);
    for (const [s, p] of halves) if (p.length > 2) { ctx.save(); ctx.translate(nx * gap * s, ny * gap * s); slab(ctx, p, tex, round.material); ctx.restore(); }
    if (gap >= 24) {
      if (results.at(-1) < 96) stroke(perfectCut(round.pts, round.pin || centroid(round.pts)), '#fff', 4, [14, 12]);
      const left = share(round.pts, a, b);
      for (const [s, p] of halves) if (p.length > 2) label(centroid(p), nx * gap * s, ny * gap * s, `${(s > 0 ? left : 100 - left).toFixed(1)}%`);
    }
  } else {
    slab(ctx, round.pts, tex, round.material);
    if (line) { stroke(line, 'rgba(0,0,0,.55)', 9); stroke(line, '#fff6d8', 4); }
  }
  if (round.pin) pinHead(ctx, round.pin);
}
function label(c, dx, dy, text) {
  const x = Math.min(630, Math.max(90, c.x + dx)), y = Math.min(680, Math.max(40, c.y + dy));
  ctx.save(); ctx.font = '800 40px ui-rounded,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 34; ctx.fillStyle = 'rgba(22,15,8,.86)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 31, w, 62, 16); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(text, x, y + 2); ctx.restore();
}
function slice() {
  if (state !== 'aim' || !line) return;
  const pct = share(round.pts, ...line);
  if (pct < 1 || pct > 99) { app.status('That missed the slab. Try again.'); line = null; draw(); return; }
  state = 'cut'; drag = null; const pts = score(pct); results.push(pts); app.keep(results);
  noise(0.22, { freq: 2600 }); tone(180, 0.18, { to: 70, gain: 0.2, delay: 0.05 });
  const small = Math.min(pct, 100 - pct), msg = `${small.toFixed(1)}% and ${(100 - small).toFixed(1)}%: ${pts} points`;
  app.status(msg); app.announce(msg);
  const done = () => { draw(24); if (pts >= 96) chime(); next.textContent = i + 1 < ROUNDS ? 'Next slab' : 'See your score'; next.hidden = false; next.focus({ preventScroll: true }); };
  stop?.();
  if (reducedMotion()) done(); else stop = animate((dt, t) => { const k = Math.min(1, t / 0.45); if (k === 1) { done(); return false; } draw(23.9 * (1 - (1 - k) ** 3)); });
}
next.onclick = () => {
  if (++i < ROUNDS) { load(); canvas.focus({ preventScroll: true }); return; }
  const total = results.reduce((a, b) => a + b, 0), bars = results.map((s) => (s >= 96 ? '🟩' : s >= 80 ? '🟨' : '🟥')).join('');
  app.finish({ score: total, headline: `${total} out of ${ROUNDS * 100}`, detail: `Slab by slab: ${results.join(', ')}`, share: `${bars} ${total}/${ROUNDS * 100}`, onReplay: start });
};
canvas.onpointerdown = (e) => { if (state !== 'aim' || !e.isPrimary || e.button) return; canvas.setPointerCapture(e.pointerId); drag = point(e); };
canvas.onpointermove = (e) => {
  if (!drag || !e.isPrimary || state !== 'aim') return;
  const p = point(e), from = round.pin || drag;
  if (Math.hypot(p.x - drag.x, p.y - drag.y) > 12 && Math.hypot(p.x - from.x, p.y - from.y) > 12) { line = [from, p]; draw(); }
};
canvas.onpointerup = (e) => { if (!drag || !e.isPrimary) return; drag = null; slice(); };
canvas.onpointercancel = () => { drag = null; if (state === 'aim') { line = null; draw(); } };
canvas.onkeydown = (e) => {
  if (state !== 'aim') return;
  const step = e.shiftKey ? 0.2 : 1, k = e.key;
  if (k === 'Enter' || k === ' ') { e.preventDefault(); if (!e.repeat) slice(); return; }
  if (k === 'ArrowLeft') keys.a -= 0.02 * step; else if (k === 'ArrowRight') keys.a += 0.02 * step;
  else if (k === 'ArrowUp') keys.d -= 5 * step; else if (k === 'ArrowDown') keys.d += 5 * step; else return;
  e.preventDefault();
  const c = round.pin || { x: SIZE / 2 - Math.sin(keys.a) * keys.d, y: SIZE / 2 + Math.cos(keys.a) * keys.d };
  line = [c, { x: c.x + Math.cos(keys.a) * 100, y: c.y + Math.sin(keys.a) * 100 }]; draw();
  app.announce(`Angle ${Math.round(keys.a * 180 / Math.PI)} degrees${round.pin ? '' : `, moved ${Math.round(keys.d)}`}`);
};
start();
new ResizeObserver(() => draw(state === 'cut' ? 24 : 0)).observe(canvas);
