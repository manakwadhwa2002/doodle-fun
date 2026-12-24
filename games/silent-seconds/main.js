import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { tone, noise, chime } from '../../shared/audio.js';
import { ROUNDS, OVERRUN, TRICKS, makeRounds, error, total, lean } from './logic.js';
import { S, C, desk, crown, hand, flag, fog, glass, words, lamp, ripple, moth } from './art.js';

const SLUG = 'silent-seconds', quick = new URLSearchParams(location.search).has('quick');
const app = mount({ slug: SLUG, how: [
  'Press the watch to start it. After a second the glass fogs over.',
  'Press again when you think the target time has passed.',
  'Five rounds. Your score is your total error in seconds, so lower is better.',
  'Do not trust the ticking, the lamp or the moth.',
  'Keyboard: Space or Enter starts and stops the watch.',
] });
const { canvas, ctx } = board(app.stage, S, S, 'Stopwatch. Press Space or Enter to start and stop.');
const btn = el('button'), next = el('button', { hidden: true }); app.controls.append(btn, next);
const back = desk(), mist = fog(), shine = glass();
const INK = { ink: '#33261b', edge: 'rgba(250,244,230,.85)' }, FINGER = { ink: '#2c4246', edge: 'rgba(240,250,250,.55)' };
const clamp = (v) => Math.max(0, Math.min(1, v));

let i, rounds, errors, round, state, t0, elapsed, ticked, rung, stop, timer, lastKey = 0, view;

function draw() {
  const { time, mist: m, t } = view, calm = reducedMotion();
  ctx.drawImage(back, 0, 0, S, S); crown(ctx, view.down);
  if (state === 'shown') flag(ctx, round.target);
  if (m < 1) hand(ctx, time); // never drawn behind full fog, so it cannot be made out
  words(ctx, view.text, C.y + 104, 58, INK);
  if (m > 0) {
    ctx.save(); ctx.globalAlpha = m; ctx.drawImage(mist, 0, 0, S, S); ctx.restore();
    if (state === 'run' && !calm) { const last = round.ticks[ticked - 1]; if (last) ripple(ctx, (t - last) / 0.6); }
    words(ctx, `${round.target.toFixed(1)} s`, C.y + 6, 120, FINGER, m);
  }
  ctx.drawImage(shine, 0, 0, S, S);
  if (state === 'run' && !calm) {
    if (round.ticks.length) { // the lamp crosses once per false tick
      const a = ticked ? round.ticks[ticked - 1] : 0, b = round.ticks[ticked] ?? a + 1, half = (ticked % 2 ? 1 : -1) * Math.cos(clamp((t - a) / (b - a)) * Math.PI);
      lamp(ctx, half, clamp(t / 0.8) * 0.8);
    }
    if (round.bell) moth(ctx, (t - round.bell + 1.1) / 3.2, t);
  }
}
function load() {
  stop?.(); clearTimeout(timer); round = rounds[i]; state = 'idle'; ticked = 0; rung = false;
  view = { time: 0, mist: 0, t: 0, down: false, text: `${round.target.toFixed(1)} s` };
  btn.textContent = 'Start'; btn.hidden = false; next.hidden = true;
  const task = `Round ${i + 1} of ${ROUNDS}: stop at ${round.target.toFixed(1)} seconds`; app.status(task); app.announce(task); draw();
}
function start() { i = 0; errors = []; rounds = makeRounds(Math.floor(Math.random() * 2 ** 32), quick); load(); }
const click = (hi) => { noise(0.05, { freq: hi ? 3400 : 2400, gain: 0.3, q: 2 }); tone(hi ? 1500 : 1100, 0.04, { type: 'triangle', gain: 0.08 }); };

function press() {
  const now = performance.now();
  if (state === 'idle') {
    t0 = now; state = 'run'; btn.textContent = 'Stop'; click(true); stop = animate(tick);
  } else if (state === 'run' && now - t0 > 120) finishRound((now - t0) / 1000);
}
function tick() {
  const t = (performance.now() - t0) / 1000, clear = Math.min(1, round.target * 0.25);
  if (t >= round.target + OVERRUN) { finishRound(t); return false; }
  while (round.ticks[ticked] <= t) { ticked++; tone(ticked % 2 ? 1250 : 1000, 0.035, { type: 'triangle', gain: 0.09 }); noise(0.03, { freq: 3000, gain: 0.12, q: 3 }); }
  if (round.bell && !rung && t >= round.bell) { rung = true; tone(1046, 0.9, { gain: 0.1 }); tone(2637, 0.6, { gain: 0.035 }); }
  Object.assign(view, { t, time: t, down: t < 0.12, mist: clamp((t - clear) / 0.6) }); draw();
}
function finishRound(seconds) {
  stop?.(); state = 'shown'; elapsed = seconds; click(false); btn.hidden = true;
  const e = error(elapsed, round.target); errors.push(e);
  const how = e ? `${Math.abs(e).toFixed(2)} s ${e < 0 ? 'early' : 'late'}` : 'Exactly right';
  view.text = `${elapsed.toFixed(2)} s`; app.status(`${how}. ${TRICKS[round.trick]}`); app.announce(`You stopped at ${elapsed.toFixed(2)} seconds. ${how}.`);
  const from = view.mist;
  const settle = () => { Object.assign(view, { mist: 0, time: elapsed, down: false }); draw(); };
  if (reducedMotion()) settle();
  else stop = animate((dt, t) => { // fog clears while the hand runs round to the stopped time
    const k = clamp(t / 0.7); Object.assign(view, { mist: from * (1 - clamp(t / 0.35)), time: elapsed * (1 - (1 - k) ** 3), down: t < 0.12 }); draw(); return k < 1;
  });
  // A short wait, so a held key or double tap cannot skip the result.
  timer = setTimeout(() => {
    if (Math.abs(e) <= 0.15) chime(); next.textContent = i + 1 < ROUNDS ? 'Next round' : 'See your score'; next.hidden = false; next.focus({ preventScroll: true });
  }, 750);
}
function result() {
  const sum = total(errors), l = lean(errors), bars = errors.map((e) => (Math.abs(e) <= 0.15 ? '🟩' : Math.abs(e) <= 0.6 ? '🟨' : '🟥')).join('');
  const habit = Math.abs(l) < 0.05 ? 'Your inner clock keeps good time.' : `Your inner clock runs ${l < 0 ? 'fast' : 'slow'}: you stopped ${Math.abs(l).toFixed(2)} s ${l < 0 ? 'early' : 'late'} on average.`;
  app.finish({ score: sum, save: !quick, lowerIsBetter: true, format: (v) => `${v.toFixed(2)} s`, headline: `${sum.toFixed(2)} seconds off`, share: `${bars} ${sum.toFixed(2)} s off over ${ROUNDS} rounds`, onReplay: () => { start(); btn.focus({ preventScroll: true }); },
    detail: el('div', {}, el('p', { textContent: habit }), ...errors.map((e, k) => el('div', { textContent: `${rounds[k].target.toFixed(1)} s: ${Math.abs(e).toFixed(2)} s ${e < 0 ? 'early' : 'late'}` }))) });
}
next.onclick = () => { if (++i < ROUNDS) { load(); btn.focus({ preventScroll: true }); } else result(); };
for (const n of [canvas, btn]) n.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0) press(); });
// Assistive tools send a click with no pointer or key before it.
btn.onclick = (e) => { if (e.detail === 0 && performance.now() - lastKey > 500) press(); };
document.addEventListener('keydown', (e) => {
  if ((e.key !== ' ' && e.key !== 'Enter') || ![canvas, btn, document.body].includes(e.target) || document.querySelector('dialog[open]') || state === 'shown') return;
  e.preventDefault(); lastKey = performance.now(); if (!e.repeat) press();
});
document.addEventListener('keyup', (e) => { if (e.key === ' ' && e.target === btn) { e.preventDefault(); lastKey = performance.now(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'run') { load(); app.status(`Round restarted: stop at ${round.target.toFixed(1)} seconds`); } });
start();
new ResizeObserver(draw).observe(canvas);
