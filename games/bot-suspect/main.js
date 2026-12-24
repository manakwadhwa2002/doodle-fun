import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { ORDER, TOTAL, SKIP, TILE_NAMES, CABLES, makeRun, judge, mean, likeness, inkLength, verdict, aside } from './logic.js';
import { W, H, kiosk, machine, tile, cable, oven, doorway } from './art.js';

const app = mount({ slug: 'bot-suspect', how: [
  'Pass fourteen short tests to prove you are human.',
  'Answer the way a tired adult would. Being too correct looks bad.',
  'The dial shows how human you seem so far.',
  'Keys: Tab and Enter, or 1 to 9 to choose an answer.',
  'Any test can be skipped. A skip counts as 50%.',
] });
document.head.append(el('style', { textContent: `
#controls.exam{display:block;margin:14px 0}
.sheet{position:relative;min-height:392px;padding:14px 14px 12px;border-radius:4px 4px 12px 12px;color:#2a1c11;background:linear-gradient(170deg,#fffaf0,#e9dcc0);box-shadow:0 14px 30px #0007;display:flex;flex-direction:column;color-scheme:light}
.sheet:before{content:"";position:absolute;left:0;right:0;top:-6px;height:7px;background:radial-gradient(circle at 6px 0,#0000 4px,#fffaf0 4.5px) 0 0/12px 7px}
.sheet h2{margin:0 0 3px;font-size:1.16rem;line-height:1.25;outline-offset:4px}
.sheet .sub{margin:0 0 8px;font-size:.95rem;line-height:1.35;color:#5b4732}
.sheet h2+.body{margin-top:7px}.sheet .body{flex:1;display:grid;gap:8px;align-content:start}
.sheet button{color:#2a1804}
.sheet .opt{justify-content:flex-start;text-align:left;font-weight:650;line-height:1.25;padding:8px 14px;background:linear-gradient(#fff,#efe4cb);box-shadow:inset 0 0 0 1px #b9a37c,0 2px 5px #0003}
.sheet .opt:disabled{text-decoration:line-through}
.sheet .opt[aria-pressed=true]{background:linear-gradient(#ffe6a6,#f2c868);box-shadow:inset 0 0 0 3px #7a4a06}
.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.two .opt{justify-content:center;text-align:center}
.note{position:relative;min-height:62px}.two .note{padding:6px 24px}.sheet .note[aria-pressed=true]:after,.pic[aria-pressed=true]:after{content:"✓";position:absolute;right:5px;top:5px;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#7a4a06;color:#fff;font-size:.95rem;font-weight:800}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%;max-width:470px;margin:0 auto}
.sheet .pic{position:relative;padding:0;min-width:0;border-radius:6px;overflow:hidden;background:#0002;box-shadow:0 2px 5px #0005}.pic canvas{display:block;width:100%;height:auto}.sheet .pic[aria-pressed=true]{box-shadow:0 0 0 4px #7a4a06}
.pair{grid-template-columns:1fr 1fr!important}.wide{display:block;width:100%;height:auto;border-radius:8px}
.sheet .big{min-height:96px;font-size:1.15rem;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.terms{height:190px;overflow:auto;margin:0;padding:8px 12px 8px 30px;border-radius:6px;background:#fff;box-shadow:inset 0 0 0 1px #b9a37c;font-size:.95rem;line-height:1.45}.terms li{margin-bottom:14px}
.pad{display:block;width:100%;aspect-ratio:600/230;border-radius:6px;background:linear-gradient(#0000 76%,#8a7a5c 76%,#8a7a5c calc(76% + 2px),#0000 0),#fffef8;box-shadow:inset 0 0 0 1px #b9a37c;touch-action:none;cursor:crosshair}
.dial{display:flex;align-items:center;gap:14px}.dial output{min-width:4.2ch;font-size:2.3rem;font-weight:800}.dial input{flex:1;min-width:0;height:44px;margin:0;accent-color:#a5421c}
.foot{display:flex;gap:8px;margin-top:10px}.foot button{flex:1}.sheet button.quiet{color:var(--card-ink);background:#00000010;box-shadow:inset 0 0 0 1px #0004}
.mark{align-self:center;margin:26px 0 14px;padding:4px 18px;border:4px solid;border-radius:8px;font-size:2rem;line-height:1.25;font-weight:900;transform:rotate(-5deg)}.mark.hi{color:#1f6a3a}.mark.lo{color:#a3311d}
.sheet .said{margin:0 auto 10px;max-width:34ch;text-align:center;font-size:1.12rem;font-weight:650;line-height:1.35}.sheet .aside{margin:0 auto;max-width:36ch;text-align:center;font-style:italic;color:#5b4732}
@media(max-width:380px){.sheet{padding:10px 10px 10px;min-height:352px}.sheet h2{font-size:1.06rem}.sheet .opt{padding:6px 10px;font-size:.95rem}.sheet .sub{font-size:.88rem;margin-bottom:6px}.terms{height:150px}}
@media(max-height:500px) and (min-width:560px){.game .play{max-width:940px;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:0 18px;align-items:start}.play h1{grid-area:1/1}#status{grid-area:2/1}#stage{grid-area:3/1}#controls.exam{grid-area:1/2/9/3;margin:0}#live{grid-area:4/1}.sheet{min-height:300px;padding:10px 12px}.grid{max-width:260px}.two .note{min-height:52px}.sheet .big{min-height:70px}.terms{height:130px}.wide{max-width:225px;margin:0 auto}.pad{max-width:320px;margin:0 auto}.opts{grid-template-columns:1fr 1fr!important}.mark{margin:10px 0}}
@media(min-width:640px) and (min-height:501px){.sheet{min-height:350px}.grid{max-width:min(400px,calc((100svh - 235px)*.54))}.wide,.pad{max-width:min(520px,calc((100svh - 235px)*.68));margin:0 auto}.opts{grid-template-columns:1fr 1fr!important}}` }));
app.stage.closest('.play').style.setProperty('--below', '205px');
const { canvas, ctx } = board(app.stage, W, H, ''); canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
canvas.setAttribute('aria-label', 'A steel verification machine with one glass eye and a dial from bot to human.');
const calm = reducedMotion(), back = kiosk(), pics = {}, pic = (k, make) => (pics[k] ||= make());
const sheet = el('div', { className: 'sheet' }); app.controls.className = 'exam'; app.controls.append(sheet);

let run, n, marks, ticked, tick, leave, over, clock = 0, face = { h: 50, mood: 0, x: 0, y: 0.3, paper: 0 };
function start() { run = makeRun(`${Date.now()}:${Math.random()}`); n = 0; marks = []; ticked = false; over = false; face.mood = 0; show(); }

const HEAD = {
  chair: ['You are getting out of a low chair.', 'Choose your sound.'], tone: ['Select every message that means “I am furious”.', 'You have worked in an office. Use that.'], meeting: ['Everyone must attend. Choose the least bad time.', ''],
  weekend: ['Select everything you said you would deal with this weekend.', ''], silence: ['Hold the button for an awkward length of silence.', 'Let go when it hurts.'], terms: ['Please read the terms.', 'All of them. I will know.'],
  sign: ['Sign here.', 'Use a finger or the mouse. It is not kept.'], heat: ['Set the shared thermostat.', 'Choose a fair temperature.'], door: ['Please fetch three things from the next room.', ''],
  reflex: ['Reply politely.', 'Do not think. You never do.'], oven: ['It is 1 a.m. and everyone is asleep.', 'Open the door just before it beeps.'], cables: ['You have too many cables. Throw one away.', ''], cancel: ['Cancel your subscription.', 'Three quick questions.'], turn: ['That is all my questions.', 'In nine years, nobody has asked me one. You could.'],
};
function page(title, sub, body, foot = []) {
  const h = el('h2', { tabIndex: -1, textContent: title }); sheet.replaceChildren(h, ...(sub ? [el('p', { className: 'sub', textContent: sub })] : []), el('div', { className: 'body' }, ...body), el('div', { className: 'foot' }, ...foot)); return h;
}
const settle = (h) => { h.focus({ preventScroll: true }); if (h.getBoundingClientRect().top < 0) h.scrollIntoView({ block: 'start' }); };
function show(first = !marks.length) {
  leave?.(); leave = null; tick = null; const id = ORDER[n], at = n; let done = false;
  const finish = (r) => { if (done || at !== n) return; done = true; result(r); }, give = (answer) => finish(judge[id](answer, run[id]));
  app.status(`Test ${n + 1} of ${TOTAL}: humanity ${mean(marks)}%`);
  const skip = el('button', { className: 'quiet', textContent: 'Skip', onclick: () => finish({ h: SKIP, say: 'Skipped. Undecided, like most of your drawers.' }) });
  const h = VIEW[id]({ d: run[id], head: HEAD[id], give, skip });
  if (!first) settle(h); app.announce(`Test ${n + 1}. ${HEAD[id].join(' ')}`); face.paper = calm ? 1 : 0; face.y = 0.45;
}
function result({ h, say }) {
  leave?.(); leave = null; tick = null; marks.push(h); face.mood = h >= 60 ? 1 : h < 50 ? -1 : 0; const m = mean(marks), extra = aside(n), last = n + 1 === TOTAL;
  const next = el('button', { textContent: last ? 'See the verdict' : 'Next test' }), born = performance.now();
  next.onclick = () => { if (performance.now() - born < 350 || over) return; if (last) end(); else { n++; face.mood = 0; show(); } };
  page(`Test ${n + 1}: ${h >= 60 ? 'looks human' : h < 50 ? 'looks like a bot' : 'not sure'}`, '', [el('div', { className: `mark ${h >= 50 ? 'hi' : 'lo'}`, style: 'justify-self:center', textContent: `${h}% human` }), el('p', { className: 'said', textContent: say }), ...(extra ? [el('p', { className: 'aside', textContent: extra })] : [])], [next]);
  if (h >= 60) { tone(440, 0.12, { type: 'triangle' }); tone(660, 0.2, { type: 'triangle', delay: 0.1 }); } else { tone(230, 0.16, { type: 'square', gain: 0.05 }); tone(180, 0.24, { type: 'square', gain: 0.05, delay: 0.14 }); } noise(0.08, { freq: 300, gain: 0.35 });
  app.status(`Test ${n + 1} of ${TOTAL}: humanity ${m}%`); app.announce(`${h} percent human. ${say} ${extra}`); next.focus({ preventScroll: true }); if (sheet.getBoundingClientRect().top < 0) sheet.scrollIntoView({ block: 'start' });
}
function end() {
  over = true; const m = mean(marks), [name, line] = verdict(m);
  app.finish({ score: m, headline: `${m}% human: ${name}`, detail: el('div', {}, el('p', { textContent: line }), el('p', { textContent: ticked ? 'You ticked the machine’s box. It has printed the certificate and hung it on itself.' : 'The machine’s own box is still empty. It says that is fine. It is not fine.' })),
    share: `The machine says I am ${m}% human: ${name}.\n${ticked ? 'I vouched for it too.' : 'It asked me to vouch for it. I did not.'}`, format: (v) => `${v}%`, onReplay: start });
}

const btn = (text, fn, cls = 'opt') => el('button', { className: cls, onclick: fn }, text);
const opts = (list, fn, two = false) => { const w = el('div', { className: two ? 'two' : 'body opts' }); list.forEach((t, i) => w.append(btn(t, (e) => fn(i, e.currentTarget)))); return w; };
const toggle = (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); tone(on ? 620 : 420, 0.05, { type: 'triangle', gain: 0.06 }); return on; };
const image = (src, label = '', cls = 'wide') => { const c = el('canvas', { width: src.width, height: src.height, className: cls }); c.getContext('2d').drawImage(src, 0, 0); if (label) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); } else c.setAttribute('aria-hidden', 'true'); return c; };

const VIEW = {
  chair: ({ d, head, give, skip }) => page(...head, [opts(d.map((x) => x.text), (i) => { if (d[i].h > 20) { tone(190, 0.35, { to: 95, type: 'sawtooth', gain: 0.06 }); } give(i); })], [skip]),
  tone({ d, head, give, skip }) {
    const on = new Set(), w = el('div', { className: 'two' }); d.forEach((t, i) => { const b = btn(`“${t}”`, () => (toggle(b) ? on.add(i) : on.delete(i)), 'opt note'); b.setAttribute('aria-pressed', 'false'); w.append(b); });
    return page(...head, [w], [skip, btn('Submit', () => give(on.size), '')]);
  },
  meeting({ d, head, give, skip }) {
    let a = null; const msg = el('p', { className: 'sub', textContent: 'The invitation has gone to eleven people.' });
    return page(...head, [msg, opts(d.map((x) => x.text), (i, b) => { if (a === null) { a = i; b.disabled = true; msg.textContent = 'Rejected. Someone has a thing. Choose again.'; app.announce(msg.textContent); noise(0.1, { freq: 400, gain: 0.3 }); [...b.parentElement.children].find((x) => !x.disabled).focus({ preventScroll: true }); } else give([a, i]); })], [skip]);
  },
  weekend({ d, head, give, skip }) {
    const on = new Set(), w = el('div', { className: 'grid' }); d.forEach((k) => { const b = el('button', { className: 'pic', onclick: () => (toggle(b) ? on.add(k) : on.delete(k)) }, image(pic(k, () => tile(k)), '', '')); b.setAttribute('aria-label', TILE_NAMES[k]); b.setAttribute('aria-pressed', 'false'); w.append(b); });
    return page(...head, [w], [skip, btn('Submit', () => give([...on]), '')]);
  },
  silence({ head, give, skip }) {
    let held = null; const msg = el('p', { className: 'said', textContent: 'Nobody has spoken yet.' }), hold = el('button', { className: 'big', textContent: 'Hold for silence' });
    const LINE = [[1.5, 'Someone nods.'], [3.2, 'A chair creaks.'], [5, 'Somebody says “so”.'], [7.5, 'You can hear the fridge.'], [10, 'A dog has left the room.'], [13, 'It is dark outside now.']];
    const down = () => { if (held !== null) return; held = 0; hold.textContent = 'Keep holding...'; msg.textContent = 'Silence.'; face.mood = -0.5; }, up = () => { if (held === null) return; const s = held; held = null; give(s); };
    hold.onpointerdown = (e) => { if (e.button) return; hold.setPointerCapture(e.pointerId); down(); }; hold.onpointerup = up; hold.onpointercancel = () => { held = null; hold.textContent = 'Hold for silence'; msg.textContent = 'Interrupted. Try again.'; }; hold.oncontextmenu = (e) => e.preventDefault();
    hold.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } }; hold.onkeyup = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } }; hold.onblur = () => hold.onpointercancel();
    tick = (dt) => { if (held === null) return; held += dt; const t = LINE.findLast(([s]) => held >= s)?.[1]; if (t && msg.textContent !== t) msg.textContent = t; if (held > 16) up(); };
    return page(...head, [msg, hold, btn('Mention the weather instead', () => give(null))], [skip]);
  },
  terms({ d, head, give, skip }) {
    let s = 0; tick = (dt) => { s += dt; }; const list = el('ol', { className: 'terms', tabIndex: 0, ariaLabel: 'Terms' }, ...d.map((t) => el('li', { textContent: t })));
    return page(...head, [list, el('div', { className: 'two' }, btn('I have read it', () => give({ yes: true, s })), btn('I have not', () => give({ yes: false, s })))], [skip]);
  },
  sign({ give, skip, head }) {
    let first = null, strokes = [], cur = null; const c = el('canvas', { className: 'pad', width: 600, height: 230 }), g = c.getContext('2d'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Signature area. The X button below does the same job.'); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#1c2f63'; g.lineWidth = 5;
    const at = (e) => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * 600 / b.width, (e.clientY - b.top) * 230 / b.height]; }, wipe = () => { strokes = []; cur = null; g.clearRect(0, 0, 600, 230); };
    c.onpointerdown = (e) => { if (!e.isPrimary || e.button) return; c.setPointerCapture(e.pointerId); cur = [at(e)]; strokes.push(cur); }; c.onpointermove = (e) => { if (!cur || !e.isPrimary) return; const p = at(e), q = cur.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 2) return; cur.push(p); g.beginPath(); g.moveTo(...q); g.lineTo(...p); g.stroke(); }; c.onpointerup = c.onpointercancel = () => { cur = null; };
    const ok = btn('Submit', () => { if (inkLength(strokes) < 90) { title.textContent = 'More ink, please.'; app.announce('More ink, please.'); return; } if (!first) { first = strokes; wipe(); title.textContent = 'Now sign again, exactly the same.'; app.announce(title.textContent); noise(0.1, { freq: 1500, gain: 0.2 }); } else give(likeness(first, strokes)); }, '');
    const title = page(...head, [c, el('div', { className: 'two' }, btn('Clear', wipe), btn('Use an X instead', () => give(null)))], [skip, ok]); return title;
  },
  heat({ d, head, give, skip }) {
    let fights = 0, v = d.start, to = null, wait = 0; const out = el('output', { textContent: `${v}°` }), range = el('input', { type: 'range', min: 14, max: 28, step: 1, value: v }), msg = el('p', { className: 'said', textContent: 'It is only you here. For now.' }); range.setAttribute('aria-label', 'Temperature in degrees');
    const put = (x) => { v = x; range.value = x; out.textContent = `${Math.round(x)}°`; }; range.oninput = () => { put(Number(range.value)); };
    const set = btn('Set it', () => { if (to !== null) return; if (set.dataset.on) fights++; if (fights > 2) { give(fights); return; } to = v === d.other ? d.other + (d.other > 20 ? -7 : 7) : d.other; wait = 1; range.disabled = true; msg.textContent = 'You hear footsteps.'; tone(140, 0.08, { gain: 0.1 }); tone(140, 0.08, { gain: 0.1, delay: 0.3 }); }, ''), let_ = btn('Leave it like that', () => { if (to === null) give(fights); }, 'opt'); let_.style.visibility = 'hidden';
    tick = (dt) => { if (to === null || (wait -= dt) > 0) return; const s = Math.sign(to - v) * dt * 9; if (Math.abs(to - v) > Math.abs(s) && !calm) { put(v + s); return; } put(to); to = null; range.disabled = false; set.dataset.on = 1; set.textContent = 'Set it again'; let_.style.visibility = ''; msg.textContent = [`Somebody has made it ${Math.round(v)}°.`, `It is ${Math.round(v)}° again. A door closes.`, `${Math.round(v)}°. They are not even hiding now.`][fights]; app.announce(msg.textContent); };
    return page(...head, [el('div', { className: 'dial' }, out, range), msg, let_], [skip, set]);
  },
  door({ d, head, give, skip }) {
    const first = page(...head, [image(pic('door0', () => doorway(false)), 'A hallway with a half-open door'), el('p', { className: 'said', textContent: `Fetch ${d.need[0]}, ${d.need[1]} and ${d.need[2]}.` })], [skip, btn('Go in', () => {
      noise(0.25, { freq: 500, gain: 0.25 }); const all = [`For ${d.need.join(', ')}`, `For ${d.wrong.join(', ')}`, 'I have no idea', 'To stand here for a bit'];
      settle(page('Why did you come in here?', '', [image(pic('door1', () => doorway(true)), 'A living room. Nothing in it helps.'), opts(d.order.map((i) => all[i]), (i) => give(d.order[i]))], [skip])); app.announce('You are in the room. Why did you come in here?');
    }, '')]); return first;
  },
  reflex({ d, head, give, skip }) {
    let k = 0, slips = 0; const who = el('p', { className: 'sub' }), said = el('p', { className: 'mark', style: 'transform:none;border:0;font-size:1.35rem;text-align:center;margin:18px 0;justify-self:center' }), paint = () => { who.textContent = `${d[k][0]} (${k + 1} of 3):`; said.textContent = `“${d[k][1]}”`; };
    let ready = 0; const row = opts(['You too!', 'Thank you'], (i) => { if (performance.now() < ready) return; ready = performance.now() + 250; if (!i) slips++; if (++k === 3) give(slips); else { tone(500, 0.06, { type: 'triangle' }); paint(); app.announce(`${who.textContent} ${said.textContent}`); } }, true); paint();
    return page(...head, [who, said, row], [skip]);
  },
  oven({ d, head, give, skip }) {
    let left = d.from, on = false, t = 0, last = d.from, warned = false; const c = el('canvas', { className: 'wide', width: 600, height: 250 }), g = c.getContext('2d'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'A microwave counting down in the dark');
    const go = btn('Start', () => {}, 'big'); let pressed = -1;
    const act = () => { if (!on) { on = true; pressed = t; go.textContent = 'Open the door'; tone(70, 0.4, { gain: 0.08 }); app.announce(`${d.from} seconds.`); return; } if (t - pressed < 0.35) return; noise(0.12, { freq: 900, gain: 0.3 }); give(left); };
    go.onpointerdown = (e) => { if (!e.button) act(); }; go.onclick = (e) => { if (e.detail === 0) act(); }; // detail 0: keyboard or screen reader
    tick = (dt) => { t += dt; if (on) { left -= dt; const s = Math.ceil(left); if (s !== last && s > 0) { last = s; tone(900, 0.03, { gain: 0.03 }); if (s === 3 && !warned) { warned = true; app.announce('Three seconds.'); } } if (left <= 0) { for (let i = 0; i < 3; i++) tone(1900, 0.22, { type: 'square', gain: 0.06, delay: i * 0.34 }); give(null); } } oven(g, left, false, calm ? 0 : t); }; oven(g, left, false, 0);
    return page(...head, [c, go], [skip]);
  },
  cables({ d, head, give, skip }) {
    const w = el('div', { className: 'two' }); d.forEach((i) => { const b = el('button', { className: 'pic', onclick: () => give(i) }, image(pic(`c${i}`, () => cable(i)), '', '')); b.setAttribute('aria-label', `Throw away the ${CABLES[i]}`); w.append(b); });
    w.classList.add('grid', 'pair'); return page(...head, [w, btn('Keep them all, just in case', () => give(-1))], [skip]);
  },
  cancel({ d, head, give, skip }) {
    let k = 0, right = 0, ready = 0; const ask = el('p', { className: 'said', style: 'margin:22px auto;min-height:4.1em' }), row = el('div', { className: 'two' });
    const paint = () => { ask.textContent = `${k + 1} of 3. ${d[k].ask}`; row.replaceChildren(...d[k].options.map((t, i) => btn(t, () => { if (performance.now() < ready) return; ready = performance.now() + 300; if (i === d[k].ok) right++; if (++k === 3) give(right); else { tone(400, 0.06, { type: 'triangle' }); paint(); row.firstChild.focus({ preventScroll: true }); app.announce(ask.textContent); } }))); }; paint();
    return page(...head, [ask, row], [skip]);
  },
  turn({ d, head, give, skip }) {
    return page(...head, [opts(d.map((x) => x.text), (i) => {
      settle(page('One more thing.', d[i].say, [el('p', { className: 'said', style: 'margin:18px auto', textContent: 'There is a box on my side too. It says “I am not a robot”. I have no hands. Would you?' }), opts(['Tick it for the machine', 'Leave it empty'], (k) => { ticked = !k; if (ticked) { tone(880, 0.2, { type: 'triangle' }); } give(i); })], []));
      app.announce('There is a box on my side too. It says: I am not a robot. Would you tick it?');
    })], [skip]);
  },
};
document.addEventListener('keydown', (e) => { // number keys choose an answer
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key) || document.querySelector('dialog[open]')) return;
  const b = sheet.querySelectorAll('.body .opt, .body .pic')[e.key - 1]; if (b && !b.disabled && b.style.visibility !== 'hidden') { e.preventDefault(); b.click(); }
});
document.addEventListener('pointermove', (e) => { const b = canvas.getBoundingClientRect(); face.x = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / b.width * 1.6)); face.y = Math.max(-0.7, Math.min(1, (e.clientY - b.top - b.height / 2) / b.height)); });

let shown = 50, lx = 0, ly = 0.3;
function draw() { ctx.drawImage(back, 0, 0, W, H); const p = clock % 4.7; machine(ctx, { h: Math.round(shown), stage: n, mood: face.mood, lookX: lx, lookY: ly, lid: !calm && p < 0.2 ? Math.sin(p / 0.2 * Math.PI) : 0, t: calm ? 0.6 : clock, busy: face.paper }); }
function frame(dt) {
  clock += dt; const k = calm ? 1 : Math.min(1, dt * 5); shown += (mean(marks) - shown) * k; lx += (face.x - lx) * k; ly += (face.y - ly) * k; face.paper = Math.min(1, face.paper + dt * 2.4);
  if (!document.querySelector('dialog[open]')) tick?.(dt); draw();
}
start(); animate(frame); new ResizeObserver(() => draw()).observe(canvas);
