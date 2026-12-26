import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import * as L from './logic.js';
import { W, H, scene } from './art.js';

const KEY = 'df:run:distant-tuesday';
const app = mount({ slug: 'distant-tuesday', how: [
  'You are in a deckchair. Next Tuesday is the start; the end is a long way off.',
  'Each postcard needs a time when both its lines are true.',
  'Set the clock, then wait. One waking can catch several cards.',
  'You have more cards than alarms, and time never goes back.',
  'Sharp is 100. Blurry is 50: scientists still argue about that part.',
] });
document.head.append(el('style', { textContent: `
.play{max-width:720px}#status{margin-bottom:8px;white-space:nowrap;min-height:1.5em}.board{touch-action:auto}
.when{position:absolute;left:10px;top:9px;padding:2px 11px 3px;border-radius:9px;background:#0b1626b8;color:#fff6e0;font-weight:750;font-size:.94rem;line-height:1.4}
.up{font-size:1.4em;line-height:0;letter-spacing:.02em}.cards em .up{font-size:1.25em;vertical-align:-.08em}
#controls.desk{display:block;margin:15px 0 0}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:6px}.cards button{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:3px;min-height:80px;padding:4px 9px 19px;border-radius:7px;text-align:left;font-size:.84rem;line-height:1.14;font-weight:650;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#ead9b8);box-shadow:0 2px 5px #0007;overflow:hidden;min-width:0}.cards button:active{transform:none}
.cards .pick{outline:3px solid #ffd070;outline-offset:-1px}.cards canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.cards>button>span{position:relative}.cards .got{color:#fff}.cards .got>span{text-shadow:0 1px 3px #000,0 0 6px #000}.cards .got:after{content:"";position:absolute;inset:0;background:#0a1420a0}.cards .got>span{z-index:1}.cards .blurry canvas{opacity:.55}.cards .late{color:#d8d2c4;background:linear-gradient(#4b5250,#343a3a)}
.cards em{position:absolute;z-index:2;right:0;bottom:0;padding:1px 7px 3px;border-radius:7px 0 0;font-style:normal;white-space:nowrap;line-height:1.3;font-size:.72rem;font-weight:750;color:#fff;background:#2f6b46}.cards .blurry em{background:#8a5a14}.cards .late em{background:#7a2f28}.cards .early em{background:#38596e}
.tell{margin:9px 0;min-height:2.6em;line-height:1.3;font-size:.92rem;text-align:center;text-wrap:balance}
.dial{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:0 8px;align-items:center}.dial output{grid-column:1/-1;text-align:center;font-weight:750;font-size:1.02rem;line-height:1.3;font-variant-numeric:tabular-nums}.dial button{padding:0;font-size:1.3rem}.dial input{width:100%;height:44px;margin:0;accent-color:#e9b85a;touch-action:pan-y}
.go{display:grid;grid-template-columns:auto minmax(0,1fr);gap:9px;margin-top:6px}.go button{padding:8px 12px;white-space:nowrap}
.foot{text-align:center;margin-top:10px}.foot button{font-size:.88rem;padding:6px 14px}
.read .tell{min-height:7.8em;margin-top:12px}.read .dial{display:none}
@media(max-width:380px){.when{font-size:.82rem;padding:1px 8px}.cards{gap:4px}.cards button{min-height:71px;font-size:.75rem;padding:2px 7px 17px;gap:1px}.cards em{font-size:.66rem;padding:0 5px 2px}.tell{font-size:.82rem;margin:6px 0}.dial output{font-size:.92rem}.up{font-size:1.4em;line-height:0;letter-spacing:.02em}
#controls.desk{margin-top:12px}.go{margin-top:2px}}
@media(max-width:380px) and (max-height:700px){.board{aspect-ratio:auto!important;height:92px;object-fit:cover;object-position:0 45%}}
@media(min-width:640px) and (min-height:501px){.cards{grid-template-columns:repeat(3,1fr)}.cards.four{grid-template-columns:repeat(4,1fr)}.cards button{min-height:78px}.tell{min-height:1.4em}#stage{max-width:calc((100svh - 505px)*2.18);min-width:420px;margin:0 auto}.read .tell{min-height:5.2em}.go{grid-template-columns:200px 1fr}.foot{margin-top:8px}}
@media(max-height:500px) and (min-width:560px){.play{max-width:844px;grid-template-columns:minmax(0,40%) minmax(0,1fr);column-gap:16px}.play h1{display:none}#status{margin:0 0 4px;font-size:.88rem}.up{font-size:1.4em;line-height:0;letter-spacing:.02em}
#controls.desk{margin:0}.cards{grid-template-columns:repeat(3,1fr);gap:4px}.cards.four{grid-template-columns:1fr 1fr}.cards button{min-height:70px;font-size:.73rem;padding:2px 7px 17px;gap:1px}.cards em{font-size:.66rem;padding:0 5px 2px}.tell{font-size:.8rem;margin:4px 0;min-height:2.6em}.read .tell{min-height:4em}.dial output{font-size:.88rem;line-height:1.2}.go{margin-top:0}.foot{margin-top:5px}}
` }));
const still = reducedMotion(), view = board(app.stage, W, H, 'A deckchair on a patch of grass, looking at the view'), { ctx, canvas } = view; canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
const when = el('div', { className: 'when' }), cards = el('div', { className: 'cards' }), tell = el('p', { className: 'tell' }), out = el('output'), dial = el('input', { type: 'range', min: 0, max: L.STEPS, step: 1, ariaLabel: 'How long to wait' }), nudge = (d) => el('button', { className: 'quiet', textContent: d < 0 ? '−' : '+', ariaLabel: d < 0 ? 'A little sooner' : 'A little later', onclick: () => { set(Number(dial.value) + d * 2); } }), lookB = el('button', { className: 'quiet', onclick: () => look() }), goB = el('button', { onclick: () => go() }), over = el('button', { className: 'quiet' });
app.stage.append(when); app.controls.className = 'desk'; app.controls.append(cards, tell, el('div', { className: 'dial' }, out, nudge(-1), dial, nudge(1)), el('div', { className: 'go' }, lookB, goB), el('div', { className: 'foot' }, over));
const read = () => { try { return L.unpack(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }, save = () => { try { localStorage.setItem(KEY, JSON.stringify(L.pack(s))); } catch {} };
let s, pick = 0, v = 3, from = 3, to = 3, trip = 1, t = 0, guard = 0, sureAt = 0, ended = false, pics = [], early = new Set();
const TAG = { sharp: 'Sharp', blurry: 'Blurry', late: 'Too late' }, now = () => (s.step ? L.timeAt(s.trip, s.step) : 0), log = () => L.timeAt(s.trip, Number(dial.value)), moving = () => trip < 1;
const put = (n, text) => { if (n.textContent !== text) n.replaceChildren(...text.split(/([⁰¹²³⁴-⁹]+)/).map((q, i) => (i % 2 ? el('span', { className: 'up', textContent: q }) : q))); return n; }; // powers of ten, large enough to read
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, say = (text, loud = true) => { put(tell, text); if (loud) app.announce(text); };
const lines = (c) => [L.E[c.a].after, L.E[c.b].before], told = (c) => `Both are true from about ${L.between(...L.sure(c))} years.`;

function build() { // one button per postcard; kept for the whole trip
  cards.className = `cards${s.cards.length === 4 ? ' four' : ''}`; cards.replaceChildren(...s.cards.map((c, i) => el('button', { onclick: () => choose(i) }, ...lines(c).map((q) => el('span', { textContent: q })))));
}
function paint() {
  const read = s.done && !moving(), total = s.total + (s.done ? 0 : L.points(s)); app.status(`Trip ${s.trip + 1}/3 · ${plural(s.left, 'alarm')} left · ${total}`); app.controls.classList.toggle('read', read);
  s.cards.forEach((c, i) => { const b = cards.children[i], state = moving() ? b.dataset.was || '' : c.got || (early.has(i) ? 'early' : ''); b.dataset.was = state; b.className = `${state} ${state === 'sharp' || state === 'blurry' ? 'got' : ''} ${i === pick ? 'pick' : ''}`; b.querySelector('em')?.remove(); const tag = c.known && !c.got ? L.between(...L.sure(c)) : state === 'early' ? 'Not yet' : TAG[state] || ''; if (tag) b.append(put(el('em'), tag)); if (b.classList.contains('got') && pics[i] && b.firstChild !== pics[i]) { b.querySelector('canvas')?.remove(); b.prepend(pics[i]); } b.setAttribute('aria-pressed', String(i === pick)); });
  lookB.textContent = `Look up (${s.looks})`; lookB.hidden = read; lookB.disabled = !s.looks; goB.textContent = !read ? 'Wait until then' : L.over(s) ? 'See the album' : 'Next trip'; goB.style.gridColumn = read ? '1/-1' : ''; clock();
}
const clock = () => { const n = Number(dial.value), text = n <= s.step ? 'Set the clock' : `In about ${L.years(log())} years`; put(out, text); dial.setAttribute('aria-valuetext', text); goB.style.opacity = !s.done && n <= s.step ? 0.65 : 1; };
const set = (n) => { dial.value = Math.max(s.step, Math.min(L.STEPS, n)); clock(); };
function choose(i, loud = true) { pick = i; const c = s.cards[i]; say(s.done ? `${L.E[c.a].fact} ${L.E[c.b].fact}` : c.known ? told(c) : 'When are both lines true? Guess, or look it up.', loud); paint(); }
function look() { if (moving() || performance.now() < guard) return; const c = s.cards[pick]; if (c.known) return say('You have already looked that one up.'); if (!L.look(s, pick)) return say('The almanac has gone soggy.'); noise(0.12, { freq: 1800, gain: 0.08 }); say(told(c)); paint(); if (lookB.disabled) dial.focus({ preventScroll: true }); save(); }
function snap(i) { const c = el('canvas', { width: 320, height: 147 }); c.getContext('2d').drawImage(canvas, 0, 0, 320, 147); pics[i] = c; }
const LINES = [[5.5, 'Your tea is fine. Do not ask how.'], [7, 'There has been no post for some time.'], [8.7, 'The hills have moved. You have not.'], [9.3, 'It is getting warm. You take off one sock.'], [9.95, 'The Sun had a good run.'], [12, 'Very quiet. Nice, though.'], [14.4, 'Somebody has turned down the stars.'], [30, 'Nothing on. The lantern is still going.'], [120, 'It is probably a Tuesday.']];
function go() {
  if (moving() || ended || performance.now() < guard) return; guard = performance.now() + 350;
  if (s.done) { if (L.over(s)) return finish(); L.next(s); save(); begin(true); cards.children[0].focus({ preventScroll: true }); return; }
  const step = Number(dial.value); if (step <= s.step) return say('That is now. Move the clock forwards.'); const news = L.wait(s, step); save(); early = new Set(news.flatMap((n, i) => (n === 'early' ? [i] : []))); from = v; to = now(); trip = 0; tell.textContent = 'Waiting…'; go.news = news; tone(220, 1.4, { type: 'triangle', to: 330, gain: 0.05 }); if (still) { trip = 1; v = to; woke(); }
}
function woke() {
  const news = go.news, n = (k) => news.filter((q) => q === k).length, mood = LINES.find(([a]) => v < a)[1], bits = [n('sharp') && plural(n('sharp'), 'sharp photo'), n('blurry') && `${n('blurry')} blurry`, n('late') && `${n('late')} too late`].filter(Boolean); draw(); news.forEach((q, i) => { if (q === 'sharp' || q === 'blurry') snap(i); }); if (n('sharp')) chime(true); else tone(196, 0.3, { type: 'triangle', gain: 0.08 });
  const text = `${bits.length ? `${bits.join(', ')}.` : 'Nothing to photograph.'} ${s.done ? `This trip: ${L.points(s)} of ${s.cards.length * 100}. Tap a card for the facts.` : mood}`; pick = Math.max(0, s.cards.findIndex((c) => !c.got)); say(text[0].toUpperCase() + text.slice(1)); if (s.done) guard = performance.now() + 500; paint();
}
function begin(fresh) { early = new Set(); pics = []; pick = 0; trip = 1; dial.value = s.step; v = from = to = Math.max(3, now()); build(); if (!fresh) s.cards.forEach((c, i) => { if (c.got && c.got !== 'late') { const at = s.woke.map((k) => L.timeAt(s.trip, k)).find((k) => L.seen(c, k) === c.got); scene(ctx, at, 0); snap(i); } }); draw(); paint(); say(s.done ? 'Tap a card for the facts.' : `${L.TRIPS[s.trip].name}: ${s.cards.length} cards, ${plural(s.left, 'alarm')}. Tap a card to choose it.`); }
function finish() {
  ended = true; try { localStorage.removeItem(KEY); } catch {} const n = s.total, row = (a, b) => el('p', { style: 'display:flex;justify-content:space-between;margin:4px 0' }, el('span', { textContent: a }), el('b', { textContent: b }));
  app.finish({ score: n, format: (q) => `${q} of ${L.FULL}`, headline: n >= 1500 ? 'You read the almanac for fun' : n >= 1150 ? 'A very good sitter' : n >= 750 ? 'Woke up for most of it' : 'Mostly asleep', detail: el('div', {}, row('Photographs', `${n} of ${L.FULL}`), row('Stars left', L.ending(s).stars), row('Tea left', 'Half a flask'), el('p', { textContent: `You sat for about ${L.ending(s).time} and it was still a Tuesday. The bins go out on Wednesday.` })), share: `I sat in a deckchair for about ${L.ending(s).time}: ${n} of ${L.FULL}.\nThe tea is still warm.`, onReplay: () => start(true) });
}
function sure(on) { sureAt = on ? t + 4 : 0; over.textContent = on ? 'Sure? Tap again' : 'Start over'; }
over.onclick = () => { if (ended) return; if (!sureAt) { sure(true); app.announce('Press again to go back to next Tuesday.'); return; } start(true); };
function start(fresh) { s = (!fresh && read()) || L.create(Math.floor(Math.random() * 4294967296)); ended = false; sure(false); begin(false); save(); }
dial.oninput = () => { if (moving() || Number(dial.value) < s.step) dial.value = s.step; clock(); };
document.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]')) return; const i = '123456'.indexOf(e.key); if (i >= 0 && s.cards[i]) choose(i); else if (/^l$/i.test(e.key) && !lookB.hidden) look(); else if (/^w$/i.test(e.key)) go(); });
const draw = () => { if (!s) return; scene(ctx, v, still ? 0 : t); put(when, v <= 3.05 ? 'Next Tuesday' : `${L.years(v)} years later`); };
view.onresize = draw; start(false);
animate((dt) => { t += dt; if (sureAt && t > sureAt) sure(false); if (moving()) { trip = Math.min(1, trip + dt / 3.4); const k = trip * trip * (3 - 2 * trip); v = from + (to - from) * k; if (trip === 1) { v = to; woke(); } } draw(); });
