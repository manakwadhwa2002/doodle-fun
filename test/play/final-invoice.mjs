import { makeInvoice, readAge, dispute, total, verdict, DISPUTES } from '../../src/games/final-invoice/logic.js';
import { CLAIMS } from '../../src/games/final-invoice/items.js';
const today = { y: 2026, m: 12, d: 24 }, num = (n) => Math.abs(n).toLocaleString('en');
const gain = { credit: 5, cancel: 1, cut: 0.5, none: 0, raise: -0.5 };
// The best line and argument that do not contradict anything said so far.
const best = (s) => s.lines.filter((l) => !l.ruling && !l.gift).flatMap((l) => l.say.map((a, k) => ({ id: l.id, k, g: gain[a[2]] * l.amount, ok: !a[1] || s.record[CLAIMS[a[1]][1]] === undefined }))).filter((x) => x.ok).sort((p, q) => q.g - p.g)[0];
async function bill(page, birth, answers) {
  await page.waitForFunction(() => document.querySelector('.sum') && !document.querySelector('.foot button').disabled, null, { timeout: 15000 });
  const s = makeInvoice(await page.getAttribute('.board', 'data-seed'), readAge(birth, today), answers, today);
  if (await page.locator('.line').count() !== s.lines.length) throw new Error('wrong number of lines'); if (!(await page.textContent('.foot')).includes(num(s.opening))) throw new Error('wrong opening balance'); return s;
}
async function hidden(page, bits) { // the birth date must not leave the page
  const kept = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, location.href, document.cookie, document.querySelector('#r-share-text').value]).replace(/"df:[^"]*day[^"]*"/g, '')); for (const b of bits) if (kept.includes(b)) throw new Error(`birth date found outside the form: ${b}`);
}
export async function pointer(page, shot) {
  await page.fill('.born input', '2031'); await page.click('.print-it'); if (!(await page.textContent('.err')).includes('not been born')) throw new Error('a future year was accepted');
  await page.fill('.born input', '1984'); await page.selectOption('.born label:nth-child(2) select', '30'); await page.selectOption('.born label:nth-child(3) select', '2'); await page.click('.print-it'); if (!(await page.textContent('.err')).includes('did not happen')) throw new Error('30 February was accepted');
  await page.selectOption('.born label:nth-child(2) select', '29'); await page.click('.pick button:has-text("Repeatedly")'); await shot('form'); await page.click('.print-it'); await page.waitForTimeout(900); await shot('printing');
  let s = await bill(page, { y: 1984, m: 2, d: 29 }, { sleep: 7, cups: 2, snooze: 4 }); await page.waitForTimeout(700); await shot('invoice');
  for (let i = 0; i < DISPUTES; i++) {
    const b = best(s), l = s.lines.find((x) => x.id === b.id); await page.click(`.line[data-id="${b.id}"]`); await page.waitForTimeout(300); if (i < 2) await shot(`hear${i}`);
    if (i === 0) { await page.click('text=Back, no charge'); await page.waitForTimeout(280); if (!(await page.textContent('#status')).includes('6')) throw new Error('looking cost a dispute'); await page.click(`.line[data-id="${b.id}"]`); await page.waitForTimeout(300); }
    await page.click(`.arg >> nth=${b.k}`); const r = dispute(s, b.id, b.k); s = r.state; if (!(await page.textContent('.talk')).includes(r.result.reply)) throw new Error(`wrong reply for ${l.id}`);
    if (!(await page.textContent('.foot')).includes(num(total(s).balance))) throw new Error('wrong balance'); await page.waitForTimeout(500); if (i < 2) await shot(`ruling${i}`); await page.click('text=Back to the invoice'); await page.waitForTimeout(280);
  }
  await shot('after'); await page.click('.foot button'); await page.waitForSelector('#result[open]'); if (await page.textContent('#r-title') !== verdict(s).title) throw new Error('wrong verdict'); await hidden(page, ['1984', '02-29']);
}
export async function keyboard(page, shot) {
  // A child gets the gentle version first: five lines and nothing to pay.
  await page.focus('.born input'); await page.keyboard.type('2015'); await page.keyboard.press('Enter'); await bill(page, { y: 2015, m: null, d: null }, { sleep: 7, cups: 2, snooze: 1 }); await shot('young');
  await page.focus('.foot button'); await page.keyboard.press('Enter'); if (await page.isVisible('#result')) throw new Error('settled on one press'); await page.keyboard.press('Enter'); await page.waitForSelector('#result[open]'); if (await page.textContent('#r-title') !== 'Nothing to pay') throw new Error('a child was billed'); if (await page.evaluate(() => localStorage.getItem('df:rec:final-invoice'))) throw new Error('a child’s game was saved');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.fill('.born input', ''); await page.focus('.born input'); await page.keyboard.type('1971'); await page.keyboard.press('Enter'); let s = await bill(page, { y: 1971, m: null, d: null }, { sleep: 7, cups: 2, snooze: 1 });
  await page.waitForTimeout(700); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.waitForTimeout(300); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  for (let i = 0; i < DISPUTES; i++) {
    const id = s.lines.find((l) => !l.ruling && !l.gift).id, n = await page.evaluate((q) => [...document.querySelectorAll('.inner button')].findIndex((b) => b.dataset.id === q), id);
    for (let k = 0; k < 40; k++) { const here = await page.evaluate(() => [...document.querySelectorAll('.inner button')].indexOf(document.activeElement)); if (here === n) break; await page.keyboard.press(here < n ? 'ArrowDown' : 'ArrowUp'); }
    await page.keyboard.press('Enter'); await page.waitForTimeout(300); if (i === 1) await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); s = dispute(s, id, i === 1 ? 1 : 0).state; await page.waitForSelector('.stamp.new'); if (i === 2) { await page.waitForTimeout(400); await shot('ruling'); } await page.waitForTimeout(450); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  }
  if (!(await page.textContent('.foot')).includes(num(total(s).balance))) throw new Error('wrong balance'); await page.keyboard.press('Enter'); await page.waitForSelector('#result[open]'); await hidden(page, ['1971']);
}
