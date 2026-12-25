import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { THINGS, NAMES, TOTAL, KINDS, PER_DAY, create, mix, serve, orderOf, nextDay, hint, spent, pack, unpack } from './logic.js';
import { ORDERS } from './orders.js';
import { W, H, SLOTS, KETTLE, counter, kettle, steam, sprite, customer } from './art.js';

const KEY = 'df:run:kettle-alchemy';
const app = mount({ slug: 'kettle-alchemy', how: [
  'Tap two things to brew them into a third. Or drag one onto another.',
  'Read what the customer says. Make it, then press Serve.',
  `${PER_DAY} customers make a day. ${TOTAL} things fill the shelf.`,
  'Stuck? A hint names one thing, a second hint names the pair.',
  'Keys: arrows and Enter on the shelf, / to find, S to serve, H for a hint.',
] });
document.head.append(el('style', { textContent: `
.play{max-width:720px}#status{margin-bottom:8px;white-space:nowrap;min-height:1.5em}
.note{height:54px;margin:14px 0 6px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.25}.note p{margin:0;text-wrap:balance}.note b{color:#ffe3a0}
#controls.shop{display:block;margin:0}
.order{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:10px;align-items:center;height:78px;padding:6px 10px 6px 8px;border-radius:12px;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#ecdcbd);box-shadow:inset 0 0 0 1px #fff,0 4px 10px #0006}
.order canvas{width:52px;height:52px;border-radius:50%}.order p{margin:0;font-weight:650;font-size:.94rem;line-height:1.22}.order button{padding:4px 12px}.order.over{outline:3px solid #ffd98a}
.tools{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto;gap:8px;margin:8px 0}.tools select,.tools input{font:inherit;font-size:16px;min-width:0;width:100%;min-height:44px;padding:4px 10px;border:0;border-radius:12px;color:var(--ink);background:#ffffff1a;box-shadow:inset 0 0 0 1px #ffffff3a}.tools option{color:#222;background:#fff}.tools input::placeholder{color:var(--dim)}
.shelf{height:max(162px,calc(100svh - var(--used,506px)));overflow-y:auto;overflow-anchor:none;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));grid-auto-rows:84px;gap:6px;align-content:start;padding:8px;border-radius:12px;background:linear-gradient(#5b3820,#40260f);box-shadow:inset 0 3px 10px #000a;touch-action:pan-y}
.shelf button{flex-direction:column;justify-content:flex-start;padding:3px 2px;color:var(--ink);background:#ffffff12;box-shadow:inset 0 0 0 1px #ffffff1c;border-radius:9px;font-size:.78rem;font-weight:650;line-height:1.08;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:pan-y;overflow:hidden}
.shelf canvas{width:50px;height:50px;flex:none;pointer-events:none}.shelf span{pointer-events:none;max-width:100%;overflow-wrap:break-word}.shelf .spent{background:none;box-shadow:none;color:var(--dim)}.shelf .spent canvas{opacity:.62}.shelf .new{background:#d9ab5544}.shelf .on{box-shadow:inset 0 0 0 2px #ffd98a;background:#d9ab5555}.shelf p{grid-column:1/-1;margin:14px;text-align:center}
.foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:10px 0 0;color:var(--dim);font-size:.9rem}.foot button{padding:4px 12px;font-size:.88rem}
.ghost{position:fixed;z-index:9;width:76px;height:76px;margin:-52px 0 0 -38px;pointer-events:none;filter:drop-shadow(0 8px 8px #0008)}
@media(max-width:380px){.order{height:84px;padding-right:8px;gap:7px}.order p{font-size:.86rem}.order button{padding:4px 9px}.order,.order canvas{--c:44px}.order{grid-template-columns:44px minmax(0,1fr) auto}.order canvas{width:44px;height:44px}.shelf{--used:478px;grid-template-columns:repeat(4,minmax(0,1fr));padding:6px;gap:4px}.shelf button{font-size:.72rem;min-width:0}.note{font-size:.93rem;margin-top:12px}}
@media(min-width:640px) and (min-height:501px){.shelf{grid-template-columns:repeat(auto-fill,minmax(96px,1fr));grid-auto-rows:100px}.shelf canvas{width:64px;height:64px}.shelf button{font-size:.84rem}#stage{max-width:calc((100svh - 500px)*2.4);margin:0 auto}.shelf{--used:0px;height:max(170px,calc(100svh - 336px - min(300px,100svh - 500px)))}}
@media(max-height:500px) and (min-width:560px){.play{max-width:844px;grid-template-rows:auto auto auto 1fr}#stage{grid-row:1/5}.shelf{grid-column:2;height:calc(100svh - 246px);min-height:132px}.foot{grid-column:1/-1}.order{height:66px}.order p{font-size:.88rem}.tools{margin:6px 0}#status{margin:0 0 4px}}
` }));
const view = board(app.stage, W, H, 'The counter: two saucers and a kettle. Tap a saucer to clear it.'), { canvas, ctx } = view; canvas.style.touchAction = 'manipulation';
const words = el('p'), note = el('div', { className: 'note' }, words); app.stage.append(note);
const face = el('span'), ask = el('p'), serveB = el('button', { textContent: 'Serve' }), order = el('div', { className: 'order' }, face, ask, serveB);
const drawer = el('select', { ariaLabel: 'Drawer' }), find = el('input', { type: 'search', placeholder: 'Find', ariaLabel: 'Find a thing', autocomplete: 'off', spellcheck: false }), hintB = el('button', { className: 'quiet', textContent: 'Hint' });
app.controls.className = 'shop'; app.controls.append(order, el('div', { className: 'tools' }, drawer, find, hintB));
const shelf = el('div', { className: 'shelf' }), tally = el('span'), over = el('button', { className: 'quiet' }), foot = el('div', { className: 'foot' }, tally, over); shelf.setAttribute('role', 'group'); shelf.setAttribute('aria-label', 'Your shelf'); app.controls.after(shelf, foot);

const read = () => { try { return unpack(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }, save = () => { try { localStorage.setItem(KEY, JSON.stringify(pack(s))); } catch {} };
const still = reducedMotion(), buttons = new Map(); let s, slots = [null, null], last = '', fresh = '', shown = null, t = 0, boil = 0, mood = 0, moodAt = 0, brewAt = 0, guard = 0, hinted = '', sureAt = 0, ending = false, drag = null, bg;
const say = (text, name = '') => { words.replaceChildren(...(name ? [el('b', { textContent: name }), ` ${text}`] : [text])); app.announce(name ? `${name}. ${text}` : text); };
const held = () => slots[0] || slots[1] || last;
const feel = (m, time = 2) => { mood = m; moodAt = t + time; };
function card(name) {
  let b = buttons.get(name); if (b) return b; b = el('button', { onclick: (e) => { if (e.detail === 0 || !b.dragged) pick(name); b.dragged = false; } }, sprite(THINGS[name].pic), el('span', { textContent: name }));
  b.dataset.name = name; buttons.set(name, b); return b;
}
function fill(top = false) { // newest first; things with nothing left to give go last
  const q = find.value.trim().toLowerCase(), kind = drawer.value, list = [...s.have].reverse().filter((n) => (!kind || THINGS[n].kind === kind) && (!q || n.toLowerCase().includes(q))), done = new Set(list.filter((n) => spent(s, n))), at = document.activeElement;
  shelf.replaceChildren(...list.filter((n) => !done.has(n)).concat(list.filter((n) => done.has(n))).map((n) => { const b = card(n); b.className = `${done.has(n) ? 'spent' : ''} ${n === fresh ? 'new' : ''} ${slots.includes(n) ? 'on' : ''}`; b.ariaLabel = done.has(n) ? `${n}, used up` : n; return b; }));
  if (!list.length) shelf.append(el('p', { textContent: q ? 'Nothing by that name yet.' : 'An empty drawer. So far.' })); if (top) shelf.scrollTop = 0; if (at?.dataset?.name && at.isConnected) at.focus({ preventScroll: true });
}
function ui() {
  const o = orderOf(s), n = held(); app.status(`Day ${s.day + 1} · order ${Math.min(s.order + 1, PER_DAY)}/${PER_DAY} · ${s.have.size} things`);
  if (o) { const i = ORDERS.indexOf(o); if (ask.textContent !== o.ask) { ask.textContent = o.ask; ask.title = o.who; face.replaceChildren(customer(i)); } }
  serveB.disabled = !n; serveB.ariaLabel = n ? `Serve ${n}` : 'Serve'; const was = drawer.value, tot = (k) => NAMES.filter((x) => !k || THINGS[x].kind === k).length, got = (k) => [...s.have].filter((x) => !k || THINGS[x].kind === k).length;
  drawer.replaceChildren(...[['', 'All'], ...Object.entries(KINDS)].map(([k, l]) => el('option', { value: k, textContent: `${l} ${got(k)}/${tot(k)}` }))); drawer.value = was; tally.textContent = `${s.pours} pours so far`;
}
const mark = () => { for (const [n, b] of buttons) b.classList.toggle('on', slots.includes(n)); };
function pick(name) {
  if (ending || performance.now() < guard || (slots[0] && slots[1])) return; slots[slots[0] ? 1 : 0] = name; if (shown) shown.out ??= shown.t; tone(420 + Math.random() * 60, 0.06, { type: 'triangle', gain: 0.07 }); noise(0.04, { freq: 2400, gain: 0.08 });
  if (slots[0] && slots[1]) { brewAt = t + (still ? 0.05 : 0.32); guard = performance.now() + 250; } else { say(THINGS[name].note, `${name}.`); last = name; } mark(); ui();
}
function brew() {
  const [a, b] = slots; slots = [null, null]; brewAt = 0; const r = mix(s, a, b); if (!r) return; boil = 1; guard = performance.now() + 250; if (hinted && r.made) hinted = '';
  if (!r.made) { say(r.text, `${a} + ${b}:`); feel(-1); tone(190, 0.18, { type: 'triangle', to: 130, gain: 0.08 }); noise(0.25, { freq: 700, gain: 0.08 }); shown = null; }
  else { last = r.made; shown = { name: r.made, t: 0, fresh: r.fresh, from: [a, b] }; say(r.fresh ? r.text : 'You already have one.', `${r.made}.`); if (r.fresh) { fresh = r.made; feel(1); tone(660, 0.12, { type: 'triangle', gain: 0.1 }); tone(990, 0.22, { type: 'triangle', delay: 0.1, gain: 0.1 }); } else { feel(0); tone(440, 0.1, { type: 'triangle', gain: 0.06 }); } }
  fill(r.fresh); ui(); save(); if (s.have.size === TOTAL && r.fresh) { ending = true; setTimeout(finish, still ? 300 : 1500); }
}
function give(name) {
  if (ending || !name) return; const r = serve(s, name); if (!r) return; slots = [null, null]; brewAt = 0; mark();
  if (!r.ok) { say(r.text); feel(-1); tone(210, 0.14, { type: 'triangle', to: 170, gain: 0.08 }); ui(); return; }
  say(`“${r.text}”`); feel(1, 3); chime(true); hinted = ''; last = ''; shown = null; if (r.done) { ending = true; setTimeout(finish, still ? 300 : 1300); } ui(); if (!r.done) save();
}
function finish() {
  const all = s.have.size === TOTAL, done = s.order === PER_DAY, help = s.hints, day = s.day + 1; if (done) nextDay(s); save(); const left = TOTAL - s.have.size;
  app.finish({ score: s.have.size, format: (n) => `${n} things`, headline: all && !done ? 'The shelf is full' : `Day ${day}: everyone served`, detail: el('div', {}, el('p', { textContent: `${s.have.size} of ${TOTAL} things made in ${s.pours} pours, with ${help} hint${help === 1 ? '' : 's'} today.` }), el('p', { textContent: all ? 'There is nothing left to make. The kettle would like a word about holidays.' : `Your shelf stays. ${left} things are still out there, and there are more customers in the morning.` })), share: `I served day ${day} and own ${s.have.size} of ${TOTAL} things.\nI started with tea, string and a Monday.`, onReplay: () => { ending = false; slots = [null, null]; last = fresh = ''; open(); } });
}
function open() { fill(true); ui(); say(s.have.size === 6 ? 'Six things and a kettle. Tap any two.' : 'The kettle is on. The shelf is as you left it.'); }
hintB.onclick = () => {
  if (ending) return; const h = hint(s); if (!h) return; const k = h.own || h.pair.join('+'); s.hints++;
  if (h.own) say(hinted === k ? `It is ${h.own}.` : `You have it already. Look under ${KINDS[THINGS[h.own].kind]}.`); else say(hinted === k ? `Try ${h.pair[0]} with ${h.pair[1]}.` : `Something with ${h.pair[1]} would be a start.`); hinted = k; save();
};
serveB.onclick = () => give(held());
drawer.onchange = () => fill(true); find.oninput = () => fill(true); find.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); const b = shelf.querySelector('button'); if (b) { pick(b.dataset.name); find.value = ''; fill(true); } } if (e.key === 'Escape') { find.value = ''; fill(true); } };
function sure(v) { sureAt = v ? t + 4 : 0; over.textContent = v ? 'Sure? Tap again' : 'Start over'; }
over.onclick = () => { if (ending) return; if (!sureAt) { sure(true); app.announce('Press again to empty the shelf and start over.'); return; } s = create(); slots = [null, null]; last = fresh = hinted = ''; shown = null; find.value = ''; drawer.value = ''; sure(false); save(); open(); };
canvas.onclick = (e) => { const p = view.point(e); for (const i of [0, 1]) if (slots[i] && Math.hypot(p.x - SLOTS[i].x, p.y - SLOTS[i].y) < 95) { slots[i] = null; brewAt = 0; last = ''; mark(); ui(); say('Back on the shelf.'); } };

// Dragging: a mouse picks up at once; a finger holds for a moment or moves sideways, so the shelf still scrolls.
const lift = () => { drag.on = true; drag.b.dragged = true; drag.ghost = el('canvas', { className: 'ghost', width: 132, height: 132 }); drag.ghost.getContext('2d').drawImage(sprite(THINGS[drag.name].pic), 0, 0); document.body.append(drag.ghost); trail(drag); };
const trail = (p) => { drag.ghost.style.left = `${p.x}px`; drag.ghost.style.top = `${p.y}px`; order.classList.toggle('over', !!under(p)?.closest?.('.order')); }, under = (p) => document.elementFromPoint(p.x, p.y);
const drop = () => { if (!drag) return; clearTimeout(drag.wait); drag.ghost?.remove(); order.classList.remove('over'); const b = drag.b; setTimeout(() => { b.dragged = false; }, 60); drag = null; };
shelf.onpointerdown = (e) => { const b = e.target.closest('button'); if (!b || e.button || ending || drag) return; drag = { id: e.pointerId, b, name: b.dataset.name, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse' }; if (drag.touch) drag.wait = setTimeout(() => { if (drag && !drag.on) lift(); }, 260); };
addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; drag.x = e.clientX; drag.y = e.clientY; const a = Math.abs(drag.x - drag.x0), b = Math.abs(drag.y - drag.y0); if (!drag.on) { if (drag.touch ? a > 9 && a > b * 1.3 : a + b > 8) lift(); else if (drag.touch && b > 10) { clearTimeout(drag.wait); } } if (drag?.on) trail(drag); });
addEventListener('pointerup', (e) => {
  if (!drag || e.pointerId !== drag.id) return; const d = drag, on = d.on; drop(); if (!on) return; const at = document.elementFromPoint(e.clientX, e.clientY), other = at?.closest?.('.shelf button');
  if (at?.closest?.('.order')) give(d.name); else if (at === canvas) { guard = 0; pick(d.name); } else if (other && other !== d.b) { slots = [null, null]; guard = 0; pick(d.name); pick(other.dataset.name); }
});
addEventListener('pointercancel', drop); shelf.addEventListener('touchmove', (e) => { if (drag?.on) e.preventDefault(); }, { passive: false }); shelf.oncontextmenu = (e) => e.preventDefault(); shelf.ondragstart = (e) => e.preventDefault();
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const at = document.activeElement; if (at === find || at === drawer) return;
  if (e.key === '/') { e.preventDefault(); find.focus(); } else if (e.key === 'Escape') { slots = [null, null]; brewAt = 0; last = ''; mark(); ui(); } else if (!e.repeat && /^[sS]$/.test(e.key)) give(held()); else if (!e.repeat && /^[hH]$/.test(e.key)) hintB.click();
  else if (e.key.startsWith('Arrow')) { const all = [...shelf.querySelectorAll('button')], i = all.indexOf(at); if (i < 0) { if (at === canvas || at === document.body) { e.preventDefault(); all[0]?.focus(); } return; } e.preventDefault(); const cols = all.filter((b) => b.offsetTop === all[0].offsetTop).length; all[Math.max(0, Math.min(all.length - 1, i + { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]))]?.focus(); }
});

function draw() {
  if (!s) return; bg ||= counter(); ctx.drawImage(bg, 0, 0, W, H); const blink = still ? 0 : Math.max(0, 1 - Math.abs((t % 4.3) - 4.15) * 9);
  if (!still) steam(ctx, t, 3 + Math.round(boil * 5)); kettle(ctx, still ? 0 : t, mood, still ? 0 : boil, blink);
  for (const i of [0, 1]) if (slots[i]) { const k = brewAt && !still ? Math.max(0, 1 - (brewAt - t) / 0.32) : 0, x = SLOTS[i].x + (KETTLE.x - SLOTS[i].x) * k * k, y = SLOTS[i].y - Math.sin(k * Math.PI) * 60 - k * 50, z = 128 * (1 - k * 0.6); ctx.drawImage(sprite(THINGS[slots[i]].pic), x - z / 2, y - z / 2, z, z); }
  if (shown) { const k = (still ? 1 : Math.min(1, shown.t / 0.35)) * (shown.out === undefined ? 1 : Math.max(0, 1 - (shown.t - shown.out) / 0.6)), z = 150 * (k + Math.sin(k * Math.PI) * 0.18), x = 186, y = 128; const g = ctx.createRadialGradient(x, y, 0, x, y, 120); g.addColorStop(0, `rgba(255,240,190,${shown.fresh ? 0.45 * k : 0.2})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(x - 130, y - 130, 260, 260); ctx.drawImage(sprite(THINGS[shown.name].pic), x - z / 2, y - z / 2, z, z); }
}
view.onresize = draw; s = read() || create(); sure(false); ui(); open(); draw();
animate((dt) => { t += dt; boil = Math.max(0, boil - dt * 0.9); if (moodAt && t > moodAt) { mood = 0; moodAt = 0; } if (shown) shown.t += dt; if (brewAt && t >= brewAt) brew(); if (sureAt && t > sureAt) sure(false); draw(); });
