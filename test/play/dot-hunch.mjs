const RANGE = '#controls input[type=range]', NEXT = /Next tray|See your score/;
const says = async (page, want) => { const s = await page.textContent('#status'); if (!want.test(s)) throw new Error(`after a reload the status is "${s}"`); };
export async function pointer(page, shot) {
  for (let i = 0; i < 5; i++) {
    await page.click('#controls button:visible'); await page.waitForTimeout(700); await shot(`open${i}`);
    if (i === 1) { await page.reload(); await says(page, /Tray 2 of 5: you have seen it/); if (await page.isVisible('text="Ready"')) throw new Error('a reload shows the tray again'); }
    await page.waitForSelector(RANGE);
    const b = await page.locator(RANGE).boundingBox();
    await page.mouse.click(b.x + b.width * [0.07, 0.13, 0.25, 0.4, 0.6][i], b.y + b.height / 2);
    const before = +(await page.inputValue(RANGE));
    await page.click('text="+"'); await page.click('text="+"'); await page.click('text="−"');
    if (+(await page.inputValue(RANGE)) !== before + 1) throw new Error('fine buttons do not step by one');
    if (!i) {
      await shot('guess'); const p = await page.locator('text="+"').boundingBox(), now = async () => +(await page.inputValue(RANGE)), from = await now();
      await page.mouse.move(p.x + 20, p.y + 20); await page.mouse.down(); await page.waitForTimeout(1200); await page.mouse.up();
      const held = await now(); await page.waitForTimeout(300);
      if (held < from + 5) throw new Error('holding + does not repeat'); if (await now() !== held) throw new Error('+ keeps going after release');
      await page.mouse.down(); await page.mouse.move(p.x + 20, p.y + 150); const left = await now(); await page.waitForTimeout(700); await page.mouse.up();
      if (await now() !== left) throw new Error('+ keeps going after the pointer leaves');
    }
    await page.click('text="Guess"'); await page.getByRole('button', { name: NEXT }).waitFor(); await shot(`count${i}`);
    if (i === 4) { const s = await page.textContent('#status'); await page.reload(); if (await page.textContent('#status') !== s) throw new Error('reload lost the last tray'); await shot('reloaded'); }
    await page.getByRole('button', { name: NEXT }).click();
    if (i === 2) { await page.reload(); await says(page, /Tray 4 of 5/); }
  }
}
export async function keyboard(page) {
  await page.focus('#controls button:visible');
  for (let i = 0; i < 5; i++) {
    const picture = () => page.evaluate(() => document.querySelector('.board').toDataURL()), closed = await picture();
    await page.keyboard.press('Enter');
    if (i === 1) { await page.waitForTimeout(500); if (await picture() === closed) throw new Error('the lid did not open'); await page.click('#how-open'); await page.waitForTimeout(100); if (await picture() !== closed) throw new Error('the help holds the lid open'); await page.click('#how form button'); }
    await page.waitForSelector(RANGE);
    for (let k = 0; k < 4; k++) await page.keyboard.press('ArrowRight');
    if (!i) { await page.focus('text="+"'); await page.keyboard.press('Enter'); if (await page.inputValue(RANGE) !== '55') throw new Error('+ does not step once from the keyboard'); await page.focus(RANGE); }
    await page.keyboard.press('Enter'); await page.getByRole('button', { name: NEXT }).waitFor(); await page.keyboard.press('Enter');
  }
}
