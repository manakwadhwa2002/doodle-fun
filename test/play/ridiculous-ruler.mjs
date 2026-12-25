// Plays a whole run. The seed on the board lets the script know the right answers.
import { makeRun, truth, judge, rank, log, ROUNDS } from '../../src/games/ridiculous-ruler/logic.js';
async function open(page, seed) { const u = new URL(page.url()); u.searchParams.set('seed', seed); await page.goto(u.href); await page.waitForSelector('#go'); await page.waitForTimeout(400); }
async function told(page, want, shot, name, skip) {
  if (shot) { await page.waitForTimeout(1500); await shot(`${name}-zoom1`); await page.waitForTimeout(1300); await shot(`${name}-zoom2`); }
  if (skip) await page.evaluate(() => { if (document.querySelector('#go').textContent.startsWith('Skip')) document.querySelector('#go').click(); }); await page.waitForSelector('#desk .say');
  if (!(await page.textContent('#desk .say b')).endsWith(`+${want}`)) throw new Error(`wrong points, wanted ${want}: ${await page.textContent('#desk .say b')}`); if (shot) await shot(`${name}-told`);
}
export async function pointer(page, shot) {
  await page.evaluate(() => document.querySelector('#go').click()); if (await page.isVisible('#desk .say')) throw new Error('measured without a guess'); await open(page, 'e2e'); const run = makeRun('e2e'); let sum = 0;
  for (const [i, q] of run.entries()) {
    let a; await shot(`d${i}`); if (q.kind === 'model') { a = i < 3 ? q.answer.id : q.options.find((o) => o !== q.answer).id; await page.click(`.four button[data-id="${a}"]`); }
    else if (q.kind === 'count') { const b = await page.locator('#desk input').boundingBox(), u = Math.min(0.98, (log(truth(q)) + (i ? 0.8 : 0)) / q.span); await page.mouse.move(b.x + 17, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + 17 + u * (b.width - 34), b.y + b.height / 2, { steps: 6 }); await page.mouse.up(); a = await page.evaluate(() => Number(document.querySelector('#desk input').value)) / 1000 * q.span; if (Math.abs(a / q.span - u) > 0.02) throw new Error('the slider did not follow the finger'); }
    else { const b = await page.locator('.board').boundingBox(), at = (u) => b.x + (92 + u * 536) / 720 * b.width; await page.mouse.move(at(0.5), b.y + b.height * 0.78); await page.mouse.down(); await page.mouse.move(at(Math.max(0, q.at - 0.1)), b.y + b.height * 0.78, { steps: 5 }); await page.mouse.up(); a = await page.evaluate(() => Number(document.querySelector('#desk input').value)) / 1000; if (Math.abs(a - q.at + 0.1) > 0.02) throw new Error('the board did not follow the finger'); }
    if (i < 3) await shot(`d${i}-guess`); await page.click('#go'); const p = judge(q, a).points; sum += p; await told(page, p, i < 3 || i === 7 ? shot : null, `d${i}`, i !== 7);
    if (i === 7 || i === 3) { await page.setViewportSize({ width: 320, height: 640 }); await page.waitForTimeout(300); await shot(`small${i}`); const g = await page.locator('#go').boundingBox(); if (g.y + g.height > 640) throw new Error(`button below the small screen: ${g.y + g.height}`); await page.setViewportSize({ width: 390, height: 844 }); } await page.click('#go'); await page.waitForTimeout(120);
  }
  await page.waitForSelector('#result[open]'); if (await page.textContent('#r-title') !== rank(sum)[1] || !(await page.textContent('#r-detail')).includes(`${sum} of 800`)) throw new Error('wrong total');
  if (await page.evaluate(() => localStorage.getItem('df:rec:ridiculous-ruler'))) throw new Error('a test run was saved');
  await page.evaluate(async () => { const m = await import(new URL('./thumb.js', location.href).href), c = document.createElement('canvas'); c.width = 560; c.height = 420; c.style.cssText = 'position:fixed;inset:0;z-index:9;width:390px'; m.thumb(c.getContext('2d'), 560, 420); document.querySelector('#result').append(c); }); await shot('thumb'); await page.evaluate(() => document.querySelector('#result > canvas').remove());
}
export async function keyboard(page, shot) {
  const run = makeRun(await page.getAttribute('.board', 'data-seed')); let sum = 0;
  for (let i = 0; i < ROUNDS; i++) {
    const q = run[i]; let a; if (q.kind === 'model') { a = q.options[1].id; await page.focus('.four button >> nth=0'); await page.keyboard.press('Tab'); await page.keyboard.press('Space'); await page.focus('#go'); await page.keyboard.press('Enter'); }
    else { await page.focus('#desk input'); if (q.kind === 'count') await page.keyboard.press('End'); for (let k = 0; k < 6; k++) await page.keyboard.press('PageDown'); await page.keyboard.press('ArrowLeft'); a = await page.evaluate(() => Number(document.querySelector('#desk input').value)) / 1000 * (q.kind === 'count' ? q.span : 1); await page.keyboard.press('Enter'); }
    await page.waitForTimeout(300); const p = judge(q, a).points; sum += p; if (i < 2) { await page.waitForTimeout(900); await shot(`k${i}`); } await page.keyboard.press('Enter'); await told(page, p); await page.waitForTimeout(60); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
  }
  await page.waitForSelector('#result[open]'); if (!(await page.textContent('#r-detail')).includes(`${sum} of 800`)) throw new Error('wrong total');
}
