// Plays every live game to its result with a pointer and a keyboard, and checks layout at five widths.
// Usage: npm run e2e, or ONLY=<slug> npm run e2e for one game in dist-<slug>. Each game supplies test/play/<slug>.mjs exporting pointer(page) and keyboard(page).
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { availableParallelism, loadavg } from 'node:os';
import { serve } from './serve.mjs';
import { LIVE, GAMES } from '../src/shared/games.js';
const only = process.env.ONLY, site = await serve(0, only ? `dist-${only}` : 'dist'), origin = new URL(site.url).origin;
const browser = await chromium.launch({ channel: 'chrome' });
mkdirSync('shots', { recursive: true });
let bad = 0; const fail = (m) => { bad++; console.log('FAIL', m); };
async function open(path, w, h, touch = false) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
  // The page always thinks it is the tested day; time still runs.
  await c.addInitScript((shift) => { const D = Date; globalThis.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + shift); } static now() { return D.now() + shift; } }; }, new Date(2026, 11, 24, 12).getTime() - Date.now());
  const p = await c.newPage(); p.setDefaultTimeout(15000);
  p.on('console', (m) => m.type() === 'error' && fail(`${path} ${w}: ${m.text()}`));
  p.on('pageerror', (e) => fail(`${path} ${w}: ${e.message}`));
  p.on('request', (r) => !/^(data|blob):/.test(r.url()) && !r.url().startsWith(origin) && fail(`outside request ${r.url()}`));
  p.on('response', (r) => r.status() >= 400 && fail(`${r.status()} ${r.url()}`));
  await p.goto(site.url + path); await p.waitForTimeout(400);
  return p;
}
async function layout(p, name) {
  const r = await p.evaluate(() => {
    const box = (e) => e.getBoundingClientRect(), play = document.querySelector('.play');
    const ads = [...document.querySelectorAll('[data-ad]')].filter((e) => e.offsetWidth);
    const small = [...document.querySelectorAll('button,a')].filter((e) => e.offsetWidth && (box(e).height < 43.5 || box(e).width < 43.5) && !e.closest('p')).map((e) => e.textContent);
    // On tablets and laptops every control must be visible without scrolling.
    const low = innerWidth >= 1000 ? [...document.querySelectorAll('#controls button')].filter((e) => e.offsetWidth && box(e).bottom > innerHeight).map((e) => e.textContent) : [];
    let gap = null;
    if (play) { const b = box(play); gap = ads.map((a) => { const q = box(a); return Math.max(b.left - q.right, q.left - b.right, b.top - q.bottom, q.top - b.bottom); }); }
    return { over: document.documentElement.scrollWidth - innerWidth, small, low, gap, ads: ads.length };
  });
  if (r.over > 0) fail(`${name}: scrolls sideways by ${r.over}px`);
  if (r.small.length) fail(`${name}: small targets ${r.small}`);
  if (r.low.length) fail(`${name}: controls below the screen ${r.low}`);
  if (r.gap?.some((g) => g < 149.5)) fail(`${name}: ad too close to play ${r.gap}`);
  return r;
}
const sizes = [[320, 640], [390, 844], [844, 390], [768, 1024], [1024, 768], [1440, 760], [1440, 900], [1920, 1080]];
// Independent pages run side by side; heavy load makes screenshots time out, so leave half the cores free.
const jobs = [];
const plays = []; // mostly waiting, so more of them can overlap; longest first
const pool = (list, n) => Promise.all(Array.from({ length: n }, async () => { while (list.length) await list.shift()().catch((e) => fail(e.message.split('\n')[0])); }));
const LONG = ['chute-sleuth', 'petal-tantrum', 'fold-forecast', 'abyss-drop', 'mogul-meltdown', 'teeter-shelf'];
try {
  if (!only) for (const [w, h] of sizes) jobs.push(async () => { const p = await open('index.html', w, h, w < 900 && h !== 1024 || w === 768); await layout(p, `home ${w}`);
    const sides = await p.evaluate(() => { const c = document.querySelector('.cabinet').getBoundingClientRect(); return [...document.querySelectorAll('.home>[data-ad=side]')].filter((e) => e.offsetWidth).map((e) => { const q = e.getBoundingClientRect(); return q.top < innerHeight && q.left >= 0 && q.right <= innerWidth && Math.max(c.left - q.right, q.left - c.right) >= 30; }); });
    if (w >= 1180 ? sides.length !== 2 || sides.includes(false) : sides.length) fail(`home ${w}: side ads ${sides}`); await p.waitForTimeout(500); await p.screenshot({ path: `shots/home-${w}.png` }); await p.context().close(); });
  if (!only) for (const page of ['privacy.html', '404.html']) jobs.push(async () => { const p = await open(page, 320, 640, true); await layout(p, page); await p.context().close(); });
  for (const g of only ? GAMES.filter((x) => x.slug === only) : LIVE) {
    const path = `games/${g.slug}/index.html?day=2026-12-24`, play = await import(`../test/play/${g.slug}.mjs`);
    for (const [w, h] of sizes) jobs.push(async () => {
      const p = await open(path, w, h, w < 800); await p.click('#how form button').catch(() => { throw new Error(`${g.slug} ${w}: how-to did not close`); }); await p.waitForTimeout(200);
      const r = await layout(p, `${g.slug} ${w}`); await p.screenshot({ path: `shots/${g.slug}-${w}${h === 760 ? '-short' : ''}.png` });
      const seen = await p.evaluate(() => [...document.querySelectorAll('[data-ad]')].filter((e) => e.offsetWidth && e.getBoundingClientRect().top < innerHeight).length);
      if ((w < 600 || h < 500) && seen) fail(`${g.slug} ${w}: ad on the first phone screen`);
      if (!r.ads) fail(`${g.slug} ${w}: no ad slot`);
      await p.context().close();
    });
    for (const mode of ['pointer', 'keyboard']) plays[LONG.includes(g.slug) ? 'unshift' : 'push'](async () => {
      const p = await open(path, mode === 'pointer' ? 390 : 1440, 844, mode === 'pointer'); await p.click('#how form button');
      // The opening task, ignoring numbers that vary per run, must come back on replay.
      const task = async () => { const s = await p.textContent('#status'); return / of /.test(s) ? s.split(':')[0] : s.split(/[.:]/)[0].replace(/\d+/g, '#'); };
      const first = await task();
      try {
        await play[mode](p, async (n) => p.screenshot({ path: `shots/${g.slug}-${mode}-${n}.png` }));
        await p.waitForSelector('#result[open]', { timeout: 15000 });
        await p.screenshot({ path: `shots/${g.slug}-${mode}-result.png` });
        console.log(`ok ${g.slug} ${mode}: ${await p.textContent('#r-title')}`);
        if (mode === 'keyboard') await p.keyboard.press('Escape'); else await p.click('#r-again'); await p.waitForTimeout(300);
        if (await p.isVisible('#result')) fail(`${g.slug} ${mode}: replay did not restart`);
        if (await task() !== first) fail(`${g.slug} ${mode}: replay shows "${await task()}", expected "${first}"`);
        if (await p.evaluate(() => document.activeElement === document.body)) fail(`${g.slug} ${mode}: focus lost on replay`);
        await layout(p, `${g.slug} after result`);
      } catch (e) { fail(`${g.slug} ${mode}: ${e.message.split('\n')[0]}`); await p.screenshot({ path: `shots/${g.slug}-${mode}-stuck.png` }); }
      await p.context().close();
    });
  }
  const cores = Math.max(2, availableParallelism() - loadavg()[0] / 2); // back off when the machine is busy
  await Promise.all([pool(plays, Math.max(2, Math.min(6, cores >> 1))), pool(jobs, Math.max(2, Math.min(4, cores >> 1)))]);
} finally { await browser.close(); site.close(); }
console.log(bad ? `${bad} problem(s)` : 'all browser checks passed'); process.exit(bad ? 1 : 0);
