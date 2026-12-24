import { makeTable, TABLES } from '../../src/games/bounce-plan/logic.js';
const go = '#controls button:not(.quiet)', seed = 'bounce-plan:2026-12-24';
const settled = async (page) => { await page.waitForFunction((s) => document.querySelector(s).textContent !== 'Speed up', go); await page.waitForTimeout(400); };
const label = (page) => page.textContent(go);
// Misses on purpose, then plays the known answer with a finger, so the "ring them all" path is covered on every table.
async function reload(page, expect) { // progress must survive, so a reload can never buy a fresh first try
  await page.reload(); await page.waitForTimeout(400); const s = await page.textContent('#status');
  if (!s.includes(expect)) throw new Error(`after a reload expected "${expect}", got "${s}"`);
}
export async function pointer(page, shot) {
  const ms = await page.evaluate(async (s) => { const { makeTable } = await import('./logic.js'); const t = performance.now(); for (let i = 0; i < 3; i++) makeTable(s, i); return performance.now() - t; }, seed);
  console.log(`bounce-plan: a day's tables take ${ms.toFixed(0)} ms in the browser`);
  if (ms > 200) throw new Error('tables take too long');
  for (let i = 0; i < TABLES; i++) {
    const t = makeTable(seed, i), b = await page.locator('.board').boundingBox(), k = b.width / 720;
    const aim = async (deg, far) => {
      const a = deg * Math.PI / 180, x = b.x + (t.start.x + Math.cos(a) * far) * k, y = b.y + (t.start.y + Math.sin(a) * far) * k;
      await page.mouse.move(b.x + 200 * k, b.y + 300 * k); await page.mouse.down(); await page.mouse.move(x, y, { steps: 3 }); await page.mouse.up();
    };
    if (i === 0) { await aim(-90, 200); await shot('aim'); await page.click(go); await page.waitForTimeout(700); await shot('roll'); await page.click(go); await settled(page); await reload(page, 'try 2 of 3. Best'); await shot('second-try'); }
    await aim(t.answer / 10, 4000); await page.click(go); await page.waitForTimeout(1200); await shot(`solve${i}`); await page.click(go); await settled(page); await shot(`table${i}`);
    if (!/Next|See/.test(await label(page))) throw new Error(`answer did not clear table ${i + 1}: ${await page.textContent('#status')}`);
    if (i === 0) { await reload(page, 'Table 2, try 1'); continue; }
    await page.click(go);
  }
}
// Never focuses the board: arrow keys and Enter must work anyway.
export async function keyboard(page, shot) {
  await page.evaluate(() => document.activeElement.blur());
  for (let i = 0; i < TABLES; i++) {
    for (let n = 0; n < 3; n++) {
      if (/Next|See/.test(await label(page))) break;
      await page.keyboard.press('ArrowRight'); await page.keyboard.press('Shift+ArrowLeft'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await settled(page);
    }
    await shot(`end${i}`);
    if (i === 0) { await reload(page, 'Table 2, try 1'); continue; } // the answer to table 1 was on screen
    if (i === 2) { await reload(page, ''); if (!/See/.test(await label(page))) throw new Error('a finished day was reopened'); }
    await page.keyboard.press('Enter');
  }
}
