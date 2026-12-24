// Plays the whole career with ?speed=50 (same rules, faster clock, nothing saved). The shared runner opens the page without it.
const quick = async (page) => { const u = new URL(page.url()); u.searchParams.set('speed', '50'); await page.goto(u.href); await page.waitForSelector('.shop .top'); };
const status = (page) => page.textContent('#status');
async function career(page, buyOne, shot) {
  const seen = new Set();
  for (let i = 0; i < 500; i++) {
    const s = await status(page), title = s.split(' ·')[0]; if (/One email left/.test(s)) return;
    if (!seen.has(title)) { seen.add(title); if (/Manager|Chief|notice/.test(title)) await shot(title.toLowerCase().replaceAll(' ', '-')); }
    await buyOne(); await page.waitForTimeout(60);
  }
  throw new Error(`career stalled at ${await status(page)}`);
}
export async function pointer(page, shot) {
  await page.mouse.move(180, 300); await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.up(); await shot('first-day');
  // Saved between visits, and a damaged save is ignored.
  const kudos = await page.textContent('.kudos b'); if (/^0 /.test(kudos)) throw new Error('holding earned nothing');
  await page.reload(); await page.waitForSelector('.news p'); if (/^0 /.test(await page.textContent('.kudos b'))) throw new Error('desk not saved');
  const game = page.url(); await page.goto(new URL('../../privacy.html', game).href); await page.evaluate(() => localStorage.setItem('df:run:inbox-inferno', '{"at":1,"game":{"v":1,"owned":["letter"],"kudos":1e99}}')); await page.goto(game); await page.waitForSelector('.news p'); if (!/^\d /.test(await page.textContent('.kudos b'))) throw new Error('damaged save accepted');
  await quick(page); const b = await page.locator('.reply').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  await career(page, () => page.evaluate(() => document.querySelector('.news.ask button')?.click() || document.querySelector('.shop .can')?.click()), shot); await page.mouse.up();
  await shot('last'); await page.waitForTimeout(400); await page.click('.news button:first-child'); await page.waitForFunction(() => /One email left/.test(document.getElementById('status').textContent) && document.querySelector('.news.ask')); await page.waitForTimeout(400); await page.click('.news button:last-child'); await page.waitForTimeout(2600); await shot('outside');
}
export async function keyboard(page, shot) {
  await quick(page); await page.focus('.board'); await page.keyboard.down(' '); let n = 0;
  await career(page, () => page.keyboard.press(String(1 + n++ % 4)), shot); await page.keyboard.up(' '); await page.waitForTimeout(400); await page.focus('.news button:last-child'); await page.keyboard.press('Enter');
}
