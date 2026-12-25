import { mount, board, animate, reducedMotion, el } from '../../shared/shell.js';
import { noise, tone } from '../../shared/audio.js';
import { CASES, PARTS, KEYS, WITNESSES, makeRun, start, mark, scoreCase, mean, claimText, verdict, rank } from './logic.js';
import { W, H, room, sketch, suspect, curtain, sign, badge } from './art.js';

const app = mount({ slug: 'dubious-witness', how: [
  'Six cases. Three geese saw it. They do not agree.',
  'Tap a claim to use it, or tap the first column to change a part yourself.',
  'Each witness is wrong in the same way every time. Their label is a hint.',
  'After each case, see who was right. Tap a witness to read your notes.',
  'Keys: arrows choose, 1 to 3 believe a witness, Enter accuses.',
] });
document.head.append(el('style', { textContent: `
#controls.case{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:12px 0}
.say{min-height:5.4em;margin:0;padding:8px 12px;border-radius:6px;color:#2a2118;background:linear-gradient(170deg,#fffaf0,#e9dfc8);font-size:.95rem;line-height:1.35;box-shadow:0 6px 16px #0006}.say b{display:block}
.tab{width:100%;border-collapse:separate;border-spacing:4px 4px;table-layout:fixed;margin:0 -4px;width:calc(100% + 8px)}.tab th,.tab td{padding:0;font-weight:inherit}.tab th:first-child{width:24%}
.tab button{width:100%;height:44px;min-height:0;padding:2px 3px;border-radius:8px;font-size:.95rem;line-height:1.1;white-space:nowrap;overflow:hidden}
.tab thead button{height:58px;font-size:.8rem;display:grid;grid-template-columns:38px minmax(0,1fr);gap:5px;align-items:center;text-align:left;white-space:normal}.tab thead canvas{width:38px;height:38px}.tab thead b{display:block;font-size:.9rem}.tab thead button[aria-pressed=true]{outline:3px solid #d9ab55}
.tab .mine{display:grid;align-content:center;gap:1px;padding:2px 4px;background:#f3ead3;color:#2a2118;font-weight:800;box-shadow:none;line-height:1.05}.tab .mine small{font-weight:600;font-size:.74rem;color:#6a5640}
.tab .row .mine{outline:3px solid #d9ab55}.tab .claim[aria-pressed=true]{background:#d9ab55;color:#241a0e;font-weight:800}.tab .none{display:grid;place-items:center;height:44px;color:var(--dim)}
.tab .yes{background:#1f6b46!important;color:#fff!important}.tab .no{background:#7a2b2b!important;color:#fff!important}.tab .part{background:#8a5a12!important;color:#fff!important}.tab .mine:is(.yes,.no,.part) small{color:#fff}
#controls.case>.go{min-height:48px}
#r-detail table{width:100%;border-collapse:collapse;font-size:.92rem}#r-detail td{padding:4px 0;border-top:1px solid #0002}#r-detail td+td{text-align:right;font-weight:700}
@media(max-width:520px){.tab button{font-size:.88rem;letter-spacing:-.01em}.tab thead button{grid-template-columns:30px minmax(0,1fr);gap:3px;font-size:.74rem;padding:2px}.tab thead canvas{width:30px;height:30px}.tab thead b{font-size:.78rem}}
@media(max-width:380px){.tab{border-spacing:3px}.tab button{font-size:.8rem}.tab button.mine{font-size:.9rem}.tab thead button{grid-template-columns:minmax(0,1fr);text-align:center;height:46px;font-size:.7rem}.tab thead canvas{display:none}.say{font-size:.88rem;padding:6px 10px}}
@media(max-width:350px){.tab .claim{padding:2px 0;font-size:.74rem}}
@media(max-width:559px){#stage{width:82%;margin:0 auto}#controls.case{gap:6px;margin:8px 0}.tab{border-spacing:4px 3px;margin:-3px -4px}}
@media(max-width:559px) and (max-height:780px){#status{min-height:1.5em;margin-bottom:4px}.play h1{display:none}#stage{width:46%;margin:0 auto}#controls.case{gap:5px;margin:7px 0}.tab .claim,.tab .mine,.tab .none{height:44px}.tab{border-spacing:3px 2px;margin:-2px}.say{min-height:4.5em;line-height:1.27}.say b{display:inline}.say b::after{content:": "}}
@media(max-height:500px) and (min-width:560px){.game .play{grid-template-columns:minmax(0,300px) minmax(0,1fr);grid-template-rows:auto auto auto 1fr;max-width:900px;column-gap:16px}.play h1{display:none}#status{grid-area:1/1!important;margin:0 0 3px;font-size:.9rem}#stage{grid-area:2/1!important;width:86%}#controls.case{display:contents}.tab{grid-area:1/2/5/3;align-self:start;border-spacing:4px 2px;margin-top:-2px}.tab thead button{height:46px}.say{grid-area:3/1;font-size:.85rem;line-height:1.25;padding:5px 9px;min-height:5.6em;margin-top:6px}.go{grid-area:4/1;align-self:start;margin-top:6px;min-height:46px!important;padding:6px}}
@media(min-width:640px) and (min-height:501px){.game .play{max-width:720px}#stage{width:min(100%,calc((100svh - 500px)*1.64));margin:0 auto}#controls.case{grid-template-columns:minmax(0,1fr) 200px;gap:4px 14px}.tab{grid-row:1/3}.say{align-self:start;min-height:190px}#controls.case>.go{align-self:end;margin-bottom:4px;min-height:60px}.tab thead button{height:50px}.tab{border-spacing:4px 3px}}` }));
app.stage.closest('.play').style.setProperty('--below', '300px');
const { canvas, ctx } = board(app.stage, W, H, ''); canvas.setAttribute('role', 'img'); canvas.tabIndex = -1;
const say = el('p', { className: 'say' }), table = el('table', { className: 'tab' }), go = el('button', { className: 'go' }); app.controls.className = 'case'; app.controls.append(table, say, go);
// On phones the crime comes before the table.
const wide = matchMedia('(min-width:640px) and (min-height:501px)'), arrange = () => { if (wide.matches) app.controls.append(table, say, go); else app.controls.append(say, table, go); }; arrange(); wide.addEventListener('change', arrange);

const calm = reducedMotion(), back = room(), params = new URLSearchParams(location.search), faces = {};
let run, n, look, done, notes, stage, row, asked, clock = 0, open = 0, guard = 0, over;
const now = () => run[n];
function begin() { const seed = params.get('seed') || `${Date.now()}:${Math.random()}`; canvas.dataset.seed = seed; run = makeRun(seed); n = 0; done = []; notes = {}; over = false; opening(); }
function opening() {
  stage = 'draw'; look = start(); row = 0; asked = null; open = 0; guard = performance.now() + 400; build(); paint(); const c = now(); app.status(`Case ${n + 1} of ${CASES}`); speak(c.crime, 'The crime');
  app.announce(`Case ${n + 1}. ${c.crime} ${c.who.map((w, i) => `${WITNESSES[w].name}, ${WITNESSES[w].hint}: ${KEYS.filter((k) => c.says[i][k]).map((k) => `${PARTS[k].name} ${claimText(k, c.says[i][k])}`).join(', ')}`).join('. ')}.`);
}
const speak = (text, head) => say.replaceChildren(...(head ? [el('b', { textContent: head })] : []), text);
let cells = {}, heads = [];
function build() {
  const c = now(); cells = {}; heads = c.who.map((w, i) => { const f = (faces[w] ||= badge(w, 114)), pic = el('canvas', { width: 114, height: 114 }); pic.getContext('2d').drawImage(f, 0, 0); const b = el('button', { className: 'quiet', onclick: () => ask(i) }, pic, el('span', {}, el('b', { textContent: WITNESSES[w].name }), WITNESSES[w].hint)); b.setAttribute('aria-pressed', 'false'); return b; });
  table.replaceChildren(el('thead', {}, el('tr', {}, el('th', { textContent: 'Portrait' }), ...heads.map((b) => el('th', {}, b)))), el('tbody', {}, ...KEYS.map((k, y) => {
    const mine = el('button', { className: 'mine', onclick: () => { row = y; turn(1); } }), claims = c.who.map((w, i) => { const q = c.says[i][k]; if (!q) return el('span', { className: 'none', textContent: '–', ariaLabel: 'said nothing' }); const b = el('button', { className: 'quiet claim', textContent: claimText(k, q), onclick: () => { row = y; believe(i); } }); b.setAttribute('aria-label', `${WITNESSES[w].name} says ${PARTS[k].name}: ${claimText(k, q)}`); return b; });
    cells[k] = { mine, claims, tr: el('tr', {}, el('td', {}, mine), ...claims.map((b) => el('td', {}, b))) }; return cells[k].tr;
  })));
}
function paint() {
  const c = now(), shown = stage === 'shown';
  KEYS.forEach((k, y) => { const { mine, claims, tr } = cells[k], m = mark(k, look[k], c.truth[k]); mine.replaceChildren(el('small', { textContent: PARTS[k].name }), shown && m < 1 ? PARTS[k].opts[c.truth[k]] : PARTS[k].opts[look[k]]); mine.setAttribute('aria-label', shown ? `${PARTS[k].name}: really ${PARTS[k].opts[c.truth[k]]}, you had ${PARTS[k].opts[look[k]]}` : `${PARTS[k].name}: ${PARTS[k].opts[look[k]]}. Change`); mine.className = `mine ${shown ? (m === 1 ? 'yes' : m ? 'part' : 'no') : ''}`; tr.className = !shown && y === row ? 'row' : '';
    claims.forEach((b, i) => { const q = c.says[i][k]; if (!q) return; b.setAttribute('aria-pressed', String(!shown && q.v === look[k])); b.className = `quiet claim ${shown ? (q.v === c.truth[k] ? 'yes' : 'no') : ''}`; b.textContent = claimText(k, q) + (shown ? (q.v === c.truth[k] ? ' ✓' : ' ✗') : ''); }); });
  go.textContent = stage === 'draw' ? 'Accuse this goose' : stage === 'open' ? 'Opening...' : n + 1 === CASES ? 'Close the file' : 'Next case'; go.setAttribute('aria-disabled', String(stage === 'open'));
}
function set(k, v) { if (stage !== 'draw') return; look[k] = v; paint(); tone(300 + v * 60, 0.05, { type: 'triangle', gain: 0.06 }); }
function turn(d) { const k = KEYS[row], m = PARTS[k].opts.length; set(k, (look[k] + d + m) % m); if (stage === 'draw') app.announce(`${PARTS[k].name}: ${PARTS[k].opts[look[k]]}`); }
function believe(i) { const q = now().says[i]?.[KEYS[row]]; if (q) set(KEYS[row], q.v); }
function ask(i) {
  asked = asked === i ? null : i; heads.forEach((b, j) => b.setAttribute('aria-pressed', String(asked === j))); const c = now();
  if (asked === null) { if (stage === 'draw') speak(c.crime, 'The crime'); return; }
  const w = c.who[i], h = notes[w], text = h ? `Right so far: ${h.map(([k, r, a]) => `${k} ${r}/${a}`).join(', ')}.` : `"${c.quote[i]}" No notes yet.`; speak(text, `${WITNESSES[w].name}: ${WITNESSES[w].hint.toLowerCase()}`); app.announce(text);
}
go.onclick = () => {
  if (over || stage === 'open' || performance.now() < guard) return;
  if (stage === 'draw') { stage = 'open'; paint(); app.status(`Case ${n + 1} of ${CASES}: opening`); noise(0.5, { freq: 500, gain: 0.12 }); if (calm) show(); return; }
  if (n + 1 === CASES) end(); else { n++; opening(); if (say.getBoundingClientRect().top < 0 || canvas.getBoundingClientRect().top < 0) scrollTo({ top: 0 }); }
};
function show() {
  stage = 'shown'; open = 1; guard = performance.now() + 400; const c = now(), s = scoreCase(look, c.truth); done.push(s);
  c.who.forEach((w, i) => { const h = (notes[w] ||= []); for (const k of KEYS) { const q = c.says[i][k]; if (!q) continue; const name = q.sure === true ? 'when sure!' : q.sure === false ? 'when unsure?' : PARTS[k].name.toLowerCase(); let e = h.find((x) => x[0] === name); if (!e) h.push(e = [name, 0, 0]); e[2]++; if (q.v === c.truth[k]) e[1]++; } });
  asked = null; heads.forEach((b) => b.setAttribute('aria-pressed', 'false')); paint(); app.status(`Case ${n + 1} of ${CASES}: ${s} points`); speak(`${verdict(s)} "${c.close}"`);
  tone(s >= 80 ? 660 : 240, 0.2, { type: 'triangle' }); if (s >= 80) tone(880, 0.25, { type: 'triangle', delay: 0.12 }); app.announce(`${s} points. ${verdict(s)} The suspect: ${KEYS.map((k) => `${PARTS[k].name} ${PARTS[k].opts[c.truth[k]]}`).join(', ')}.`);
}
function end() {
  over = true; const m = mean(done), [name, line] = rank(m);
  app.finish({ score: m, headline: `${m} points: ${name}`, detail: el('div', {}, el('p', { textContent: `${line} Your witnesses, explained:` }), el('table', {}, ...Object.values(WITNESSES).map((w) => el('tr', {}, el('td', {}, el('b', { textContent: `${w.name}. ` }), w.habit))))), format: (v) => `${v} points`, onReplay: begin, share: `${m} points: ${name}.\nSix crimes, six witnesses, all geese. One of them is six years old and the most reliable.` });
}
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || over || document.querySelector('dialog[open]')) return;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); if (stage !== 'draw') return; row = (row + (e.key === 'ArrowUp' ? 5 : 1)) % 6; paint(); app.announce(`${PARTS[KEYS[row]].name}: ${PARTS[KEYS[row]].opts[look[KEYS[row]]]}`); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turn(e.key === 'ArrowLeft' ? -1 : 1); }
  else if (/^[1-3]$/.test(e.key) && !e.repeat) believe(e.key - 1); else if (e.key === 'Enter' && !e.repeat && !e.target.closest('button,a')) { e.preventDefault(); go.click(); }
});
function draw() { if (!run) return; const t = calm ? 0 : clock; ctx.drawImage(back, 0, 0, W, H); sketch(ctx, look, t); if (open > 0) suspect(ctx, now().truth, t); curtain(ctx, open * open * (3 - 2 * open)); if (stage === 'shown') sign(ctx, done[n] === 100 ? 'THAT IS HIM' : done[n] >= 80 ? 'GOOD ENOUGH' : done[n] >= 50 ? 'SORT OF HIM' : 'NOT HIM'); }
begin(); animate((dt) => { if (!document.querySelector('dialog[open]')) { clock += dt; if (stage === 'open') { open = Math.min(1, open + dt / 0.9); if (open >= 1) show(); } } draw(); }); new ResizeObserver(() => draw()).observe(canvas);
