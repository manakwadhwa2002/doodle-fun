export async function pointer(page, shot) {
  for (let i = 0; i < 5; i++) {
    const b = await page.locator('.board').boundingBox(), y = b.y + b.height * 0.5;
    await page.mouse.move(b.x + 8, y); await page.mouse.down(); await page.mouse.move(b.x + b.width * 0.5, y + 4, { steps: 4 }); await page.mouse.move(b.x + b.width - 8, y + 6, { steps: 4 });
    if (i === 2) await shot('aim');
    await page.mouse.up(); await page.waitForSelector('#controls button:visible'); await shot(`cut${i}`);
    if (!/%.*: \d+ points/.test(await page.textContent('#status'))) throw new Error('no score shown'); await page.click('#controls button');
    if (i === 1) { await page.reload(); if (!/Slab 3/.test(await page.textContent('#status'))) throw new Error('reload lost the game in progress'); }
  }
}
export async function keyboard(page) {
  await page.focus('.board');
  for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await page.waitForSelector('#controls button:visible'); await page.keyboard.press('Enter'); }
}
