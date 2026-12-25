// Plays fixed games (?seed=) with the answers worked out from the same data.
import { makeRun, judge, best, PEOPLE, THINGS, PAIRS, spanText } from '../../src/games/century-soup/logic.js';
async function open(page, seed) { const u = new URL(page.url()); u.searchParams.set('seed', seed); await page.goto(u.href); await page.waitForSelector('#yes'); await page.waitForTimeout(900); return makeRun(seed); }
async function fits(page, sel, h) { const b = await page.locator(sel).boundingBox(); if (b.y + b.height > h) throw new Error(`${sel} ends at ${Math.round(b.y + b.height)} on a ${h} high screen`); }
export async function pointer(page, shot) {
  const run = await open(page, 'e2e'); let sum = 0;
  for (const [n, q] of run.entries()) {
    if (q.kind === 'pair') { const a = n === 1 ? !q.yes : q.yes; if (n < 2 || n === 4) { await page.waitForTimeout(600); await shot(`pair${n}`); } await page.click(a ? '#yes' : '#no'); sum += judge(q, a).points; }
    else { const good = best(q.items).map((i) => i.id), a = n === 5 ? [...good, q.items.find((i) => !good.includes(i.id)).id] : good; for (const id of a) await page.click(`#guests [data-id=${id}]`); await shot(`party${n}`); await fits(page, '#serve', 844); await page.click('#serve'); sum += judge(q, a).points; }
    await page.waitForTimeout(n < 6 ? 1100 : 200); if (n < 6) await shot(`answer${n}`); const s = await page.evaluate(() => window.soup()); if (s.points !== sum) throw new Error(`round ${n + 1}: ${s.points} points, not ${sum}`);
    if (n === 2 || n === 5) for (const [w, h] of [[320, 640], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300); await shot(`answer${n}-${w}`); await page.setViewportSize({ width: 390, height: 844 }); }
    if (n === 7) { await page.setViewportSize({ width: 320, height: 640 }); const long = `Could ${[...PEOPLE].sort((x, y) => y.name.length - x.name.length)[0].name} have ${[...THINGS].sort((x, y) => y.ask.length - x.ask.length)[0].ask}?`, note = [...PEOPLE, ...THINGS].sort((x, y) => y.note.length - x.note.length)[0].note, tall = await page.evaluate(([t, u]) => { const c = document.querySelector('#card').cloneNode(true); c.children[0].textContent = t; c.children[1].textContent = u; document.querySelector('#card').after(c); const h = c.offsetHeight, y = document.querySelector('.board').getBoundingClientRect().bottom; c.remove(); return y + h; }, [long, note]); if (tall + 90 > 640) throw new Error(`the longest text pushes the buttons off a small phone: ${tall}`); await page.setViewportSize({ width: 390, height: 844 }); }
    if (n === 7) { await page.click('#next'); for (const [w, h] of [[320, 640], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300); await shot(`party-${w}`); if (w === 320) await fits(page, '#serve', h); } await page.setViewportSize({ width: 390, height: 844 }); } else await page.click('#next');
  }
  await page.waitForSelector('#result[open]'); if (!(await page.textContent('#r-title')).includes(String(sum))) throw new Error('wrong final score'); await shot('result');
  await page.evaluate(async () => { const u = (f) => new URL(f, location.href).href, { thumb } = await import(u('./thumb.js')), { medal } = await import(u('./art.js')), { ITEMS } = await import(u('./logic.js')), box = document.createElement('div'); box.id = 'look'; box.style.cssText = 'position:fixed;inset:0;z-index:9;background:#dcc'; const add = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.style.width = '390px'; f(c.getContext('2d')); box.append(c); }; add(560, 420, (c) => thumb(c, 560, 420)); const all = [...new Map(ITEMS.map((i) => [i.person + i.art, i])).values()]; add(840, 1000, (c) => all.forEach((i, n) => c.drawImage(medal(i), (n % 7) * 120, Math.floor(n / 7) * 120, 118, 118))); document.querySelector('#result').append(box); }); await shot('look'); await page.evaluate(() => document.querySelector('#look').remove());
}
export async function keyboard(page, shot) {
  const run = await open(page, 'keys'); if (new Set([...PEOPLE, ...THINGS].map(spanText)).size < 60 || !PAIRS.yes.length) throw new Error('data missing');
  for (const q of run) {
    if (q.kind === 'pair') await page.keyboard.press(q.yes ? 'ArrowLeft' : 'ArrowRight'); else { const good = best(q.items); await page.focus('#guests button'); for (const i of q.items) { if (good.includes(i)) await page.keyboard.press('Space'); await page.keyboard.press('Tab'); } await page.keyboard.press('Enter'); }
    await page.waitForSelector('#next'); if (!(await page.evaluate(() => document.activeElement.id === 'next'))) throw new Error('Next does not have the focus'); await page.keyboard.press('Enter');
  }
  await page.waitForSelector('#result[open]'); if (!(await page.textContent('#r-title')).includes('750')) throw new Error('a perfect game is not 750'); await shot('perfect');
}
