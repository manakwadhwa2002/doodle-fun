import { makeGame, describe, KINDS, COLOURS, TOTAL } from '../../src/games/petal-tantrum/logic.js';
const secret = async (page) => makeGame(await page.getAttribute('.board', 'data-seed')).witness;
const place = (page) => page.textContent('.where');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
// Clicks the hidden bouquet together, then follows the demands to the ending.
export async function pointer(page, shot) {
  const want = await secret(page), at = async (i, y = 0.4) => { const b = await page.locator('.board').boundingBox(); return [b.x + b.width * (66 + i * 104) / 720, b.y + b.height * y]; };
  const build = async (i) => {
    await page.mouse.click(...await at(i)); const s = want[i], now = await place(page);
    if (!s) { if (!now.endsWith('empty')) await page.click('.acts button:has-text("Remove")'); return; }
    await page.click(`.kinds button:has-text("${cap(s.kind)}")`); await page.click(`.cols button:has-text("${cap(s.colour)}")`);
    if (await page.isVisible(`.acts button:has-text("${s.tall ? 'Taller' : 'Shorter'}")`)) await page.click('.acts button:first-child');
  };
  for (let i = 0; i < 6; i++) { await build(i); if (i === 3) await shot('building'); }
  await page.click(`.kinds button:has-text("${KINDS.find((k) => k !== want[5]?.kind).replace(/^./, (c) => c.toUpperCase())}")`); if (!(await page.getAttribute('button:has-text("Ask florist")', 'aria-disabled') === 'true')) await page.click('button:has-text("Ask florist")');
  // Drag a stem away and back.
  const from = want[0] ? 0 : 5, to = from ? 4 : 1; for (const [a, b] of [[from, to], [to, from]]) { await page.mouse.move(...await at(a)); await page.mouse.down(); await page.mouse.move(...await at(b), { steps: 5 }); await page.mouse.up(); }
  for (let t = 0, seen = 0; t < 400; t++) {
    const text = await page.textContent('#status'), n = await page.locator('.florist li').count();
    if (text.includes('She is coming')) break;
    if (n > seen && (n === 9 || n === 13)) { await page.waitForTimeout(900); await shot(`demand${n}`); } seen = n;
    if (await page.locator('.florist li.no').count()) for (let i = 0; i < 6; i++) { await page.mouse.click(...await at(i)); if (await place(page) !== `Place ${i + 1}: ${want[i] ? describe(want[i]) : 'empty'}`) await build(i); }
    await page.waitForTimeout(150);
  }
  if (await page.locator('.florist li').count() !== TOTAL) throw new Error('did not reach the last demand');
  await page.waitForTimeout(2900); await shot('lunch');
}
export async function keyboard(page, shot) {
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); const want = await secret(page);
  for (let i = 0; i < 6; i++) {
    const s = want[i]; if (s) {
      await page.keyboard.press(String(KINDS.indexOf(s.kind) + 1));
      for (let k = 0; k < 4 && !(await place(page)).includes(s.colour); k++) await page.keyboard.press('c');
      if ((await place(page)).includes('tall') !== s.tall) await page.keyboard.press('h');
    }
    await page.keyboard.press('ArrowRight');
  }
  if (COLOURS.length !== 4) throw new Error('colours changed');
  await page.keyboard.press('Shift+ArrowRight'); await page.keyboard.press('Shift+ArrowLeft'); await page.waitForFunction(() => document.querySelectorAll('.florist li').length >= 4, null, { timeout: 9000 }); await shot('four');
  await page.focus('button:has-text("Hand it over")'); // A demand that arrives between the two presses rightly asks again, so press until it is over.
  for (let i = 0; i < 40; i++) {
    const asked = (await page.textContent('button:focus')).startsWith('Sure'); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
    if (await page.isVisible('#result')) { if (!asked) throw new Error('handed over on one press'); return; }
  }
  throw new Error('cannot hand it over');
}
