import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { JOBS, MATTER } from './jobs.js';
import { LIMITS, sizeAt, crater, impact, goals, bias, round2, metres, plinks, paperwork, kettles, create, launch, advance, total, pack, unpack } from './logic.js';
import { W, H, GROUND, scene, comet, wait, target, glow, officer } from './art.js';

const KEY = 'df:run:comet-complaint', MAX = JOBS.length * 3;
const app = mount({ slug: 'comet-complaint', how: [
  'Set the comet’s size, speed, angle and material. Tap the ground to aim.',
  'Do what the form asks. Everybody left yesterday, by coach.',
  'The forecast is always wrong, but by the same amount all job long.',
  'One comet: three stars. Two: two stars. More: one star.',
  'Figures are rough: a real crater formula with the air left out.',
] });
document.head.append(el('style', { textContent: `
.play{max-width:720px}#status{margin-bottom:8px;white-space:nowrap;min-height:1.5em}.board{touch-action:pan-y}
#controls.desk{display:block;margin:16px 0 0}
.form{padding:7px 12px 8px;border-radius:12px;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#ecdcbd);line-height:1.25;min-height:84px}.form p{margin:0 0 5px;font-weight:650;font-size:.95rem}.form ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:4px 6px}.form li{padding:2px 9px;border-radius:9px;background:#2a1c1114;font-size:.84rem;font-weight:650}.form li.yes{background:#2f6b46;color:#fff}.form li.no{background:#a5331f;color:#fff}
.panel{min-height:226px;margin-top:8px}.dials{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px}.dials label{display:block;font-size:.9rem;line-height:1.2}.dials span{display:flex;justify-content:space-between;color:var(--dim)}.dials b{color:var(--ink);font-variant-numeric:tabular-nums}
.dials input{width:100%;height:44px;margin:-4px 0 -6px;accent-color:#d9ab55;display:block;touch-action:pan-y}.dials .shut{opacity:.55}
.matter{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 8px}.matter button{padding:4px;font-size:.84rem;line-height:1.1;min-width:0}.matter [aria-pressed=true]{color:#2a1804;background:linear-gradient(#f6d794,#d3a147);box-shadow:inset 0 1px 0 #fff3cf,inset 0 -3px 0 #9a6a20}
.go{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;min-height:48px;margin-top:8px}.go p{margin:0;font-size:.92rem;line-height:1.25;color:var(--dim)}.go b{color:var(--ink)}.go div{display:flex;gap:8px}
.claim{display:grid;grid-template-columns:78px minmax(0,1fr);gap:4px 12px;padding:9px 12px;border-radius:12px;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#efe1c4);line-height:1.27;font-size:.92rem;min-height:170px;align-content:start}.claim canvas{width:78px;height:78px;border-radius:9px}.claim p{margin:0}.claim .q{font-weight:700;font-size:1rem}.claim .sum{font-variant-numeric:tabular-nums}.claim .all{grid-column:1/-1}.claim .rough{font-size:.8rem;color:#5c4a3a}
.foot{display:flex;justify-content:space-between;gap:8px;margin-top:10px}.foot button{padding:4px 12px;font-size:.88rem}
@media(max-width:380px){.form{padding:6px 9px 7px;min-height:80px}.form p{font-size:.86rem;margin-bottom:4px}.form li{font-size:.78rem;padding:2px 7px}.matter button{font-size:.76rem}.panel{min-height:216px;margin-top:6px}.claim{font-size:.84rem;padding:8px 10px;grid-template-columns:62px minmax(0,1fr)}.claim canvas{width:62px;height:62px}.claim .q{font-size:.92rem}#controls.desk{margin-top:13px}.go p{font-size:.86rem}.go button{padding:6px 13px}}
@media(min-width:640px) and (min-height:501px){#stage{max-width:calc((100svh - 545px)*1.8);margin:0 auto}.form{min-height:62px}}
@media(max-height:500px) and (min-width:560px){.play{max-width:844px;grid-template-columns:min(44%,calc((100svh - 120px)*1.8)) minmax(0,1fr)}#controls.desk{margin:0}.play h1{display:none}.form{min-height:0;padding:5px 10px 6px}.form p{font-size:.86rem;margin-bottom:3px}.form li{font-size:.76rem;padding:1px 7px}.panel{min-height:0;margin-top:5px}.dials{gap:0 14px}.dials label{font-size:.82rem}.dials input{margin:-9px 0 -10px}.matter{margin:4px 0}.go{margin-top:4px}.claim{min-height:0;font-size:.82rem;padding:6px 10px;grid-template-columns:52px minmax(0,1fr);gap:2px 10px}.claim canvas{width:52px;height:52px}.claim .q{font-size:.88rem}.foot{margin-top:5px}}
` }));
const view = board(app.stage, W, H, 'The place, seen from the side. Tap to aim, or use the Aim slider.'), { canvas, ctx } = view;
const ask = el('p'), list = el('ul'), form = el('div', { className: 'form' }, ask, list), panel = el('div', { className: 'panel' }), freeB = el('button', { className: 'quiet' }), over = el('button', { className: 'quiet' });
app.controls.className = 'desk'; app.controls.append(form, panel, el('div', { className: 'foot' }, freeB, over));

const read = () => { try { return unpack(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }, save = () => { try { localStorage.setItem(KEY, JSON.stringify(pack(s))); } catch {} };
const still = reducedMotion(), fresh = () => create(Math.floor(Math.random() * 4294967296));
let s, free = null, phase = 'plan', result = null, t = 0, at = 0, bits = [], guard = 0, sureAt = 0, note = '', fall = 1;
const dials = { u: 0.35, size: 0, matter: 'stone', speed: 30, angle: 50, aim: 0 };
const base = () => JOBS[free ?? s.job], job = () => (free === null ? base() : { ...base(), only: null, speed: 0, goal: {} });
const real = () => ({ ...dials, matter: job().only || dials.matter, speed: job().speed || dials.speed });

// Dials: built once, so a slider keeps its focus while it moves.
const dial = (name, min, max, step, get, set, show) => { const b = el('b'), input = el('input', { type: 'range', min, max, step, ariaLabel: name }), box = el('label', {}, el('span', {}, name, b), input); input.oninput = () => { set(Number(input.value)); note = ''; plan(); }; return { box, input, paint(shut) { input.value = get(); input.disabled = !!shut; box.classList.toggle('shut', !!shut); const text = show(); b.textContent = text; input.setAttribute('aria-valuetext', text); } }; };
const knobs = [
  dial('Size', 0, 100, 1, () => dials.u * 100, (v) => { dials.u = v / 100; }, () => `${sizeAt(dials.u)} m`), dial('Speed', LIMITS.speed[0], LIMITS.speed[1], 1, () => real().speed, (v) => { dials.speed = v; }, () => `${real().speed} km/s`),
  dial('Angle', LIMITS.angle[0], LIMITS.angle[1], 1, () => dials.angle, (v) => { dials.angle = v; }, () => `${dials.angle}°`), dial('Aim', 0, 200, 1, () => dials.aim / job().span * 200, (v) => { dials.aim = v / 200 * job().span; }, () => `${Math.round(dials.aim)} m`),
];
const mats = Object.entries(MATTER).map(([k, [name]]) => el('button', { className: 'quiet', textContent: name, onclick: () => { dials.matter = k; plan(); } })), say = el('p'), goB = el('button', { textContent: 'Drop it', onclick: () => drop() });
const planner = [el('div', { className: 'dials' }, ...knobs.map((k) => k.box)), el('div', { className: 'matter' }, ...mats), el('div', { className: 'go' }, say, goB)];
function plan() {
  goB.disabled = false; dials.size = sizeAt(dials.u); const j = job(), d = real(); knobs[0].paint(); knobs[1].paint(j.speed); knobs[2].paint(); knobs[3].paint(); mats.forEach((b, i) => { const k = Object.keys(MATTER)[i]; b.setAttribute('aria-pressed', String(k === d.matter)); b.disabled = !!j.only && k !== j.only; });
  const guess = round2(crater({ size: d.size, density: MATTER[d.matter][1], speed: d.speed, angle: d.angle }).width * (free === null ? bias(s.seed, s.job) : 1)); say.replaceChildren(free === null ? 'Forecast: a crater ' : 'Crater: ', el('b', { textContent: `about ${metres(guess)}` }), note ? el('span', { textContent: `. ${note}` }) : ' wide'); draw();
}
function brief(r = null) { const j = job(); ask.textContent = free === null ? j.ask : 'No form, no target, no shame. The coach has left.'; const g = free === null ? goals(j, r) : [{ text: 'Do as you like' }]; list.replaceChildren(...g.map((q) => el('li', { className: r && free === null ? (q.ok ? 'yes' : 'no') : '', textContent: r && free === null ? `${q.ok ? '✓' : '✗'} ${q.text}` : q.text, ariaLabel: r && free === null ? `${q.ok ? 'Done' : 'Missed'}: ${q.text}` : null }))); }
function status() { app.status(free === null ? `Job ${s.job + 1}/${JOBS.length} · ${base().place} · ${total(s)} stars` : `Free fall · ${base().place}`); freeB.textContent = free === null ? 'Free fall' : 'Back to work'; }
function set(keep) { phase = 'plan'; result = null; bits = []; if (!keep) { dials.aim = job().span / 2; note = ''; } status(); brief(); panel.replaceChildren(...planner); plan(); }
function drop() {
  if (phase !== 'plan' || performance.now() < guard) return; dials.size = sizeAt(dials.u); const d = real(); result = free === null ? launch(s, d) : { ...impact(job(), d), ok: true, stars: 0 }; result.dials = d; if (free === null) save(); at = 0; bits = []; fall = still ? 0 : 1.25 - d.speed / 140; phase = still ? 'boom' : 'fall';
  goB.disabled = true; for (const k of knobs) k.input.disabled = true; for (const b of mats) b.disabled = true; if (!still) { noise(fall, { freq: 500, gain: 0.12 }); tone(900, fall, { type: 'sine', to: 160, gain: 0.07 }); } else bang();
}
function bang() {
  phase = 'boom'; at = 0; const big = Math.min(1, result.width / job().span); noise(1.1 + big, { freq: 160, gain: 0.35 }); tone(75, 0.9, { type: 'sine', to: 32, gain: 0.3 }); if (still) return; const x = result.x * W / job().span, r = Math.max(14, Math.min(300, result.width * W / job().span / 2));
  for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.3, v = 90 + Math.random() * (150 + r * 1.2); bits.push({ x: x + (Math.random() - 0.5) * r, y: GROUND, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 5, d: i % 3 === 0 }); }
}
function report() {
  phase = 'report'; bits = []; const r = result, j = job(), p = paperwork(j, r, r.ok, (s.seed % 1e6) + s.tries), cup = free === null ? s.tries : 1; brief(r); status(); guard = performance.now() + 350;
  const next = (text, fn, quiet = '') => el('button', { textContent: text, className: quiet, onclick: () => { if (performance.now() > guard) fn(); } }), last = s.job === JOBS.length - 1;
  const act = free !== null ? [next('Another place', () => { free = (free + 1) % JOBS.length; set(); focusGo(); }, 'quiet'), next('Again', () => { set(true); focusGo(); })] : r.ok ? [next(last ? 'File it all' : 'Next job', () => { if (advance(s)) { save(); set(); focusGo(); } else finish(); })] : [next('Try again', () => { note = `Last one: ${metres(r.width)}`; set(true); focusGo(); })];
  panel.replaceChildren(el('div', { className: 'claim' }, officer(r.ok ? 1 : 0, cup), el('div', {}, el('p', { className: 'q', textContent: `“${p.officer}”` }), el('p', { className: 'sum', textContent: `${metres(r.width)} wide, ${metres(r.depth)} deep. Bill: ${r.bill ? plinks(r.bill) : 'small change'}.` }), el('p', { textContent: `Enough heat for ${kettles(r.energy)} kettles.` })), ...p.complaints.map((c) => el('p', { className: 'all', textContent: c })), el('p', { className: 'all rough', textContent: 'All figures are rough. So was the night.' })),
    el('div', { className: 'go' }, el('p', {}, free !== null ? 'Claims, desk 4' : r.ok ? el('b', { textContent: `${r.stars} star${r.stars === 1 ? '' : 's'}` }) : `Forecast said ${metres(round2(r.width * bias(s.seed, s.job)))}`), el('div', {}, ...act)));
  app.announce(`${r.ok ? 'Done' : 'Not what they asked for'}. Crater ${metres(r.width)} wide, bill ${plinks(r.bill)}. ${goals(j, r).map((g) => `${g.ok ? 'Done' : 'Missed'}: ${g.text}`).join('. ')}`); if (free === null && r.ok) chime(true); else tone(230, 0.3, { type: 'triangle', to: 170, gain: 0.08 });
  act.at(-1).focus({ preventScroll: true }); draw();
}
const focusGo = () => { guard = performance.now() + 350; goB.focus({ preventScroll: true }); };
function finish() {
  const n = total(s); try { localStorage.removeItem(KEY); } catch {}
  app.finish({ score: n, format: (v) => `${v} of ${MAX} stars`, headline: `${n} of ${MAX} stars`, detail: el('div', {}, el('p', { textContent: n >= 26 ? 'The office would like you to stay. The office would like anybody to stay.' : n >= 18 ? 'Ten places, ten holes. The officer has gone home with a headache.' : 'Every form is filed. Some of them twice, in anger.' }), el('p', { textContent: 'The coach is back. They have noticed.' })), share: `I dropped ten comets on empty places and earned ${n} of ${MAX} stars.\nThe claims officer sighed ${Math.max(3, MAX - n)} times.`, onReplay: () => { s = fresh(); free = null; save(); set(); } });
}
freeB.onclick = () => { if (phase === 'fall' || phase === 'boom') return; if (free === null) { if (phase === 'report' && result.ok) { if (!advance(s)) return finish(); save(); } free = s.job; } else free = null; set(); };
function sure(v) { sureAt = v ? t + 4 : 0; over.textContent = v ? 'Sure? Tap again' : 'Start over'; }
over.onclick = () => { if (phase === 'fall' || phase === 'boom') return; if (!sureAt) { sure(true); app.announce('Press again to lose your stars and start over.'); return; } sure(false); s = fresh(); free = null; save(); set(); };
const aim = (e) => { dials.aim = Math.max(0, Math.min(job().span, view.point(e).x / W * job().span)); note = ''; plan(); }; let hold = false;
canvas.onpointerdown = (e) => { if (e.button) return; if (phase === 'boom' || phase === 'fall') { if (phase === 'boom' && at > 0.4) report(); return; } if (phase !== 'plan') return; hold = true; try { canvas.setPointerCapture(e.pointerId); } catch {} aim(e); };
canvas.onpointermove = (e) => { if (hold && phase === 'plan') aim(e); }; canvas.onpointerup = canvas.onpointercancel = () => { hold = false; };
canvas.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && phase === 'plan') { e.preventDefault(); dials.aim = Math.max(0, Math.min(job().span, dials.aim + d * job().span / 200)); note = ''; plan(); } else if (e.key === 'Enter' && !e.repeat && phase === 'plan') { e.preventDefault(); drop(); } };

function draw() {
  if (!s) return; const j = job(), k = W / j.span; ctx.save(); if (phase === 'plan') { const d = real(); scene(ctx, { job: j, plan: true, dials: d }); target(ctx, d.aim * k); const [x, y] = wait(j, d.aim, d.angle); comet(ctx, x, y, d, still ? 0 : t, still); }
  else if (phase === 'fall') { const d = result.dials, u = Math.min(1, at / fall) ** 1.6, [x, y] = wait(j, d.aim, d.angle), g = result.blocker < 0 ? GROUND : GROUND - (d.aim - result.x) * Math.tan(d.angle * Math.PI / 180) * k; scene(ctx, { job: j }); comet(ctx, x + (result.x * k - x) * u, y + (g - y) * u, d, t, false); }
  else {
    const u = phase === 'report' ? 9 : at, grow = still || phase === 'report' ? 1 : 1 - (1 - Math.min(1, u / 0.6)) ** 3, shake = still ? 0 : Math.max(0, 0.5 - u) * 7; ctx.translate(Math.sin(u * 15) * shake * 0.6, Math.cos(u * 12) * shake); scene(ctx, { job: j, crater: result, grow, heat: phase === 'report' ? 0.35 : 1, measure: phase === 'report' || u > 1.5 ? metres(result.width) : '' }); const x = result.x * k, r = Math.max(30, Math.min(330, result.width * k / 2));
    if (phase === 'boom' && !still) { const f = u < 0.14 ? u / 0.14 : Math.max(0, 1 - (u - 0.14) / 1.1); glow(ctx, x, GROUND - 10, 130 + r * 1.3, '255,214,140', 0.8 * f); const age = Math.min(1, u / 2.2); for (let i = 0; i < 11; i++) { const a = i / 10 * 2 - 1; glow(ctx, x + a * r * (1 + age * 0.9), GROUND - 10 - (1 - a * a) * r * (0.35 + age * 0.8), 26 + r * 0.32 + age * 34, '150,118,88', 0.62 * Math.min(1, u * 5) * (1 - age)); } for (const b of bits) { ctx.fillStyle = b.d ? '#d9b58a' : '#6b4a33'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); } }
  }
  ctx.restore();
}
view.onresize = draw; s = read() || fresh(); if (s.stars.length > s.job && !advance(s)) s = fresh(); sure(false); set();
animate((dt) => { if (document.querySelector('dialog[open]')) return; t += dt; at += dt; if (phase === 'fall' && at >= fall) bang(); else if (phase === 'boom') { for (const b of bits) { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter((b) => b.y < GROUND + 6); if (at > (still ? 0.7 : 2.3)) report(); } if (sureAt && t > sureAt) sure(false); if (phase !== 'report' && !(still && phase === 'plan')) draw(); });
