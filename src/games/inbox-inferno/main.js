import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import { TITLES, UPGRADES, UP, EVENTS, create, offers, stats, income, tap, step, answer, buy, last, away, pack, unpack, big, clock, stageOf } from './logic.js';
import { W, H, scene, live, outside, envelope, bird } from './art.js';
import { SUBJECTS, GOODBYE } from './subjects.js';

const params = new URLSearchParams(location.search), speed = Math.min(60, Math.max(1, Number(params.get('speed')) || 1)), practice = params.has('speed'); // a faster clock, same rules, nothing saved
const KEY = 'df:run:inbox-inferno', CALM = 'df:calm:inbox-inferno';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const app = mount({ slug: 'inbox-inferno', how: [
  'Answer emails to earn kudos. Tap the desk, or just hold.',
  'Spend kudos on tools and promotions. All of them create email.',
  'Rise to the top. Then find the way out.',
  'Keys: hold Space to reply, 1 to 4 to buy.',
  'Your desk is saved. The emails keep coming while you are away.',
] });
document.head.append(el('style', { textContent: `
.play{max-width:720px}#status{margin-bottom:8px;min-height:1.5em;white-space:nowrap}
.reply{width:100%;margin-top:14px;min-height:50px;padding:4px 10px;flex-direction:column;line-height:1.2;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.reply span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.reply small{font-size:.8rem;font-weight:650}.reply.on{transform:translateY(1px);filter:brightness(1.1)}
#controls.office{display:block;margin:8px 0 14px}
.kudos{display:flex;justify-content:space-between;align-items:baseline;gap:8px;white-space:nowrap;font-weight:650;font-variant-numeric:tabular-nums}.kudos b{font-size:1.3rem;color:#ffe3a0}.kudos span{color:var(--dim);font-size:.94rem}
.news{height:84px;margin:4px 0 8px;padding:6px 10px;border-radius:10px;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#ecdcbd);display:flex;flex-direction:column;justify-content:center;line-height:1.25;overflow:hidden}
.news p{margin:0;font-weight:600;text-wrap:balance}.news.ask p{font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.news.ask{background:linear-gradient(165deg,#ffe9c2,#f3c98a);box-shadow:inset 6px 0 0 #b93a28}
.news .two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}.news button{padding:2px 6px;font-size:.92rem;line-height:1.15;min-height:44px}
.shop{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.shop button{position:relative;overflow:hidden;min-height:62px;padding:5px 9px;display:flex;flex-direction:column;align-items:stretch;justify-content:center;text-align:left;line-height:1.22;color:var(--ink);background:#ffffff12;box-shadow:inset 0 0 0 1px #ffffff33}
.shop button>*{position:relative}.shop i{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 0;transform:scaleX(0);background:#d9ab5533}
.shop .top{display:flex;justify-content:space-between;gap:6px;font-size:.92rem}.shop .top span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.shop .fx{font-size:.8rem;font-weight:600;color:var(--dim)}
.shop button.can{color:#2a1804;background:linear-gradient(#f6d794,#d3a147);box-shadow:inset 0 1px 0 #fff3cf,inset 0 -3px 0 #9a6a20}.shop .can i{display:none}.shop .can .fx{color:#4a3008}.shop button.none{visibility:hidden}
.foot{display:flex;gap:8px;justify-content:space-between;margin-top:8px}.foot button{padding:4px 12px;font-size:.88rem}
@media(max-width:380px){.shop button{padding:4px 7px}.shop .top{font-size:.86rem}.shop .fx{font-size:.74rem}.reply{margin-top:12px;min-height:46px}.news button{font-size:.84rem}}
@media(min-width:640px) and (min-height:501px){#stage{max-width:calc((100svh - 466px)*1.565);margin:0 auto}.shop{grid-template-columns:repeat(4,minmax(0,1fr))}.shop button{min-height:78px}.shop .top{flex-direction:column;gap:0}.news{height:80px}}
@media(max-height:500px) and (min-width:560px){.play{max-width:844px}.play h1{display:inline}.reply{margin-top:12px;min-height:44px}.reply small{display:none}#controls.office{margin:0}.news{height:78px;margin:2px 0 6px}.shop{gap:6px}.shop button{min-height:52px;padding:3px 8px}.foot{margin-top:6px}}
` }));
const view = board(app.stage, W, H, 'Your desk. Tap or hold to reply. Hold the space bar to reply; 1 to 4 buy.'), { canvas, ctx } = view;
const subject = el('span'), hint = el('small', { textContent: 'Hold to reply' }), reply = el('button', { className: 'reply' }, subject, hint); app.stage.append(reply);
const have = el('b'), rate = el('span'), news = el('div', { className: 'news' }), shop = el('div', { className: 'shop' }), calmB = el('button', { className: 'quiet' }), over = el('button', { className: 'quiet' });
app.controls.className = 'office'; app.controls.append(el('div', { className: 'kudos' }, have, rate), news, shop, el('div', { className: 'foot' }, calmB, over));
const still = reducedMotion(); let calm = still || read(CALM) === true;
const cards = [0, 1, 2, 3].map((i) => { const fill = el('i'), name = el('span'), cost = el('span'), fx = el('span', { className: 'fx' }), b = el('button', { onclick: () => purchase(i) }, fill, el('span', { className: 'top' }, name, cost), fx); shop.append(b); return { b, fill, name, cost, fx, id: null, guard: 0 }; });

let s, img, imgKey, holds = new Set(), t = 0, scroll = 0, bits = [], tapAt = 0, subjectAt = 0, saveAt = 0, uiAt = 0, soundAt = 0, asked = '', ending = null, field, shake = 0, flyAt = 0, rolling = 0;
const set = (n, v) => { if (n.textContent !== v) n.textContent = v; };
const plus = (n) => `x${n}`;
const effect = (u) => u.id === 'letter' ? 'It is the way out' : [u.p > 1 && `Speed ${plus(u.p)}`, u.h && `${u.h} helpers`, u.v > 1 && `Kudos ${plus(u.v)}`].filter(Boolean)[0] + (u.m > 1 ? `, mail ${plus(u.m)}` : ', no new mail');
const label = (u) => (u.id.startsWith('promo') ? `Be ${TITLES[u.stage + 1]}`.replace(' Email Officer', '') : u.name);
function tell(text) { asked = ''; news.className = 'news'; news.replaceChildren(el('p', { textContent: text })); }
function ask(key, title, yes, no, fn) { // two choices in the same fixed space
  asked = key; news.className = 'news ask'; const open = performance.now() + 350, b = (v, text) => el('button', { textContent: text, onclick: () => { if (performance.now() > open) fn(v); } });
  news.replaceChildren(el('p', { textContent: title }), el('div', { className: 'two' }, b(true, yes), b(false, no))); app.announce(`${title}. ${yes}, or ${no}?`);
}
function start(fresh = true) {
  s = (!fresh && !practice && unpack(read(KEY)?.game)) || null; const from = s && Number(read(KEY)?.at), back = !!s; s ||= create(Math.floor(Math.random() * 4294967296));
  holds.clear(); bits = []; ending = null; imgKey = ''; asked = ''; cards.forEach((c) => { c.id = null; }); news.replaceChildren(); sure(false);
  const gone = back && Number.isFinite(from) ? away(s, (Date.now() - from) / 1000) : null;
  tell(gone ? `While you were away: ${big(gone.mail)} emails. ${big(gone.cleared)} answered themselves.` : back ? 'Your desk is as you left it. Sorry.' : 'Your first day. There are only 40 emails.');
  if (s.phase === 'last') lastMail(); nextSubject(); stock(); ui(); draw(0);
}
function save() { if (!practice && s) write(KEY, s.phase === 'out' ? null : { at: Date.now(), game: pack(s) }); }
function nextSubject() { const st = stageOf(s.owned), r = Math.random(), from = s.phase === 'work' ? SUBJECTS[r < 0.7 ? st : Math.floor(Math.random() * (st + 1))] : GOODBYE; subjectAt = t + 0.9; set(subject, s.phase === 'out' ? 'Out of office' : s.phase === 'last' ? 'One email left' : s.unread < 1 ? 'Nothing. Enjoy it while it lasts' : from[Math.floor(Math.random() * from.length)]); }
// Cards keep their place; only a bought one is replaced, and it cannot be pressed for a moment.
function stock() {
  const open = s.phase === 'work' ? offers(s) : []; for (const c of cards) if (!open.some((u) => u.id === c.id)) c.id = null;
  const rest = open.filter((u) => !cards.some((c) => c.id === u.id)); for (const c of cards) if (!c.id && rest.length) { const u = rest.shift(); c.id = u.id; c.guard = performance.now() + 350; set(c.name, label(u)); set(c.cost, big(u.cost)); set(c.fx, effect(u)); }
  for (const c of cards) { c.b.classList.toggle('none', !c.id); if (!c.id) c.b.classList.remove('can'); }
}
function ui() {
  const st = stageOf(s.owned); app.status(s.phase === 'work' ? `${TITLES[st]} · ${big(s.unread)} unread` : s.phase === 'notice' ? `Working your notice · ${big(s.unread)} left` : s.phase === 'last' ? 'One email left' : 'Out');
  set(have, `${big(s.kudos)} kudos`); set(rate, s.phase === 'work' ? `about ${big(income(s))} a second` : 'no longer legal tender');
  for (const c of cards) if (c.id) { const u = UP[c.id], can = s.kudos >= u.cost; c.b.classList.toggle('can', can); c.b.setAttribute('aria-disabled', String(!can)); c.fill.style.transform = `scaleX(${Math.min(1, s.kudos / u.cost).toFixed(3)})`; const l = `${label(u)}, ${big(u.cost)} kudos. ${effect(u)}`; if (c.b.ariaLabel !== l) c.b.ariaLabel = l; }
  set(hint, s.phase === 'out' ? 'Forever' : s.phase === 'last' ? 'Choose below' : s.phase === 'notice' ? 'Hold to finish sooner' : 'Hold to reply'); calmB.setAttribute('aria-pressed', String(calm)); set(calmB, calm ? 'Calm: on' : 'Calm: off');
}
function purchase(i) {
  const c = cards[i]; if (!c.id || performance.now() < c.guard || ending) return; const u = buy(s, c.id);
  if (!u) { tone(170, 0.1, { gain: 0.05 }); const need = UP[c.id].cost - s.kudos; if (!asked) tell(`${label(UP[c.id])}: ${big(Math.max(1, need))} kudos short.`); app.announce('Not enough kudos yet.'); return; }
  const promo = u.id.startsWith('promo'); if (!promo) { noise(0.12, { freq: 900, gain: 0.2 }); tone(330, 0.14, { type: 'triangle', to: 440 }); } else chime();
  if (u.id === 'letter') { asked = ''; tell(`${u.note} Now empty the inbox.`); } else if (!asked) tell(u.note); app.announce(u.note); if (!calm && promo) shake = 0.35;
  nextSubject(); stock(); ui(); save(); if (calm) draw(0);
}
function react(e) {
  if (e.type === 'reply') sent(e.k);
  if (e.type === 'event') { ask('event', EVENTS[e.kind].title, EVENTS[e.kind].yes, EVENTS[e.kind].no, (yes) => { const a = answer(s, yes); if (a) react(a); }); tone(587, 0.12, { type: 'triangle' }); tone(440, 0.18, { type: 'triangle', delay: 0.12 }); }
  if (e.type === 'answered') { tell(e.text); app.announce(e.text); }
  if (e.type === 'paid') { tell(`The meeting ended. +${big(e.pay)} kudos for attendance.`); tone(700, 0.15, { type: 'triangle' }); }
  if (e.type === 'last') lastMail();
}
function lastMail() { holds.clear(); reply.classList.remove('on'); nextSubject(); ask('last', '“Quick question.” It is the last one.', 'Answer it', 'Leave it unread', (yes) => { last(s, yes); if (yes) { tell('It was nine questions.'); app.announce('Nine more emails arrived.'); nextSubject(); ui(); } else out(); }); ui(); }
function sent(k) {
  if (s.phase === 'last') { if (asked !== 'last') lastMail(); return; }
  if (t > subjectAt) nextSubject(); if (k <= 0) return; rolling = 0.5;
  if (t > soundAt) { soundAt = t + 0.19; tone(520 + Math.random() * 90, 0.05, { type: 'triangle', gain: 0.045 }); }
  if (!calm && bits.length < 40 && t > flyAt) { flyAt = t + 0.42; bits.push({ x: 360 + (Math.random() - 0.5) * 90, y: 170, vx: (Math.random() - 0.5) * 240, vy: -210 - Math.random() * 130, r: 0, s: 1.3, up: true }); } // slow enough never to flicker
}
function once() { if (ending || s.phase === 'last' || document.querySelector('dialog[open]')) return; const now = performance.now(); if (now - tapAt < 125) return; tapAt = now; sent(tap(s)); if (calm) draw(0); }
function press(key) { if (!holds.has(key)) { once(); holds.add(key); s.carry = 0; reply.classList.add('on'); } }
function release(key) { holds.delete(key); if (!holds.size) reply.classList.remove('on'); }
for (const n of [canvas, reply]) {
  n.onpointerdown = (e) => { if (e.button) return; try { n.setPointerCapture(e.pointerId); } catch {} press(`p${e.pointerId}`); };
  n.onpointerup = n.onpointercancel = n.onlostpointercapture = (e) => release(`p${e.pointerId}`); n.oncontextmenu = (e) => e.preventDefault();
}
reply.onclick = (e) => { if (e.detail === 0) once(); }; // screen readers press without a pointer
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const at = document.activeElement, button = at?.closest?.('button,a,select') && at !== reply;
  if ((e.key === ' ' && !button) || (e.key === 'Enter' && (at === reply || at === canvas))) { e.preventDefault(); if (!e.repeat) press('key'); return; }
  const i = '1234'.indexOf(e.key); if (i >= 0 && !e.repeat) { e.preventDefault(); purchase(i); }
});
document.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release('key'); });
addEventListener('blur', () => { holds.clear(); reply.classList.remove('on'); }); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) { holds.clear(); reply.classList.remove('on'); hid = Date.now(); save(); } else if (hid) { const g = away(s, practice ? 0 : (Date.now() - hid) / 1000); hid = 0; if (g && !asked) tell(`You looked away. ${big(g.mail)} emails did not.`); } });
let hid = 0, sureAt = 0; function sure(v) { sureAt = v ? t + 4 : 0; set(over, v ? 'Sure? Tap again' : 'Start over'); }
over.onclick = () => { if (ending) return; if (sureAt) { write(KEY, null); start(); app.announce('Started over. Your first day, again.'); } else { sure(true); app.announce('Press again to lose your desk and start over.'); } };
calmB.onclick = () => { calm = !calm; write(CALM, calm); if (calm) bits = []; ui(); draw(0); app.announce(calm ? 'Calm on: less movement and no flicker.' : 'Calm off.'); };

function out() { field ||= outside(); ending = { t: 0, done: false }; bits = []; save(); nextSubject(); tell('You left it unread. The chair is still warm.'); tone(392, 0.5, { type: 'triangle' }); tone(523, 0.7, { type: 'triangle', delay: 0.25 }); tone(659, 1, { type: 'triangle', delay: 0.5 }); ui(); }
function finish() {
  const n = big(s.cleared), time = clock(s.time); app.finish({ score: Math.round(s.time), lowerIsBetter: true, format: clock, save: !practice, headline: `Out in ${time}`, detail: el('div', {}, el('p', { textContent: `You answered ${n} emails, took ${TITLES.length - 1} promotions and set fire to one lasagne.` }), el('p', { textContent: 'One email is still unread. It can stay that way.' })), share: `I got out of the office in ${time}.\n${n} emails answered. One left unread, on purpose.`, onReplay: () => start() });
}
function draw(dt) {
  if (!s) return; const left = s.phase === 'notice' ? s.unread / s.from : s.phase === 'work' ? 1 : 0, tidy = s.phase !== 'work' && s.from <= 9 ? 0 : left;
  const owned = s.phase === 'work' ? s.owned : [...s.owned.slice(0, Math.ceil((s.owned.length - 1) * tidy)).filter((i) => i !== 'window'), 'window'], st = s.phase === 'work' ? stageOf(s.owned) : Math.min(6, owned.filter((i) => i.startsWith('promo')).length), load = s.phase === 'work' ? Math.min(6, Math.floor(Math.log10(1 + s.unread))) : Math.round(6 * tidy), key = `${owned.length}:${st}:${load}`;
  if (key !== imgKey) { img = scene(st, owned, load); imgKey = key; }
  ctx.save(); if (shake > 0 && !calm) ctx.translate(Math.sin(t * 9) * shake * 7, 0); ctx.drawImage(img, 0, 0, W, H);
  live(ctx, { st, owned, load, t, calm, unread: Math.ceil(s.unread), scroll, badge: big(s.unread) }); for (const b of bits) envelope(ctx, b.x, b.y, b.s, b.r); ctx.restore();
  if (ending) { const a = Math.min(1, ending.t / 1.4); ctx.globalAlpha = still ? 1 : a; ctx.drawImage(field, 0, 0, W, H); if (a >= 1 && !still) for (let i = 0; i < 3; i++) bird(ctx, 250 + i * 34 + ending.t * 22, 96 + i * 13 - ending.t * 4, ending.t * 0.6 + i); ctx.globalAlpha = 1; }
  void dt;
}
view.onresize = () => draw(0); start(false);
let drawn = 0;
animate((dt) => {
  if (document.querySelector('dialog[open]')) return; t += dt; shake -= dt; if ((rolling -= dt) > 0) scroll += dt * 1.2;
  if (ending) { if (!ending.done && (ending.t += dt) > 3.6) { ending.done = true; finish(); } draw(dt); return; }
  for (let left = dt * speed; left > 0; left -= 0.1) for (const e of step(s, Math.min(0.1, left), holds.size > 0)) react(e);
  if (s.phase === 'last' && asked !== 'last') lastMail(); if (!s.event && asked === 'event') tell('Moving on.');
  if (sureAt && t > sureAt) sure(false); if (t > uiAt) { uiAt = t + 0.2; ui(); if (t > subjectAt + 3) nextSubject(); } if (t > saveAt) { saveAt = t + 5; save(); }
  if (!calm) { // incoming mail drops from above; heavier with rank, never a blizzard
    if (s.phase === 'work' && bits.length < 34 && Math.random() < dt * (0.5 + Math.log10(stats(s).m + 1) * 1.6)) bits.push({ x: 60 + Math.random() * 600, y: -14, vx: (Math.random() - 0.5) * 40, vy: 60, r: Math.random() * 3, s: 0.9 + Math.random() * 0.6 });
    for (const b of bits) { b.vy += (b.up ? 420 : 160) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * (b.up ? 4 : 1.6) * Math.sign(b.vx || 1); } bits = bits.filter((b) => b.y < (b.up ? 330 : 312 + (b.x % 60)));
  }
  if (!calm || t > drawn) { drawn = t + 0.25; draw(dt); }
});
void UPGRADES;
