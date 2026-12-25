import { PRAISE, MOAN, SO, DEMANDS, bossSays, makeRun, launch, afford, everything, mean, facts, KEYS, START, LAUNCHES } from '../../src/games/phone-regret/logic.js';
const run = async (page) => makeRun(await page.getAttribute('.board', 'data-seed')), status = (page) => page.textContent('#status');
const ranked = (b) => everything().filter((p) => afford(p, b)).map((p) => [launch(p, b).score, p]).sort((x, y) => y[0] - x[0]), best = (b) => ranked(b)[0][1];
const done = (page, i) => page.waitForFunction((n) => { const t = document.querySelector('#status').textContent; return t.startsWith(`Phone ${n} `) && t.includes('points'); }, i + 1);
const low = (page) => page.evaluate(() => Math.max(...[...document.querySelectorAll('#controls button')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().bottom + scrollY)));
async function fits(page, what, shot) {
  for (const [width, height] of [[320, 640], [360, 740], [844, 390], [390, 844]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(220); if (width !== 390) await shot(`${what}-${width}`); const y = await low(page), bad = await page.evaluate(() => [...document.querySelectorAll('#controls button,.dials div')].filter((b) => b.offsetParent && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1)).map((b) => b.textContent)), over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (y > height) throw new Error(`${what} ${width}: buttons end at ${y}`); if (bad.length || over > 0) throw new Error(`${what} ${width}: text cut off: ${bad} ${over}`);
  }
}
const long = (a) => a.reduce((x, y) => (y.length > x.length ? y : x));
// The longest text each box can hold, at every size.
async function wordy(page, box, texts, what, shot) { const was = await page.evaluate(([b, l]) => { const p = document.querySelector(b), old = p.innerHTML; for (const [q, t] of l) for (const x of p.querySelectorAll(q)) x.lastChild.textContent = `"${t}"`; return old; }, [box, texts]); await fits(page, what, shot); await page.evaluate(([b, h]) => { document.querySelector(b).innerHTML = h; }, [box, was]); }
async function choose(page, want, by) { const have = { ...START }; for (const [i, k] of KEYS.entries()) while (have[k] !== want[k]) { await by(i); have[k] = (have[k] + 1) % 4; } }
export async function pointer(page, shot) {
  await page.evaluate(async () => { const { thumb } = await import('./thumb.js'), c = Object.assign(document.createElement('canvas'), { width: 360, height: 270, id: 'tmp' }); c.style.cssText = 'position:fixed;top:0;left:0;z-index:99'; document.body.append(c); thumb(c.getContext('2d'), 360, 270); }); await shot('thumb'); await page.evaluate(() => document.querySelector('#tmp').remove());
  const briefs = await run(page), got = [];
  for (let i = 0; i < LAUNCHES; i++) {
    const b = briefs[i], tap = (j) => page.click(`.parts button:nth-child(${j + 1})`); await page.waitForTimeout(450); if (i === 0) { await fits(page, 'draw', shot); await wordy(page, '.brief', [['p:first-child', long(Object.values(DEMANDS).map((d) => d.why))]], 'long-brief', shot); }
    // The second phone is the hottest one the budget allows.
    const want = i === 1 ? everything().filter((p) => afford(p, b)).reduce((x, p) => (facts(p).heat > facts(x).heat ? p : x)) : best(b);
    await choose(page, want, tap); const expect = launch(want, b); if (i !== 1 && await page.locator('.brief li.on').count() !== expect.done.filter(Boolean).length) throw new Error('ticks are wrong'); if (i < 2) await shot(`ready${i + 1}`); if (i === 2) await fits(page, 'ready', async () => {});
    await page.click('.go'); if (i === 1) { await page.waitForTimeout(3000); await shot('launch'); } else if (i === 2) { await page.waitForTimeout(450); await page.click('.next'); } await done(page, i); if (!(await status(page)).endsWith(`: ${expect.score} points`)) throw new Error(`${await status(page)}, expected ${expect.score}`); got.push(expect.score);
    await page.waitForTimeout(300); await shot(`shown${i + 1}`); await fits(page, 'shown', i ? async () => {} : shot); if (i === 1) await wordy(page, '.after', [['.rev p', long([PRAISE, MOAN, SO].flatMap((o) => Object.values(o)))], ['p:nth-last-child(2)', long([[1, 1, 5], [1, 1, 1], [1, 0, 1], [0, 0, 1]].map(([a, b, stars]) => bossSays({ done: [a, b], stars })))]], 'long-end', shot); await page.waitForTimeout(430); await page.click('.next');
  }
  await page.waitForSelector('#result[open]'); if (!(await page.textContent('#r-title')).startsWith(`${mean(got)} points`)) throw new Error('wrong total');
}
export async function keyboard(page, shot) {
  const briefs = await run(page);
  for (let i = 0; i < LAUNCHES; i++) {
    const b = briefs[i], want = best(b); await page.waitForTimeout(450); let at = 0; if (i === 0) { for (let k = 0; k < 2; k++) await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); }
    await choose(page, want, async (j) => { while (at !== j) { await page.keyboard.press('ArrowDown'); at = (at + 1) % KEYS.length; } await page.keyboard.press('ArrowRight'); }); if (i === 1) await shot('ready');
    await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Enter'); await done(page, i); if (!(await status(page)).endsWith(`: ${launch(want, b).score} points`)) throw new Error(await status(page)); if (i === 1) await shot('shown'); await page.waitForTimeout(450); await page.keyboard.press('Enter');
  }
}
