// Serves a whole day by following the same route finder the hints use.
import { create, hint, mix, serve, orderOf } from '../../src/games/kettle-alchemy/logic.js';
const pick = (page, name) => page.locator(`.shelf button[data-name="${name}"]`), size = (page, n) => page.waitForFunction((k) => document.getElementById('status').textContent.includes(` ${k} things`), n);
async function day(page, choose, give, shot, from = create()) {
  const s = from; let shots = 0;
  while (orderOf(s)) {
    const h = hint(s); if (!h.own) { for (const n of h.pair) await choose(n); mix(s, ...h.pair); await size(page, s.have.size); if (s.have.size === 9 || s.have.size === 40) await shot(`things-${s.have.size}`); continue; }
    await choose(h.own); const n = s.order; serve(s, h.own); await give(h.own); if (orderOf(s)) await page.waitForFunction((k) => document.getElementById('status').textContent.includes(`order ${k}/`), n + 2); if (++shots === 5) await shot('served');
  }
}
export async function pointer(page, shot) {
  const s = create(), box = async (l) => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  // Drag one thing onto another, then one onto the counter.
  const a = await box(pick(page, 'Tea')), b = await box(pick(page, 'Egg')); await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(b[0], b[1], { steps: 6 }); await shot('drag'); await page.mouse.up(); mix(s, 'Tea', 'Egg'); await size(page, 7);
  const c = await box(page.locator('.board')), d = await box(pick(page, 'Monday')); await page.mouse.move(...d); await page.mouse.down(); await page.mouse.move(c[0], c[1], { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(150); await pick(page, 'Monday').tap(); mix(s, 'Monday', 'Monday'); await size(page, 8);
  await page.reload(); await size(page, 8); // the shelf is saved
  await page.click('.tools button'); await page.click('.tools button'); await shot('hint'); await pick(page, 'Breakfast').tap(); await pick(page, 'Pebble').tap(); await page.waitForTimeout(700); await shot('nothing');
  await pick(page, 'Tea').tap(); await page.click('.order button'); await page.waitForTimeout(200); await shot('refused'); await page.waitForTimeout(300);
  await day(page, async (n) => { await page.waitForTimeout(260); await pick(page, n).tap(); }, () => page.locator('.order button').tap(), shot, s);
}
export async function keyboard(page, shot) {
  await page.focus('.board'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); if (!await page.evaluate(() => document.activeElement.dataset.name)) throw new Error('arrows do not reach the shelf');
  await day(page, async (n) => { await page.waitForTimeout(260); await pick(page, n).focus(); await page.keyboard.press('Enter'); }, () => page.keyboard.press('s'), shot);
}
