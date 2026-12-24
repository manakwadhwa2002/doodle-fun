// Runs the 90 second game in 9 seconds with ?run=9. The shared runner opens the page without it.
async function quick(page) { const u = new URL(page.url()); u.searchParams.set('run', '9'); u.searchParams.set('seed', 'e2e'); await page.goto(u.href); await page.waitForSelector('#offers .gain'); }
const done = (page) => page.waitForSelector('#result[open]', { timeout: 1 }).then(() => true, () => false);
const free = '#offers button[aria-disabled=false]';
export async function pointer(page, shot) {
  await quick(page); await shot('start');
  for (let n = 0; n < 60 && !(await done(page)); n++) {
    if (await page.locator(free).count()) await page.locator(free).first().click({ timeout: 500, force: true }).catch(() => {});
    if (n === 4 || n === 14 || n === 24) await shot(`n${n}`);
    await page.waitForTimeout(200);
  }
}
export async function keyboard(page, shot) {
  await quick(page);
  await page.locator('#offers button').first().focus(); await page.keyboard.press('Enter');
  for (let n = 0; n < 60 && !(await done(page)); n++) { await page.keyboard.press(String(1 + n % 3)); if (n === 16) await shot('mid'); await page.waitForTimeout(200); }
}
