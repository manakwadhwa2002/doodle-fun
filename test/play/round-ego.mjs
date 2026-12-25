import { SHAPES, ORDER, resample } from '../../src/games/round-ego/logic.js';
const said = (page) => page.textContent('.critic p'), status = (page) => page.textContent('#status');
const judged = (page, i) => page.waitForFunction((n) => /%$/.test(document.querySelector('#status').textContent) && document.querySelector('#status').textContent.startsWith(`Shape ${n}`), i + 1);
const got = async (page) => Number((await status(page)).match(/(\d+)%/)[1]);
async function trace(page, id, wob, part = 1) {
  const b = await page.locator('.board').boundingBox(), f = SHAPES[id].forms[id === 'spiral' ? 8 : 0], xs = f.map((p) => p[0]), k = b.width * 0.36 / Math.max(...xs.map(Math.abs)), p = resample(f, 60).slice(0, Math.round(60 * part));
  const at = ([x, y], i) => [b.x + b.width / 2 + x * k * 0.95 + Math.sin(i * 0.5) * wob, b.y + b.height / 2 + y * k * 0.95 + Math.cos(i * 0.37) * wob];
  await page.mouse.move(...at(p[0], 0)); await page.mouse.down(); for (let i = 1; i < p.length; i++) await page.mouse.move(...at(p[i], i)); await page.mouse.up();
}
export async function pointer(page, shot) {
  await page.waitForTimeout(500); const b = await page.locator('.board').boundingBox();
  await page.mouse.move(b.x + 100, b.y + 100); await page.mouse.down(); await page.mouse.move(b.x + 106, b.y + 104); await page.mouse.up(); // a dot is refused
  if (!/Larger/.test(await said(page)) || /%/.test(await status(page))) throw new Error('a dot was judged');
  const top = await page.evaluate(() => scrollY);
  for (let i = 0; i < ORDER.length; i++) {
    const id = ORDER[i]; await trace(page, id, i === 1 ? 14 : 3); await judged(page, i); await page.waitForTimeout(1000); await shot(id); const v = await got(page); if (i !== 1 && v < 70) throw new Error(`${id} scored ${v}`);
    if (await page.evaluate(() => scrollY) !== top) throw new Error('drawing scrolled the page');
    if (i === 1) { await page.click('.does button:first-child'); await page.waitForTimeout(500); await trace(page, id, 1); await judged(page, i); if (await got(page) <= v) throw new Error('the appeal did not count'); await page.waitForTimeout(500); }
    const low = await page.evaluate(() => document.querySelector('.does').getBoundingClientRect().bottom); if (low > 844) throw new Error(`buttons end at ${low}`);
    if (i === 3) { await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(400); await shot('side'); const e = await page.evaluate(() => document.querySelector('.does').getBoundingClientRect().bottom); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300); if (e > 390) throw new Error(`sideways the buttons end at ${e}`); }
    await page.click('.does button:last-child'); await page.waitForTimeout(500);
  }
}
// Steers the pen round a circle with real key presses, then uses the blank route.
export async function keyboard(page, shot) {
  await page.waitForTimeout(500); await page.focus('.board'); const r = 170, held = new Set();
  const key = async (k, on) => { if (on === held.has(k)) return; await page.keyboard[on ? 'down' : 'up'](k); held[on ? 'add' : 'delete'](k); }, pen = async () => (await page.getAttribute('.board', 'data-pen')).split(',').map(Number);
  // Aims a little ahead of wherever the pen is on the circle, until it has gone all the way round.
  const [x0, y0] = await pen(), cy = y0 - r, end = Date.now() + 25000; let went = 0, last = 0, snapped = false;
  while (went < 6.25) {
    if (Date.now() > end) throw new Error(`steering stalled at ${went.toFixed(1)}`); const [x, y, a] = await pen(), now = Math.atan2(x - x0, y - cy); went += Math.atan2(Math.sin(now - last), Math.cos(now - last)); last = now;
    if (went > 4 && !snapped) { for (const k of [...held]) await key(k, false); await shot('steer'); snapped = true; continue; }
    const q = [x0 + Math.sin(now + 0.3) * r, cy + Math.cos(now + 0.3) * r], d = Math.atan2(q[1] - y, q[0] - x) - a, e = Math.atan2(Math.sin(d), Math.cos(d)); await key('ArrowLeft', e < -0.1); await key('ArrowRight', e > 0.1); await key('ArrowUp', Math.abs(e) < 0.7);
  }
  for (const k of [...held]) await key(k, false); await page.keyboard.press('Enter'); await judged(page, 0); const v = await got(page); await page.waitForTimeout(900); await shot('circle'); if (v < 60) throw new Error(`steered circle scored ${v}`);
  for (let i = 0; i < ORDER.length; i++) {
    if (i) { await page.focus('.does button:first-child'); await page.keyboard.press('Enter'); await judged(page, i); await page.waitForTimeout(500); if (await got(page) !== 35) throw new Error('blank is not 35'); }
    if (!await page.evaluate(() => document.activeElement.matches('.does button:last-child'))) throw new Error('Next is not focused'); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  }
}
