import { makeSale, priceOf, reasons, LOTS, TOTAL, points } from '../../src/games/gavel-guess/logic.js';
const status = (page) => page.textContent('#status'), sale = async (page) => makeSale(await page.getAttribute('.board', 'data-seed'));
const sold = (page, i) => page.waitForFunction((n) => document.querySelector('#status').textContent.startsWith(`Lot ${n} `) && /points/.test(document.querySelector('#status').textContent), i + 1);
const shows = async (page) => Number((await page.textContent('.bid output')).replace(/[^\d]/g, ''));
const low = (page) => page.evaluate(() => document.querySelector('.act').getBoundingClientRect().bottom + scrollY);
// Knows the prices and reaches them with the buttons, the slider and the notes page.
export async function pointer(page, shot) {
  await longest(page, shot);
  const lots = await sale(page), total = [];
  for (let i = 0; i < TOTAL; i++) {
    const p = priceOf(lots[i]); await page.waitForTimeout(450); if (i === 1) { await page.fill('.sale input', '900'); if (await shows(page) < LOTS[lots[i].id].guide) throw new Error('the slider does nothing'); }
    if (i !== 4) for (let k = 0; k < 60; k++) { const v = await shows(page), q = p / v; if (points(v, p) >= 96) break; await page.click(`.bid button:nth-of-type(${q > 1.7 ? 4 : q > 1 ? 3 : q > 0.6 ? 2 : 1})`); }
    const v = await shows(page), end = await low(page); if (end > 844) throw new Error(`lot ${i + 1}: buttons end at ${end}`); if ([0, 4, 6, 9].includes(i)) await shot(`lot${i + 1}`);
    if (i === 7) { await page.click('.act button:first-child'); if (await page.locator('.cat li').count() < 4) throw new Error('notes are empty'); await shot('notes'); const e = await low(page); if (e > 844) throw new Error(`notes push the buttons to ${e}`); await page.click('.act button:first-child'); }
    if (i > 5) { await page.setViewportSize({ width: 320, height: 640 }); await page.waitForTimeout(250); const e = await low(page); const spill = await page.evaluate(() => { const o = document.querySelector('.bid output'), was = o.textContent; o.textContent = '£7,200'; const r = o.scrollWidth - o.clientWidth, w = document.querySelector('.bid').getBoundingClientRect().right - document.querySelector('.cat').getBoundingClientRect().right; o.textContent = was; return Math.max(r, w); }); if (spill > 1) throw new Error(`320: bid row spills by ${spill}`); if (i === 8) await shot('320-bid'); if (e > 640) throw new Error(`320 lot ${i + 1}: buttons end at ${e}`); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(250); }
    if (i === 8) { await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(400); await shot('side'); const e = await low(page); if (e > 390) throw new Error(`sideways the buttons end at ${e}`); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300); }
    await page.click('.act button:last-child'); if (i === 6) { await page.waitForTimeout(1100); await shot('selling'); } await sold(page, i);
    const pts = Number((await status(page)).match(/(\d+) points/)[1]); if (pts !== points(v, p)) throw new Error(`points ${pts}, expected ${points(v, p)}`); total.push(pts);
    if ([0, 7, 9].includes(i)) { await page.waitForTimeout(300); await shot(`sold${i + 1}`); } const e = await low(page); if (e > 844) throw new Error(`sale ${i + 1}: buttons end at ${e}`);
    if (i > 5) for (const [name, width, height] of [['side-sold', 844, 390], ['320-sold', 320, 640]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(250); const y = await low(page), wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0) throw new Error(`${name}: page is ${wide} px too wide`); if (y > height) throw new Error(`${name}: buttons end at ${y}`); if (i === 8) await shot(name); }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(420); await page.click('.act button:last-child');
  }
  await page.waitForSelector('#result[open]'); const m = Math.round(total.reduce((a, b) => a + b, 0) / TOTAL); if (!(await page.textContent('#r-title')).startsWith(`${m} points`)) throw new Error('wrong total');
}
export async function keyboard(page, shot) {
  const lots = await sale(page);
  for (let i = 0; i < TOTAL; i++) {
    await page.waitForTimeout(450); const p = priceOf(lots[i]); for (let k = 0; k < 12; k++) { const v = await shows(page), q = p / v; if (points(v, p) >= 90) break; await page.keyboard.press(q > 1.7 ? 'ArrowUp' : q > 1 ? 'ArrowRight' : q > 0.6 ? 'ArrowLeft' : 'ArrowDown'); }
    if (i === 3) { await page.keyboard.press('n'); if (!/notes/.test(await page.textContent('.cat h2'))) throw new Error('N does not open the notes'); await shot('notes'); await page.keyboard.press('n'); }
    if (i === 5) await page.focus('.act button:last-child'); await page.keyboard.press('Enter'); await sold(page, i); const end = await low(page); if (end > 844) throw new Error(`buttons end at ${end}`); if (i === 8) await shot('sold'); await page.waitForTimeout(450); await page.keyboard.press('Enter');
  }
}
// Finds the sale with the wordiest single lot and checks that its catalogue page and its sum fit every phone.
async function longest(page, shot) {
  const size = (l) => reasons(l).reduce((n, q) => n + 40 + q.key.length + q.note.length, 0) + LOTS[l.id].name.length; let best = { n: 0 };
  for (let s = 0; s < 1500; s++) makeSale(`w${s}`).forEach((l, i) => { const n = size(l); if (n > best.n) best = { n, s, i }; });
  const back = page.url(), url = new URL(back); url.searchParams.set('seed', `w${best.s}`); await page.goto(url.href); await page.waitForTimeout(300);
  const fits = async (what) => { for (const [width, height] of [[320, 640], [360, 740], [844, 390], [390, 844]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(200); const y = await low(page); if (y > height) throw new Error(`longest ${what}, ${width} wide: buttons end at ${y}`); if (width === 320) await shot(`long-${what}`); } };
  for (let i = 0; i <= best.i; i++) { await page.waitForTimeout(430); if (i === best.i) await fits('lot'); await page.click('.act button:last-child'); await sold(page, i); if (i === best.i) await fits('sum'); else { await page.waitForTimeout(430); await page.click('.act button:last-child'); } }
  await page.goto(back); await page.waitForTimeout(300);
}
