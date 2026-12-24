import { TOTAL, SKIP } from '../../src/games/bot-suspect/logic.js';
const title = (page) => page.textContent('.sheet h2'), opt = (page, i) => page.locator('.sheet .body button').nth(i);
async function next(page, i) {
  await page.waitForFunction((k) => document.querySelector('.sheet h2').textContent.startsWith(`Test ${k}:`), i + 1, { timeout: 5000 });
  await page.waitForTimeout(400); await page.click('.foot button');
}
// The last button must fit a phone held sideways, once scrolled to the sheet.
async function sideways(page, shot, name) {
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(250);
  const tall = await page.evaluate(() => document.querySelector('.sheet').getBoundingClientRect().height); await shot(`side-${name}`);
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(250); if (tall > 390) throw new Error(`${name} is ${tall}px tall sideways`);
}
// Plays every test for real with the pointer.
export async function pointer(page, shot) {
  const tap = (sel) => page.tap(sel), press = async (sel, ms) => { const b = await page.locator(sel).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); if (ms) await page.waitForTimeout(ms); };
  const scrawl = async (wob) => { await page.locator('.pad').scrollIntoViewIfNeeded(); const b = await page.locator('.pad').boundingBox(); for (let i = 0; i <= 24; i++) { const x = b.x + 30 + i * 11, y = b.y + b.height * (0.5 + 0.28 * Math.sin(i * (0.9 + wob))); if (i) await page.mouse.move(x, y); else { await page.mouse.move(x, y); await page.mouse.down(); } } await page.mouse.up(); };
  const steps = [
    async () => opt(page, 0).tap(),
    async () => { for (let i = 0; i < 6; i++) await opt(page, i).tap(); await shot('tone'); await tap('.foot button:last-child'); },
    async () => { await opt(page, 0).tap(); await shot('meeting'); await opt(page, 1).tap(); },
    async () => { for (let i = 0; i < 9; i += 2) await opt(page, i).tap(); await shot('weekend'); await sideways(page, shot, 'weekend'); await tap('.foot button:last-child'); },
    async () => { await press('.big', 4600); await shot('silence'); await page.mouse.up(); },
    async () => { await shot('terms'); await tap('.two button:first-child'); },
    async () => { await scrawl(0); await shot('sign'); await tap('.foot button:last-child'); if (!/again/.test(await title(page))) throw new Error('no second signature'); await scrawl(0.02); await tap('.foot button:last-child'); },
    async () => { await page.fill('.dial input', '21'); await tap('.foot button:last-child'); await page.waitForSelector('text=/Somebody has made it/', { timeout: 5000 }); await shot('heat'); await tap('text=Leave it like that'); },
    async () => { await shot('door'); await tap('.foot button:last-child'); await shot('room'); await sideways(page, shot, 'room'); await tap('text=I have no idea'); },
    async () => { await shot('reflex'); for (let i = 0; i < 3; i++) { await tap('text=You too!'); await page.waitForTimeout(300); } },
    async () => { await tap('.big'); await page.waitForTimeout(5000); await shot('oven'); await tap('.big'); },
    async () => { await shot('cables'); await tap('text=Keep them all'); },
    async () => { await shot('cancel'); for (let i = 0; i < 3; i++) { await opt(page, 0).tap(); await page.waitForTimeout(350); } },
    async () => { await opt(page, 0).tap(); await shot('turn'); await tap('text=Tick it for the machine'); },
  ];
  for (let i = 0; i < TOTAL; i++) { const end = await page.evaluate(() => document.querySelector('.foot').getBoundingClientRect().bottom + scrollY); if (end > 844) throw new Error(`test ${i + 1} ends at ${end}`); await steps[i](); if (i === 3) { await page.waitForTimeout(300); await shot('mark'); } if (i + 1 === TOTAL) await page.waitForTimeout(500); await next(page, i); }
  if (!/%/.test(await page.textContent('#r-title'))) throw new Error('no score');
}
// Keyboard only: number keys, holding Space, and the skip route.
export async function keyboard(page, shot) {
  const key = (k) => page.keyboard.press(k), by = async (sel) => { await page.focus(sel); await key('Enter'); };
  const steps = { 0: () => key('1'), 1: async () => { await key('1'); await key('2'); await by('.foot button:last-child'); }, 2: async () => { await key('2'); await key('3'); }, 3: async () => { await key('4'); await by('.foot button:last-child'); },
    4: async () => { await page.focus('.big'); await page.keyboard.down('Space'); await page.waitForTimeout(1900); await page.keyboard.up('Space'); }, 6: () => by('text=Use an X instead'), 7: async () => { await page.focus('.dial input'); await key('ArrowRight'); await by('.foot button:last-child'); await page.waitForSelector('text=/Somebody has made it/'); await by('text=Leave it like that'); },
    10: async () => { await by('.big'); await page.waitForTimeout(1500); await by('.big'); } };
  for (let i = 0; i < TOTAL; i++) {
    if (steps[i]) await steps[i](); else { await by('.foot button:first-child'); if (!(await page.textContent('.mark')).startsWith(String(SKIP))) throw new Error('skip is not 50'); }
    if (i === 7) await shot('eight'); await page.waitForTimeout(400); if (!await page.evaluate(() => document.activeElement.matches('.foot button'))) throw new Error(`test ${i + 1}: Next is not focused`); await key('Enter'); if (i === 12) await shot('last');
  }
}
