import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { makeGame, nextDemand, hint, HINTS, met, edit, verdict, describe, KINDS, COLOURS, TOTAL, PLACES } from './logic.js';
import { W, H, room, vase, vaseBack, VASE_AT, stem, tag, headAt, snail, bee, flower, swatch, SLOT } from './art.js';

const app = mount({ slug: 'petal-tantrum', how: [
  'Build a bouquet that meets every demand: tap a place, then a flower, colour and height.',
  'Meet them all and another arrives. The old ones still count.',
  'Stuck? The florist can put one place right, three times a game.',
  'Keys: arrows pick a place, 1 to 5 a flower, C colour, H height, Shift and arrows move, Delete removes.',
  'Hand it over when you like. Your score is the number of demands met.',
] });
document.head.append(el('style', { textContent: `
#controls.florist{display:block;margin:16px 0}
.florist .set{display:grid;gap:6px;margin:0 0 6px}
.florist .set button{padding:4px;font-size:.88rem;gap:5px;min-width:44px;min-height:44px;color:var(--ink);background:#ffffff14;box-shadow:inset 0 0 0 1px #ffffff2e}
.florist .set button[aria-pressed=true]{box-shadow:inset 0 0 0 3px #ffd98a;background:#ffffff2b}
.florist .kinds{grid-template-columns:repeat(5,1fr)}.florist .cols,.florist .acts{grid-template-columns:repeat(4,1fr)}
.florist .kinds button{flex-direction:column;gap:0;line-height:1.2}.florist .kinds canvas{width:38px;height:38px}
.florist i{width:15px;height:15px;border-radius:50%;box-shadow:inset 0 0 0 1px #0006;flex:none}
.florist .where{margin:0 0 6px;font-weight:600}
.florist .end{display:flex;gap:8px;margin-top:10px}.florist .end button{flex:1;padding:8px}
.florist ol{list-style:none;margin:14px 0;padding:0;display:grid;gap:6px;overflow-anchor:none}
.florist li{display:grid;grid-template-columns:26px 1fr;gap:6px;padding:9px 12px;border-radius:8px;line-height:1.35;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#e9dabb);border-left:6px solid #2f7a48}
.florist li b{font-size:1.15rem;line-height:1.2;color:#256b3a}
.florist .tip{margin:12px 0 0;font-weight:600;text-wrap:balance}.florist button[aria-disabled=true]{opacity:.45;cursor:default}
.florist li.no{border-left-color:#b02a1c;font-weight:650}.florist li.no b{color:#b02a1c}
@media(min-width:640px) and (min-height:501px){.florist .pads{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr) minmax(0,1fr);gap:8px}.florist .set{margin:0}.florist .cols,.florist .acts{grid-template-columns:1fr 1fr}.florist .cols button,.florist .acts button{font-size:.82rem;padding:2px}.florist .set{gap:5px}.florist .kinds button{min-height:94px;font-size:.78rem}}
` }));
app.stage.closest('.play').style.setProperty('--below', '146px');
const { canvas, ctx, point } = board(app.stage, W, H, 'Vase with six places. Left and right arrow keys pick a place, 1 to 5 choose a flower.');
const cap = (s) => s[0].toUpperCase() + s.slice(1), btn = (text, fn, ...kids) => { const b = el('button', { onclick: fn }, ...kids, text); return b; };
const kindB = KINDS.map((k) => btn(cap(k), () => change({ kind: k }), el('canvas', { width: 96, height: 96 })));
const colB = COLOURS.map((c) => { const i = el('i'); i.style.background = swatch[c]; return btn(cap(c), () => change({ colour: c }), i); });
const actB = [btn('Taller', () => change({ tall: !b[sel]?.tall })), btn('Remove', () => change({ remove: true })), btn('◀ Move', () => move(-1)), btn('Move ▶', () => move(1))];
const where = el('p', { className: 'where' }), list = el('ol'), tip = el('p', { className: 'tip', hidden: true }), over = el('button', { className: 'quiet', textContent: 'Hand it over' }), ask = el('button', { className: 'quiet' });
const set = (c, bs) => el('div', { className: `set ${c}` }, ...bs);
app.controls.className = 'florist'; list.setAttribute('aria-label', 'Demands');
app.controls.append(where, el('div', { className: 'pads' }, set('kinds', kindB), set('cols', colB), set('acts', actB)), el('div', { className: 'end' }, ask, over), tip, list);
const off = (x, v) => x.setAttribute('aria-disabled', String(!!v)); // keeps focus, unlike disabled
const back = room(), pot = vase();

let game, rows, b, sel, last, born, timer, note, ending, drag, hints, look = 0, mood = 0, clock = 0, beeAt = null, frozen;

function start() {
  clearTimeout(timer); const seed = `${Date.now()}:${Math.random()}`; game = makeGame(seed); canvas.dataset.seed = seed;
  b = Array(PLACES).fill(null); sel = 2; last = { colour: 'red', tall: true }; born = Array(PLACES).fill(-9); ending = null; drag = null; note = ''; hints = 0; beeAt = null; frozen = false; rows = []; list.replaceChildren(); arrive();
}
function arrive() {
  const old = b, got = nextDemand(game, b); b = got.bouquet; note = '';
  if (got.event?.type === 'sneeze') { note = `She sneezed. Places ${got.event.places.map((i) => i + 1).join(' and ')} swapped. `; noise(0.35, { freq: 1900, gain: 0.3 }); }
  b.forEach((s, i) => { if (s !== old[i] && got.event?.type === 'sneeze') born[i] = clock; });
  if (got.demand.bee !== undefined) beeAt = { i: got.demand.bee, x: W + 40, y: 60 };
  tone(620, 0.12, { type: 'triangle' }); tone(830, 0.16, { type: 'triangle', delay: 0.09 }); refresh(`${note}Demand ${game.active.length}: ${got.demand.text}`);
}
function refresh(lead = '') {
  const ok = met(game, b), n = ok.length, bad = ok.filter((x) => !x).length;
  while (rows.length < n) rows.push(el('li'));
  rows.forEach((li, i) => {
    const kind = ok[i] ? 'yes' : 'no'; if (li.className === kind) return;
    li.className = kind; li.replaceChildren(el('b', { textContent: ok[i] ? '✓' : '✗', ariaHidden: 'true' }), el('span', {}, el('span', { className: 'sr', textContent: ok[i] ? 'Met: ' : 'Not met: ' }), `${i + 1}. ${game.active[i].text}`));
  });
  // Unmet first, newest first in each group. Rows hold no focus, so moving them is safe.
  const order = rows.map((_, i) => i).sort((p, q) => ok[p] - ok[q] || q - p).map((i) => rows[i]);
  if (order.some((li, k) => list.children[k] !== li)) list.replaceChildren(...order);
  tip.textContent = note; tip.hidden = !note;
  const all = n === TOTAL ? 'Every demand met. She is coming.' : `Demand ${n} of ${TOTAL} · all met`;
  app.status(bad ? `Demand ${n} of ${TOTAL} · ${bad} not met` : all); app.announce(`${lead} ${bad ? `${bad} not met.` : all}`);
  mood = bad ? -Math.min(1, 0.35 + bad * 0.25) : 1; sure(false); paint();
  clearTimeout(timer); if (!bad) { chime(); timer = setTimeout(() => (n === TOTAL ? lunch() : arrive()), 1000); }
}
function paint() {
  const s = b[sel]; where.textContent = `Place ${sel + 1}: ${describe(s)}`;
  kindB.forEach((x, i) => { x.setAttribute('aria-pressed', String(s?.kind === KINDS[i])); const c = x.firstChild.getContext('2d'); c.clearRect(0, 0, 96, 96); c.drawImage(flower(KINDS[i], (s || last).colour), 0, 0, 96, 96); });
  colB.forEach((x, i) => { x.setAttribute('aria-pressed', String(s?.colour === COLOURS[i])); off(x, !s); });
  actB[0].textContent = s?.tall ? 'Shorter' : 'Taller'; off(actB[0], !s); off(actB[1], !s); off(actB[2], !s || sel === 0); off(actB[3], !s || sel === PLACES - 1);
  ask.textContent = `Ask florist (${HINTS - hints})`; off(ask, hints >= HINTS || met(game, b).every(Boolean));
  if (still) draw();
}
const helped = () => (hints ? ` (florist asked ${hints === 1 ? 'once' : `${hints} times`})` : '');
ask.onclick = () => {
  if (frozen || ask.ariaDisabled === 'true') return; const h = hint(game, b); if (!h) return;
  hints++; b = h.bouquet; sel = h.place; born[sel] = clock; if (b[sel]) last = { colour: b[sel].colour, tall: b[sel].tall };
  note = `The florist says place ${sel + 1} should be ${describe(b[sel])}. `; noise(0.12, { freq: 2200, gain: 0.12 }); refresh(note);
};
function change(c) {
  if (frozen) return;
  if (!c.kind && !b[sel]) { app.announce(`Place ${sel + 1} is empty. Choose a flower first.`); return; }
  const old = b[sel]; b = edit(b, sel, c.kind && !old ? { ...last, ...c } : c); const s = b[sel];
  if (s) last = { colour: s.colour, tall: s.tall };
  if (c.kind) { born[sel] = clock; noise(0.12, { freq: 2200, gain: 0.12 }); } else if (c.remove) noise(0.15, { freq: 700, gain: 0.18 }); else tone(c.tall === false ? 300 : 420, 0.1, { type: 'triangle' });
  note = ''; refresh(`Place ${sel + 1}: ${describe(s)}.`);
}
function swap(i, j) { if (frozen || i === j) return; b = edit(b, i, { to: j }); born[i] = born[j] = clock; sel = j; noise(0.12, { freq: 1200, gain: 0.14 }); note = ''; refresh(`Moved to place ${j + 1}.`); }
function move(d) { const j = sel + d; if (b[sel] && j >= 0 && j < PLACES) swap(sel, j); }
function pick(i) { sel = i; paint(); app.announce(`Place ${i + 1}: ${describe(b[i])}`); }

function finish() {
  frozen = true; clearTimeout(timer); const n = met(game, b).filter(Boolean).length;
  app.finish({ score: n, headline: `${n} of ${TOTAL} demands met`, detail: verdict(n), share: `${n}/${TOTAL} demands met${helped()}\n${n === TOTAL ? 'She was pleased. Then something happened.' : 'The client is still not happy.'}`, onReplay: start });
}
function lunch() { frozen = true; if (still) { b = Array(PLACES).fill(null); draw(); done(); } else ending = { t: 0, eaten: 0 }; }
function done() { const n = TOTAL; app.finish({ score: n, headline: `All ${n} demands met`, detail: verdict(n), share: `${n}/${n} demands met${helped()}\nShe was pleased. Then something happened.`, onReplay: start }); }
// Ending the game takes two taps.
let asked = false, askTimer;
function sure(v) { clearTimeout(askTimer); asked = v; over.textContent = v ? 'Sure? Tap again' : 'Hand it over'; if (v) askTimer = setTimeout(() => sure(false), 4000); }
over.onclick = () => { if (frozen) return; if (asked) { sure(false); finish(); } else { sure(true); app.announce(`Press again to finish with ${met(game, b).filter(Boolean).length} demands met.`); } };

const still = reducedMotion();
function draw(dt = 0) {
  if (!game) return; clock += dt;
  const target = ending ? -0.6 : (SLOT[sel] - 640) / 500; look += (Math.max(-1, target) - look) * (still ? 1 : Math.min(1, dt * 6));
  let sx = 640, chew = 0;
  if (ending) {
    ending.t += dt; const t = ending.t, go = Math.max(0, t - 0.6); sx = 640 - Math.min(560, go * 175); chew = go > 0 ? Math.abs(Math.sin(t * 9)) : 0;
    b.forEach((s, i) => { if (s && ending[i] === undefined && sx < SLOT[i] + 90) { ending[i] = t; noise(0.16, { freq: 1700, gain: 0.3 }); tone(180, 0.1, { to: 90, delay: 0.06 }); } });
    if (go > 3.9) { ending = null; b = Array(PLACES).fill(null); done(); }
  }
  ctx.drawImage(back, 0, 0, W, H); vaseBack(ctx);
  const x = SLOT[sel], g = ctx.createLinearGradient(0, 46, 0, 330); g.addColorStop(0, 'rgba(255,244,200,.42)'); g.addColorStop(1, 'rgba(255,244,200,0)');
  if (!ending) { ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - 51, 46, 102, 284, 12); ctx.fill(); ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 40, 41, 80, 5); }
  if (!b[sel] && !ending) { const h = headAt(sel, last.tall); ctx.save(); ctx.setLineDash([9, 8]); ctx.strokeStyle = '#fff6da'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, h.y, 38, 0, 7); ctx.moveTo(x - 13, h.y); ctx.lineTo(x + 13, h.y); ctx.moveTo(x, h.y - 13); ctx.lineTo(x, h.y + 13); ctx.stroke(); ctx.restore(); }
  const order = [0, 1, 2, 3, 4, 5].sort((p, q) => (b[q]?.tall ? 1 : 0) - (b[p]?.tall ? 1 : 0));
  const tags = [];
  for (const i of order) if (b[i]) {
    const a = clock - born[i], grow = still || a > 0.35 ? 1 : 1 - (1 - a / 0.35) ** 3 * 0.75;
    tags.push(stem(ctx, i, b[i], { grow, sway: still ? 0 : Math.sin(clock * 1.3 + i * 1.7) * 2.2 + (drag?.i === i ? drag.dx : 0), bite: ending?.[i] === undefined ? 0 : Math.min(1, (ending.t - ending[i]) / 0.45) }));
  }
  tags.forEach((t) => t && tag(ctx, ...t));
  ctx.drawImage(pot, VASE_AT.x, VASE_AT.y, 250, 170);
  const phase = clock % 4.2; snail(ctx, sx, 398, look, ending ? 1 : mood, chew, still || phase > 0.18 ? 0 : Math.sin(phase / 0.18 * Math.PI));
  if (beeAt && !ending) {
    const s = b[beeAt.i], h = headAt(beeAt.i, s ? s.tall : false), happy = game.active.find((d) => d.id === 'bee').test(b), tx = h.x - (happy ? 6 : 30 * Math.sin(clock * 2.3)), ty = h.y - (happy ? 40 : 62 + 10 * Math.sin(clock * 5)), k = still ? 1 : Math.min(1, dt * 3);
    beeAt.x += (tx - beeAt.x) * k; beeAt.y += (Math.max(66, ty) - beeAt.y) * k; bee(ctx, beeAt.x, beeAt.y, still ? 0.05 : clock);
  }
}
const slotAt = (p) => Math.max(0, Math.min(PLACES - 1, Math.round((p.x - SLOT[0]) / (SLOT[1] - SLOT[0]))));
canvas.onpointerdown = (e) => { if (!e.isPrimary || e.button || frozen) return; canvas.setPointerCapture(e.pointerId); const p = point(e), i = slotAt(p); drag = { i, x: p.x, dx: 0 }; pick(i); };
canvas.onpointermove = (e) => { if (drag && e.isPrimary && b[drag.i]) { drag.dx = point(e).x - drag.x; if (still) draw(); } };
canvas.onpointerup = (e) => { if (!drag || !e.isPrimary) return; const { i, dx } = drag, j = slotAt(point(e)); drag = null; if (b[i] && Math.abs(dx) > 40) swap(i, j); };
canvas.onpointercancel = () => { drag = null; };
// Works wherever the focus is; a focused button keeps Enter and Space for itself.
document.addEventListener('keydown', (e) => {
  if (frozen || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const k = e.key, d = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, s = b[sel];
  if (d) { if (e.shiftKey) move(d); else pick((sel + d + PLACES) % PLACES); } else if (k >= '1' && k <= '5') change({ kind: KINDS[k - 1] });
  else if (/^c$/i.test(k) && s) change({ colour: COLOURS[(COLOURS.indexOf(s.colour) + 1) % COLOURS.length] }); else if (/^h$/i.test(k) && s) change({ tall: !s.tall });
  else if ((k === 'Delete' || k === 'Backspace') && s) change({ remove: true }); else return;
  e.preventDefault();
});
start();
if (!still) animate((dt) => { draw(dt); });
new ResizeObserver(() => draw()).observe(canvas);
