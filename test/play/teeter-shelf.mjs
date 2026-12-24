const waiting = (page) => page.waitForFunction(() => /held\./.test(document.getElementById('status').textContent) || document.getElementById('result').open);
const over = (page) => page.evaluate(() => document.getElementById('result').open);
// Alternates sides with a finger for a while, then piles everything on one end.
export async function pointer(page, shot) {
  const b = await page.locator('.board').boundingBox(), at = [0.5, 0.62, 0.36, 0.75, 0.25, 0.5, 0.6, 0.4];
  await shot('hang');
  // A press that begins while the first object settles must take hold of the second one, and drop it when let go.
  const y0 = b.y + b.height * 0.3, x0 = b.x + b.width / 2;
  await page.mouse.move(x0, y0); await page.mouse.down({ button: 'right' }); await page.mouse.up({ button: 'right' }); await page.waitForTimeout(100);
  if (!/^0 held/.test(await page.textContent('#status'))) throw new Error('a right click dropped the object');
  await page.mouse.down(); await page.mouse.up(); await page.waitForFunction(() => !/held\./.test(document.getElementById('status').textContent)); await page.mouse.down(); await waiting(page); await page.mouse.move(b.x + b.width * 0.42, y0, { steps: 3 }); await page.waitForTimeout(500);
  if (!/^1 held/.test(await page.textContent('#status'))) throw new Error('the waiting press lost its object');
  await page.mouse.up(); await page.waitForFunction(() => !/held\./.test(document.getElementById('status').textContent));
  for (let i = 0; i < 26; i++) {
    await waiting(page); if (await over(page)) break;
    const x = b.x + b.width * (at[i] ?? 0.93), y = b.y + b.height * 0.3;
    await page.mouse.move(b.x + b.width * 0.5, y); await page.mouse.down(); await page.mouse.move(x, y, { steps: 4 });
    if (i === 5) await shot('aim');
    await page.mouse.up();
    // A full pile refuses the drop, so try further in until there is room.
    for (let k = 1; k < 9 && /too tall/.test(await page.textContent('#status')); k++) { await page.mouse.down(); await page.mouse.move(x - b.width * 0.05 * k, y, { steps: 2 }); await page.mouse.up(); }
    if (i === 3 || i === 6) { await page.waitForTimeout(800); await shot(`land${i}`); }
    if (i === at.length) { await page.waitForTimeout(900); await shot('late'); }
    await page.waitForFunction(() => !/held\./.test(document.getElementById('status').textContent), null, { timeout: 2000 });
    if (i >= at.length && await page.waitForFunction(() => /Over/.test(document.getElementById('status').textContent), null, { timeout: 2300 }).catch(() => null)) { await page.waitForTimeout(550); await shot('fall'); }
  }
}
export async function keyboard(page, shot) {
  await page.evaluate(() => document.activeElement.blur());
  for (let i = 0; i < 20; i++) {
    await waiting(page); if (await over(page)) break;
    for (let k = 0; k < 14; k++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Shift+ArrowLeft'); await page.keyboard.press('Enter');
    // A full pile refuses the drop, so step inwards until there is room.
    for (let k = 0; k < 12 && /too tall/.test(await page.textContent('#status')); k++) { for (let n = 0; n < 3; n++) await page.keyboard.press('ArrowLeft'); if (!/held\. .+ kg/.test(await page.textContent('#status'))) throw new Error('the object label did not come back'); await page.keyboard.press('Enter'); }
    await page.waitForFunction(() => !/held\./.test(document.getElementById('status').textContent));
    if (i === 0) await shot('first');
  }
}
