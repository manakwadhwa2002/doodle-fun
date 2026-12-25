import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { LAUNCHES, PARTS, KEYS, START, DEMANDS, CRITICS, WANTS, NAMES, makeRun, facts, launch, mean, heatWord, bossSays, rank } from './logic.js';
import { W, H, bench, stage as hall, lights, front, rear, edge, tag, charger, boss, heat, flame, parcel, critic, crowd, banner } from './art.js';

const app = mount({ slug: 'phone-regret', how: [
  'Design three phones for a boss who has opinions.',
  'Tap a part to change it. Stay inside the budget.',
  'Parts affect each other. More cameras need more battery. Big batteries need room.',
  'Points: 36 for the boss, 40 for reviews, 24 for few returns. Too hot means fire.',
  'Keys: Up and Down choose a part, Left and Right change it, Enter launches.',
] });
document.head.append(el('style', { textContent: `
#controls.lab{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;margin:12px 0}
.brief,.after{padding:9px 13px;border-radius:6px;color:#2a2118;background:linear-gradient(170deg,#fffaf0,#e9dfc8);box-shadow:0 6px 16px #0006;font-size:.93rem;line-height:1.3}.brief p,.after p{margin:0}.brief b,.after b{font-weight:800}
.brief ul{list-style:none;margin:2px 0 5px;padding:0}.brief li{padding-left:22px;position:relative;font-weight:700}.brief li::before{content:"○";position:absolute;left:3px;color:#8a3a22}.brief li.on{color:#1d5c39}.brief li.on::before{content:"✓";color:#1d5c39}
.brief .likes{border-top:1px solid #0002;padding-top:4px;font-size:.88rem}
.dials{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0}.dials div{padding:3px 4px;border-radius:7px;background:#0004;text-align:center;line-height:1.15}.dials dt{font-size:.74rem;color:var(--dim)}.dials dd{margin:0;font-weight:800;font-size:.98rem;white-space:nowrap}.dials .bad{background:#8a2f22}
.parts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.parts button{min-height:46px;padding:3px 10px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 6px;text-align:left;line-height:1.1;font-size:.96rem}.parts small{grid-column:1/3;font-size:.74rem;font-weight:600;opacity:.8}.parts i{font-style:normal;font-size:.82rem;opacity:.85}.parts .at{outline:3px solid #d9ab55}.parts .go{display:block;text-align:center;font-size:1.02rem}.parts .go[aria-disabled=true]{filter:saturate(.35) brightness(.8)}
.after{display:grid;gap:7px}.rev{display:grid;grid-template-columns:44px minmax(0,1fr);gap:0 9px;align-items:center}.rev canvas{width:44px;height:44px}.rev .st{letter-spacing:1px;color:#a8641a;white-space:nowrap}.after .sum{border-top:1px solid #0002;padding-top:6px}
.lab .next{min-height:50px}#controls.lab [hidden]{display:none}
@media(max-width:380px){.brief,.after{font-size:.84rem;padding:6px 10px}.brief .likes{font-size:.78rem}.parts button{font-size:.86rem;padding:3px 7px}.dials dd{font-size:.88rem}.dials dt{font-size:.7rem}}
@media(max-width:559px) and (max-height:780px){#status{min-height:1.5em;margin-bottom:4px}.play h1{display:none}#stage{width:62%;margin:0 auto}#controls.lab{gap:5px;margin:7px 0}.parts{gap:4px}.parts button{min-height:44px}.brief ul{margin:0 0 3px}.brief,.after{line-height:1.24}}
@media(max-height:500px) and (min-width:560px){.game .play{grid-template-columns:minmax(0,340px) minmax(0,1fr);grid-template-rows:auto auto auto auto 1fr;max-width:900px;column-gap:16px}.play h1{display:none}#status{grid-area:1/1!important;margin:0 0 3px;font-size:.9rem}#stage{grid-area:2/1!important;width:86%}#controls.lab{display:contents}.brief{grid-area:3/1/6/2;align-self:start;margin-top:6px;font-size:.82rem;padding:5px 10px;line-height:1.24}.brief .likes{font-size:.78rem}.dials{grid-area:1/2/3/3;align-self:start}.parts{grid-area:2/2/6/3;margin-top:58px;align-self:start}.after{grid-area:1/2/4/3;align-self:start;font-size:.86rem}.lab .next{grid-area:3/1/6/2;align-self:start;margin-top:10px}}
@media(min-width:640px) and (min-height:501px){.game .play{max-width:720px}#stage{width:min(100%,calc((100svh - 470px)*1.8));margin:0 auto}#controls.lab{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:8px 14px}.parts{grid-column:2;grid-row:1/3}.dials{align-self:end}.after,.lab .next{grid-column:1/3}}` }));
app.stage.closest('.play').style.setProperty('--below', '300px');
const { canvas, ctx } = board(app.stage, W, H, ''); canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
const brief = el('div', { className: 'brief' }), dials = el('dl', { className: 'dials' }), parts = el('div', { className: 'parts' }), after = el('div', { className: 'after' }), next = el('button', { className: 'next' }), go = el('button', { className: 'go' });
const tiles = Object.fromEntries(KEYS.map((k, i) => [k, el('button', { className: 'quiet', onclick: () => { row = i; turn(1); } })])); parts.append(...Object.values(tiles), go); app.controls.className = 'lab'; app.controls.append(brief, dials, parts, after, next);

const calm = reducedMotion(), shop = bench(), show = hall(), faces = {}, params = new URLSearchParams(location.search), LONG = 3.6; let run, n, pick, out, scores, stage, row = 0, clock = 0, t0 = 0, guard = 0, over, thud = 0;
const now = () => run[n], cash = (v) => `£${v.toLocaleString('en-GB')}`;
function begin() { const seed = params.get('seed') || `${Date.now()}:${Math.random()}`; canvas.dataset.seed = seed; run = makeRun(seed); n = 0; scores = []; over = false; open(); }
function open() {
  stage = 'draw'; pick = { ...START }; row = 0; out = null; guard = performance.now() + 400; for (const x of [brief, dials, parts]) x.hidden = false; after.hidden = next.hidden = true;
  const b = now(); brief.replaceChildren(el('p', {}, el('b', { textContent: 'Percival wants: ' }), `"${DEMANDS[b.want[0]].why}"`), el('ul', {}, ...b.want.map((k) => el('li', { textContent: DEMANDS[k].text }))), ...b.critics.map((c, i) => el('p', { className: i ? '' : 'likes' }, el('b', { textContent: `${CRITICS[c].name}: ` }), `${CRITICS[c].likes.map((x) => WANTS[x]).join(', ')}`))); paint();
  app.announce(`${NAMES[n]}. Budget ${cash(b.budget)}. The boss wants: ${b.want.map((k) => DEMANDS[k].text).join('. ')}. Reviewers: ${b.critics.map((c) => `${CRITICS[c].name} likes ${CRITICS[c].likes.map((x) => WANTS[x]).join(' and ')}`).join('. ')}.`);
}
function paint() {
  const b = facts(pick), br = now(), spare = br.budget - b.cost; app.status(`Phone ${n + 1} of ${LAUNCHES}: ${cash(b.cost)} spent, ${cash(br.budget)} max`);
  [...brief.querySelectorAll('li')].forEach((li, i) => { const ok = DEMANDS[br.want[i]].ok(b); li.className = ok ? 'on' : ''; li.setAttribute('aria-label', `${DEMANDS[br.want[i]].text}: ${ok ? 'done' : 'not yet'}`); });
  dials.replaceChildren(...[['Thick', `${b.mm} mm`], ['Battery', `${b.hours} h`, b.hours < 16], ['Heat', `${heatWord(b.heat)} ${b.heat}`, b.heat > 5], ['Tough', b.tough, b.tough < 5], ['Photos', b.photo], ['Speed', b.speed], ['Style', b.style], ['Value', Math.round(b.value), b.value < 4.5]].map(([a, v, bad]) => el('div', { className: bad ? 'bad' : '' }, el('dt', { textContent: a }), el('dd', { textContent: v }))));
  KEYS.forEach((k, i) => { const o = PARTS[k].opts[pick[k]]; tiles[k].replaceChildren(el('small', { textContent: PARTS[k].name }), o.name, el('i', { textContent: k === 'price' ? 'tag' : cash(o.cost) })); tiles[k].className = `quiet ${i === row ? 'at' : ''}`; tiles[k].setAttribute('aria-label', `${PARTS[k].name}: ${o.name}, ${k === 'price' ? 'the price on the tag' : `costs ${cash(o.cost)}`}. Change`); });
  go.textContent = spare < 0 ? `Over by ${cash(-spare)}` : 'Launch it'; go.setAttribute('aria-disabled', String(spare < 0)); canvas.setAttribute('aria-label', `${NAMES[n]}: ${KEYS.map((k) => PARTS[k].opts[pick[k]].name).join(', ')}`);
}
function turn(d) { if (stage !== 'draw') return; const k = KEYS[row], m = PARTS[k].opts.length; pick[k] = (pick[k] + d + m) % m; paint(); tone(260 + pick[k] * 70, 0.05, { type: 'triangle', gain: 0.06 }); const b = facts(pick); app.announce(`${PARTS[k].name}: ${PARTS[k].opts[pick[k]].name}. ${cash(b.cost)} of ${cash(now().budget)}. ${b.mm} millimetres, ${b.hours} hours, heat ${b.heat}.`); }
go.onclick = () => {
  if (over || stage !== 'draw' || performance.now() < guard) return; const b = now();
  if (facts(pick).cost > b.budget) { tone(170, 0.18, { type: 'square', gain: 0.05 }); app.announce('Over budget. Choose something cheaper.'); return; }
  out = launch(pick, b); scores.push(out.score); stage = 'live'; t0 = clock; thud = 0; for (const x of [brief, dials, parts]) x.hidden = true; after.hidden = next.hidden = false; app.status(`Phone ${n + 1} of ${LAUNCHES}: on stage`); after.replaceChildren(el('p', { textContent: `${NAMES[n]} is on stage. Percival is describing it as brave.` })); next.textContent = 'Skip the speech'; next.focus({ preventScroll: true }); guard = performance.now() + 400;
  if (canvas.getBoundingClientRect().top < 0) scrollTo({ top: 0 }); if (calm) done();
};
next.onclick = () => { if (over || performance.now() < guard) return; if (stage === 'live') { done(); return; } if (stage !== 'shown') return; if (n + 1 === LAUNCHES) end(); else { n++; open(); tiles.body.focus({ preventScroll: true }); } };
const stars = (s) => '★'.repeat(Math.floor(s)) + (s % 1 ? '½' : '') || '½';
function done() {
  stage = 'shown'; guard = performance.now() + 400; if (clock - t0 < LONG) t0 = clock - LONG; const r = out, fire = r.burnt > 3 ? 'Several fires. One was large.' : r.burnt > 0 ? 'One small fire.' : 'No fires, which is a first.';
  after.replaceChildren(...r.said.map((q) => { const pic = el('canvas', { width: 120, height: 120 }); pic.getContext('2d').drawImage((faces[q.id] ||= critic(q.id)), 0, 0); const st = el('span', { className: 'st', textContent: stars(q.stars) }); st.setAttribute('role', 'img'); st.setAttribute('aria-label', `${q.stars} out of 5 stars`); return el('div', { className: 'rev' }, pic, el('div', {}, el('b', { textContent: `${CRITICS[q.id].name} ` }), st, el('p', { textContent: `"${q.text}"` }))); }),
    el('p', { className: 'sum' }, el('b', { textContent: `Returned: ${r.back}%. ` }), fire), el('p', {}, el('b', { textContent: 'Percival: ' }), `"${bossSays(r)}"`), el('p', {}, el('b', { textContent: `Boss ${r.boss}/36. Reviews ${r.press}/40. Peace ${r.calm}/24.` })));
  next.textContent = n + 1 === LAUNCHES ? 'Collect your things' : 'Next phone'; app.status(`Phone ${n + 1} of ${LAUNCHES}: ${r.score} points`); if (r.burnt) noise(0.8, { freq: 700, gain: 0.25 }); else if (r.score >= 80) { tone(523, 0.14, { type: 'triangle' }); tone(784, 0.25, { type: 'triangle', delay: 0.12 }); }
  app.announce(`${r.score} points. ${r.said.map((q) => `${CRITICS[q.id].name}: ${q.stars} stars. ${q.text}`).join(' ')} ${r.back} percent returned. ${fire} Percival says: ${bossSays(r)}`);
}
function end() { over = true; const m = mean(scores), [name, say] = rank(m); app.finish({ score: m, headline: `${m} points: ${name}`, detail: `${say} Your phones scored ${scores.join(', ')}.`, format: (v) => `${v} points`, onReplay: begin, share: `${m} points: ${name}.\nI designed three phones for a peacock. ${m >= 72 ? 'People bought them on purpose.' : 'The warehouse is full again.'}` }); }
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || over || document.querySelector('dialog[open]')) return; const up = e.key === 'ArrowUp', side = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (up || e.key === 'ArrowDown') { e.preventDefault(); if (stage !== 'draw') return; row = (row + (up ? KEYS.length - 1 : 1)) % KEYS.length; paint(); app.announce(`${PARTS[KEYS[row]].name}: ${PARTS[KEYS[row]].opts[pick[KEYS[row]]].name}`); } else if (side) { e.preventDefault(); turn(side); } else if (e.key === 'Enter' && !e.repeat && !e.target.closest('button,a')) { e.preventDefault(); (stage === 'draw' ? go : next).click(); }
});
function draw() {
  if (!run) return; const t = calm ? 1 : clock, b = facts(pick);
  if (stage === 'draw') { const want = now().want.filter((k) => DEMANDS[k].ok(b)).length; ctx.drawImage(shop, 0, 0, W, H); boss(ctx, 610, 212, 0.98, want === 3 ? 1 : -1, t); heat(ctx, 122, 168, b.heat, t); front(ctx, 122, 168, 0.98, pick, t); rear(ctx, 286, 168, 0.98, pick, t); edge(ctx, 420, 146, 0.92, pick, b.mm); tag(ctx, 150, 342, PARTS.price.opts[pick.price].name); if (pick.extra === 3) charger(ctx, 300, 346); return; }
  const k = clock - t0, u = (a, z) => Math.max(0, Math.min(1, (k - a) / (z - a))), rise = 1 - (1 - u(0, 0.9)) ** 3, burn = out.burnt > 0 ? u(1.7, 2.2) : 0, many = Math.round(out.back / 5); ctx.drawImage(show, 0, 0, W, H); lights(ctx, t);
  heat(ctx, 360, 178, b.heat * u(1.2, 2), t); front(ctx, 360, 398 - 226 * rise, 0.8, pick, t); ctx.save(); ctx.beginPath(); ctx.rect(270, 262, 180, 80); ctx.clip(); ctx.drawImage(show, 0, 0, W, H); ctx.restore(); if (burn) flame(ctx, 360, 262, (0.5 + Math.min(1, out.burnt / 5)) * burn, t);
  boss(ctx, 604, 206, 1, out.score >= 70 ? 1 : -1, t, burn ? u(2.3, 2.5) : undefined);
  for (let i = 0; i < many; i++) { const f = u(1.5 + i * 0.09, 2 + i * 0.09); if (!f) continue; const x = 36 + (i % 5) * 47 + Math.floor(i / 5) * 12, y = 322 - Math.floor(i / 5) * 38; parcel(ctx, x, y - (1 - f) * (1 - f) * 330, (1 - f) * 2 + ((i * 37) % 7 - 3) * 0.02); }
  crowd(ctx, t); banner(ctx, stage === 'shown' ? `${out.score} points` : NAMES[n]);
}
begin(); animate((dt) => { if (!document.querySelector('dialog[open]')) { clock += dt; if (stage === 'live') { const k = clock - t0, i = Math.floor((k - 2) / 0.18); if (k > 2 && i > thud && i < out.back / 10) { thud = i; noise(0.06, { freq: 240, gain: 0.35 }); } if (k >= LONG) done(); } } draw(); }); new ResizeObserver(() => draw()).observe(canvas);
