import { HOURS, TOTAL, fee } from '../../src/games/login-purgatory/logic.js';
// Builds a password that meets every rule for any state of the office.
export function solve(e) {
  const word = (list) => list.find((w) => !w.includes(e.banned));
  const mid = `${e.serving}${fee(e.serving)}`; let best = null;
  for (let a = 1; a < 10; a++) {
    const b = e.sum - a; if (b < 1 || b > 9) continue;
    const d = [...`${a}${mid}${b}`].map(Number), odd = d.filter((x) => x % 2).length, gap = d.length - 2 * odd; // more even: add ones
    const pad = (gap > 0 ? '1' : '2').repeat(Math.abs(gap)); if (!best || pad.length < best.pad.length) best = { a, b, pad };
  }
  const low = Math.min(...[...`${best.a}${mid}${best.pad}${best.b}`].map(Number)), praise = word(['tidy', 'wise']);
  const parts = [`friday${best.a}`, 'sorry', word(['debt', 'regret']), praise, praise, HOURS[e.hour - 1], 'deined', `${mid}${best.pad}${best.b}`];
  let left = low; const up = parts.map((w) => w.replace(/^[a-z]/, (c) => (left > 0 && left-- ? c.toUpperCase() : c)));
  if (left) up[0] = up[0].replace(/d/, () => { left--; return 'D'; }); if (left) up[1] = up[1].replace(/y$/, () => { left--; return 'Y'; });
  let s = up.map((w, i) => (i && i <= e.leaves ? '-' : '') + w).join('');
  while ((s.length + 1) % e.row) s += 'o';
  const n = s.length + 1; // the mark goes between two words
  for (let i = 0; i < n; i++) if (i >= n / 3 && i < n * 2 / 3 && /(sorry|debt|regret|tidy|wise)$/i.test(s.slice(0, i))) return `${s.slice(0, i)}?${s.slice(i)}`;
  throw new Error(`no place for the question mark: ${s}`);
}
const env = async (page) => JSON.parse(await page.getAttribute('.board', 'data-env'));
const count = (page) => page.locator('#rules li').count(), broken = (page) => page.locator('#rules .no').count();
async function climb(page, shot, put, stops) {
  let last = ''; for (let k = 0; k < 500; k++) {
    const n = await count(page), e = await env(page), want = solve(e);
    if (stops[n]) { const f = stops[n]; delete stops[n]; await f(); await shot(`rule${n}`); }
    const now = await page.inputValue('#entry');
    if (n === TOTAL && now === want) return;
    if (now !== want && (want !== last || await broken(page))) { await put(want); last = want; }
    await page.waitForTimeout(120);
  }
  throw new Error(`stopped at rule ${await count(page)}`);
}
export async function pointer(page, shot) {
  await page.tap('#entry'); await page.waitForTimeout(450); await shot('focus');
  const near = await page.evaluate(() => { const a = document.querySelector('#entry').getBoundingClientRect(), b = document.querySelector('#now').getBoundingClientRect(); return { top: a.top, end: b.bottom, size: parseFloat(getComputedStyle(document.querySelector('#entry')).fontSize) }; });
  if (near.top < 0 || near.end - near.top > 230 || near.size < 16) throw new Error(`field and rule apart ${JSON.stringify(near)}`);
  await climb(page, shot, (v) => page.fill('#entry', v), {
    3: async () => { await page.fill('#entry', 'a1'); await page.waitForTimeout(900); if (await count(page) !== 3) throw new Error('moved on with a broken rule'); },
    17: async () => { const was = (await env(page)).leaves; await page.tap('.acts button:has-text("Empty bucket")'); if ((await env(page)).leaves === was) throw new Error('bucket did not water the plant'); if (!await page.evaluate(() => document.activeElement.id === 'entry')) throw new Error('the button closed the keyboard'); },
    21: async () => { // the space left above an open phone keyboard, upright and sideways
      for (const [w, h] of [[390, 430], [320, 300], [844, 190]]) {
        await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(500);
        const r = await page.evaluate(() => [document.querySelector('#entry').getBoundingClientRect().top, document.querySelector('#now').getBoundingClientRect().bottom]); await shot(`keys${w}`);
        if (r[0] < 0 || r[1] > h) throw new Error(`field and rule not both visible at ${w}x${h}: ${r}`);
      }
      await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(200);
    },
  });
  await page.waitForTimeout(3000); await shot('wait');
  await page.waitForSelector('#result[open]', { timeout: 15000 }); if (!/accepted/.test(await page.textContent('#r-title'))) throw new Error('not accepted');
  if (await page.evaluate(() => /sorry|deined/i.test(JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + document.querySelector('#r-share-text').value))) throw new Error('typed text was stored');
}
export async function keyboard(page, shot) {
  await page.waitForFunction(() => document.activeElement.id === 'entry', null, { timeout: 5000 }).catch(() => { throw new Error('field not focused'); });
  await page.keyboard.type('wrong'); await page.keyboard.type('horse');
  await climb(page, shot, async (v) => { await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(v); }, {
    14: async () => { await page.keyboard.press('End'); await page.keyboard.type('--AB'); await page.waitForTimeout(150); if (await broken(page) < 2) throw new Error('broken rules not listed'); },
    18: async () => { const was = (await env(page)).leaves; await page.keyboard.press('Enter'); if ((await env(page)).leaves === was) throw new Error('Enter did not empty the bucket'); },
    20: async () => { await page.keyboard.press('End'); await page.keyboard.type('!!!MM'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); if (!await page.locator('#rules .off').count()) throw new Error('waiver did not work'); await page.focus('#entry'); },
  });
  await page.focus('.acts button:last-child'); await page.keyboard.press('Enter'); if (await page.isVisible('#result')) throw new Error('gave up on one press'); await page.keyboard.press('Enter');
}
