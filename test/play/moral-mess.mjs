import { makeRun, caseAt, choose, reference, TOTAL } from '../../src/games/moral-mess/logic.js';
// Plays a whole shift and checks the page against the rules at every case.
async function shift(page, shot, act, next) {
  let run = makeRun(await page.getAttribute('.board', 'data-seed')), shown = 0;
  while (run.picks.length < TOTAL) {
    const i = run.picks.length, now = caseAt(run), side = (i * 7 + 3) % 5 < 2 ? 0 : 1;
    if (i === 10) { await page.reload(); await page.waitForSelector('.slip'); await page.waitForTimeout(300); }
    const slip = await page.textContent('.slip'); if (!slip.includes(now.prompt)) throw new Error(`case ${i + 1} shows "${slip}"`);
    if (now.back && !slip.includes(`See case ${now.back.from}`)) throw new Error('a return does not say so');
    if (now.back && !shown++) { await page.waitForTimeout(500); await shot('return'); }
    await page.waitForTimeout(270); await act(side, i); await page.waitForSelector('.next'); run = choose(run, side);
    if (await page.textContent('.slip') !== now.options[side].after) throw new Error(`case ${i + 1}: wrong outcome`);
    if (i === 1) { await page.waitForTimeout(350); await shot('after'); }
    await page.waitForTimeout(370); await next(i);
  }
  await page.waitForSelector('#result[open]'); const want = reference(run).title, got = await page.textContent('#r-title'); if (got !== want) throw new Error(`reference ${got}, expected ${want}`);
}
export async function pointer(page, shot) {
  const b = await page.locator('.board').boundingBox(), at = (x, y) => [b.x + b.width * x / 720, b.y + b.height * y / 560];
  // A short pull springs back and chooses nothing.
  await page.waitForTimeout(300); await page.mouse.move(...at(360, 394)); await page.mouse.down(); await page.mouse.move(...at(400, 394), { steps: 3 }); await page.mouse.up(); if (await page.locator('.next').count()) throw new Error('a nudge chose an answer');
  await shift(page, shot, async (side, i) => {
    if (i % 3 === 0) { await page.mouse.move(...at(360, 394)); await page.mouse.down(); await page.mouse.move(...at(side ? 500 : 220, 430), { steps: 4 }); if (i === 0) { await page.waitForTimeout(200); await shot('pull'); } await page.mouse.up(); } else if (i % 3 === 1) await page.mouse.click(...at(side ? 622 : 98, 476)); else await page.click(side ? '.two .b' : '.two .a');
  }, () => page.click('.next'));
}
export async function keyboard(page, shot) {
  await shift(page, shot, async (side, i) => { const k = side ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.press(k); if (i === 0) await shot('lean'); await page.keyboard.press(i % 2 ? 'Enter' : k); }, () => page.keyboard.press('Enter'));
}
