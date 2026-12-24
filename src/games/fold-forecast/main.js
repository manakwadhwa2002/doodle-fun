import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { layer } from '../../shared/art.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { N, SHEETS, restore, foldText, makeSheet, foldLayers, split, flip, flat, score, cellOf, centre } from './logic.js';
import { PAD, U, desk, sheet, flap, creases, unit, mini, tool, pencil, verdict, chad } from './art.js';

const app = mount({ slug: 'fold-forecast', how: [
  'Watch the sheet get folded and punched, then tap every square that will have a hole.',
  'The punch goes through every layer under it.',
  'Watch again as often as you like. Small pictures show each step.',
  'Keys: arrows move, Space marks a square, Enter opens the sheet.',
  'A sheet is worth 100 points. Each extra mark cancels a correct one.',
] });
const { canvas, ctx, point } = board(app.stage, 720, 720, 'Sheet of paper, 6 by 6 squares. Arrow keys move, Space marks a square, Enter opens the sheet.');
const strip = el('div'), again = el('button', { className: 'quiet', textContent: 'Watch again' }), open = el('button', { textContent: 'Open the sheet' }), next = el('button', { hidden: true });
strip.style.cssText = `display:flex;gap:7px;height:48px;justify-content:center${innerWidth < 640 ? ';flex-basis:100%' : ''}`; strip.setAttribute('role', 'img');
app.controls.append(strip, again, open, next);
for (const x of [again, open, next]) x.style.paddingInline = '13px';
const table = desk();

let i, played, s, state, marks, cursor, keys, stop, scene, dust, result, lines;
const pause = 0.22;

const points = () => played.map((m, k) => score(makeSheet(app.seed, k).holes, m).points);
function start() {
  played = restore(app.kept()); i = Math.min(played.length, SHEETS - 1); load();
  if (played.length === SHEETS) { stop(); marks = played[i]; strip.style.visibility = ''; settle(); draw(); }
}
function load() {
  s = makeSheet(app.seed, i); marks = []; cursor = 14; keys = false; result = null; dust = []; lines = creases(s.folds);
  const steps = s.folds.map((_, k) => [s.folds.slice(0, k + 1), null]); steps.push([s.folds, s.punch]);
  strip.replaceChildren(...steps.map(([f, p]) => { const c = el('canvas'); c.style.cssText = 'width:48px;height:48px;border-radius:7px;box-shadow:0 0 0 2px #a0703f'; mini(c, f, p); return c; }));
  strip.setAttribute('aria-label', spoken()); strip.style.visibility = 'hidden';
  next.hidden = true; again.hidden = open.hidden = false; watch(true);
}
const spoken = () => { const c = cellOf(s.punch); return `${s.folds.map(foldText).join('. ')}. Punch at column ${c % N + 1}, row ${Math.floor(c / N) + 1}.`; };
function setState(v) {
  state = v; const m = v === 'mark', at = document.activeElement; if (!m && (at === again || at === open)) canvas.focus({ preventScroll: true });
  again.disabled = !m; open.disabled = !m || !marks.length;
}
function run(step) { stop?.(); stop = animate(step); }
// Plays the folds; a tap skips to the end.
function watch(first) {
  setState('watch'); app.status(`Sheet ${i + 1} of ${SHEETS}: watch the folds`);
  const calm = reducedMotion(), len = calm ? 1 : 0.85, total = s.folds.length * (len + pause) + 1.9; let heard = 0, punched = false;
  run((dt, t) => { // waits while the how-to is open
    if (first) { first = false; app.announce(`Sheet ${i + 1} of ${SHEETS}. ${spoken()}`); }
    const k = Math.floor(t / (len + pause)), q = (t - k * (len + pause)) / len;
    if (k < s.folds.length) {
      if (k >= heard) { heard++; noise(0.45, { freq: 3400, gain: 0.07 }); }
      scene = { folds: s.folds.slice(0, k), fold: s.folds[k], angle: calm ? (q > 0.4 ? Math.PI : 0) : ease(q) * Math.PI };
    } else {
      const p = t - s.folds.length * (len + pause);
      if (p > 0.42 && !punched) { punched = true; noise(0.09, { freq: 900, gain: 0.4 }); tone(140, 0.12, { to: 60, gain: 0.25 }); }
      scene = { folds: s.folds, punched, tool: calm ? null : p < 0.42 ? 260 * (1 - (p / 0.42) ** 3) : p < 0.52 ? 0 : (p - 0.52) * 900 };
    }
    draw();
    if (t >= total) { ready(); return false; }
  });
}
const ease = (q) => { const t = Math.max(0, Math.min(1, q)); return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; };
function ready() {
  stop?.(); setState('mark'); strip.style.visibility = ''; scene = { folds: [], slide: 1 }; tellMarks();
  if (reducedMotion()) { scene.slide = 0; draw(); } else run((dt, t) => { scene.slide = Math.max(0, 1 - t / 0.3) ** 2; draw(); return t < 0.3; });
}
function tellMarks() { app.status(`Sheet ${i + 1} of ${SHEETS}: ${marks.length ? `${marks.length} marked` : 'mark the holes'}`); }
function toggle(c) {
  if (state !== 'mark') return;
  const had = marks.includes(c); marks = had ? marks.filter((x) => x !== c) : [...marks, c]; cursor = c;
  noise(0.12, { freq: had ? 1400 : 2400, gain: 0.09 }); open.disabled = !marks.length; tellMarks(); where(); draw();
}
function where() { app.announce(`Column ${cursor % N + 1}, row ${Math.floor(cursor / N) + 1}${marks.includes(cursor) ? ', marked' : ''}`); }
function reveal() {
  if (state !== 'mark' || !marks.length) return;
  played.push(marks); app.keep(played); setState('open'); app.status(`Sheet ${i + 1} of ${SHEETS}: opening`);
  const calm = reducedMotion(), len = calm ? 0.6 : 0.8, order = s.folds.slice().reverse(); let heard = 0;
  run((dt, t) => {
    const u = t - 0.35, k = Math.max(0, Math.floor(u / (len + 0.1)));
    if (k >= order.length) { judge(); return false; }
    if (u > 0 && k >= heard) { heard++; noise(0.4, { freq: 2600, gain: 0.08 }); }
    const at = order.length - 1 - k, q = Math.max(0, (u - k * (len + 0.1)) / len);
    scene = { folds: s.folds.slice(0, at), fold: s.folds[at], angle: calm ? (q > 0.5 ? 0 : Math.PI) : (1 - ease(q)) * Math.PI, punched: true, creased: true }; draw();
  });
}
// The opened sheet with its verdict.
function settle() {
  result = score(s.holes, marks); state = 'done'; scene = { folds: [], punched: true, creased: true };
  const text = `${result.right} found, ${result.missed} missed, ${result.extra} extra: ${result.points} points`;
  app.status(text); app.announce(text);
  again.hidden = open.hidden = true; next.hidden = false; next.textContent = i + 1 < SHEETS ? 'Next sheet' : 'See your score'; next.focus({ preventScroll: true });
}
function judge() {
  settle(); const perfect = result.points === 100; if (perfect) chime(); else tone(300, 0.2, { to: 220, type: 'triangle' });
  if (perfect && !reducedMotion()) {
    dust = s.holes.map((h, k) => { const c = centre(h); return { x: PAD + c.x * U, y: PAD + c.y * U, k, back: k % 2 }; });
    run((dt, t) => { for (const d of dust) { const a = Math.max(0, t - d.k * 0.07); d.a = a; d.px = d.x + Math.sin(a * 5 + d.k) * 34; d.py = d.y - Math.sin(Math.min(1, a * 2.4) * Math.PI) * 70 + a * a * 420; } if (t > 1.9) dust = []; draw(); return dust.length > 0; });
  } else draw();
}
next.onclick = () => {
  if (++i < SHEETS) { load(); canvas.focus({ preventScroll: true }); return; }
  stop?.(); const results = points(), total = results.reduce((a, b) => a + b, 0), bars = results.map((p) => (p === 100 ? '🟩' : p >= 50 ? '🟨' : '🟥')).join('');
  app.finish({ score: total, headline: `${total} out of ${SHEETS * 100}`, detail: `Sheet by sheet: ${results.join(', ')}`, share: `${bars} ${total}/${SHEETS * 100}`, onReplay: start });
};
again.onclick = () => { if (state === 'mark') { watch(); canvas.focus({ preventScroll: true }); } };
open.onclick = reveal;

// The resting layers are cached; only the moving flap is redrawn each frame.
let cache = { key: '' };
function still(layers, opts, key) {
  key = `${key}|${canvas.width}`;
  if (cache.key !== key) cache = { key, img: layer(canvas.width, canvas.height, (c) => { c.scale(canvas.width / 720, canvas.height / 720); c.drawImage(table, 0, 0, 720, 720); unit(c); sheet(c, layers, opts); }) };
  ctx.drawImage(cache.img, 0, 0, 720, 720);
}
function draw() {
  if (!scene) return;
  const { folds, fold, angle, punched, creased, slide } = scene, opts = { holes: punched ? s.holes : [], marks: creased ? lines : [] };
  let layers = folds.length ? foldLayers(folds) : flat(), lift = null;
  if (fold && angle > 0.01) { const p = split(layers, fold); if (angle > 3.13) layers = [...p.stay, ...flip(p.lift, fold)]; else { layers = p.stay; lift = p.lift; } }
  const key = `${app.seed}${i}|${folds.length}|${fold ? (angle <= 0.01 ? 'a' : lift ? 'b' : 'c') : ''}|${!!punched}${!!creased}`;
  if (slide) { ctx.drawImage(table, 0, 0, 720, 720); ctx.save(); ctx.translate(0, slide * 740); unit(ctx); sheet(ctx, layers, opts); ctx.restore(); return; }
  still(layers, opts, key);
  ctx.save(); unit(ctx);
  if (lift) flap(ctx, lift, fold, angle, opts);
  if (state === 'mark' || state === 'done') marks.forEach((c) => pencil(ctx, c));
  if (state === 'done') { s.holes.filter((h) => !marks.includes(h)).forEach((h) => pencil(ctx, h, true)); marks.forEach((c) => verdict(ctx, c, s.holes.includes(c))); }
  if (state === 'mark' && keys) { const x = cursor % N, y = Math.floor(cursor / N); for (const [col, w] of [['#fff', 0.1], ['#8a2f16', 0.05]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.strokeRect(x + 0.06, y + 0.06, 0.88, 0.88); } }
  ctx.restore();
  if (scene.tool != null && scene.tool < 900) tool(ctx, PAD + s.punch.x * U, PAD + s.punch.y * U, scene.tool);
  for (const d of dust) if (d.py < 780) chad(ctx, d.px, d.py, Math.cos(d.a * 7 + d.k), d.a * 2 + d.k, d.back);
}
canvas.onclick = (e) => {
  if (state === 'watch') { ready(); return; }
  if (state !== 'mark') return;
  const p = point(e), x = Math.floor((p.x - PAD) / U), y = Math.floor((p.y - PAD) / U); keys = false;
  if (x >= 0 && y >= 0 && x < N && y < N) toggle(y * N + x);
};
// Works wherever the focus is; a focused button keeps Enter and Space for itself.
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('button,a')) return;
  const x = cursor % N, y = Math.floor(cursor / N), go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!go && e.key !== ' ' && e.key !== 'Enter') return;
  if (state === 'watch' || state === 'mark') e.preventDefault();
  if (state === 'watch') { if (!e.repeat && !go) ready(); return; }
  if (state !== 'mark') return;
  keys = true;
  if (go) { cursor = Math.max(0, Math.min(N - 1, y + go[1])) * N + Math.max(0, Math.min(N - 1, x + go[0])); where(); draw(); } else if (e.repeat) return; else if (e.key === ' ') toggle(cursor); else reveal();
});
start();
new ResizeObserver(draw).observe(canvas);
