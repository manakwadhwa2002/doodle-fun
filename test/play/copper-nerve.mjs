import { WIRES, HOME, GAP, makeWire } from '../../src/games/copper-nerve/logic.js';
// Freezing the date fixes the seed, so the test knows which wires it will get.
const SEED = 1766534400000, wires = Array.from({ length: WIRES }, (_, i) => makeWire(`${SEED}`, i));
async function fixed(page) { await page.addInitScript((t) => { Date.now = () => t; }, SEED); await page.reload(); await page.waitForTimeout(300); }
const done = (page) => page.isVisible('#controls button');
const status = (page) => page.textContent('#status');
// A real finger traces the first wire exactly and must finish it without a single touch.
async function finger(page, p, to) {
  const cdp = await page.context().newCDPSession(page), send = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: to(q)[0], y: to(q)[1] }] : [] });
  await send('touchStart', p[HOME / GAP]);
  for (let n = HOME / GAP; n < p.length - 10; n += 5) { await send('touchMove', p[n]); await page.waitForTimeout(16); }
  await page.waitForSelector('#controls button:visible'); await send('touchEnd');
  if (!/no touches/.test(await status(page))) throw new Error(`an exact finger was penalised: ${await status(page)}`);
}
async function paused(page) {
  await page.mouse.up(); await page.click('#how-open'); await page.waitForTimeout(100); const a = await status(page); await page.waitForTimeout(600);
  if (await status(page) !== a) throw new Error('the clock ran behind the how-to'); await page.click('#how form button');
}
export async function pointer(page, shot) {
  await fixed(page);
  for (let i = 0; i < WIRES; i++) {
    const p = wires[i].points, b = await page.locator('.board').boundingBox(), k = b.width / 720, to = (q, dx = 0) => [b.x + (q.x + 26 + dx) * k, b.y + (q.y + 104) * k];
    await shot(`start${i}`);
    if (i === 0) { await finger(page, p, to); await page.click('#controls button'); continue; }
    if (i === 2) await page.keyboard.down('Shift'); // must not freeze a drag
    await page.mouse.move(...to(p[HOME / GAP])); await page.mouse.down();
    for (let n = HOME / GAP; n < p.length - 10 && !(await done(page)); n += 11) {
      if (i === 1 && n > 150 && n < 162) { const dx = p[n + 3].x - p[n].x, dy = p[n + 3].y - p[n].y, L = Math.hypot(dx, dy); await page.mouse.move(...to({ x: p[n].x - dy / L * 60, y: p[n].y + dx / L * 60 }), { steps: 3 }); await page.waitForTimeout(90); await shot('touch'); await page.mouse.move(...to(p[n]), { steps: 3 }); await page.waitForTimeout(150); await paused(page); await page.mouse.move(...to(p[n])); await page.mouse.down(); }
      await page.mouse.move(...to(p[n]), { steps: 3 }); await page.waitForTimeout(24);
      if (Math.abs(n - p.length / 2) < 6) await shot(`half${i}`);
    }
    await page.mouse.move(...to(p[p.length - 12]), { steps: 3 });
    await page.waitForSelector('#controls button:visible'); await page.mouse.up(); await shot(`done${i}`); await page.click('#controls button');
  }
  await page.keyboard.up('Shift');
  const share = await page.inputValue('#r-share-text');
  if (!/ 1 touch\./.test(share)) throw new Error(`expected exactly the one deliberate touch: ${share}`);
}
// Watches the ring and holds one or two arrow keys towards a point a little further along.
export async function keyboard(page, shot) {
  await fixed(page); await page.evaluate(() => document.activeElement.blur());
  for (let i = 0; i < WIRES; i++) {
    const end = Date.now() + 40000; let down = new Set(), n = 0;
    while (!(await done(page)) && Date.now() < end) {
      const [x, y, at] = (await page.getAttribute('.board', 'data-ring')).split(' ').map(Number), w = wires[i].points, goal = w[Math.min(w.length - 1, at + 17)];
      const a = Math.round(Math.atan2(goal.y - y, goal.x - x) / (Math.PI / 4)) * Math.PI / 4, keys = new Set();
      if (Math.cos(a) > 0.1) keys.add('ArrowRight'); if (Math.cos(a) < -0.1) keys.add('ArrowLeft'); if (Math.sin(a) > 0.1) keys.add('ArrowDown'); if (Math.sin(a) < -0.1) keys.add('ArrowUp');
      for (const k of down) if (!keys.has(k)) await page.keyboard.up(k);
      for (const k of keys) if (!down.has(k)) await page.keyboard.down(k);
      down = keys; await page.waitForTimeout(50); if (++n === 20 && i === 2) await shot('keys');
    }
    for (const k of down) await page.keyboard.up(k);
    await page.waitForSelector('#controls button:visible'); await page.keyboard.press('Enter');
  }
}
