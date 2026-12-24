// Spends the fortune with ?speed=8 (same rules, faster weeks). The shared runner opens the page without it.
const quick = async (page) => { const u = new URL(page.url()); u.searchParams.set('speed', '8'); u.searchParams.set('seed', 'e2e'); await page.goto(u.href); await page.waitForSelector('.cat .buy'); };
const cents = async (page) => page.evaluate(() => Number(document.querySelector('.bal').textContent.replace(/\D/g, '')));
const over = (page) => page.evaluate(() => /^Zero/.test(document.getElementById('status').textContent));
const BIG = ['navy', 'airline', 'team', 'yacht', 'jet', 'app', 'lawsuit', 'lawsuit', 'lawsuit', 'hospital', 'film', 'school', 'space', 'island', 'copter', 'copter', 'library', 'opera', 'statue', 'statue', 'hurricane', 'parade', 'horse', 'restaurant'];
const SMALL = [['sandwich', 1200], ['coffee', 450], ['stamp', 80], ['bag', 10], ['thought', 1]];
async function change(page, press) { // exact change, by hand
  for (let n = 0; n < 90 && !(await over(page)); n++) {
    const c = await cents(page); if (c >= 10000) { await page.waitForTimeout(120); n--; if (await page.evaluate(() => /^Week (\d+)/.exec(document.getElementById('status').textContent)?.[1] > 900)) throw new Error('never ran out'); continue; }
    const it = SMALL.find(([, p]) => p <= c); if (it) await press(it[0]);
  }
  if (!(await over(page))) throw new Error('not at zero');
}
export async function pointer(page, shot) {
  await quick(page); const press = async (id) => { const b = page.locator(`.buy[data-id=${id}]`); if (await b.getAttribute('aria-disabled') === 'false') await b.click({ timeout: 1500 }).catch(() => {}); }; // money may run out first
  await page.click('.buy[data-id=stadium]'); await page.waitForTimeout(300); await shot('rich'); await page.click('.sell[data-id=stadium]');
  for (const id of BIG) { await press(id); if (id === 'yacht') await shot('burning'); }
  await page.selectOption('.ledger select', '0'); await page.waitForTimeout(700); await shot('change'); await change(page, press);
}
export async function keyboard(page, shot) {
  await quick(page); const press = async (id) => { await page.focus(`.buy[data-id=${id}]`); await page.keyboard.press('Enter'); };
  await page.focus('.buy[data-id=lawsuit]'); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowRight');
  if (await page.evaluate(() => document.activeElement.className) !== 'sell') throw new Error('arrow keys lost the product'); await page.keyboard.press('Enter');
  for (const id of BIG.filter((x) => x !== 'film')) await press(id); await shot('mid'); await change(page, press);
}
