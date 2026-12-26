import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { MATS, ID, POUR, MADE, ORDERS, GW, GH, HZ, RADIUS, WIPE, create, step, pour, wipe, filled, progress, rank } from './logic.js';
import { W, H, room, front, painter, ring, swatch } from './art.js';

const params = new URLSearchParams(location.search), practice = params.has('seed'), KEY = 'df:spill-theory'; // a fixed tank saves nothing
const app = mount({ slug: 'spill-theory', how: [
  'Pick a material, then hold and drag in the tank to pour it.',
  'Things react when they touch. Nobody has written down how.',
  'Work orders ask for something. The tank is yours either way.',
  'Empty and Clock off ask twice. Your notes are kept.',
  'Keys: arrows move, Space pours, comma and full stop change material.',
] });
document.head.append(el('style', { textContent: `.play{--below:min(400px,56svh)}#status{white-space:nowrap}#controls{display:block;margin:12px 0 10px}
#order{display:grid;grid-template-columns:minmax(0,1fr) 78px;gap:8px;margin-bottom:8px}#paper{min-height:92px;padding:7px 12px 9px;border-radius:10px;color:var(--card-ink);background:linear-gradient(165deg,#fffaf0,#ecdcbd);font-size:.92rem;line-height:1.28;display:flex;flex-direction:column}#paper b{font-size:1rem}
#paper i{font-style:normal;margin-top:auto;display:flex;align-items:center;gap:8px;font-weight:700;font-size:.82rem}#paper i u{flex:1;height:8px;border-radius:4px;background:#0002;overflow:hidden}#paper i u s{display:block;height:100%;width:0;background:linear-gradient(#5fae74,#2f7a48)}
#side{display:grid;gap:4px}#side button{padding:2px;font-size:.86rem}#shelf{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
#shelf button{min-width:0;min-height:50px;padding:3px 1px;flex-direction:column;gap:2px;font-size:.8rem;line-height:1.05;border-radius:10px;color:#fbf3df;background:#12302f;box-shadow:inset 0 0 0 1px #ffffff2e}#shelf canvas{width:34px;height:18px;border-radius:5px;box-shadow:0 0 0 1px #0006}
#shelf button[aria-pressed=true]{background:#f0c766;color:#2a1804;box-shadow:inset 0 0 0 2px #fff3cf}#shelf .tool{background:#3d2a1b}#note{position:absolute;left:8px;right:8px;top:8px;margin:auto;width:fit-content;max-width:calc(100% - 16px);padding:6px 12px;border-radius:10px;background:#fff6dcf2;color:#2a1c11;font-size:.86rem;line-height:1.25;pointer-events:none;opacity:0;transition:opacity .25s}#note.on{opacity:1}
@media(min-width:700px) and (min-height:501px){.play{max-width:min(720px,calc((100svh - 412px)/.75))}}
@media(max-width:380px){#status{min-height:1.5em!important}#paper{font-size:.82rem;padding:6px 9px 8px}#paper b{font-size:.88rem}#order{grid-template-columns:minmax(0,1fr) 68px;gap:6px}#shelf{gap:4px}#shelf button{min-height:44px;font-size:.72rem}#shelf canvas{height:14px}}
@media(max-height:480px){#order{margin-bottom:5px}#shelf{gap:4px}#shelf button{min-height:44px;font-size:.76rem}#shelf canvas{height:14px}}` }));
const view = board(app.stage, W, H, 'A glass tank. Drag to pour. Or use the arrow keys to move and hold Space to pour.'), { canvas, ctx, point } = view, calm = reducedMotion(), note = el('div', { id: 'note' }); app.stage.append(note);
const paper = el('div', { id: 'paper' }), line = el('span'), count = el('span'), bar = el('s'), title = el('b'), hint = el('button', { className: 'quiet', id: 'hint', textContent: 'Hint' }), skip = el('button', { className: 'quiet', id: 'skip', textContent: 'Skip' }); paper.append(title, line, el('i', {}, count, el('u', {}, bar)));
const shelf = el('div', { id: 'shelf' }); app.controls.append(el('div', { id: 'order' }, paper, el('div', { id: 'side' }, hint, skip)), shelf);
let s, paint, found, done, at, base, cur, tool, held, path, keys, over, clock, acc, moved, slow, told, news, closing, sure, hover, stop, lastSound, wait;
const open = () => document.querySelector('dialog[open]'), order = () => ORDERS[at];
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; return { found: (d.found || []).filter((k) => MADE.includes(ID[k])), done: (d.done || []).filter((k) => ORDERS.some((o) => o.id === k)) }; } catch { return { found: [], done: [] }; } };
const save = () => { if (!practice) try { localStorage.setItem(KEY, JSON.stringify({ found: [...found], done: [...done] })); } catch {} };
const byKey = (e) => { if (e.detail) return; canvas.focus({ preventScroll: true }); hover = true; app.announce(`${tool ? MATS[tool].name : 'Wipe'}. Hold Space in the tank.`); }; // so Space pours at once
const tools = POUR.map((k) => { const c = el('canvas', { width: 68, height: 36 }); swatch(c.getContext('2d'), k, 68, 36); const b = el('button', {}, c, el('span', { textContent: MATS[k].name })); b.dataset.id = MATS[k].id; b.onclick = (e) => { choose(k); byKey(e); }; return b; });
const toolBtn = (id, text, fn) => { const b = el('button', { id, className: 'tool', textContent: text }); b.onclick = fn; return b; };
const wiper = toolBtn('wipe', 'Wipe', (e) => { choose(0); byKey(e); }), empty = toolBtn('empty', 'Empty', () => twice(empty, () => { wipe(s, 60, 45, 200); moved = true; noise(0.4, { freq: 900 }); app.announce('The tank is empty.'); })), off = toolBtn('off', 'Clock off', () => twice(off, () => finish())); shelf.append(...tools, wiper, empty, off);
function twice(b, act) { if (sure?.b === b && clock < sure.t) { b.textContent = sure.text; sure = null; act(); return; } if (sure) sure.b.textContent = sure.text; sure = { b, t: clock + 3, text: b.textContent }; b.textContent = 'Sure?'; app.announce('Press again to confirm.'); }
function choose(k) { tool = k; tools.forEach((b, i) => b.setAttribute('aria-pressed', String(POUR[i] === k))); wiper.setAttribute('aria-pressed', String(!k)); tone(300 + k * 30, 0.06, { type: 'triangle', gain: 0.06 }); }
const status = () => app.status(`Orders ${done.size} of ${ORDERS.length}: found ${found.size} of ${MADE.length}`);
function start(fresh) {
  const d = practice ? { found: [], done: [] } : load(); found = found || new Set(d.found); done = new Set(fresh ? [] : d.done); if (done.size >= ORDERS.length) done = new Set(); if (fresh) save(); const seed = Number(params.get('seed')) || (Math.random() * 1e9) | 0 || 1; s = create(seed); canvas.dataset.seed = seed; paint = painter();
  cur = { x: 60, y: 14 }; held = false; path = []; keys = new Set(); over = false; clock = 0; acc = 0; moved = true; slow = 0; told = []; news = 0; closing = 0; hover = false; lastSound = 0; wait = 0; if (sure) sure.b.textContent = sure.text; sure = null; note.className = ''; at = -1; choose(ID.sand); nextOrder(true); stop?.(); stop = animate(tick);
}
function nextOrder(quiet) { let n = at; do n = (n + 1) % ORDERS.length; while (done.has(ORDERS[n].id)); at = n; wait = 0; const o = order(); base = o.of(s); title.textContent = o.title; line.textContent = o.text; hint.textContent = 'Hint'; hint.style.visibility = skip.style.visibility = 'visible'; skip.textContent = 'Skip'; status(); measure(); if (!quiet) app.announce(`${o.title} ${o.text}`); }
function measure() { const o = order(), p = Math.max(0, progress(o, s, base)); const t = `${p} / ${o.need}`; if (count.textContent !== t) { count.textContent = t; bar.style.width = `${100 * p / o.need}%`; } return p >= o.need; }
hint.onclick = () => { const o = order(), showing = hint.textContent === 'Order'; line.textContent = showing ? o.text : o.hint; hint.textContent = showing ? 'Hint' : 'Order'; app.announce(line.textContent); };
skip.onclick = () => { if (wait && clock < wait) return; nextOrder(); };
function complete() { const o = order(); done.add(o.id); save(); status(); title.textContent = `Done: ${o.title}`; line.textContent = o.done; hint.style.visibility = 'hidden'; chime(true); app.announce(`Done. ${o.done}`); wait = clock + 0.5; if (done.size === ORDERS.length) { skip.style.visibility = 'hidden'; closing = clock + 2.5; } else skip.textContent = 'Next'; }
function discover() { for (const k of MADE) if (s.made[k] && !found.has(MATS[k].id)) { found.add(MATS[k].id); told.push(k); save(); status(); } if (told.length && clock > news) { const k = told.shift(); news = clock + 3.4; note.textContent = `New: ${MATS[k].name}. ${MATS[k].note}`; note.className = 'on'; app.announce(note.textContent); tone(740, 0.12, { type: 'triangle', gain: 0.08 }); } else if (clock > news - 0.2) note.className = ''; }
function finish() {
  over = true; letGo(); const n = done.size, left = MADE.length - found.size, full = filled(s); app.finish({ score: n, save: !practice, format: (v) => `${v} of ${ORDERS.length} orders`, headline: `${rank(n)}: ${n} of ${ORDERS.length}`, share: `I did ${n} of ${ORDERS.length} work orders and discovered ${found.size} new substances. Nobody asked for ${left ? 'most' : 'any'} of them.`,
    detail: el('div', {}, el('p', { textContent: found.size ? `In your notes: ${[...found].map((k) => MATS[ID[k]].name.toLowerCase()).join(', ')}.${left ? ` ${left} still to find.` : ' That is all of them.'}` : 'Your notes are blank. So was the tank, probably.' }), el('p', { textContent: full > 200 ? 'The tank goes back full. The next shift will understand.' : 'You left the tank clean. People are suspicious.' })), onReplay: () => { start(true); canvas.focus({ preventScroll: true }); } });
}
const letGo = () => { held = false; keys?.clear(); path = []; }, cell = (p) => ({ x: Math.max(0, Math.min(GW - 1, Math.floor(p.x / 6))), y: Math.max(0, Math.min(GH - 1, Math.floor(p.y / 6))) });
canvas.onpointerdown = (e) => { if (!e.isPrimary || e.button || over) return; canvas.setPointerCapture(e.pointerId); cur = cell(point(e)); held = true; hover = true; path = [cur]; }; canvas.onpointermove = (e) => { if (!e.isPrimary) return; const q = cell(point(e)); if (held) path.push(q); cur = q; hover = held || e.pointerType === 'mouse'; }; canvas.onpointerup = canvas.onpointercancel = (e) => { if (e.isPrimary) { held = false; hover = e.pointerType === 'mouse'; } }; canvas.onpointerleave = () => { if (!held) hover = false; };
const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
addEventListener('keydown', (e) => {
  if (open() || over || e.metaKey || e.ctrlKey || e.altKey) return; if (DIR[e.key]) { e.preventDefault(); canvas.focus({ preventScroll: true }); keys.add(e.key); hover = true; } else if (e.key === ' ' && !e.target.closest?.('button,a')) { e.preventDefault(); keys.add(' '); hover = true; } else if ((e.key === ',' || e.key === '.') && !e.repeat) { const all = [...POUR, 0]; choose(all[(all.indexOf(tool) + (e.key === '.' ? 1 : all.length - 1)) % all.length]); app.announce(tool ? MATS[tool].name : 'Wipe'); }
});
addEventListener('keyup', (e) => keys.delete(e.key)); addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
function work() { // one step of the tank, 50 a second
  const go = 1.1; for (const k of keys) if (DIR[k]) { cur = { x: Math.max(0, Math.min(GW - 1, cur.x + DIR[k][0] * go)), y: Math.max(0, Math.min(GH - 1, cur.y + DIR[k][1] * go)) }; }
  if (held || path.length || keys.has(' ')) { const first = path.length === 1, pts = path.length ? path.splice(0) : [cur]; if (work.last && !first) { const a = work.last, b = pts[0], n = Math.min(8, Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 5)); for (let i = 1; i <= n; i++) pts.unshift({ x: a.x + (b.x - a.x) * i / (n + 1), y: a.y + (b.y - a.y) * i / (n + 1) }); } let n = 0; for (const p of pts.slice(-10)) n += tool ? pour(s, tool, Math.round(p.x), Math.round(p.y), first) : wipe(s, p.x, p.y); work.last = pts[pts.length - 1]; if (n) { moved = true; if (clock > lastSound) { lastSound = clock + 0.11; noise(0.1, { freq: tool ? 500 + MATS[tool].d * 40 + 200 : 2400, gain: 0.05 }); } } } else work.last = null;
  if (!s.rest) { step(s); moved = true; }
}
function tick(dt) {
  if (over) return false; if (!open() && !document.hidden) {
    clock += dt; acc = Math.min(0.06, acc + dt); const t0 = performance.now(); let n = 0; for (; acc >= 1 / HZ && n < (slow > 7 ? 1 : 3); n++) { acc -= 1 / HZ; work(); } if (n) slow += ((performance.now() - t0) / n - slow) * 0.05; // a slow phone gets a slower tank, not a stuck page
    if (!wait && measure()) complete(); discover(); if (sure && clock > sure.t) { sure.b.textContent = sure.text; sure = null; } if (closing && clock > closing) { finish(); return false; }
    paint.update(s, dt, clock, calm, moved); moved = false;
  } draw(); return true;
}
function draw() { room(ctx); paint.draw(ctx); front(ctx); if (hover && !over) ring(ctx, cur.x * 6 + 3, cur.y * 6 + 3, (tool ? RADIUS : WIPE) * 6 + 3, held || keys.has(' ')); }
start(); view.onresize = draw;
if (practice) window.spill = () => ({ order: order().id, done: done.size, progress: progress(order(), s, base), found: [...found], filled: filled(s), count: Object.fromEntries(MATS.map((m, i) => [m.id, s.count[i]])), ms: slow, cur, tool: tool ? MATS[tool].id : 'wipe' }); // for the browser checks
