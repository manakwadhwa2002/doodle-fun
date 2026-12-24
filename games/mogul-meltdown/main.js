import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { RUN, START, OFFERS, ITEMS, SETS, create, step, buy, blocked, value, multiplier, owned, meltRate, rank } from './logic.js';
import { W, H, BASE, SPOTS, scene, sun, tray, puddle, drip, iceSprite, iceSize, drawIce, loneCrown } from './art.js';
import { sprite, BADGE } from './items.js';

const params = new URLSearchParams(location.search), speed = RUN / Math.min(RUN, Math.max(5, Number(params.get('run')) || RUN));
const practice = params.has('run') || params.has('seed'); // test modes save nothing
const app = mount({ slug: 'mogul-meltdown', how: [
  'Spend your ice on splendid nonsense before it melts. You have 90 seconds.',
  'Tap an offer to buy it, or press 1, 2 or 3.',
  'Two crews do the work. Unfinished jobs score nothing.',
  'Some purchases slow the melt. Others speed it up.',
  'More from the same set scores more: x1.5, x2, up to x3.',
] });
const css = `#controls{margin:18px 0}
#offers{width:100%;display:grid;gap:8px}
#offers button{position:relative;overflow:hidden;display:grid;grid-template-columns:62px minmax(0,1fr) auto;gap:0 10px;align-content:center;text-align:left;justify-content:stretch;min-height:80px;padding:6px 12px 10px 6px;line-height:1.25;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#ecdcbd);box-shadow:inset 0 1px 0 #fff,inset 0 -3px 0 #bfa67c,0 4px 10px #0007}
#offers button[aria-disabled=true]{background:linear-gradient(165deg,#cfcabd,#b3ab99);cursor:default}
#offers button.fresh{animation:deal .3s ease-out}
@keyframes deal{from{transform:translateY(14px) rotate(-1.5deg);opacity:.2}}
#offers canvas{width:62px;height:62px;grid-row:1/3}
#offers .name{display:block;font-size:1rem}
#offers .cost{display:block;font-weight:600;font-size:.94rem}
#offers .fx{grid-column:2;font-size:.88rem;font-weight:700}
#offers .cool{color:#064060}#offers .hot{color:#741a05}
#offers .gain{grid-area:1/3/3/4;text-align:right;font-size:1.3rem;font-weight:800;line-height:1.1}
#offers .gain small{display:flex;gap:4px;align-items:center;justify-content:flex-end;font-size:.82rem;font-weight:700}
#offers .why{position:absolute;right:12px;bottom:8px;font-size:.8rem;font-weight:700;color:#5a1f12}
#offers svg{width:17px;height:17px;flex:none}
#offers .life{position:absolute;left:0;bottom:0;height:5px;width:100%;transform-origin:0 0;background:#b93a28}
@media(max-width:380px){#offers button{grid-template-columns:48px minmax(0,1fr) auto;gap:0 8px;padding-right:9px;min-height:76px}#offers canvas{width:48px;height:48px}#offers .name{font-size:.94rem}#offers .cost,#offers .fx{font-size:.84rem}#offers .gain{font-size:1.15rem}}
@media(min-width:700px){#offers{grid-template-columns:repeat(3,minmax(0,1fr))}#offers button{grid-template-columns:62px minmax(0,1fr);align-content:start;gap:3px 8px;padding-right:10px;min-height:164px}#offers canvas{grid-row:auto}#offers .fx{grid-column:1/3;padding-left:6px}#offers .gain{grid-area:auto/1/auto/3;display:flex;justify-content:space-between;align-items:center;padding-left:6px}}`;
document.head.append(el('style', { textContent: css }));
const view = board(app.stage, W, H, 'Your ice fortune on a terrace. Use the offer buttons, or keys 1, 2 and 3.');
const { canvas, ctx } = view; canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
const back = scene(), glowSun = sun(), calm = reducedMotion();
const offers = el('div', { id: 'offers' }), cards = Array.from({ length: OFFERS }, (_, i) => {
  const b = el('button', { type: 'button' }); b.onclick = () => purchase(i); offers.append(b); return b;
});
app.controls.append(offers);

let s, started, clock, spr, sprK, drops, pops, shown, stop, warned, guard, ending;
// Screen readers get one joined message at most every 1.5 seconds, and the same refusal only once in a row.
let queue = [], lastRefusal = '', speaking = 0;
function say(m, refusal = false) {
  if (refusal && m === lastRefusal) return;
  lastRefusal = refusal ? m : ''; queue.push(m);
  if (!speaking) speaking = setTimeout(flush, 150);
}
function flush() { speaking = 0; if (!queue.length) return; app.announce(queue.join(' ')); queue = []; speaking = setTimeout(flush, 1500); }
const kg = (n) => Math.ceil(n).toLocaleString('en');
function start() {
  s = create(`${params.get('seed') || Math.random()}`); started = false; clock = 0; spr = null; drops = []; pops = []; shown = START; warned = false; guard = [0, 0, 0]; ending = 0; queue = []; lastRefusal = '';
  app.status('Buy something to wake the sun.');
  cards.forEach((_, i) => deal(i)); stop?.(); stop = animate(frame);
}
function badge(set) { const [c, d] = BADGE[set]; return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${c}" d="${d}"/></svg>`; }
function deal(i) {
  const o = s.offers[i], b = cards[i]; b.replaceChildren(); guard[i] = performance.now() + (started ? 300 : 0);
  if (!o) { b.textContent = 'No more offers'; return; }
  const c = el('canvas', { width: 124, height: 124 }); c.getContext('2d').drawImage(sprite(o.id), 0, 0, 124, 124);
  const fx = o.melt ? `${o.melt < 0 ? 'Slows' : 'Speeds'} melt ${Math.abs(o.melt * 100)}%` : '';
  const text = el('span', { innerHTML: `<span class="name">${o.name}</span><span class="cost">${o.price} kg, ${o.time} s</span>` });
  b.append(c, text); if (fx) b.append(el('span', { className: `fx ${o.melt < 0 ? 'cool' : 'hot'}`, textContent: fx }));
  b.append(el('span', { className: 'gain' }), el('span', { className: 'why' }), el('span', { className: 'life' }));
  b.classList.remove('fresh'); void b.offsetWidth; b.classList.add('fresh'); refresh();
}
const WHY = { late: 'Too late', dear: 'Too dear', busy: 'Crews busy' };
function refresh() {
  cards.forEach((b, i) => {
    const o = s.offers[i], why = blocked(s, o), g = b.querySelector('.gain'); b.setAttribute('aria-disabled', String(!!why)); if (!o || !g) return;
    const html = `<span>+${value(s, o)}</span><small>${badge(o.set)}${SETS[o.set]} x${multiplier(owned(s, o.set))}</small>`;
    if (g.dataset.h !== html) { g.innerHTML = html; g.dataset.h = html; }
    const w = b.querySelector('.why'), t = WHY[why] ? WHY[why] : ''; if (w.textContent !== t) w.textContent = t;
  });
}
function purchase(i) {
  if (performance.now() < guard[i]) return;
  const why = blocked(s, s.offers[i]), job = buy(s, i);
  if (!job) { const m = { late: 'No time to finish that.', dear: 'Not enough ice left for that.', busy: 'Both crews are busy.' }[why]; if (m) { app.status(m); say(m, true); } tone(160, 0.12, { gain: 0.06 }); return; }
  started = true; noise(0.18, { freq: 3200, gain: 0.25 }); tone(900, 0.12, { to: 420, gain: 0.08 });
  pops.push({ x: BASE.x, y: BASE.y - iceSize(s.ice / START).h - 20, t: 0, text: `-${job.price} kg`, c: '#e6fbff' });
  for (let k = 0; k < (calm ? 0 : 16); k++) drops.push({ x: BASE.x + (Math.random() - 0.5) * 160, y: BASE.y - Math.random() * 160, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220, s: 2 + Math.random() * 4, chip: true });
  app.status(`Crew at work: ${job.name}.`); say(`Bought ${job.name}, ${job.time} seconds to build. ${kg(s.ice)} kilos left.`); deal(i);
}
const seat = (j) => SPOTS[j.slot % SPOTS.length];
function handle(e) {
  if (e.type === 'offer') deal(e.i);
  if (e.type === 'built') {
    const [x, y, z] = seat(e.item); pops.push({ x, y: y - z, t: 0, text: `+${e.item.gain}`, c: '#ffe58a' });
    const m = `${e.item.name}: +${e.item.gain}.${e.item.melt ? (e.item.melt < 0 ? ' The melt slows.' : ' It is getting warmer.') : ''}`;
    app.status(m); say(m); tone(523, 0.14, { type: 'triangle' }); tone(784, 0.25, { type: 'triangle', delay: 0.09 }); refresh();
  }
  if (e.type === 'end') { ending = 0.9; app.status(s.ice <= 0 ? 'The ice is gone.' : 'Sunset.'); }
}
function end() {
  const n = s.done.length, sets = Object.keys(SETS).map((k) => `${SETS[k]} ${s.done.filter((o) => o.set === k).length}`).join(', '), wet = s.ice <= 0;
  const last = wet ? 'The ice is gone. The crown inside was a paperweight.' : `Sunset. ${kg(s.ice)} kg went to waste.`;
  app.finish({ score: s.score, save: !practice, headline: `${s.score.toLocaleString('en')} splendour`, detail: el('div', {}, el('p', { textContent: `${rank(s.score)}. ${last}` }), el('p', { textContent: n ? `${n} purchase${n > 1 ? 's' : ''}: ${sets}.` : 'You bought nothing. Admirable, but damp.' })),
    share: `I turned a melting fortune into ${s.score.toLocaleString('en')} splendour and ${n} useless treasure${n === 1 ? '' : 's'}. ${rank(s.score)}.`, format: (n) => n.toLocaleString('en'), onReplay: start });
}
function frame(dt) {
  const paused = document.querySelector('dialog[open]');
  if (!paused) {
    clock += dt;
    if (started && !s.over) for (let d = dt * speed; d > 0; d -= 0.05) step(s, Math.min(d, 0.05)).forEach(handle);
    refreshBars(); animateBits(dt);
    if (ending > 0 && (ending -= dt) <= 0) end();
  }
  shown += (s.ice - shown) * Math.min(1, dt * 7); draw();
}
let tick = 0;
function refreshBars() {
  cards.forEach((b, i) => { const o = s.offers[i], l = b.querySelector('.life'); if (o && l) l.style.transform = `scaleX(${o.left / o.life})`; });
  if (tick++ % 6 === 0) refresh();
  if (started && !warned && RUN - s.t < 15) { warned = true; say('15 seconds left.'); tone(660, 0.2); }
}
function animateBits(dt) {
  const { w, h } = iceSize(shown / START), hot = started && !s.over ? meltRate(s) / 9 : 0.25;
  if (!calm && s.ice > 0 && Math.random() < dt * 5 * hot) { const u = Math.random(); drops.push({ x: BASE.x + (u - 0.5) * w * 0.86, y: BASE.y - h * (0.3 + Math.random() * 0.5), vx: 0, vy: 12, s: 3 + Math.random() * 2.5, floor: BASE.y + 16 - Math.abs(u - 0.66) * 36 }); }
  for (const d of drops) { d.vy += (d.chip ? 700 : 130) * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
  drops = drops.filter((d) => d.y < (d.floor || H + 20)); for (const p of pops) p.t += dt; pops = pops.filter((p) => p.t < 1.4);
}
function text(t, x, y, size, c, align = 'center') { ctx.font = `800 ${size}px ui-rounded,system-ui,sans-serif`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = 'rgba(12,36,48,.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); }
function treasure(j, built) {
  const [x, y, z] = seat(j), img = sprite(j.id), k = built ? 1 : 1 - Math.max(0, j.left) / j.time;
  ctx.fillStyle = 'rgba(45,25,15,.32)'; ctx.beginPath(); ctx.ellipse(x + z * 0.09, y - 1, z * 0.46, z * 0.09, 0, 0, 7); ctx.fill();
  const top = y - z * 0.93;
  if (built) { ctx.drawImage(img, x - z / 2, top, z, z); return; }
  ctx.globalAlpha = 0.28; ctx.drawImage(img, x - z / 2, top, z, z); ctx.globalAlpha = 1;
  if (k > 0.01) ctx.drawImage(img, 0, 200 * (1 - k), 200, 200 * k, x - z / 2, top + z * (1 - k), z, z * k);
  // Scaffold with a plank at the working height.
  const a = x - z * 0.5, b = x + z * 0.5, t = top - 4, py = top + z * (1 - k);
  for (const [w, c] of [[6, '#5b3a1c'], [3, '#c99554']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(a, t); ctx.moveTo(b, y); ctx.lineTo(b, t); ctx.moveTo(a - 5, py); ctx.lineTo(b + 5, py); ctx.stroke(); }
}
function draw() {
  const k = Math.max(0, shown / START), melted = 1 - k, u = s.t / RUN;
  ctx.drawImage(back, 0, 0, W, H);
  const sx = 210 + u * 300, sy = 150 - Math.sin((0.15 + u * 0.85) * Math.PI) * 70 + u * 50; ctx.drawImage(glowSun, sx - 180, sy - 180);
  if (u > 0.55) { ctx.fillStyle = `rgba(255,110,40,${(u - 0.55) * 0.42})`; ctx.fillRect(0, 0, W, H); }
  tray(ctx);
  if (k > 0.002 && (!spr || Math.abs(sprK - k) > 0.012)) { spr = iceSprite(k, back); sprK = k; }
  const all = [...s.done.map((j) => [j, true]), ...s.jobs.map((j) => [j, false])].sort((a, b) => seat(a[0])[1] - seat(b[0])[1]);
  for (const [j, b] of all) if (seat(j)[1] < 400) treasure(j, b);
  puddle(ctx, melted, k > 0.002 ? spr : null, calm ? 0 : clock);
  if (k > 0.002) { drawIce(ctx, spr); glint(k); } else loneCrown(ctx);
  for (const d of drops) drip(ctx, d.x, d.y, d.s);
  for (const [j, b] of all) if (seat(j)[1] >= 400) treasure(j, b);
  for (const p of pops) { ctx.globalAlpha = Math.min(1, (1.4 - p.t) * 2); text(p.text, Math.min(630, Math.max(90, p.x)), Math.max(90, p.y - (calm ? 0 : p.t * 34)), 36, p.c); } ctx.globalAlpha = 1;
  text(`${kg(shown < 1 ? 0 : shown)} kg`, 20, 50, 42, '#e6fbff', 'left'); text(`${Math.ceil(RUN - s.t)} s`, W / 2, 50, 42, RUN - s.t < 15 ? '#ffb199' : '#fff'); text(`★ ${s.score.toLocaleString('en')}`, W - 20, 50, 42, '#ffe58a', 'right');
}
// A slow sparkle that wanders over the ice.
function glint(k) {
  if (calm) return;
  const { w, h } = iceSize(k);
  for (let i = 0; i < 3; i++) { const p = (clock * 0.4 + i / 3) % 1, n = Math.floor(clock * 0.4 + i / 3) * 7 + i * 3, a = Math.sin(p * Math.PI) * (6 + 8 * k), x = BASE.x + Math.sin(n * 12.9) * w * 0.42, y = BASE.y - h * (0.45 + 0.42 * Math.sin(n * 78.2));
    ctx.fillStyle = '#fff'; ctx.beginPath(); for (let q = 0; q < 8; q++) { const r = q % 2 ? a * 0.16 : a, t = q * Math.PI / 4; ctx.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } ctx.fill(); }
}
addEventListener('keydown', (e) => { const i = ['1', '2', '3'].indexOf(e.key); if (i < 0 || e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return; e.preventDefault(); purchase(i); });
ITEMS.forEach((o) => sprite(o.id));
start(); view.onresize = draw;
