import { makeSheet } from '../../src/games/fold-forecast/logic.js';
const status = (page, t) => page.waitForFunction((x) => document.getElementById('status').textContent.includes(x), t, { timeout: 9000 });
export async function pointer(page, shot) {
  for (let i = 0; i < 5; i++) {
    await status(page, `Sheet ${i + 1} of 5: watch`);
    if (i === 3 || i === 0) { await page.waitForTimeout(430); await shot(`fold${i}`); }
    if (i === 4) { await page.waitForTimeout(3500); await shot('punch'); await status(page, 'mark the holes'); } else if (i === 2) { await page.waitForTimeout(2330); await shot('tool'); await page.click('.board'); } else await page.click('.board');
    await page.waitForTimeout(350);
    const { holes } = makeSheet('fold-forecast:2026-12-24', i), b = await page.locator('.board').boundingBox(), pick = i === 3 ? [...holes.slice(1), 35] : holes;
    for (const c of pick) await page.mouse.click(b.x + b.width * (36 + 108 * (c % 6 + 0.5)) / 720, b.y + b.height * (36 + 108 * (Math.floor(c / 6) + 0.5)) / 720);
    if (i === 4) await shot('marks');
    await page.click('button:has-text("Open the sheet")'); if (i === 4) { await page.waitForTimeout(750); await shot('opening'); }
    if (i === 1) { await page.reload(); continue; } // the answer counts from the moment it opens
    await status(page, 'found'); await page.waitForTimeout(500); await shot(`open${i}`); if (i === 4) { await page.reload(); await status(page, 'found'); await shot('restored'); } await page.click('#controls button:visible');
  }
}
export async function keyboard(page, shot) {
  for (let i = 0; i < 5; i++) {
    await status(page, `Sheet ${i + 1} of 5: watch`); await page.keyboard.press('Enter'); await status(page, 'mark the holes');
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('Space'); await page.keyboard.press('ArrowDown'); if (i === 0) { await page.waitForTimeout(400); await shot('cursor'); }
    await page.keyboard.press('Enter'); await status(page, 'found'); await page.keyboard.press('Enter');
  }
}
