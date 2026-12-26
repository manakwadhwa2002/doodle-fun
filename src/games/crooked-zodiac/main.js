import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { W, H, CLIENTS, WISH, makeRun, judge, read, ink, key, mean, thanks, rank, flat, cleanAlbum, toward } from './logic.js';
import { backdrop, stars, threads, reach, halo, title, mini, tile, portrait, card } from './art.js';

const app = mount({ slug: 'crooked-zodiac', how: [
  'Five clients want a new star sign. All of it is nonsense.',
  'Tap one star, then another, to join them. Or drag between stars.',
  'Tap empty sky to lift the pen. Meet all three wishes.',
  'Lines use ink. Stay right of the red mark for 25 extra points.',
  'Keys: arrows, Enter draws, Esc lifts, U undoes, C twice clears, R reads.',
] });
document.head.append(el('style', { textContent: `
#controls.cz{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;margin:14px 0}
.cz-card{padding:9px 13px;border-radius:7px;color:#2a2118;background:linear-gradient(170deg,#fffaf0,#e9dfc8);box-shadow:0 6px 16px #0006;font-size:.96rem;line-height:1.32;min-width:0}.cz-card p{margin:0}
.cz-card ul{list-style:none;margin:5px 0 0;padding:0}.cz-card li{padding-left:24px;position:relative;font-weight:700}.cz-card li::before{content:"○";position:absolute;left:3px;color:#8a3a22}.cz-card li.on{color:#1d5c39}.cz-card li.on::before{content:"✓"; color:#1d5c39}
.cz-ink{position:relative;height:13px;margin-top:8px;border-radius:7px;background:#2a211826;overflow:hidden}.cz-ink i{display:block;height:100%;border-radius:7px;background:linear-gradient(#5d6fc0,#2f3f86)}.cz-ink b{position:absolute;top:0;bottom:0;width:3px;background:#b93a28}
.cz-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.cz-tools button{padding:8px 4px}.cz-tools .cz-go{grid-column:1/4;min-height:48px}
.cz-read img,.cz-read canvas{float:right;width:70px;height:80px;margin:0 0 4px 10px;border-radius:8px}.cz-read h2{margin:0 0 3px;font:700 1.16rem/1.2 Georgia,serif}.cz-read p+p{margin-top:4px}.cz-read .cz-pay{border-top:1px solid #0002;margin-top:6px;padding-top:5px;clear:both}
.cz-fake{margin:0;text-align:center;font-size:.86rem;line-height:1.3;color:var(--dim)}
.cz-pic{display:block;width:100%;border-radius:10px;margin:10px 0 8px}
.cz-album{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}.cz-album figure{margin:0;min-width:0}.cz-album canvas{width:100%;display:block;border-radius:8px}.cz-album figcaption{font-size:.8rem;line-height:1.2;text-align:center;margin-top:4px;overflow-wrap:anywhere}
#controls.cz [hidden]{display:none}
@media(max-width:380px){.cz-card{font-size:.87rem;padding:7px 10px;line-height:1.27}.cz-read h2{font-size:1rem}.cz-read canvas{width:52px;height:60px}}
@media(max-width:559px) and (max-height:780px){#status{min-height:1.5em;margin-bottom:6px}.play h1{display:none}#controls.cz{gap:6px;margin:10px 0}.cz-tools{gap:6px}.cz-tools .cz-go{min-height:44px}body.cz-short #stage{width:78%;margin:0 auto}}
@media(min-width:560px){.game .play{display:grid;max-width:860px;grid-template-columns:min(56%,calc((100svh - 120px)*1.2)) minmax(0,1fr);grid-template-rows:auto auto 1fr;column-gap:26px;padding:0 16px}#stage{grid-area:1/1/4/2}.play h1,#status,#controls{grid-column:2}#controls.cz{margin:6px 0;align-self:start}}
@media(max-height:500px) and (min-width:560px){.game .play{grid-template-columns:min(48%,calc((100svh - 78px)*1.2)) minmax(0,1fr);padding:6px 16px;column-gap:22px}.play h1{display:none}#controls.cz{gap:6px;margin:2px 0}#status{margin:0 0 3px;font-size:.92rem}.cz-card{font-size:.88rem;line-height:1.26;padding:6px 11px}.cz-read h2{font-size:1rem}.cz-read canvas{width:52px;height:60px}.cz-ink{margin-top:5px}.cz-tools .cz-go{min-height:44px}}` }));
const { canvas, ctx, point } = board(app.stage, W, H, 'Night sky. Arrow keys move between stars, Enter joins them.');
const who = el('p'), wishes = el('ul'), fillBar = el('i'), markBar = el('b'), order = el('div', { className: 'cz-card' }, who, wishes, el('div', { className: 'cz-ink' }, fillBar, markBar)), result = el('div', { className: 'cz-card cz-read' });
const undoB = el('button', { className: 'quiet', textContent: 'Undo' }), clearB = el('button', { className: 'quiet' }), albumB = el('button', { className: 'quiet' }), readB = el('button', { className: 'cz-go', textContent: 'Read it' }), tools = el('div', { className: 'cz-tools' }, undoB, clearB, albumB, readB), nextB = el('button');
app.controls.className = 'cz'; app.controls.append(order, tools, result, nextB, el('p', { className: 'cz-fake', textContent: 'Invented stars, invented signs. All nonsense.' }));
const book = el('dialog', { ariaLabel: 'Album' }), pages = el('div', { className: 'cz-album' }), wipe = el('button', { className: 'quiet' }); book.append(el('h2', { textContent: 'Your signs' }), pages, el('div', { className: 'row' }, el('button', { textContent: 'Close', onclick: () => book.close() }), wipe)); document.body.append(book);

const STORE = 'df:album:crooked-zodiac', calm = reducedMotion(), params = new URLSearchParams(location.search), face = portrait(), skies = [];
let album = [], run, n, lines, pen, at, drag, hover, stage, note, scores, signs, now, clock = 0, sure = 0, guard = 0, over = false, told;
try { album = cleanAlbum(JSON.parse(localStorage.getItem(STORE))); } catch {}
const keep = () => { try { localStorage.setItem(STORE, JSON.stringify(album)); } catch {} };
const me = () => run[n], sky = () => me().sky, spot = (i) => { const s = sky(); return `star ${i + 1}${i === s.bright ? ', the brightest' : i === s.red ? ', the red one' : ''}`; };
function begin() { const seed = params.get('seed') || `${Date.now()}:${Math.random()}`; canvas.dataset.seed = seed; run = makeRun(seed); n = 0; scores = []; signs = []; over = false; open(); }
function open() {
  stage = 'draw'; lines = []; pen = null; at = null; drag = null; hover = null; note = ''; sure = 0; told = ''; guard = performance.now() + 350; document.body.classList.remove('cz-short'); order.hidden = tools.hidden = false; result.hidden = nextB.hidden = true; wishes.replaceChildren(...me().wishes.map((w) => el('li', { textContent: WISH[w].text }))); paint();
  app.announce(`Client ${n + 1}. ${me().name}. ${me().says} Wishes: ${me().wishes.map((w) => WISH[w].text).join('. ')}.`);
}
function paint() {
  const c = me(), left = 1 - ink(c.sky.stars, lines) / c.pot, j = judge(c, lines); app.status(`Client ${n + 1} of ${CLIENTS}: ${Math.floor(left * 100)}% ink left`); who.replaceChildren(el('b', { textContent: `${c.name}. ` }), note || `"${c.says}"`);
  [...wishes.children].forEach((li, i) => { li.className = j.met[i] ? 'on' : ''; li.setAttribute('aria-label', `${li.textContent}: ${j.met[i] ? 'done' : 'not yet'}`); }); fillBar.style.width = `${left * 100}%`; markBar.style.left = `${(1 - c.par / c.pot) * 100}%`;
  clearB.textContent = sure ? 'Sure?' : 'Clear'; albumB.textContent = `Album (${album.length})`; undoB.setAttribute('aria-disabled', String(!lines.length));
  const t = j.met.map((ok, i) => (ok ? WISH[c.wishes[i]].text : '')).filter(Boolean).join('. '); if (t !== told) { told = t; return t; } return '';
}
const say = (t) => { note = t; const w = paint(); app.announce(w ? `${t} Wishes met: ${w}.` : t); };
function join(a, b) {
  if (a === b) return; pen = b; at = b; if (lines.some(([p, q]) => key(p, q) === key(a, b))) { say(''); return; }
  const c = me(); if (ink(c.sky.stars, [...lines, [a, b]]) > c.pot) { pen = a; tone(170, 0.16, { type: 'square', gain: 0.05 }); say('Not enough ink for that line.'); return; }
  lines.push([a, b]); tone(420 + lines.length * 38, 0.12, { type: 'triangle', gain: 0.08 }); note = ''; const w = paint(), left = Math.floor((1 - ink(c.sky.stars, lines) / c.pot) * 100); app.announce(`Line to ${spot(b)}. ${left} percent ink left.${w ? ` Wishes met: ${w}.` : ''}`);
}
function tap(i) { if (pen === null) { pen = at = i; tone(330, 0.07, { type: 'triangle', gain: 0.06 }); app.announce(`Pen on ${spot(i)}`); } else if (pen === i) lift(); else join(pen, i); }
function lift() { if (pen === null) return; pen = null; app.announce('Pen lifted'); }
undoB.onclick = () => { if (stage !== 'draw' || !lines.length) return; const [a] = lines.pop(); pen = at = a; tone(260, 0.07, { type: 'triangle', gain: 0.06 }); say(''); };
clearB.onclick = () => { if (stage !== 'draw' || !lines.length) return; if (!sure) { sure = clock + 3; paint(); app.announce('Press again to clear the sky.'); return; } sure = 0; lines = []; pen = null; noise(0.2, { freq: 900, gain: 0.12 }); say('Wiped. The stars did not notice.'); };
readB.onclick = () => {
  if (over || stage !== 'draw' || performance.now() < guard) return; if (!lines.length) { say('Mildred needs at least one line.'); return; }
  const c = me(), j = judge(c, lines), s = read(c.sky, lines); now = { name: s.name, lines: flat(c.sky, lines) }; stage = 'read'; pen = drag = null; guard = performance.now() + 350; scores.push(j.score); signs.push(now); album = [now, ...album.filter((x) => JSON.stringify(x) !== JSON.stringify(now))].slice(0, 12); keep();
  const pic = el('canvas', { width: 168, height: 192 }); pic.getContext('2d').drawImage(face, 0, 0); result.replaceChildren(pic, el('h2', { textContent: s.name }), el('p', { textContent: s.lines.join(' ') }), el('p', { textContent: `Lucky object: ${s.lucky}.` }), el('p', { className: 'cz-pay' }, el('b', { textContent: `Wishes ${j.n}/3, ink ${j.thrift}/25. ` }), thanks(j)));
  order.hidden = tools.hidden = true; result.hidden = nextB.hidden = false; document.body.classList.add('cz-short'); nextB.textContent = n + 1 === CLIENTS ? 'Close the tent' : 'Next client'; nextB.focus({ preventScroll: true }); app.status(`Client ${n + 1} of ${CLIENTS}: ${j.score} points`); [392, 494, 587].forEach((f, i) => tone(f, 0.5, { delay: i * 0.13, gain: 0.08 })); app.announce(`${j.score} points. ${s.name}. ${s.lines.join(' ')} Lucky object: ${s.lucky}. ${thanks(j)}`);
};
nextB.onclick = () => { if (over || stage !== 'read' || performance.now() < guard) return; if (n + 1 === CLIENTS) { end(); return; } n++; open(); canvas.focus({ preventScroll: true }); if (canvas.getBoundingClientRect().top < 0) scrollTo({ top: 0 }); };
function end() {
  over = true; const m = mean(scores), [name, line] = rank(m), pic = card(signs, m, name); pic.className = 'cz-pic'; pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', `Your signs: ${signs.map((s) => s.name).join(', ')}`);
  const save = el('button', { className: 'quiet', textContent: 'Save the picture', onclick: () => pic.toBlob(async (b) => { if (!b) return; const f = new File([b], 'crooked-zodiac.png', { type: 'image/png' }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const u = URL.createObjectURL(b); el('a', { href: u, download: f.name }).click(); setTimeout(() => URL.revokeObjectURL(u), 9000); save.textContent = 'Saved'; }) });
  app.finish({ score: m, headline: `${m} points: ${name}`, detail: el('div', {}, el('p', { textContent: line }), pic, save), format: (v) => `${v} points`, onReplay: begin, share: `${m} points: ${name}.\nI invented ${signs[0].name} and ${signs[4].name}. A bat explained them.` });
}
let wiping = false; const wipeText = () => { wipe.textContent = wiping ? 'Sure? Tap again' : 'Empty the album'; wipe.hidden = !album.length; };
function fillBook() { wipeText(); pages.replaceChildren(...(album.length ? album.map((s, i) => { const c = el('canvas', { width: 240, height: 200 }), x = c.getContext('2d'); tile(x, 0, 0, 240, 200, i); mini(x, s.lines, 34, 28, 172, 144); return el('figure', {}, c, el('figcaption', { textContent: s.name })); }) : [el('p', { textContent: 'Empty. The sky is waiting.' })])); }
albumB.onclick = () => { wiping = false; fillBook(); book.showModal(); }; wipe.onclick = () => { if (!wiping) { wiping = true; wipeText(); return; } wiping = false; album = []; keep(); fillBook(); paint(); };

// Pointer: the star nearest the finger, within a fingertip.
const near = (p) => { const limit = Math.max(52, 30 * W / canvas.clientWidth); let b = null, d = limit; sky().stars.forEach((s, i) => { const k = Math.hypot(s.x - p.x, s.y - p.y); if (k < d) { d = k; b = i; } }); return b; };
canvas.addEventListener('pointerdown', (e) => { if (stage !== 'draw' || drag || e.button) return; const p = point(e), i = near(p); drag = { id: e.pointerId, from: i, p, moved: false }; hover = null; try { canvas.setPointerCapture(e.pointerId); } catch {} });
canvas.addEventListener('pointermove', (e) => { const p = point(e); if (drag && drag.id === e.pointerId) { if (Math.hypot(p.x - drag.p.x, p.y - drag.p.y) > 26 && near(p) !== drag.from) drag.moved = true; drag.now = p; } else if (!drag && e.pointerType === 'mouse' && stage === 'draw') hover = near(p); });
canvas.addEventListener('pointerup', (e) => { if (!drag || drag.id !== e.pointerId) return; const d = drag, i = near(point(e)); drag = null; if (stage !== 'draw') return; if (d.moved) { if (d.from !== null && i !== null) join(d.from, i); } else if (d.from === null) lift(); else tap(d.from); });
for (const t of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(t, (e) => { if (drag?.id === e.pointerId) drag = null; }); canvas.addEventListener('pointerleave', () => { hover = null; });
function step(dx, dy) { const s = sky().stars; if (at === null) at = s.map((q, i) => [Math.hypot(q.x - W / 2, q.y - 280), i]).sort((a, b) => a[0] - b[0])[0][1]; else { const b = toward(s, at, dx, dy); if (b === null) return; at = b; } app.announce(spot(at)); }
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || over || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase(), on = e.target.closest?.('button,a'), go = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
  if (stage === 'read') { if (k === 'enter' && !e.repeat && !on) { e.preventDefault(); nextB.click(); } return; } if (go) { e.preventDefault(); if (on) canvas.focus({ preventScroll: true }); step(...go); return; } if (e.repeat) return;
  if ((k === 'enter' || k === ' ') && !on) { e.preventDefault(); if (at === null) step(1, 0); else tap(at); } else if (k === 'escape') lift(); else if (k === 'u' || k === 'backspace') { e.preventDefault(); undoB.click(); } else if (k === 'c') clearB.click(); else if (k === 'r') readB.click();
});
function draw() {
  if (!run) return; const s = sky(), t = calm ? 0 : clock, used = new Set(lines.flat()); ctx.drawImage((skies[n] ||= backdrop(n)), 0, 0, W, H); threads(ctx, s, lines, stage === 'read');
  if (stage === 'draw') { const from = drag?.moved ? drag.from : pen, i = drag?.moved ? near(drag.now) : hover ?? (at !== pen ? at : null), to = i !== null && i !== undefined ? s.stars[i] : drag?.moved ? drag.now : null; if (from !== null && from !== undefined && to && i !== from) reach(ctx, s.stars[from], to, ink(s.stars, lines) + Math.hypot(to.x - s.stars[from].x, to.y - s.stars[from].y) <= me().pot); }
  stars(ctx, s, used, t); if (stage === 'draw') { if (at !== null && at !== pen) halo(ctx, s.stars[at], '#9fc0ff', 36); if (pen !== null) halo(ctx, s.stars[pen], '#ffd36b'); } else title(ctx, now.name);
}
begin(); animate((dt) => { clock += dt; if (sure && clock > sure) { sure = 0; if (stage === 'draw') paint(); } draw(); }); new ResizeObserver(() => draw()).observe(canvas);
