import { CRIMES, CLOSE, verdict, makeRun, KEYS, PARTS, CASES, WITNESSES, scoreCase, start, mean } from '../../src/games/dubious-witness/logic.js';
const run = async (page) => makeRun(await page.getAttribute('.board', 'data-seed')), status = (page) => page.textContent('#status');
const shown = (page, i) => page.waitForFunction((n) => { const t = document.querySelector('#status').textContent; return t.startsWith(`Case ${n} `) && t.includes('points'); }, i + 1);
const low = (page) => page.evaluate(() => document.querySelector('.go').getBoundingClientRect().bottom + scrollY);
async function fits(page, what, shot) {
  for (const [width, height] of [[320, 640], [360, 740], [844, 390], [390, 844]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(200); const y = await low(page), bad = await page.evaluate(() => [...document.querySelectorAll('.tab button')].filter((b) => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1).map((b) => b.textContent)), over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (width !== 390) await shot(`${what}-${width}`); if (y > height) throw new Error(`${what} ${width}: button ends at ${y}`); if (bad.length || over > 0) throw new Error(`${what} ${width}: text cut off: ${bad} ${over}`);
  }
}
const long = (a) => a.reduce((x, y) => (y.length > x.length ? y : x));
// The longest text the box can hold, at every size.
async function wordy(page, text, what, shot) { const was = await page.evaluate((t) => { const p = document.querySelector('.say'), old = p.innerHTML; p.lastChild.textContent = t; return old; }, text); await fits(page, what, shot); await page.evaluate((h) => { document.querySelector('.say').innerHTML = h; }, was); }
// Every word a claim can hold, with its doubt and its mark, at every size: random cases rarely show the widest.
async function claims(page) {
  const words = KEYS.flatMap((k) => PARTS[k].opts.flatMap((o) => ['?', '!'].flatMap((d) => [' ✓', ' ✗'].map((m) => o + d + m))));
  for (const [width, height] of [[320, 640], [360, 740], [844, 390], [390, 844]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(200);
    const bad = await page.evaluate((list) => { const b = document.querySelector('.tab .claim'), was = b.textContent, out = list.filter((w) => { b.textContent = w; return b.scrollWidth > b.clientWidth; }); b.textContent = was; return out; }, words);
    if (bad.length) throw new Error(`claims ${width}: too wide: ${bad}`);
  }
}
export async function pointer(page, shot) {
  const cases = await run(page), got = [];
  for (let i = 0; i < CASES; i++) {
    const c = cases[i], look = start(); await page.waitForTimeout(450);
    if (i === 0) { await fits(page, 'draw', shot); await wordy(page, long(CRIMES), 'long crime', async () => {}); }
    if (i === 0) { await page.evaluate(async () => { const { thumb } = await import('./thumb.js'), c = Object.assign(document.createElement('canvas'), { width: 360, height: 270, id: 'tmp' }); c.style.cssText = 'position:fixed;top:0;left:0;z-index:99'; document.body.append(c); thumb(c.getContext('2d'), 360, 270); }); await shot('thumb'); await page.evaluate(() => document.querySelector('#tmp').remove()); }
    if (i === 3) { await page.click('.tab thead th:nth-child(2) button'); const t = await page.textContent('.say'); if (!t.includes(WITNESSES[c.who[0]].name) || t.length < 30) throw new Error(`no notes: ${t}`); await shot('notes'); await fits(page, 'notes', async () => {}); await page.click('.tab thead th:nth-child(2) button'); }
    if (i === 5) for (let j = 2; j < 5; j++) { await page.click(`.tab thead th:nth-child(${j}) button`); await fits(page, `notes${j}`, async () => {}); }
    if (i !== 2) for (const [y, k] of KEYS.entries()) { // take a true claim, or step to the answer
      const w = c.who.findIndex((_, j) => c.says[j][k]?.v === c.truth[k]), tr = `.tab tbody tr:nth-child(${y + 1})`; if (w >= 0) await page.click(`${tr} td:nth-child(${w + 2}) button`); else while (look[k] !== c.truth[k]) { await page.click(`${tr} .mine`); look[k] = (look[k] + 1) % PARTS[k].opts.length; } look[k] = c.truth[k]; const text = await page.textContent(`${tr} .mine`); if (!text.includes(PARTS[k].opts[look[k]])) throw new Error(`${k} shows ${text}`);
    }
    if (i === 0) await shot('ready'); await page.click('.go'); await shown(page, i); const s = scoreCase(look, c.truth); if (!(await status(page)).endsWith(`: ${s} points`)) throw new Error(`status ${await status(page)}, expected ${s}`); got.push(s);
    if (i === 2) { await page.waitForTimeout(250); await shot('wrong'); await claims(page); await fits(page, 'shown', shot); await wordy(page, `${long([0, 25, 50, 80, 100].map(verdict))} "${long(CLOSE)}"`, 'long-end', shot); } if (i > 2) await fits(page, 'shown', async () => {}); if (i === 5) await shot('right'); const y = await low(page); if (y > 844) throw new Error(`button ends at ${y}`); await page.waitForTimeout(430); await page.click('.go');
  }
  await page.waitForSelector('#result[open]'); if (!(await page.textContent('#r-title')).startsWith(`${mean(got)} points`)) throw new Error('wrong total');
}
export async function keyboard(page, shot) {
  const cases = await run(page);
  const cut = async () => { const t = await page.evaluate(() => [...document.querySelectorAll('.tab button')].filter((b) => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1).map((b) => b.textContent)); if (t.length) throw new Error(`text cut off: ${t}`); };
  for (let i = 0; i < CASES; i++) {
    const c = cases[i], look = start(); await page.waitForTimeout(450);
    for (const k of KEYS) { const w = c.who.findIndex((_, j) => c.says[j][k]?.v === c.truth[k]); if (w >= 0) await page.keyboard.press(String(w + 1)); else while (look[k] !== c.truth[k]) { await page.keyboard.press('ArrowRight'); look[k] = (look[k] + 1) % PARTS[k].opts.length; } await page.keyboard.press('ArrowDown'); }
    if (i === 1) await shot('ready'); if (i === 4) await page.focus('.go'); await cut(); await page.keyboard.press('Enter'); await shown(page, i); await cut(); if (!(await status(page)).endsWith(': 100 points')) throw new Error(await status(page)); if (i === 1) { await page.waitForTimeout(250); await shot('shown'); } await page.waitForTimeout(430); await page.keyboard.press('Enter');
  }
}
