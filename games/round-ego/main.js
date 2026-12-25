import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { rng } from '../../shared/rng.js';
import { SHAPES, ORDER, APPEALS, BLANK, BLANK_SAID, SMALL_SAID, ASKED, judge, remark, title, mean, makePen, movePen } from './logic.js';
import { W, H, studio, ink, ideal, ring, stamp, nib, critic, gallery } from './art.js';

const app = mount({ slug: 'round-ego', how: [
  'Draw each shape in one stroke. Lift and it is judged.',
  'Size, place and speed do not matter. Only the shape does.',
  'Gold shows the ideal. The red ring marks your worst moment.',
  'You have three appeals. The new drawing counts, better or not.',
  'Keys: Up draws, Left and Right turn the pen, Enter hands it in.',
] });
document.head.append(el('style', { textContent: `
#controls.salon{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:16px 0}
.critic{display:grid;grid-template-columns:104px minmax(0,1fr);gap:12px;align-items:center}
.critic canvas{width:104px;height:104px;display:block;border:5px solid #c08d30;border-radius:4px;box-shadow:0 0 0 1px #6b430f,inset 0 0 8px #000,0 5px 12px #0008}
.critic div{position:relative;min-height:104px;padding:10px 13px;border-radius:12px;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#e9dabb);box-shadow:0 5px 12px #0006;display:flex;flex-direction:column;justify-content:center;line-height:1.32}
.critic div:before{content:"";position:absolute;left:-9px;top:44px;border:8px solid transparent;border-right-color:#f7efdf;border-left:0}
.critic p{margin:0;font-weight:650;text-wrap:pretty}.critic small{font-size:.88rem;font-weight:600;color:#7a2a18}
.does{display:grid;grid-template-columns:1fr 1.3fr;gap:10px}.does button{padding:8px 6px}.does button[aria-disabled=true]{opacity:.5;filter:grayscale(.7);cursor:default}
#r-detail canvas{width:100%;height:auto;display:block;border-radius:8px;margin-top:10px}
@media(max-width:380px){#controls.salon{margin:12px 0;gap:8px}.critic{grid-template-columns:78px minmax(0,1fr);gap:11px}.critic canvas{width:78px;height:78px;border-width:4px}.critic div{min-height:94px;padding:8px 10px;font-size:.94rem;line-height:1.28}}
@media(max-height:500px) and (min-width:560px){#controls.salon{margin:4px 0}.critic{grid-template-columns:84px minmax(0,1fr)}.critic canvas{width:84px;height:84px}}` }));
app.stage.closest('.play').style.setProperty('--below', '330px');
const view = board(app.stage, W, H, 'Drawing paper. Up arrow draws, left and right arrows turn the pen, Enter hands the drawing in.'), { canvas, ctx } = view;
const face = el('canvas', { width: 300, height: 300, ariaHidden: 'true' }), fc = face.getContext('2d'), said = el('p'), note = el('small');
const left = el('button', { className: 'quiet' }), right = el('button'); app.controls.className = 'salon';
app.controls.append(el('div', { className: 'critic' }, face, el('div', {}, said, note)), el('div', { className: 'does' }, left, right));

const calm = reducedMotion(), back = studio(), keys = {}, r = rng(`${Date.now()}`), off = (b, v) => b.setAttribute('aria-disabled', String(!!v));
let k, works, appeals, stage, stroke, pen, got, since, clock = 0, guard = 0, mood = 0, talk = 0, over, drawing = null, seen = 0;
const id = () => ORDER[k];

function start() { k = 0; works = []; appeals = APPEALS; over = false; mood = 0; ask(); }
function ask() {
  stage = 'draw'; stroke = []; got = null; pen = makePen(id(), r.range(0, 9)); drawing = null; guard = performance.now() + 450;
  say(ASKED[id()], ''); app.status(`Shape ${k + 1} of ${ORDER.length}: ${SHAPES[id()].ask}`); app.announce(`Shape ${k + 1} of ${ORDER.length}. Draw ${SHAPES[id()].ask}. ${ASKED[id()]}`); buttons();
}
function say(t, small) { said.textContent = t; note.textContent = small; note.hidden = !small; talk = calm ? 0 : Math.min(2.6, t.length * 0.035); }
function buttons() {
  const d = stage === 'draw'; left.textContent = d ? 'Blank (35%)' : `Appeal (${appeals})`; off(left, !d && !appeals);
  right.textContent = d ? 'Hand it in' : k + 1 === ORDER.length ? 'Open the gallery' : 'Next shape'; off(right, d && !pen.ink.length);
}
function hand(points) {
  if (stage !== 'draw') return; const j = judge(points, id());
  if (!j) { stroke = []; pen = makePen(id(), r.range(0, 9)); say(SMALL_SAID, 'That one was not counted.'); app.announce(`${SMALL_SAID} That one was not counted.`); tone(220, 0.15, { type: 'triangle' }); buttons(); return; }
  got = j; stroke = j.stroke; const good = j.score >= 97;
  settle(j.score, points, remark(id(), j.score, r), good ? 'No weak spot worth naming.' : `${j.worst.missing ? 'Missing ink' : 'Worst moment'}: ${j.where}.`);
}
function settle(score, points, words, small) {
  stage = 'judged'; since = 0; works[k] = { id: id(), score, points: points ? got.stroke : null }; mood = score >= 84 ? 1 : score >= 60 ? 0 : -1; guard = performance.now() + 450;
  say(words, small); app.status(`Shape ${k + 1} of ${ORDER.length}: ${score}%`); app.announce(`${score} percent. ${words} ${small}`); buttons(); right.focus({ preventScroll: true });
  noise(0.1, { freq: 280, gain: 0.45 }); if (score >= 84) { tone(523, 0.14, { type: 'triangle', delay: 0.15 }); tone(784, 0.25, { type: 'triangle', delay: 0.26 }); } else if (score < 60) tone(210, 0.4, { to: 120, type: 'triangle', delay: 0.15 });
}
left.onclick = () => {
  if (over || performance.now() < guard || left.ariaDisabled === 'true') return;
  if (stage === 'draw') { got = null; stroke = []; settle(BLANK, null, BLANK_SAID, ''); return; }
  appeals--; ask(); canvas.focus({ preventScroll: true });
};
right.onclick = () => {
  if (over || performance.now() < guard || right.ariaDisabled === 'true') return;
  if (stage === 'draw') { hand(pen.ink); return; }
  if (k + 1 === ORDER.length) { end(); return; } k++; ask(); canvas.focus({ preventScroll: true });
};
function end() {
  over = true; const m = mean(works.map((w) => w.score)), [name, line] = title(m), by = [...works].sort((a, b) => b.score - a.score), wall = gallery(works); wall.setAttribute('role', 'img'); wall.setAttribute('aria-label', `Your drawings: ${works.map((w) => `${w.id} ${w.score}%`).join(', ')}`);
  app.finish({ score: m, headline: `${m}%: ${name}`, detail: el('div', {}, el('p', { textContent: line }), wall), format: (v) => `${v}%`, onReplay: start,
    share: `${m}% with one pen: ${name}.\nBest: ${by[0].id} ${by[0].score}%. Worst: ${by.at(-1).id} ${by.at(-1).score}%.\nThe critic is still talking.` });
}

canvas.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button || stage !== 'draw' || over || performance.now() < guard - 200) return; canvas.setPointerCapture(e.pointerId);
  drawing = e.pointerId; pen = makePen(id(), r.range(0, 9)); const p = view.point(e); stroke = [[p.x, p.y]]; buttons();
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== drawing) return; const list = e.getCoalescedEvents?.() || []; for (const q of list.length ? list : [e]) { const p = view.point(q), z = stroke.at(-1); if (Math.hypot(p.x - z[0], p.y - z[1]) >= 1) stroke.push([p.x, p.y]); }
  if (clock - seen > 0.07) { seen = clock; noise(0.05, { freq: 3400, gain: 0.05 }); }
});
canvas.addEventListener('pointerup', (e) => { if (e.pointerId !== drawing) return; drawing = null; hand(stroke); });
canvas.addEventListener('pointercancel', (e) => { if (e.pointerId === drawing) { drawing = null; stroke = []; } });
const STEER = { ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right' };
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || stage !== 'draw' || document.querySelector('dialog[open]')) return;
  if (STEER[e.key]) { e.preventDefault(); if (drawing === null) { if (!pen.ink.length) stroke = []; keys[STEER[e.key]] = true; } } else if (e.key === 'ArrowDown') e.preventDefault();
  else if (e.key === 'Enter' && !e.repeat && !e.target.closest('button,a') && pen.ink.length) { e.preventDefault(); hand(pen.ink); }
});
const release = () => { keys.up = keys.left = keys.right = false; };
document.addEventListener('keyup', (e) => { if (STEER[e.key]) keys[STEER[e.key]] = false; }); addEventListener('blur', release); document.addEventListener('visibilitychange', release);

function draw() {
  ctx.drawImage(back, 0, 0, W, H); const judged = stage === 'judged', p = judged ? stroke : pen.ink.length ? pen.ink : stroke, q = calm ? 9 : since;
  ink(ctx, p, 9, judged && got && q > 0.7 ? got.off : null);
  if (judged && got) { ideal(ctx, got.ideal, Math.min(1, q / 0.7)); if (q > 0.8 && got.score < 97) ring(ctx, got.worst.x, got.worst.y, calm ? 0 : clock); }
  if (judged) stamp(ctx, works[k].score, q * 5); else if (drawing === null && (pen.ink.length || document.activeElement === canvas || keys.left || keys.right)) nib(ctx, pen, calm ? 0 : clock);
  canvas.dataset.pen = `${pen.x.toFixed(1)},${pen.y.toFixed(1)},${pen.a.toFixed(3)}`;
}
function frame(dt) {
  clock += dt; since += dt;
  if (stage === 'draw' && !document.querySelector('dialog[open]')) { const n = pen.ink.length; if (keys.up || keys.left || keys.right || pen.turn) movePen(pen, keys, dt); if (!n && pen.ink.length) buttons(); }
  draw(); talk = Math.max(0, talk - dt); const t = clock % 4.3;
  critic(fc, { ego: Math.min(1, (works.length - (stage === 'draw' && works[k] ? 1 : 0)) / 7), mood: stage === 'judged' ? mood : 0, talk: talk > 0 ? Math.abs(Math.sin(clock * 11)) : 0, blink: !calm && t < 0.16 ? Math.sin(t / 0.16 * Math.PI) : 0, look: stage === 'draw' ? -0.3 : -1, t: calm ? 0 : clock });
}
start(); view.onresize = draw; animate(frame);
