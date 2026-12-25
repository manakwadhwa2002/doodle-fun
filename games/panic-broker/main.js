import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone, chime } from '../../shared/audio.js';
import * as L from './logic.js';
import { DAYS, SHOUT, VERDICT } from './words.js';
import { W, H, scene, spark } from './art.js';

const KEY = 'df:run:panic-broker';
const app = mount({ slug: 'panic-broker', how: [
  'Look after the office biscuit fund for 15 days: 1,000 beans.',
  'Read the news, buy or sell, then ring the bell. Each trade costs 1%.',
  'Some news matters. Most only shouts. The evening tells you which.',
  'Nothing is timed. Your colleague only sounds like it is.',
  'A joke market: invented firms, simple rules, no advice of any kind.',
] });
document.head.append(el('style', { textContent: `
.play{max-width:720px}#status{margin-bottom:8px;white-space:nowrap;min-height:1.5em}.board{touch-action:auto}
.shout{position:absolute;right:2.5%;top:6%;width:57%;padding:7px 11px;border-radius:12px;color:#8a1f16;background:#fffaf0;font-weight:800;line-height:1.15;font-size:clamp(.86rem,3.6vw,1.2rem);box-shadow:0 4px 12px #0007;text-wrap:balance}.shout:after{content:"";position:absolute;left:-13px;top:44%;border:8px solid transparent;border-right-color:#fffaf0;border-left:0}
#controls.floor{display:block;margin:15px 0 0}
.news{list-style:none;margin:0;padding:0;display:grid;gap:4px;grid-template-rows:repeat(3,44px)}.news li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3px 10px;border-radius:7px;color:#2a1c11;background:linear-gradient(165deg,#fffaf0,#ecdcbd);line-height:1.15;font-size:.88rem;font-weight:600}.news li.empty{background:#ffffff0c;color:var(--dim);font-weight:500}.news em{font-style:normal;font-weight:750;font-size:.76rem;padding:2px 7px;border-radius:7px;white-space:nowrap;background:#6b625a;color:#fff}.news em.fact{background:#2f6b46}
.firms{display:grid;gap:4px;margin:7px 0}.firm{display:grid;grid-template-columns:44px minmax(0,1fr) 62px 44px;gap:6px;align-items:center;min-height:52px;padding:3px 5px;border-radius:9px;background:#ffffff12;box-shadow:inset 0 0 0 1px #ffffff22}.firm button{padding:0;font-size:1.35rem;line-height:1}.firm b{display:block;font-size:.93rem;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.firm small{display:block;font-size:.82rem;color:var(--dim);font-variant-numeric:tabular-nums;white-space:nowrap}.firm .up{color:#9be3a8}.firm .down{color:#ffb09a}.firm canvas{width:62px;height:24px;display:block}.dots{display:flex;gap:3px;height:9px;margin-top:4px}.dots i{flex:1;border-radius:3px;background:#ffffff24}.dots i.on{background:#e9b85a}
.till{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center}.till p{margin:0;line-height:1.25;font-size:.94rem;font-variant-numeric:tabular-nums}.till button{min-width:138px}
.foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:9px;font-size:.84rem;color:var(--dim);line-height:1.25}.foot button{padding:4px 12px;font-size:.88rem;flex:none}
@media(max-width:480px){.news li{font-size:.84rem;padding:2px 9px}}
@media(max-width:380px){.news li{font-size:.79rem;padding:2px 7px;gap:5px}.news em{font-size:.7rem;padding:1px 5px}.firm{grid-template-columns:44px minmax(0,1fr) 44px 44px;min-height:46px;padding:0 4px}.news{grid-template-rows:repeat(3,37px);gap:3px}.firms{gap:3px;margin:5px 0}.firm canvas{width:44px}.firm b{font-size:.86rem}.firm small{font-size:.76rem}#controls.floor{margin-top:13px}.till p{font-size:.85rem}.till button{min-width:120px;padding:6px 10px}}
@media(max-width:380px) and (max-height:700px){.board{aspect-ratio:auto!important;height:72px;object-fit:cover;object-position:0 38%}.shout{font-size:.8rem;padding:5px 9px}}
@media(min-width:640px) and (min-height:501px){#stage{max-width:calc((100svh - 610px)*2.66);min-width:380px;margin:0 auto}.news li{font-size:.95rem}.firms{grid-template-columns:1fr 1fr}.firm{grid-template-columns:44px minmax(0,1fr) 72px 44px}.firm canvas{width:72px;height:27px}}
@media(max-height:500px) and (min-width:560px){.play{max-width:844px;grid-template-columns:minmax(0,37%) minmax(0,1fr);column-gap:18px}.play h1{display:none}#controls.floor{margin:0}#status{margin:0 0 3px;font-size:.88rem}.news{grid-template-rows:repeat(3,30px);gap:3px}.news li{font-size:.74rem;padding:1px 8px}.firms{grid-template-columns:1fr 1fr;margin:4px 0;gap:3px}.firm{min-height:46px;padding:1px 3px;grid-template-columns:44px minmax(0,1fr) 44px;gap:4px}.firm>span{display:none}.firm b{font-size:.78rem}.firm small{font-size:.72rem}.dots{height:6px;margin-top:2px}.till{grid-column:1/-1}.foot{margin-top:4px;font-size:.74rem}.shout{font-size:.8rem;padding:4px 7px}}
` }));
const view = board(app.stage, W, H, 'The office. Your colleague is shouting.'), { ctx, canvas } = view; canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
const shout = el('div', { className: 'shout' }), news = el('ul', { className: 'news' }), firms = el('div', { className: 'firms' }), sum = el('p'), bellB = el('button', { onclick: () => ring() }), over = el('button', { className: 'quiet' }), joke = el('span', { textContent: 'A joke market. Real ones are not this simple. Not advice.' });
app.stage.append(shout); app.controls.className = 'floor'; app.controls.append(news, firms, el('div', { className: 'till' }, sum, bellB), el('div', { className: 'foot' }, joke, over));
const still = reducedMotion(), read = () => { try { return L.unpack(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }, save = () => { try { localStorage.setItem(KEY, JSON.stringify(L.pack(s))); } catch {} };
const beans = (n) => Math.round(n).toLocaleString('en-GB'), pct = (a, b) => { const n = Math.round((a / b - 1) * 100); return n ? `${n > 0 ? '▲' : '▼'} ${Math.abs(n)}%` : 'no change'; };
let s, rows, t = 0, guard = 0, sureAt = 0, ending = false, heat = 0.5;

function build() {
  rows = s.firms.map((f, i) => { const price = el('span'), move = el('span'), line = el('span'), dots = el('div', { className: 'dots' }, ...Array.from({ length: L.LOTS }, () => el('i'))), less = el('button', { className: 'quiet', textContent: '−', ariaLabel: `Sell ${f.name}`, onclick: () => trade(i, -1) }), more = el('button', { className: 'quiet', textContent: '+', ariaLabel: `Buy ${f.name}`, onclick: () => trade(i, 1) }); return { price, move, line, dots, less, more, box: el('div', { className: 'firm' }, less, el('div', {}, el('b', { textContent: f.name }), el('small', {}, price, ' ', move), dots), line, more) }; }); firms.replaceChildren(...rows.map((r) => r.box));
}
function scan() { // prices and headlines change only at an opening or a bell
  const d = s.days[s.day]; news.replaceChildren(...[0, 1, 2].map((k) => { const n = d.news[k]; if (!n) return el('li', { className: 'empty', textContent: 'No third story. The printer is resting.' }); const li = el('li', {}, el('span', { textContent: n.text })); if (s.evening) li.append(el('em', { className: n.type, textContent: VERDICT[n.type] })); return li; }));
  rows.forEach((r, i) => { const now = L.price(s, i), was = L.before(s, i), past = []; for (let k = 0; k <= s.day; k++) { past.push(s.open[k][i]); if (k < s.day || s.evening) past.push(s.close[k][i]); } r.price.textContent = beans(now); r.move.textContent = pct(now, was); r.move.className = Math.abs(now / was - 1) < 0.005 ? '' : now > was ? 'up' : 'down'; r.line.replaceChildren(spark(past.slice(-12), s.firms[i].color)); });
  heat = s.evening ? 0.15 : d.loud < 0 ? 1 : 0.85; shout.textContent = s.evening ? SHOUT.calm[s.day % 2] : d.shout; paint();
}
function paint() {
  const w = L.worth(s); app.status(`${DAYS[s.day % 5]} · day ${s.day + 1}/${L.LENGTH} · ${beans(w)} beans`);
  rows.forEach((r, i) => { const n = L.lots(s, i); [...r.dots.children].forEach((d, k) => d.classList.toggle('on', k < n)); r.dots.title = `${beans(s.own[i] * L.price(s, i))} beans`; r.less.disabled = s.evening || !s.own[i]; r.more.disabled = s.evening || s.cash < 10; r.box.ariaLabel = `${s.firms[i].name}: you hold ${beans(s.own[i] * L.price(s, i))} beans`; });
  sum.replaceChildren(s.evening ? `The bell moved your fund by ${beans(w - (s.at ?? w))}. ` : `In the tin: ${beans(s.cash)}. `, el('span', { textContent: s.evening ? 'Look at the labels above.' : 'A press moves 200.' })); bellB.textContent = L.over(s) ? 'Count it' : s.evening ? 'Next morning' : 'Ring the bell';
}
function trade(i, d) { if (ending || !(d > 0 ? L.buy(s, i) : L.sell(s, i))) return; tone(d > 0 ? 560 : 400, 0.07, { type: 'triangle', gain: 0.08 }); noise(0.04, { freq: 2200, gain: 0.07 }); const b = rows[i][d > 0 ? 'more' : 'less']; paint(); app.announce(`${d > 0 ? 'Bought' : 'Sold'} ${s.firms[i].name}. In the tin: ${beans(s.cash)}.`); if (b.disabled) bellB.focus({ preventScroll: true }); save(); }
function ring() {
  if (ending || performance.now() < guard) return; guard = performance.now() + 300; if (L.over(s)) { finish(); return; }
  if (s.evening) { L.morning(s); delete s.at; scan(); noise(0.18, { freq: 900, gain: 0.1 }); app.announce(`${DAYS[s.day % 5]}. ${s.days[s.day].news.map((n) => n.text).join('. ')}. Your colleague shouts: ${s.days[s.day].shout}`); }
  else { const was = L.worth(s); L.bell(s); s.at = was; tone(880, 0.5, { type: 'triangle', gain: 0.1 }); tone(1320, 0.4, { type: 'triangle', gain: 0.05 }); scan(); app.announce(`The bell. Your fund: ${beans(L.worth(s))} beans. ${s.days[s.day].news.map((n) => `${n.text}: ${VERDICT[n.type]}`).join('. ')}`); }
  save();
}
function finish() {
  ending = true; const w = Math.round(L.worth(s)), him = Math.round(L.run(s.seed, L.STYLES.colleague)), calm = Math.round(L.run(s.seed, L.STYLES.informed)); try { localStorage.removeItem(KEY); } catch {}
  const row = (a, b) => el('p', { style: 'display:flex;justify-content:space-between;margin:4px 0' }, el('span', { textContent: a }), el('b', { textContent: beans(b) }));
  app.finish({ score: w, format: (n) => `${beans(n)} beans`, headline: w >= calm * 0.92 ? 'Biscuits for years' : w >= 1150 ? 'Biscuits, with chocolate' : w >= 950 ? 'Plain biscuits' : 'There are crumbs', detail: el('div', {}, row('You', w), row('Your colleague, shouting', him), row('Leaving it in the tin', L.START), row('Somebody calm who read the news', calm), el('p', { textContent: 'Plain facts kept moving the price. Capital letters wore off by the next day. A joke market, so please do not try this at home.' })), share: `I ran the biscuit fund for 15 days: ${beans(w)} beans.\nMy colleague shouted his way to ${beans(him)}.`, onReplay: () => start(true) });
}
function start(fresh) { s = (!fresh && read()) || L.create(Math.floor(Math.random() * 4294967296)); ending = false; sure(false); build(); scan(); save(); }
function sure(v) { sureAt = v ? t + 4 : 0; over.textContent = v ? 'Sure? Tap again' : 'Start over'; }
over.onclick = () => { if (ending) return; if (!sureAt) { sure(true); app.announce('Press again to start a new fund.'); return; } start(true); };
document.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]')) return; const i = '12345'.indexOf(e.key), j = '!@#$%'.indexOf(e.key), code = /^Digit([1-5])$/.exec(e.code); if (code) trade(code[1] - 1, e.shiftKey ? -1 : 1); else if (i >= 0) trade(i, 1); else if (j >= 0) trade(j, -1); else if (/^b$/i.test(e.key)) ring(); });
const draw = () => { if (s) scene(ctx, { heat, t: still ? 0 : t, still, up: s.days[s.day].loudUp, chart: [...s.history.slice(0, s.day + 1), L.worth(s)] }); };
view.onresize = draw; start(false); draw();
animate((dt) => { t += dt; if (sureAt && t > sureAt) sure(false); draw(); });
