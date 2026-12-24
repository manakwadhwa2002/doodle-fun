import { makeDay } from '../../src/games/pigment-drop/logic.js';
const day = makeDay('pigment-drop:2026-12-24'), NEXT = /Next card|See your score/;
async function same(page, what) {
  const look = () => page.evaluate(() => [document.querySelector('#status').textContent, document.querySelector('.acts button').textContent, document.querySelector('.after').offsetParent && document.querySelector('.after p').textContent].join(' | '));
  const before = await look(); await page.reload(); const now = await look(); if (now !== before) throw new Error(`${what}: "${before}" became "${now}"`);
}
export async function pointer(page, shot) {
  for (let i = 0; i < 5; i++) {
    const pots = page.locator('.pots button');
    if (i === 1) { await pots.nth(5).click(); await page.click('.acts button:first-child'); }
    for (const [k, n] of day[i].recipe.entries()) for (let j = 0; j < n; j++) { await pots.nth(k).click(); if (i === 2 && j === 0) { await page.waitForTimeout(450); await shot('swirl'); } }
    if (i === 1) await same(page, 'reload during a card');
    await page.waitForTimeout(1200); await shot(`mix${i}`);
    await page.click('text="Done"'); const next = page.getByRole('button', { name: NEXT }); await next.waitFor(); await page.waitForTimeout(550); await shot(`shown${i}`);
    if (!(await page.textContent('#status')).endsWith(': 100 points')) throw new Error('the known recipe did not score 100');
    if (i === 4) { await same(page, 'reload after the last card'); await shot('reloaded'); }
    await next.click();
    if (i === 2) { await page.reload(); if (!/^4 of 5/.test(await page.textContent('#status'))) throw new Error('reload lost the submitted cards'); }
  }
}
export async function keyboard(page, shot) {
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('1'); await page.keyboard.press('3'); await page.keyboard.press('5'); await page.keyboard.press('6'); await page.keyboard.press('Backspace');
    if (i === 1) { for (let k = 0; k < 9; k++) await page.keyboard.press('2'); await page.waitForTimeout(1200); await shot('full'); await page.keyboard.press('Enter'); }
    else { await page.focus('.acts button:last-child'); await page.keyboard.press('Enter'); }
    await page.getByRole('button', { name: NEXT }).waitFor(); if (!i) { await page.waitForTimeout(550); await shot('off'); } await page.keyboard.press('Enter');
  }
}
