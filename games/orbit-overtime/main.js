import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { STOPS, REPAIRS, BOTTLES, TOP, STEP, FIRST, ZONE, GREEN, LEVEL, JOBS, yOf, altitudeAt, air, create, step, score, rank, clockText, altText, pressureText } from './logic.js';
import { W, H, CY, LADDER, SIDE, scene, ladder, plate, blades, bottle, climber, inHand, floater, outside, warm } from './art.js';
import { thing } from './things.js';
import { lin, box, ball, glow, line } from './kit.js';

const params = new URLSearchParams(location.search), run = Math.min(STOPS.length, Math.max(2, Number(params.get('run')) || STOPS.length)); // ?run=5 starts below the last five stops
const practice = params.has('run') || params.has('seed'); // test modes save nothing
const app = mount({ slug: 'orbit-overtime', how: [
  'Someone left a light on in orbit. You have a ladder.',
  'Hold above the astronaut to climb, or use the arrow keys or scroll wheel.',
  'Holding near the top (or Shift) sprints. It burns oxygen and you miss things.',
  'Do odd jobs with Work (Space). Climb on to skip one.',
  'Standing still is free. The shift lasts seven minutes.',
] });
document.head.append(el('style', { textContent: `.play{--below:352px}#controls{position:relative;z-index:1;gap:8px;margin:14px 0 10px}
#card{flex:1 0 100%;min-height:7.9em;padding:9px 14px;border-radius:12px;color:var(--card-ink);background:linear-gradient(165deg,#fffaf0,#ecdcbd);font-size:.92rem;line-height:1.32;box-shadow:0 4px 12px #0006}
#card strong{display:block;font-size:1rem}#card i{display:block;color:#6b4a22}
#controls button{flex:1 1 0;padding:8px 6px;touch-action:none;user-select:none;-webkit-user-select:none}#controls button[aria-disabled=true]{filter:grayscale(.8);opacity:.6}
.slip{width:100%;border-collapse:collapse;margin:8px 0}.slip td{padding:3px 0;border-bottom:1px solid #0002}.slip td+td{text-align:right;font-weight:700}
#r-detail summary{min-height:44px;display:flex;align-items:center;font-weight:700;cursor:pointer}#r-detail li{margin:0 0 8px}#r-detail ul{padding-left:18px}
@media(max-width:380px){#card{font-size:.86rem;min-height:7.6em;padding:7px 11px}#status{min-height:1.5em!important}}
@media(max-height:500px) and (min-width:560px){#card{min-height:8.2em}}` }));
const view = board(app.stage, W, H, 'A ladder from a garden to a space station. Up and down arrows climb, Shift sprints, Space works.');
const { canvas, ctx, point } = view, calm = reducedMotion(), say = 'ui-rounded,system-ui,sans-serif';
const card = el('div', { id: 'card' }), down = el('button', { textContent: 'Down' }), up = el('button', { textContent: 'Climb' }), act = el('button', { textContent: 'Work' }); app.controls.append(card, down, up, act);
const jobs = [...warm, ...STOPS.map((o) => () => thing(o.id))]; (function next() { const j = jobs.shift(); if (j) { j(); setTimeout(next, 14); } })();

let s, clock, stop, outro, pops, keys, finger, held, pulse, wheel, tap, latch, beep, shake, dim, last, workFinger;
const open = () => document.querySelector('dialog[open]');
const letGo = () => { keys = new Set(); finger = null; held = null; latch = false; workFinger = false; };
function start() {
  s = create(`${params.get('seed') || Math.random()}`); if (run < STOPS.length) s.y = yOf(STOPS.length - run) - 190;
  clock = 0; outro = 0; pops = []; pulse = null; wheel = { t: 0, d: 0 }; tap = false; beep = 0; shake = 0; dim = 1; last = null; letGo();
  tell('Hold above the astronaut to climb.'); show('Work order 1', 'A light is on at the space station. Please go up and switch it off.', 'You were the only one who answered the phone.'); label(); stop?.(); stop = animate(frame);
}
const tell = (t) => { if (t !== last) { last = t; app.status(t); } };
function show(title, fact, joke) { card.replaceChildren(el('strong', { textContent: title }), el('span', { textContent: fact }), el('i', { textContent: joke })); }
const sight = (i) => { const o = STOPS[i]; show(`${altText(o.alt)}: ${o.name}`, o.fact, o.joke); app.announce(`${o.name}. ${o.fact}`); };
const currentJob = () => (s.mode === 'walk' ? REPAIRS[s.repairs]?.job : s.near >= 0 ? STOPS[s.near].job : null);
function label() {
  const j = s.task || (s.mode === 'climb' && s.near >= 0) ? currentJob() : null, t = j ? j[3] : s.mode === 'walk' ? 'Brake' : 'Work';
  if (act.textContent !== t) act.textContent = t; act.setAttribute('aria-disabled', String(!j && s.mode !== 'walk')); const u = s.mode === 'walk' ? 'Up' : 'Climb'; if (up.textContent !== u) up.textContent = u;
}
const HELP = { swing: 'Press when the marker is on green.', press: 'Hold, then let go in the green.', level: 'Move up and down to stay level.' };

// Buttons act while held. A click with detail 0 comes from assistive technology.
for (const [b, k] of [[down, -1], [up, 1], [act, 'work']]) {
  b.onpointerdown = (e) => { if (e.button) return; b.setPointerCapture(e.pointerId); held = k; if (k === 'work') tap = true; };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { if (held === k) held = null; }; b.oncontextmenu = (e) => e.preventDefault();
  b.onclick = (e) => { if (e.detail) return; if (k === 'work') { tap = true; latch = s.task?.kind === 'press' && !latch; } else pulse = { d: k, t: 0.6 }; };
}
const WORK = new Set([' ', 'Enter']);
addEventListener('keydown', (e) => {
  if (e.metaKey) keys.clear(); // macOS sends no keyup while Command is held
  if (open() || e.metaKey || e.ctrlKey || e.altKey) return; const own = app.controls.contains(e.target);
  if (/^Arrow|^Key[WASD]$/.test(e.code)) { e.preventDefault(); finger = null; keys.add(e.code); }
  else if (e.key === 'Shift') keys.add('Shift');
  else if (WORK.has(e.key) && (own || !e.target.closest('button,a'))) { e.preventDefault(); if (e.repeat) return; if (e.target === up || e.target === down) keys.add(e.target === up ? 'ArrowUp' : 'ArrowDown'); else { keys.add('work'); tap = true; } }
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (e.key === 'Shift') keys.delete('Shift'); if (WORK.has(e.key)) { keys.delete('work'); if (e.target === up) keys.delete('ArrowUp'); if (e.target === down) keys.delete('ArrowDown'); if (app.controls.contains(e.target)) e.preventDefault(); } });
addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button || open()) return; canvas.setPointerCapture(e.pointerId); const p = point(e);
  if (s.task && s.task.kind !== 'level') { workFinger = true; tap = true; return; }
  if (s.mode === 'climb' && s.near >= 0 && !s.task && p.x > 320) { tap = true; return; }
  finger = { ...p, grip: s.task ? s.task.off + p.y : 0 };
};
canvas.onpointermove = (e) => { if (e.isPrimary && finger) Object.assign(finger, point(e)); };
canvas.onpointerup = canvas.onpointercancel = (e) => { if (e.isPrimary) { finger = null; workFinger = false; } };
canvas.addEventListener('wheel', (e) => { if (!e.deltaY || e.ctrlKey) return; e.preventDefault(); wheel = { t: 0.16, d: e.deltaY < 0 ? 1 : -1 }; }, { passive: false });
function input(dt) {
  const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0), v = k('ArrowUp', 'KeyW') - k('ArrowDown', 'KeyS'), h = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA');
  let move = v || (typeof held === 'number' ? held : 0), fast = keys.has('Shift'), tx = h, ty = -move, at = null;
  if (pulse) { move ||= pulse.d; if ((pulse.t -= dt) <= 0) pulse = null; ty = -move; } if (wheel.t > 0) { wheel.t -= dt; move ||= wheel.d; ty = -move; }
  if (finger && s.mode === 'walk') { const dx = finger.x - s.x, dy = finger.y - s.wy, d = Math.hypot(dx, dy); if (d > 26) { tx = dx / d; ty = dy / d; } }
  else if (finger && s.task) at = Math.max(-150, Math.min(150, finger.grip - finger.y)); else if (finger && s.mode === 'climb') { const d = CY - finger.y; move = d > 30 ? 1 : d < -50 ? -1 : 0; fast ||= d > 235; }
  const i = { move, fast, tx, ty, at, tap, hold: held === 'work' || workFinger || latch || keys.has('work') }; tap = false; return i;
}
const pop = (text, c, x = LADDER + 60, y = CY - 110) => pops.push({ text, c, x, y, t: 0 });
function handle(e) {
  const here = s.mode === 'climb' ? [] : [s.x, s.wy - 90];
  if (e.type === 'sight') { if (!STOPS[e.i].job || s.near < 0) sight(e.i); tone(740, 0.1, { type: 'triangle', gain: 0.06 }); }
  if (e.type === 'arrive') { const o = STOPS[e.i]; show(`Work order: ${o.name}`, o.job[2], `Press ${o.job[3]}, or let go and climb on to skip it.`); app.announce(`${o.job[2]} Press ${o.job[3]}, or climb on.`); tell('A job. Work, or climb on to skip.'); tone(520, 0.12, { type: 'triangle' }); tone(700, 0.18, { type: 'triangle', delay: 0.1 }); }
  if (e.type === 'start' || e.type === 'grab') { const j = currentJob(); tell(HELP[j[0]]); if (e.type === 'grab') { show(`Repair ${e.i + 1} of ${REPAIRS.length}`, j[2], ['The manual is in the other suit.', 'It says 100-year bulb on the box. The box is from Tuesday.', 'This is it. This is what the ladder was for.'][e.i]); app.announce(`${j[2]} ${HELP[j[0]]}`); } noise(0.12, { freq: 500, gain: 0.25 }); }
  if (e.type === 'hit') { tone(880, 0.14, { type: 'triangle' }); noise(0.08, { freq: 2400, gain: 0.15 }); if (e.left) pop(`${e.left} to go`, '#fff6d8', ...here); }
  if (e.type === 'miss') { tone(200, 0.2, { to: 130, type: 'triangle' }); shake = 0.2; pop({ swing: 'Missed', early: 'Too soon', over: 'Too much' }[e.why], '#ffb199', ...here); }
  if (e.type === 'job') { pop(e.pay === 25 ? '+25, it will do' : `+${e.pay}`, '#ffe58a'); chime(true); tell('Signed off. Carry on up.'); sight(e.i); if (STOPS[e.i].id === 'aurora') dim = 0.45; }
  if (e.type === 'skip') { tell('Skipped. Nobody saw.'); sight(e.i); }
  if (e.type === 'thin') { tell('Thin air. You are on the tank now.'); tone(420, 0.2, { to: 300 }); }
  if (e.type === 'bottle') { pop('+ oxygen', '#a9ffe6'); tone(420, 0.18, { to: 980, gain: 0.1 }); }
  if (e.type === 'walk') { tell('Drift gently to the glowing mark.'); show('The space station', 'Three small repairs. Push off, then coast: nothing up here slows you down.', 'Hold where you want to go. Brake with Work. Arrive gently.'); app.announce('Outside the station. Use the arrow keys to drift to the glowing mark, and Space to brake.'); chime(true); }
  if (e.type === 'bump') { shake = 0.3; noise(0.2, { freq: 260, gain: 0.4 }); pop('Too fast', '#ffb199', ...here); }
  if (e.type === 'repair') { pop(`+${e.pay}`, '#ffe58a', ...here); chime(true); if (s.mode === 'walk') tell('Next: the glowing mark.'); }
  if (e.type === 'lit') { tell('Light off. Well done.'); show('Work order 1: complete', 'There is a note on the window. It says: “Back in five minutes.”', 'From up here you can see your own kitchen. The light is on.'); app.announce('Light off. There is a note: back in five minutes. From up here you can see your own kitchen. The light is on.'); tone(300, 0.7, { to: 90, gain: 0.12 }); }
  if (e.type === 'end') { outro = 0.01; letGo(); if (s.why !== 'fixed') { tell(s.why === 'air' ? 'Out of oxygen. They reel you in.' : 'Shift over. They reel you in.'); chime(false); } }
}
function finish() {
  const r = score(s), [, title, note] = rank(r.total), n = (v) => v.toLocaleString('en'), top = s.mode === 'climb' ? altText(altitudeAt(s.y)) : '400 km';
  const how = { fixed: 'The light is off.', air: `You ran out of oxygen at ${top}.`, shift: `The shift ended at ${top}.` }[s.why];
  const rows = [[`Jobs, ${r.jobs} of ${JOBS}`, r.jobPay], [`Sights logged, ${r.notes} of ${STOPS.length}`, r.notePay], [`Station repairs, ${r.repairs} of ${REPAIRS.length}`, r.repairPay], ['Oxygen handed back', r.spare]];
  const log = STOPS.filter((_, i) => s.seen[i]), slip = el('table', { className: 'slip' }, el('tbody', {}, ...rows.map(([a, b]) => el('tr', {}, el('td', { textContent: a }), el('td', { textContent: n(b) })))));
  const kids = [el('p', { textContent: `${how} ${note} Overtime is paid in time off, subject to approval.` }), slip]; if (log.length) kids.push(el('details', {}, el('summary', { textContent: `Your log: ${log.length} true things` }), el('ul', {}, ...log.map((o) => el('li', { textContent: `${altText(o.alt)}, ${o.name}. ${o.fact}` })))));
  app.finish({ score: r.total, save: !practice, headline: `${title}: ${n(r.total)}`, detail: el('div', {}, ...kids), format: n, share: `I climbed a ladder to ${top} and earned ${n(r.total)} in overtime. ${s.why === 'fixed' ? 'The light is off now.' : 'The light is still on.'}`, onReplay: () => { start(); canvas.focus({ preventScroll: true }); } });
}
function frame(dt) {
  if (!open()) {
    clock += dt; shake = Math.max(0, shake - dt); const i = input(dt);
    if (!s.over) { jet = s.mode === 'walk' && !s.task && (i.tx || i.ty) ? { x: i.tx, y: i.ty } : null; const task = s.task; step(s, dt, i).forEach(handle); if (task && !s.task) { latch = false; finger = null; } label(); if (s.air < 25 && s.mode !== 'lit' && (beep -= dt) <= 0) { beep = 1.2; tone(880, 0.08, { gain: 0.05 }); } }
    else if (outro > 0) { outro += dt; if (outro > (s.why === 'fixed' ? 0.1 : 1.7)) { outro = -1; draw(); finish(); return false; } }
    for (const p of pops) p.t += dt; pops = pops.filter((p) => p.t < 1.3);
  }
  draw(); return true;
}
let jet = null;
function text(t, x, y, size, c = '#fff', align = 'left') { ctx.font = `800 ${size}px ${say}`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.18; ctx.strokeStyle = 'rgba(6,18,34,.8)'; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); }
function draw() {
  ctx.save(); if (shake && !calm) ctx.translate(Math.sin(clock * 60) * 14 * shake, 0);
  if (s.mode === 'climb') drawClimb(); else drawWalk(); ctx.restore(); if (s.task) gauge(s.task); hud();
}
function drawClimb() {
  const fall = s.over && outro > 0 && !calm ? (outro * outro) * 420 : 0, y = Math.max(0, s.y - fall), u = Math.max(0, (y - FIRST) / STEP), k = s.task, lift = k?.kind === 'level' ? k.off : 0;
  scene(ctx, y, u, calm ? 0 : clock, dim); STOPS.forEach((o, i) => { const sy = CY - (yOf(i) - y); if (sy > -210 && sy < H + 60) plate(ctx, sy, altText(o.alt)); }); ladder(ctx, y);
  STOPS.forEach((o, i) => {
    let sy = CY - (yOf(i) - y); if (sy < -230 || sy > H + 230) return; let x = SIDE; const air = !/gnome|gutter|vane|turbine|tower|summit|line|heat|aurora|station/.test(o.id);
    if (k && s.near === i && k.kind === 'level') sy -= k.aim; else if (air && !calm) { sy += Math.sin(clock * 1.1 + i) * 9; if (o.id === 'swifts' || o.id === 'vulture') x += Math.sin(clock * 0.7) * 26; }
    ctx.drawImage(thing(o.id), x - 200, sy - 200, 400, 400); if (o.id === 'turbine') blades(ctx, x - 34, sy - 4, calm ? 0.4 : clock * 0.9);
    if (s.near === i && !k) { ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 7; ctx.globalAlpha = 0.65 + (calm ? 0.2 : 0.3 * Math.sin(clock * 4)); ctx.beginPath(); ctx.arc(x, sy, 196, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  });
  BOTTLES.forEach((b) => { const sy = CY - (yOf(b) - y); if (!s.bottles[b] && sy > -60 && sy < H + 60) bottle(ctx, LADDER + 92, sy); });
  if (k?.kind === 'level') { const ok = Math.abs(k.aim - k.off) <= LEVEL, c = ok ? '#8dffb0' : '#ffb199'; ctx.setLineDash([12, 10]); line(ctx, c, 5, [[LADDER + 60, CY - lift - LEVEL], [SIDE - 40, CY - lift - LEVEL]]); line(ctx, c, 5, [[LADDER + 60, CY - lift + LEVEL], [SIDE - 40, CY - lift + LEVEL]]); ctx.setLineDash([]); }
  climber(ctx, LADDER, CY - lift, y / 40 * Math.PI, k ? 1 + (k.kind === 'press' ? k.gauge : 0) : 0); if (k) inHand(ctx, STOPS[s.near].id, LADDER + 122 + (k.kind === 'press' ? k.gauge * 14 : 0) + 14, CY - lift - 14);
}
function drawWalk() {
  outside(ctx, calm ? 0 : clock, s.mode === 'lit' || s.why === 'fixed'); const g = REPAIRS[s.repairs];
  if (g && !s.task) { const r = 46 + (calm ? 0 : Math.sin(clock * 4) * 5); glow(ctx, g.x, g.y, 90, '255,229,138', 0.6); ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(g.x, g.y, r, 0, 7); ctx.stroke(); }
  if (s.repairs > 1) glow(ctx, 560, 205, 100, '255,240,190', 0.9);
  const sag = 60 + Math.sin(clock) * 10; ctx.strokeStyle = '#e0793a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(626, 430); ctx.quadraticCurveTo((s.x + 626) / 2, Math.max(s.wy, 430) + sag, s.x, s.wy + 20); ctx.stroke();
  const off = s.task ? 46 : 0; floater(ctx, s.x + off * 0.6, s.wy + off, s.vx * 0.0016, calm ? 0 : clock, jet);
}
function gauge(k) {
  const x = 60, w = 600, y = 592, bar = (a, b, c) => { ctx.fillStyle = c; ctx.fillRect(x + a * w, y + 6, (b - a) * w, 48); }; box(ctx, 34, 572, 652, 100, 20, '#4a2f1c'); ctx.fillStyle = '#1b2a33'; ctx.fillRect(x, y + 6, w, 48);
  const good = lin(ctx, 0, y, 0, y + 54, '#a8f5b4', '#3fb765', '#23783f');
  if (k.kind === 'swing') { bar((k.zone - ZONE + 1) / 2, (k.zone + ZONE + 1) / 2, good); const m = x + (k.mark + 1) / 2 * w; box(ctx, m - 9, y - 8, 18, 76, 6, '#ffd36a'); }
  else if (k.kind === 'press') { bar(...GREEN, good); bar(0, Math.min(1, k.gauge), 'rgba(255,196,84,.85)'); line(ctx, '#fff3cf', 7, [[x + k.gauge * w, y - 2], [x + k.gauge * w, y + 62]]); }
  else { bar(0, k.prog, good); text('Hold it level', 360, y + 43, 36, '#fff', 'center'); }
}
function hud() {
  for (const p of pops) { ctx.globalAlpha = Math.min(1, (1.3 - p.t) * 2.5); text(p.text, Math.min(560, Math.max(160, p.x)), Math.max(150, p.y - (calm ? 0 : p.t * 46)), 42, p.c, 'center'); } ctx.globalAlpha = 1;
  const alt = s.mode === 'climb' ? altitudeAt(s.y) : 400000, a = air(alt), low = s.air < 25; ctx.fillStyle = lin(ctx, 0, 0, 0, 128, 'rgba(5,16,32,.8)', 'rgba(5,16,32,.62)'); ctx.beginPath(); ctx.roundRect(8, 8, 704, 112, 18); ctx.fill();
  text(altText(alt), 26, 56, 46, '#ffe58a'); text(`${Math.round(a.c)} °C`.replace('-', '−'), 392, 54, 38, '#fff', 'center'); text(pressureText(a.pa), 694, 54, 38, '#fff', 'right');
  ctx.fillStyle = '#0b1a28'; ctx.beginPath(); ctx.roundRect(24, 70, 440, 40, 20); ctx.fill(); ctx.fillStyle = low ? lin(ctx, 0, 70, 0, 110, '#ffd0c0', '#ef5a3c', '#a02a18') : lin(ctx, 0, 70, 0, 110, '#d6fff2', '#3fb79c', '#1c7463'); ctx.beginPath(); ctx.roundRect(24, 70, Math.max(40, 440 * s.air / 100), 40, 20); ctx.fill(); text(`Oxygen ${Math.ceil(s.air)}`, 244, 103, 36, '#fff', 'center'); text(clockText(s), 694, 104, 40, s.t > 360 ? '#ffb199' : '#fff', 'right');
}
start(); view.onresize = draw;
// For the browser checks.
if (practice) window.orbit = () => ({ mode: s.mode, near: s.near, wait: s.wait, held: s.held, task: s.task && { ...s.task }, x: s.x, wy: s.wy, vx: s.vx, vy: s.vy, repairs: s.repairs, y: s.y, over: s.over, air: s.air, top: TOP });
