// Plays a 14 second dive through all six zones with ?run=14. The shared runner opens the page without it.
async function quick(page) { const u = new URL(page.url()); u.searchParams.set('run', '14'); u.searchParams.set('seed', 'e2e'); await page.goto(u.href); await page.waitForTimeout(500); }
export async function pointer(page, shot) {
  await quick(page); const b = await page.locator('.board').boundingBox(), y = b.y + b.height * 0.7; await shot('ready');
  await page.mouse.move(b.x + b.width / 2, y); await page.mouse.down();
  for (let n = 0; n < 14; n++) { await page.mouse.move(b.x + b.width * (0.5 + 0.22 * Math.sin(n)), y, { steps: 5 }); if (n === 5) await page.evaluate(() => [...document.querySelectorAll('#controls button')][0].click()); if (n % 2) await shot(`z${(n - 1) / 2}`); await page.waitForTimeout(850); }
  await page.mouse.up(); await page.waitForSelector('#result[open]', { timeout: 12000 }); await page.click('#journal button.new');
}
export async function keyboard(page, shot) {
  await quick(page); await page.focus('.board');
  for (let n = 0; n < 9; n++) { const k = n % 2 ? 'ArrowLeft' : 'ArrowRight'; await page.keyboard.down(k); await page.waitForTimeout(500); await page.keyboard.up(k); if (n === 3) await page.keyboard.press('Space'); if (n % 4 === 3) await shot(`k${n}`); await page.waitForTimeout(700); }
  await page.waitForTimeout(3600); await shot('eye'); await page.waitForSelector('#result[open]', { timeout: 12000 });
}
