import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { SIZE, BELL_Y, LAMP_Y, SPEED, RUN, VIEW, ZONES, CREATURES, AIR, LOG_TIME, create, step, fire, lamp, leanOf, inLight, zoneAt, depth } from './logic.js';
import { LOOK, TILE, BELL, water, scenery, shafts, cone, bell, bubble, burr, ledge, surface, floor, bigEye, ripple } from './art.js';
import { creature } from './creatures.js';

const params = new URLSearchParams(location.search), run = Math.min(RUN, Math.max(8, Number(params.get('run')) || RUN));
const practice = params.has('run') || params.has('seed'); // test modes save nothing
const app = mount({ slug: 'abyss-drop', how: [
  'Sink to the bottom and log creatures on the way.',
  'Steer left and right: drag, or use the arrow keys.',
  'Hold a creature in the lamplight until its ring fills.',
  `Bubbles give air. Spiny things take it. The bright lamp (Space) costs ${AIR.flare}.`,
  'New this dive: 150 points. Seen again: 20. Depth: up to 1,000.',
] });
document.head.append(el('style', { textContent: `@media(max-width:560px){#status{min-height:3em}}
#journal{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:4px;margin-top:12px}
#journal button{padding:2px;min-height:48px;border-radius:9px;background:#d9cba9;box-shadow:inset 0 0 0 1px #0002}
#journal button.new{background:#fff3c0;box-shadow:inset 0 0 0 2px #b98431}
#journal button.none{background:#17363a}
#journal canvas{width:100%;max-width:52px;aspect-ratio:120/96}
#note{min-height:4.5em;margin:10px 0 0}` }));
const view = board(app.stage, SIZE, SIZE, 'Diving bell. Arrow keys steer left and right, Space is the bright lamp.');
const { canvas, ctx, point } = view, flareBtn = el('button', { textContent: 'Bright lamp' }), count = el('span'); app.controls.append(flareBtn, count);
const calm = reducedMotion(), art = {}, get = (k, f) => (art[k] ||= f());
const jobs = [() => bellArt(), () => get('shafts', shafts), () => get('floor', floor), () => get('burr', burr), () => get('bubble', bubble)];
for (let z = 0; z < 6; z++) { jobs.push(() => waterOf(z), () => strip(z, false), () => strip(z, true), () => beam(z, 0), () => beam(z, 1)); CREATURES.filter((c) => c.zone === z).forEach((c) => jobs.push(() => creature(c.id, z))); }
const bellArt = () => get('bell', bell), waterOf = (z) => get(`w${z}`, () => water(z)), strip = (z, n) => get(`s${z}${n}`, () => scenery(z, n));
const beam = (z, f) => get(`c${z}${f}`, () => { const l = lamp({ flare: f }); return cone(l.half, l.reach, LOOK[z].beam, f ? 1.15 : 0.95); });
// Deeper art is painted in small pieces so that play never hitches.
(function warm() { const j = jobs.shift(); if (j) { j(); setTimeout(warm, 12); } })();

let s, mode, target = null, keys = new Set(), pops, trail, clock = 0, camera, outro, banner, stop, seenZone, shake, beep, motes;
const JKEY = 'df:journal:abyss-drop', saved = () => { try { const j = JSON.parse(localStorage.getItem(JKEY)); return Array.isArray(j) ? CREATURES.map((c) => c.id).filter((id) => j.includes(id)) : []; } catch { return []; } };
function start() {
  s = create(`${params.get('seed') || Math.random()}`, run); mode = 'ready'; target = null; pops = []; trail = []; camera = 0; outro = 0; banner = 0; seenZone = -1; shake = 0; beep = 0;
  motes = Array.from({ length: calm ? 24 : 64 }, () => ({ x: Math.random() * SIZE, y: Math.random() * SIZE, d: 0.4 + Math.random() * 0.9, p: Math.random() * 6 }));
  app.status('Drag or press an arrow key to drop.'); tally(); stop?.(); stop = animate(frame);
}
const tally = () => { count.textContent = `Journal ${s.log.length} of 18`; };
function begin() { if (mode !== 'ready') return; mode = 'dive'; noise(0.5, { freq: 500, gain: 0.3 }); app.status('Sinking. Keep creatures in the light.'); }
function flare() { begin(); if (mode === 'dive' && fire(s)) { tone(300, 0.5, { to: 900, gain: 0.07 }); noise(0.3, { freq: 4000, gain: 0.08 }); } }
flareBtn.onclick = flare;
canvas.onpointerdown = (e) => { if (!e.isPrimary) return; canvas.setPointerCapture(e.pointerId); begin(); target = point(e).x; };
canvas.onpointermove = (e) => { if (e.isPrimary && mode === 'dive' && (e.pointerType === 'mouse' || e.buttons)) target = point(e).x; };
canvas.onpointerup = canvas.onpointercancel = (e) => { if (e.isPrimary && e.pointerType !== 'mouse') target = null; };
const DIRS = { ArrowLeft: -1, ArrowRight: 1, KeyA: -1, KeyD: 1 }, open = () => document.querySelector('dialog[open]');
addEventListener('keydown', (e) => {
  if (e.metaKey) keys.clear(); // macOS sends no keyup while Command is held
  if (open() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (DIRS[e.code]) { e.preventDefault(); begin(); target = null; keys.add(e.code); }
  else if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); if (!e.repeat) flare(); }
});
addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); target = null; });
function handle(e) {
  if (e.type === 'log') {
    const { o } = e; pops.push({ x: o.x, y: o.y - s.y - 50, t: 0, text: `+${e.pts}`, c: '#ffe58a' });
    const m = e.first ? `${o.name}: ${o.note}` : `${o.name}, again.`; app.status(m); if (e.first) app.announce(m);
    tone(660, 0.12, { type: 'triangle' }); tone(e.first ? 990 : 740, 0.3, { type: 'triangle', delay: 0.09 }); tally();
  }
  if (e.type === 'air') { pops.push({ x: e.o.x, y: e.o.y - s.y, t: 0, text: 'air', c: '#d9fbff' }); tone(420, 0.16, { to: 980, gain: 0.1 }); }
  if (e.type === 'hit') { shake = 0.4; noise(0.3, { freq: 380, gain: 0.45 }); tone(190, 0.35, { to: 90, type: 'triangle', gain: 0.16 }); pops.push({ x: s.x, y: BELL_Y - 90, t: 0, text: `-${AIR.hit} air`, c: '#ffb199' }); }
  if (e.type === 'end') { mode = 'outro'; outro = 0; if (s.bottom) { app.status('The bottom. Wait. Did that move?'); tone(70, 1.8, { gain: 0.25, to: 45 }); } else { app.status('Out of air. The barge winds you in.'); chime(false); } }
}
function finish() {
  mode = 'done'; const all = [...new Set([...saved(), ...s.log])]; if (!practice) try { localStorage.setItem(JKEY, JSON.stringify(all)); } catch {}
  const note = el('p', { id: 'note', textContent: 'Tap a creature to read its page.' }), grid = el('div', { id: 'journal' });
  for (const c of CREATURES) {
    const has = all.includes(c.id), k = el('canvas', { width: 128, height: 104 }), img = creature(c.id, c.zone); k.getContext('2d').drawImage(img.bright, 0, 0, 128, 104);
    if (!has) { const x = k.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3d6468'; x.fillRect(0, 0, 128, 104); }
    const b = el('button', { type: 'button', className: has ? (s.log.includes(c.id) ? 'new' : '') : 'none' }, k); b.setAttribute('aria-label', has ? c.name : `Not found yet: ${ZONES[c.zone]}`);
    b.onclick = () => { note.textContent = has ? `${c.name}, ${ZONES[c.zone]}. ${c.note}` : `Not found yet. Lives in ${ZONES[c.zone]}.`; }; grid.append(b);
  }
  note.setAttribute('aria-live', 'polite');
  const where = s.bottom ? 'You reached the bottom. It noticed.' : `You ran out of air in ${ZONES[zoneAt(s)]}, ${depth(s)} glooms down.`;
  app.finish({ score: s.score, save: !practice, headline: `${s.score.toLocaleString('en')} points`, detail: el('div', {}, el('p', { textContent: `${where} ${s.log.length} of 18 creatures logged this dive, ${all.length} in your journal.` }), grid, note),
    share: `I sank ${depth(s)} glooms and logged ${s.log.length} of 18 creatures. ${s.score.toLocaleString('en')} points.${s.bottom ? ' Something down there blinked.' : ''}`, format: (n) => n.toLocaleString('en'), onReplay: () => { start(); canvas.focus({ preventScroll: true }); } });
}
function frame(dt) {
  if (!open()) {
    clock += dt; shake = Math.max(0, shake - dt);
    if (mode === 'dive') {
      const push = [...keys].reduce((a, k) => a + DIRS[k], 0); step(s, dt, { target, push: Math.sign(push) }).forEach(handle); camera = s.y;
      const z = zoneAt(s); if (z !== seenZone) { seenZone = z; banner = 2.6; app.announce(ZONES[z]); }
      if (s.air < 25 && !s.over && (beep -= dt) <= 0) { beep = 1; tone(880, 0.08, { gain: 0.06 }); }
      flareBtn.setAttribute('aria-disabled', String(s.flare > 0 || s.air <= AIR.flare + 1));
    } else if (mode === 'outro') { outro += dt; if (!s.bottom) camera = Math.max(0, camera - dt * 1500 * Math.min(1, outro)); if (outro > (s.bottom ? 2.6 : 1.5)) finish(); }
    banner = Math.max(0, banner - dt); for (const p of pops) p.t += dt; pops = pops.filter((p) => p.t < 1.2);
    const v = mode === 'dive' ? SPEED : 0;
    for (const m of motes) { m.y -= (v * m.d + 8) * dt; m.x += Math.sin(clock + m.p) * 8 * dt; if (m.y < -10) { m.y = SIZE + 10; m.x = Math.random() * SIZE; } }
    if (!calm && mode !== 'done' && Math.random() < dt * 5) trail.push({ x: s.x + (Math.random() - 0.5) * 60, y: BELL_Y + 30, r: 3 + Math.random() * 7, p: Math.random() * 6 });
    for (const b of trail) { b.y -= (v + 90) * dt; b.x += Math.sin(clock * 5 + b.p) * 26 * dt; } trail = trail.filter((b) => b.y > -20);
  }
  if (mode !== 'done') draw();
}
function text(t, x, y, size, c, align = 'center') { ctx.font = `800 ${size}px ui-rounded,system-ui,sans-serif`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = 'rgba(4,20,34,.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); }
function backdrop(z, a) {
  ctx.globalAlpha = a; ctx.drawImage(waterOf(z), 0, 0, SIZE, SIZE);
  for (const [n, k] of [[false, 0.35], [true, 0.72]]) { const y = -((camera * k) % TILE), x = calm ? 0 : Math.sin(clock * 0.5 + (n ? 1 : 0)) * 5, img = strip(z, n); ctx.drawImage(img, x - 6, y, SIZE + 12, TILE); if (y < SIZE - TILE) ctx.drawImage(img, x - 6, y + TILE - 1, SIZE + 12, TILE); }
  ctx.globalAlpha = 1;
}
function animal(o) {
  const y = o.y - camera, img = creature(o.id, o.zone), h = o.w * img.bright.height / img.bright.width, on = mode === 'dive' && inLight(s, o);
  o.a = (o.a || 0) + ((o.logged ? 0.85 : on ? 1 : 0) - (o.a || 0)) * 0.14; o.f = (o.f ?? 1) + ((o.face || 1) - (o.f ?? 1)) * 0.12;
  ctx.save(); ctx.translate(o.x, y); ctx.scale(Math.abs(o.f) < 0.2 ? 0.2 * (o.face || 1) : o.f, 1);
  const t = clock * (o.move === 'dart' ? 9 : 4.5) + o.phase, bob = o.move === 'bob' && !calm ? 1 + Math.sin(t * 0.7) * 0.05 : 1, amp = calm || o.move === 'bob' ? 0 : o.w * 0.045;
  if (!amp) ctx.scale(1 / bob, bob);
  const put = (c) => (amp ? ripple(ctx, c, o.w, h, t, amp) : ctx.drawImage(c, -o.w / 2, -h / 2, o.w, h));
  put(img.dark); if (o.a > 0.02) { ctx.globalAlpha = o.a; put(img.bright); }
  if (img.glow) { ctx.globalAlpha = 0.8 + 0.2 * Math.sin(clock * 2.4 + o.phase); ctx.globalCompositeOperation = 'lighter'; put(img.glow); }
  ctx.restore();
  if (!o.logged && o.lit > 0) { const R = o.w * 0.62; for (const [w, c, k] of [[11, 'rgba(4,20,34,.55)', 1], [6, '#ffe58a', o.lit / LOG_TIME]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(o.x, y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k)); ctx.stroke(); } }
}
function draw() {
  const span = s.length / 6, z = zoneAt(s, camera + VIEW), into = Math.min(6, (camera + VIEW) / span) - z, mix = z < 5 ? Math.max(0, (into - 0.86) / 0.14) : 0, deep = camera / s.length;
  ctx.save(); if (shake && !calm) ctx.translate(Math.sin(clock * 70) * 12 * shake, Math.cos(clock * 57) * 9 * shake);
  backdrop(z, 1); if (mix > 0) backdrop(z + 1, mix);
  const sun = Math.max(0, 1 - deep * 2.1); if (sun > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = sun * (calm ? 0.8 : 0.7 + 0.2 * Math.sin(clock * 0.7)); ctx.drawImage(art.shafts, Math.sin(clock * 0.25) * 24, 0, SIZE, SIZE); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  if (camera < 260) { ctx.save(); ctx.translate(0, 90 - camera); surface(ctx, calm ? 0 : clock); ctx.restore(); }
  const bed = s.length - camera + 420; if (bed < SIZE + 60) { ctx.drawImage(art.floor, 0, bed, SIZE, 350); if (s.bottom && mode !== 'dive') { ctx.save(); ctx.translate(360, bed + 170); const k = Math.min(1, Math.max(0, outro - 0.5) / 0.6); bigEye(ctx, k * (outro > 1.75 && outro < 1.9 ? 0.05 : 1), Math.sin(outro * 3) * 26 + (s.x - 360) * 0.08); ctx.restore(); } }
  // The beam goes behind the animals: their lit sprites already show the light.
  const lean = leanOf(s), l = s.flare > 0 ? 1 : 0;
  if (mode !== 'outro' || s.bottom) { const c = beam(z, l); ctx.save(); ctx.translate(s.x, BELL_Y + LAMP_Y); ctx.rotate(-lean); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = l ? Math.min(1, s.flare * 3) : 0.9 + (calm ? 0 : Math.sin(clock * 11) * 0.04); ctx.drawImage(c, -c.width / 2, 0); ctx.restore(); }
  for (const o of s.things) {
    const y = o.y - camera; if (y < -120 || y > SIZE + 120 || o.gone) continue;
    if (o.kind === 'creature') animal(o);
    else if (o.kind === 'bubble') { const r = o.r * (calm ? 1 : 1 + 0.05 * Math.sin(clock * 4 + o.y)); ctx.drawImage(art.bubble, o.x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3); }
    else if (o.kind === 'burr') { ctx.save(); ctx.translate(o.x, y); ctx.rotate(calm ? 0 : Math.sin(clock + o.phase) * 0.3); ctx.drawImage(art.burr, -50, -50, 100, 100); ctx.restore(); }
    else { const img = (o.img ||= ledge(o.w, o.h, zoneAt(s, o.y))); ctx.save(); ctx.translate(o.side < 0 ? 0 : SIZE, y - o.h / 2 - 24); ctx.scale(-o.side, 1); ctx.drawImage(img, 0, 0); ctx.restore(); }
  }
  // Cable and bell.
  const top = Math.min(BELL_Y - 72, Math.max(-10, 18 - camera)); ctx.strokeStyle = '#1d1711'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(camera < 200 ? 360 : s.x - lean * 160, top); ctx.lineTo(s.x, BELL_Y - 66); ctx.stroke(); ctx.strokeStyle = '#b79a6a'; ctx.lineWidth = 1.6; ctx.stroke();
  for (const b of trail) ctx.drawImage(art.bubble, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  ctx.save(); ctx.translate(s.x, BELL_Y - 62); ctx.rotate(-lean * 0.45 + (calm ? 0 : Math.sin(clock * 1.7) * 0.025)); if (s.safe && !calm && Math.sin(clock * 30) > 0) ctx.globalAlpha = 0.6; const k = 0.8; ctx.drawImage(bellArt(), -BELL.ox * k, 62 - BELL.oy * k, BELL.w * k, BELL.h * k); ctx.restore();
  ctx.fillStyle = LOOK[z].mote; for (const m of motes) { ctx.globalAlpha = 0.25 + 0.3 * m.d; const r = 1.2 + m.d * 1.8; ctx.fillRect(m.x, m.y, r, r); } ctx.globalAlpha = 1;
  ctx.restore();
  hud();
}
function hud() {
  for (const p of pops) { ctx.globalAlpha = Math.min(1, (1.2 - p.t) * 2.5); text(p.text, Math.min(640, Math.max(80, p.x)), Math.max(100, p.y - (calm ? 0 : p.t * 50)), 38, p.c); } ctx.globalAlpha = 1;
  const low = s.air < 25, w = 190; ctx.fillStyle = 'rgba(4,20,34,.72)'; ctx.beginPath(); ctx.roundRect(16, 16, w + 12, 46, 23); ctx.fill();
  const g = ctx.createLinearGradient(0, 22, 0, 56); g.addColorStop(0, low ? '#ffd0c0' : '#e6fdff'); g.addColorStop(0.5, low ? '#ef5a3c' : '#54c4dd'); g.addColorStop(1, low ? '#a02a18' : '#1f7f9e'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(22, 22, Math.max(34, w * s.air / 100), 34, 17); ctx.fill();
  text(`Air ${Math.ceil(s.air)}`, 118, 52, 36, '#fff'); text(`★ ${s.score.toLocaleString('en')}`, SIZE - 18, 52, 38, '#ffe58a', 'right'); text(`${depth(s).toLocaleString('en')} glooms`, SIZE - 18, 100, 36, '#fff', 'right');
  if (banner > 0 && mode === 'dive') { ctx.globalAlpha = Math.min(1, banner * 2, (2.6 - banner) * 4); text(ZONES[seenZone], SIZE / 2, 668, 54, '#fff6d8'); ctx.globalAlpha = 1; }
}
for (const j of jobs.splice(0, 9)) j();
start(); view.onresize = draw;
