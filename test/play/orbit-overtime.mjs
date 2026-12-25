// Climbs the last few stops with ?run=, does the jobs, then the spacewalk. The page tells the script where things are.
import { REPAIRS, GREEN, ZONE } from '../../src/games/orbit-overtime/logic.js';
async function open(page, run) { const u = new URL(page.url()); u.searchParams.set('run', run); u.searchParams.set('seed', 'e2e'); await page.goto(u.href); await page.waitForTimeout(700); }
const state = (page) => page.evaluate(() => window.orbit());
const until = (page, f, arg) => page.waitForFunction(f, arg, { timeout: 20000, polling: 'raf' });
async function job(page, press, release, nudge) {
  for (let n = 0; n < 40; n++) {
    const s = await state(page); if (!s.task) return; const need = s.task.got;
    if (s.task.kind === 'swing') { await until(page, (z) => { const k = window.orbit().task; return !k || (!k.cool && Math.abs(k.mark - k.zone) < z * 0.6); }, ZONE); await press(); await release(); }
    else if (s.task.kind === 'press') { await until(page, () => { const k = window.orbit().task; return !k || !k.cool; }); await press(); await until(page, (g) => { const k = window.orbit().task; return !k || k.gauge > g; }, (GREEN[0] * 2 + GREEN[1]) / 3); await release(); }
    else await nudge(s.task); await page.waitForTimeout(40); void need;
  }
  if ((await state(page)).task) throw new Error('job not finished');
}
async function walk(page, push, job1, shot) {
  for (let n = 0; n < 400; n++) {
    const s = await state(page); if (s.mode !== 'walk' || s.over) break;
    if (s.task) { await push(0, 0, s); await shot(`repair${s.repairs}`); await job1(); continue; }
    const g = REPAIRS[s.repairs], dx = g.x - s.x, dy = g.y - s.wy, d = Math.hypot(dx, dy) || 1, want = Math.min(85, d), ex = dx / d * want - s.vx, ey = dy / d * want - s.vy; await push(Math.abs(ex) > 16 ? Math.sign(ex) : 0, Math.abs(ey) > 16 ? Math.sign(ey) : 0, s); await page.waitForTimeout(45);
  }
  if ((await state(page)).mode !== 'lit') throw new Error('the light is still on'); await page.waitForTimeout(900); await shot('lit'); await page.waitForSelector('#result[open]');
}
export async function pointer(page, shot) {
  const b0 = await page.locator('.board').boundingBox(); await shot('start'); await page.mouse.move(b0.x + b0.width * 0.3, b0.y + b0.height * 0.4); await page.mouse.down(); for (let n = 0; n < 7; n++) { await page.waitForTimeout(1500); await shot(`low${n}`); } await page.mouse.up();
  for (const [run, name] of [[21, 'balloon'], [15, 'summit'], [11, 'tea'], [8, 'jump']]) { await open(page, run); const q = await page.locator('.board').boundingBox(); await page.mouse.move(q.x + q.width * 0.3, q.y + q.height * 0.42); await page.mouse.down(); for (let n = 0; n < 3; n++) { await page.waitForTimeout(1900); await shot(`${name}${n}`); } await page.mouse.up(); }
  for (const [run, name] of [[24, 'bulb'], [20, 'basket'], [14, 'suitcase']]) { // what is in the glove
    await open(page, run); const q = await page.locator('.board').boundingBox(), up = await page.locator('#controls button').nth(1).boundingBox(); await page.mouse.move(up.x + 20, up.y + 20); await page.mouse.down(); await until(page, () => window.orbit().near >= 0); await page.mouse.up(); await page.waitForTimeout(600); await page.mouse.click(q.x + q.width * 0.72, q.y + q.height * 0.6); await until(page, () => window.orbit().task); await page.waitForTimeout(200); await shot(name);
  }
  await open(page, 4); const b = await page.locator('.board').boundingBox(), at = (x, y) => page.mouse.move(b.x + x / 720 * b.width, b.y + y / 680 * b.height), press = () => page.mouse.down(), release = () => page.mouse.up();
  await at(205, 250); await press(); await until(page, () => window.orbit().near >= 0); await release(); await shot('aurora'); await page.waitForTimeout(600);
  await at(520, 420); await press(); await release(); await until(page, () => window.orbit().task); await shot('dimmer'); await job(page, press, release); await shot('done');
  const w = await page.locator('#controls button').nth(1).boundingBox(); await page.mouse.move(w.x + 20, w.y + 20); await press(); await until(page, () => window.orbit().near >= 0); await release(); await page.waitForTimeout(600); await page.click('#controls button >> nth=2'); await until(page, () => window.orbit().task); await shot('sat'); await at(520, 420); await job(page, press, release);
  await at(205, 250); await press(); await until(page, () => window.orbit().mode === 'walk'); await release(); await page.waitForTimeout(200); await shot('walk'); let isDown = false;
  await walk(page, async (x, y, s) => { if (!x && !y) { if (isDown) await release(); isDown = false; return; } await at(Math.max(5, Math.min(715, s.x + x * 160)), Math.max(5, Math.min(675, s.wy + y * 160))); if (!isDown) await press(); isDown = true; }, () => job(page, press, release), shot);
  await page.click('#r-detail summary'); await shot('log');
  await page.evaluate(async () => { const m = await import(new URL('./thumb.js', location.href).href), c = document.createElement('canvas'); c.width = 560; c.height = 420; c.style.cssText = 'position:fixed;inset:0;z-index:9;width:390px'; m.thumb(c.getContext('2d'), 560, 420); document.querySelector('#result').append(c); }); await shot('thumb');
}
export async function keyboard(page, shot) {
  await open(page, 10); await page.focus('.board'); const press = () => page.keyboard.down('Space'), release = () => page.keyboard.up('Space'); let on = {}; const key = async (k, v) => { if (!!on[k] !== v) { on[k] = v; await page.keyboard[v ? 'down' : 'up'](k); } };
  await key('ArrowUp', true); await until(page, () => window.orbit().near >= 0); await key('ArrowUp', false); await page.waitForTimeout(600); await press(); await release(); await until(page, () => window.orbit().task); // the weather balloon: hold level
  for (let n = 0; n < 500; n++) { const k = (await state(page)).task; if (!k) break; if (n === 25) await shot('level'); const d = k.aim - k.off; await key('ArrowUp', d > 12); await key('ArrowDown', d < -12); await page.waitForTimeout(25); } if ((await state(page)).task) throw new Error('could not hold level');
  await key('ArrowDown', false); await open(page, 3); on = {}; await page.focus('.board'); await key('ArrowUp', true); await until(page, () => window.orbit().near >= 0); await key('ArrowUp', false); await page.waitForTimeout(600); await key('ArrowUp', true); await until(page, () => window.orbit().mode === 'walk'); await key('ArrowUp', false); // skips the satellite
  await walk(page, async (x, y) => { await key('ArrowRight', x > 0); await key('ArrowLeft', x < 0); await key('ArrowDown', y > 0); await key('ArrowUp', y < 0); }, () => job(page, press, release), shot);
}
