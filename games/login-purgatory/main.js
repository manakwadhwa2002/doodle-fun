import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { TOTAL, INDEX, RULES, WAIVERS, STILL, makeGame, reveal, check, newest, waive, leak, leaking, empty, live, clean, score, verdict } from './logic.js';
import { W, H, DESK, room, terminal, tube, clock, sign, plant, bucket, papers, clerk, slip } from './art.js';

const app = mount({ slug: 'login-purgatory', how: [
  'Invent a new password. Never use a real one. Nothing you type is saved or sent.',
  'Meet the rule and another appears. All the old ones still count.',
  'Some rules point at things in the office. Those things change.',
  'When the ceiling leaks, press Enter to empty the bucket.',
  'Stuck? You have two waivers. A waived rule does not score.',
] });
document.head.append(el('style', { textContent: `
html{overscroll-behavior-y:contain}
#controls.portal{display:block;margin:14px 0}
.desk{position:sticky;top:0;z-index:2;margin:0 -12px;padding:8px 12px 10px;background:linear-gradient(#15353a,#12302f 92%,#12302f00)}
.desk textarea{display:block;width:100%;min-height:50px;margin:0;padding:12px 12px 11px;resize:none;overflow:hidden;border:2px solid #8b7d55;border-radius:8px;font:600 17px/1.45 ui-monospace,Menlo,Consolas,monospace;word-break:break-all;color:#1f2b17;background:linear-gradient(#e6e9cb,#f6f7e2);box-shadow:inset 0 3px 8px #0005;color-scheme:light}
.desk textarea::placeholder{color:#59614a;opacity:1}
.now{display:grid;grid-template-columns:34px 1fr;gap:2px 8px;align-items:start;min-height:92px;margin-top:8px;padding:10px 12px;border-radius:8px;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#e9dabb);border-left:6px solid #b02a1c;line-height:1.32}
.now.ok{border-left-color:#2f7a48}
.now b{grid-row:1/4;width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:#fff;background:#b02a1c;font-size:1.05rem}.now.ok b{background:#256b3a}
.now strong{font-size:1rem}.now span{font-size:.93rem;color:#5a2417;font-weight:600}.now.ok span{color:#22492d}
.now em{font-style:normal;font-size:.86rem;font-weight:700}
.live{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 10px}
.live span{min-height:42px;padding:3px 4px;border-radius:8px;text-align:center;font-size:.78rem;line-height:1.2;color:var(--dim);background:#ffffff10;box-shadow:inset 0 0 0 1px #ffffff22}
.live b{display:block;font-size:1.02rem;color:var(--ink)}.live .ping b{animation:pingb 1s}@keyframes pingb{0%,60%{color:#241604}}.live .off{opacity:.45}.live .hot{background:#8e2f16;color:#fff}.live .ping{animation:ping 1s}
@keyframes ping{0%,60%{background:#d9ab55;color:#241604}}
.acts{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:8px}.acts button{padding:6px 4px;font-size:.92rem}.acts button[aria-disabled=true]{opacity:.5;filter:grayscale(.7);cursor:default}
#rules{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:6px;overflow-anchor:none}
#rules li{display:grid;grid-template-columns:24px 1fr;gap:6px;padding:8px 12px;border-radius:8px;line-height:1.35;font-size:.96rem;color:#2a1c11;background:linear-gradient(165deg,#f4eddb,#dccfae);border-left:6px solid #2f7a48}
#rules b{color:#256b3a}#rules .no{border-left-color:#b02a1c;font-weight:650}#rules .no b{color:#b02a1c}#rules .off{border-left-color:#8a8371;text-decoration:line-through;color:#554c3c}#rules .off b{color:#554c3c}
.quip{position:absolute;right:2%;top:27%;max-width:27%;padding:6px 10px;border-radius:12px;font-weight:700;font-size:clamp(.78rem,2.4vw,1rem);line-height:1.2;color:#241604;background:#fffaf0;box-shadow:0 3px 9px #0007;pointer-events:none}
.quip:after{content:"";position:absolute;left:-9px;bottom:9px;border:7px solid transparent;border-right-color:#fffaf0;border-left:0}
@media(max-width:380px){.live span{font-size:.7rem}.live b{font-size:.94rem}.acts button{font-size:.84rem}}
@media(max-height:500px) and (min-width:560px){.game .play{max-width:920px;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:0 18px;align-items:start}.play h1{grid-area:1/1}#status{grid-area:2/1}#stage{grid-area:3/1}#controls.portal{grid-area:1/2/9/3;margin:0}#live{grid-area:4/1}.now{min-height:84px;padding:7px 10px}.desk textarea{min-height:46px;padding:9px 12px}}
@media(min-width:900px) and (min-height:501px){.now{min-height:84px}}` }));
app.stage.closest('.play').style.setProperty('--below', '165px');
const { canvas, ctx } = board(app.stage, W, H, ''); canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
canvas.setAttribute('aria-label', 'A damp government office. A toad in an eyeshade sits behind the counter.');
const quip = el('div', { className: 'quip', hidden: true, ariaHidden: 'true' }); app.stage.append(quip);

const field = el('textarea', { rows: 1, id: 'entry', name: 'office-game', spellcheck: false, placeholder: 'Invent something' });
for (const [k, v] of Object.entries({ autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'done', maxlength: '120', 'aria-label': 'Made-up password. Do not use a real one.', 'aria-describedby': 'now', 'data-1p-ignore': '', 'data-lpignore': 'true', 'data-bwignore': '' })) field.setAttribute(k, v);
const now = el('div', { className: 'now', id: 'now' }), list = el('ol', { id: 'rules', ariaLabel: 'All rules so far' });
const chip = (label) => { const n = el('b'), s = el('span', { className: 'off' }, n, label); return { s, n }; };
const chips = { queue: chip('Serving'), clock: chip('Clock'), plant: chip('Leaves'), leak: chip('Bucket') };
const pour = el('button', { textContent: 'Empty bucket' }), skip = el('button', { className: 'quiet' }), quit = el('button', { className: 'quiet' });
app.controls.className = 'portal';
app.controls.append(el('div', { className: 'desk' }, field, now), el('div', { className: 'live' }, ...Object.values(chips).map((c) => c.s)), el('div', { className: 'acts' }, pour, skip, quit), list);

const still = reducedMotion(), back = room(), box = terminal(), off = (b, v) => b.setAttribute('aria-disabled', String(!!v));
let g, text, rows, timer, ended, started, seconds, clockT = 0, stamp = 1, stampOk = false, slipT = 9, mood = 0, mad = 0, quipT = 0, composing = false, lastWhy = '', shownLeft;

function start() {
  clearTimeout(timer); const seed = `${Date.now()}:${Math.random()}`; g = makeGame(seed); text = ''; field.value = ''; field.disabled = false; rows = []; list.replaceChildren();
  ended = false; started = false; seconds = 0; mood = 0; mad = 0; slipT = 9; quip.hidden = true; sure(false); grow(); next();
}
function speak(t) { quip.textContent = t; quip.hidden = false; quipT = 5; }
function next() {
  const { rule, moved } = reveal(g, text), n = g.shown; rows.push(el('li')); speak(rule.say);
  if (n > 1) { tone(520, 0.09, { type: 'square', gain: 0.04 }); tone(390, 0.12, { type: 'square', gain: 0.04, delay: 0.1 }); }
  const news = moved.map((m) => (m === 'queue' ? `Now serving ${g.env.serving}.` : `The clock now says ${g.env.hour}.`)).join(' '); moved.forEach((m) => ping(chips[m].s));
  refresh(`Rule ${n}: ${rule.text(g.env)} ${news}`);
}
function ping(s) { s.classList.remove('ping'); void s.offsetWidth; s.classList.add('ping'); }
function refresh(lead = '') {
  const ok = check(g, text), bad = ok.flatMap((x, i) => (x ? [] : [i])), top = newest(ok), all = !bad.length;
  rows.forEach((li, i) => {
    const kind = g.waived.has(i) ? 'off' : ok[i] ? 'yes' : 'no'; if (li.className === kind) return;
    li.className = kind; li.replaceChildren(el('b', { textContent: kind === 'off' ? '–' : ok[i] ? '✓' : '✗', ariaHidden: 'true' }), el('span', {}, el('span', { className: 'sr', textContent: kind === 'off' ? 'Waived: ' : ok[i] ? 'Met: ' : 'Broken: ' }), `${i + 1}. ${RULES[i].text(g.env)}`));
  });
  // The pinned card already shows the newest broken rule.
  rows.forEach((li, i) => { li.hidden = i === top; });
  const order = rows.map((_, i) => i).sort((p, q) => ok[p] - ok[q] || q - p).map((i) => rows[i]);
  if (order.some((li, k) => list.children[k] !== li)) list.replaceChildren(...order);
  now.classList.toggle('ok', all);
  if (all) now.replaceChildren(el('b', { textContent: '✓', ariaHidden: 'true' }), el('strong', { textContent: g.shown === TOTAL ? 'Every rule met.' : 'Accepted, for now.' }), el('span', { textContent: g.shown === TOTAL ? 'The clerk raises the good stamp.' : 'The clerk is fetching another rule.' }));
  else {
    const others = bad.filter((i) => i !== top).map((i) => i + 1);
    now.replaceChildren(el('b', { textContent: top + 1, ariaHidden: 'true' }), el('strong', { textContent: RULES[top].text(g.env) }), el('span', { id: 'why', textContent: why(top) }), el('em', { textContent: others.length ? `Also broken: ${others.slice(0, 8).join(', ')}` : '' }));
  }
  const s = g.env, set = (k, v, on) => { const { n, s: box } = chips[k]; if (n.textContent !== v) n.textContent = v; box.classList.toggle('off', !on); };
  set('queue', live(g, 'queue') ? String(s.serving) : '--', live(g, 'queue')); set('clock', `${s.hour}:00`, live(g, 'clock')); set('plant', String(s.leaves), live(g, 'plant')); water();
  off(pour, !leaking(g)); skip.textContent = `Waive (${WAIVERS - g.waived.size})`; off(skip, all || g.waived.size >= WAIVERS || top === INDEX.still);
  app.status(all ? `Rule ${g.shown} of ${TOTAL}: all met` : `Rule ${g.shown} of ${TOTAL}: ${bad.length} broken`);
  if (lead || bad.length !== shownLeft) app.announce(`${lead} ${all ? 'All met.' : `${bad.length} broken. ${lead.startsWith('Rule') ? '' : `Rule ${top + 1}: ${RULES[top].text(s)}`} ${why(top)}`}`);
  shownLeft = bad.length; canvas.dataset.env = JSON.stringify(s); mad = g.shown / TOTAL;
  clearTimeout(timer); if (!all || ended) { mood = -Math.min(1, bad.length / 4); return; }
  mood = 1; stamp = 0; stampOk = true; timer = setTimeout(() => (g.shown === TOTAL ? end(true) : next()), g.shown === TOTAL ? 1100 : 750);
}
const why = (i) => RULES[i].why?.(text, g.env) || '';
function water() { const pct = Math.round(g.water * 100), c = chips.leak, v = leaking(g) ? (pct >= 100 ? 'Full!' : `${pct}%`) : live(g, 'leak') ? 'Dry' : '--'; if (c.n.textContent !== v) c.n.textContent = v; c.s.classList.toggle('off', !leaking(g)); c.s.classList.toggle('hot', pct >= 75); }
function grow() { field.style.height = 'auto'; field.style.height = `${field.scrollHeight + 4}px`; }
function touched() { g.env.still = 0; started = true; }
field.addEventListener('compositionstart', () => { composing = true; });
field.addEventListener('compositionend', () => { composing = false; typed(); });
field.addEventListener('input', typed);
function typed() {
  if (ended) return; const v = clean(field.value);
  if (v !== field.value && !composing) { const at = field.selectionStart; field.value = v; field.setSelectionRange(at, at); }
  if (v === text) return; text = v; touched(); grow(); tone(1500 + Math.random() * 300, 0.025, { type: 'square', gain: 0.02 }); refresh();
}
field.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); if (!e.repeat) tip(); });
// Some phone keyboards send no Enter key, only a line break.
field.addEventListener('beforeinput', (e) => { if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { e.preventDefault(); tip(); } });
function tip() {
  if (ended || !leaking(g)) return; empty(g); touched(); noise(0.5, { freq: 900, gain: 0.25 }); tone(300, 0.3, { to: 700, gain: 0.05 }); ping(chips.plant.s); speak(g.env.leaves === 2 ? 'You drowned him.' : 'Gerald grew a leaf.');
  refresh(`Bucket emptied. The plant has ${g.env.leaves} leaves.`);
}
// Pressing a button must not close the phone keyboard.
for (const b of [pour, skip]) b.addEventListener('pointerdown', (e) => e.preventDefault());
pour.onclick = tip;
skip.onclick = () => { if (ended) return; const i = waive(g, text); if (i < 0) return; noise(0.12, { freq: 500, gain: 0.3 }); speak('I saw nothing.'); refresh(`Rule ${i + 1} waived.`); };
let asked = false, askT;
function sure(v) { clearTimeout(askT); asked = v; quit.textContent = v ? 'Sure?' : 'Give up'; if (v) askT = setTimeout(() => sure(false), 4000); }
quit.onclick = () => { if (ended) return; if (!asked) { sure(true); app.announce('Press again to give up.'); } else { sure(false); end(false); } };

function end(done) {
  ended = true; clearTimeout(timer); field.blur(); field.disabled = true; const n = score(g, text), w = g.waived.size, min = Math.max(1, Math.round(seconds / 60)), extra = w ? `, ${w} waived` : '';
  app.finish({ score: n, headline: done ? 'Password accepted' : 'Application withdrawn',
    detail: el('div', {}, el('p', { textContent: `${n} of ${TOTAL} rules met${extra}, in ${min} minute${min === 1 ? '' : 's'}.` }), el('p', { textContent: verdict(n, done) })),
    share: done ? `Password accepted: ${n}/${TOTAL} rules${extra}, ${min} min.\nNow they want a username.` : `I met ${n}/${TOTAL} password rules${extra} and gave up after ${min} min.\nThe toad was no help.`, onReplay: () => { start(); if (!coarse) field.focus({ preventScroll: true }); } });
}
// Keep the field and the rule under it on screen when the phone keyboard opens.
const coarse = matchMedia('(pointer: coarse)').matches, vv = window.visualViewport, desk = field.parentElement;
function show() {
  if (document.activeElement !== field || !coarse) return; const top = desk.getBoundingClientRect().top - (vv?.offsetTop || 0), room = vv?.height || innerHeight;
  if (top < -4 || top + desk.offsetHeight > room) scrollBy({ top: desk.getBoundingClientRect().top - 2, behavior: 'instant' });
}
field.addEventListener('focus', () => { setTimeout(show, 60); setTimeout(show, 350); }); vv?.addEventListener('resize', show);
document.getElementById('how').addEventListener('close', () => { if (!coarse) field.focus({ preventScroll: true }); });

function step(dt) {
  clockT += dt;
  if (!ended && !document.querySelector('dialog[open]')) {
    if (started) seconds += dt;
    if (!composing) { const hit = leak(g, dt, text); if (hit !== null) { const a = field.selectionStart, b = field.selectionEnd; text = hit; field.value = hit; if (document.activeElement === field) field.setSelectionRange(a, b); g.env.still = 0; noise(0.18, { freq: 2600, gain: 0.2 }); speak('That was the ceiling.'); refresh('The bucket overflowed and smudged one character.'); } }
    if (leaking(g)) { const was = g.water; water(); if (was >= 0.75 && !g.warned) { g.warned = true; app.announce('The bucket is nearly full.'); tone(240, 0.2, { gain: 0.08 }); } if (was < 0.75) g.warned = false; }
    if (g.shown === TOTAL) { const was = g.env.still; g.env.still += dt; if (was < STILL && g.env.still >= STILL) refresh('The clerk found the stamp.'); else if (was < STILL) { const w = document.getElementById('why'), v = why(INDEX.still); if (w && newest(check(g, text)) === INDEX.still && lastWhy !== v) { w.textContent = v; lastWhy = v; } } }
  }
  if (quipT > 0 && (quipT -= dt) <= 0) quip.hidden = true;
  const was = stamp; stamp = Math.min(1, stamp + dt * 4.2); if (was < 1 && stamp === 1 && stampOk) { stampOk = false; slipT = 0; noise(0.09, { freq: 260, gain: 0.5 }); }
  slipT += dt; draw();
}
function draw() {
  if (!g) return; const t = still ? 0 : clockT, e = g.env, bad = check(g, text).includes(false);
  ctx.drawImage(back, 0, 0, W, H);
  clock(ctx, 666, 62, e.hour, still ? null : clockT); sign(ctx, 296, 10, String(e.serving).padStart(2, '0'), live(g, 'queue'));
  const lift = g.shown === TOTAL && !ended && bad ? 0.35 + (still ? 0 : Math.sin(t * 23) * 0.04) : stamp, p = t % 5.3;
  clerk(ctx, 372, DESK + 14, { mad, mood, look: still ? -0.3 : Math.sin(t * 0.7) > 0.3 ? 0.4 : -0.7, stamp: lift, blink: !still && p < 0.16 ? Math.sin(p / 0.16 * Math.PI) : 0, t });
  if (slipT < 2.4) slip(ctx, 432, DESK + 46, true, still ? 1 : slipT * 3);
  ctx.drawImage(box, 6, 96, 250, 270); tube(ctx, 6, 96, String(g.shown).padStart(2, '0'), bad ? 'REJECTED' : 'ACCEPTED', still ? null : t, bad);
  if (g.shown > 3) papers(ctx, 658, DESK + 6, Math.min(22, g.shown));
  bucket(ctx, 548, DESK + 24, leaking(g) ? g.water : 0, leaking(g) && !still ? t : null); plant(ctx, 618, DESK + 54, e.leaves, still ? 0 : Math.sin(t * 1.1));
}
start(); animate(step); new ResizeObserver(() => draw()).observe(canvas);
