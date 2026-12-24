const NEXT = /Next round|See your score/;
async function quick(page) { await page.goto(page.url() + '&quick=1'); await page.waitForSelector('.board'); }
async function check(page) {
  await page.waitForSelector('#result[open]');
  if (await page.evaluate(() => localStorage.getItem('df:rec:silent-seconds'))) throw new Error('test mode saved a record');
}
export async function pointer(page, shot) {
  // One real-length round first, to see the fog.
  await page.click('.board'); await page.waitForTimeout(2600); await shot('fog'); await page.click('.board');
  await page.getByRole('button', { name: NEXT }).waitFor(); await shot('stopped');
  await quick(page);
  for (let i = 0; i < 5; i++) {
    if (i % 2) await page.click('#controls button:visible'); else await page.click('.board');
    await page.waitForTimeout(250 + i * 100);
    if (i % 2) await page.click('#controls button:visible'); else await page.click('.board');
    await page.getByRole('button', { name: NEXT }).click();
  }
  await check(page);
}
export async function keyboard(page) {
  await quick(page); await page.focus('.board');
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press(i % 2 ? 'Enter' : ' '); await page.waitForTimeout(250 + i * 100); await page.keyboard.press(i % 2 ? 'Enter' : ' ');
    const next = page.getByRole('button', { name: NEXT }); await next.waitFor(); await page.keyboard.press('Enter');
  }
  await check(page);
}
