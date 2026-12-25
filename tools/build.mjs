// Copies src to dist and writes the HTML pages. All URLs are relative, so any sub-path works.
import { cpSync, rmSync, mkdirSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ADS, adsReady } from '../src/shared/ads.js';
import { LIVE as READY, GAMES } from '../src/shared/games.js';
// ONLY=<slug> also builds an unfinished game, into dist-<slug>, so several can be worked on at once.
const only = process.env.ONLY, out = only ? `dist-${only}` : 'dist';
const LIVE = only ? GAMES.filter((g) => g.slug === only) : READY;
rmSync(out, { recursive: true, force: true });
if (only && !LIVE.length) throw new Error(`unknown game ${only}`);
cpSync('src', out, { recursive: true });
for (const g of GAMES) if (!LIVE.includes(g) && !g.ready) rmSync(join(out, 'games', g.slug), { recursive: true, force: true });
const head = (title, desc, root) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${desc}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta name="google-adsense-account" content="${ADS.client}"><meta name="theme-color" content="#17363a"><link rel="icon" href="${root}favicon.svg"><link rel="stylesheet" href="${root}shared/style.css"></head>`;
const logo = (root) => `<a class="logo" href="${root}index.html">Doodle<b>Fun</b></a>`;
const foot = (root) => `<footer>Small games, made by hand. <a href="${root}privacy.html">Privacy</a></footer>`;
const site = 'Doodle Fun: small games worth five minutes';
const desc = 'Free little games for your phone or computer. New daily puzzles, no sign-up.';
writeFileSync(join(out, 'index.html'), `${head(site, desc, '')}<body><header class="bar">${logo('')}</header><main class="home"><aside data-ad="side"></aside><div class="shelf"><section class="hero"><h1>Small games worth five minutes</h1><p>Pick a game and play. Daily puzzles are the same for everyone and change at midnight.</p></section><div data-ad="banner" class="top"></div><ul class="cabinet">${LIVE.map((g, i) => `${i === 4 ? '<li data-ad="banner" class="mid"></li>' : ''}<li class="cubby"><a href="games/${g.slug}/index.html"><div class="pic"><canvas data-slug="${g.slug}" aria-hidden="true"></canvas></div><div class="plate"><strong>${g.name}</strong><span>${g.tag}</span>${g.daily ? '<em>New every day</em>' : ''}</div></a></li>`).join('')}</ul><div data-ad="banner" class="end"></div></div><aside data-ad="side"></aside></main>${foot('')}<script type="module" src="shared/home.js"></script></body></html>`);
for (const g of LIVE) {
  const r = '../../';
  writeFileSync(join(out, 'games', g.slug, 'index.html'), `${head(`${g.name} | Doodle Fun`, g.tag, r)}<body class="game"><header class="bar">${logo(r)}<div><button class="quiet" id="how-open">How to play</button> <button class="quiet" id="sound">Sound on</button></div></header><div class="layout"><aside data-ad="side"></aside><main class="play"><h1>${g.name}</h1><p id="status">${g.tag}</p><div id="stage"></div><div id="controls"></div><div id="live" class="sr" aria-live="polite"></div></main><aside data-ad="side"></aside></div><section class="more"><h2>More games</h2><ul>${READY.map((_, k) => READY[(READY.indexOf(g) + 1 + k) % READY.length]).filter((x) => x !== g).slice(0, 6).map((x) => `<li><a class="btn quiet" href="../${x.slug}/index.html">${x.name}</a></li>`).join('')}<li><a class="btn quiet" href="${r}index.html">All games</a></li></ul></section><div data-ad="banner" class="end"></div>${foot(r)}<dialog id="how" aria-labelledby="how-t"><h2 id="how-t">How to play</h2><ul id="how-list"></ul><form method="dialog" class="row"><button>Start playing</button></form></dialog><dialog id="result" aria-labelledby="r-title"><h2 id="r-title"></h2><div id="r-detail"></div><p id="r-stats"></p><textarea id="r-share-text" aria-label="Result to copy" readonly hidden></textarea><div class="row"><button id="r-share">Share result</button><button id="r-again" class="quiet">Play again</button><a class="btn quiet" href="${r}index.html">All games</a></div></dialog><script type="module" src="main.js"></script></body></html>`);
}
const page = (title, body, root = '') => `${head(`${title} | Doodle Fun`, title, root)}<body><header class="bar">${logo(root)}</header><main class="prose"><h1>${title}</h1>${body}</main>${foot(root)}</body></html>`;
const adsText = adsReady
  ? '<p>Ads are provided by Google AdSense. Google and its partners may use cookies or similar technology, and your IP address, to show and measure ads, including ads based on your visits to this and other sites. <a href="https://policies.google.com/technologies/partner-sites">How Google uses this information</a>. You can turn off personalised ads in <a href="https://adssettings.google.com">Google’s ad settings</a>. Where the law requires it, you are asked for consent first.</p><p>Some boxes promote our own games. They send nothing to anyone.</p>'
  : '<p>The boxes beside and below the games promote our other games. No ad company is contacted. If outside ads are added, this page will say so.</p>';
writeFileSync(join(out, 'privacy.html'), page('Privacy', `<p>Doodle Fun has no accounts or analytics.</p><p>Your scores, streaks and sound setting are saved in your own browser and never sent to us. Clearing this site’s data in your browser removes them.</p>${adsText}<p>The site is hosted on GitHub Pages. GitHub may log visitors’ IP addresses for security, as described in <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</a>.</p>`));
// 404 can be served from any depth, so it links to the project root.
writeFileSync(join(out, '404.html'), page('Nothing in this cubby', '<p>That page doesn’t exist. <a href="/doodle-fun/">See all the games</a>.</p>', '/doodle-fun/'));
writeFileSync(join(out, '.nojekyll'), '');
const size = (d) => readdirSync(d).reduce((s, f) => { const p = join(d, f), st = statSync(p); return s + (st.isDirectory() ? size(p) : st.size); }, 0);
for (const g of LIVE) {
  const kb = size(join(out, 'games', g.slug)) / 1024;
  console.log(`${g.slug}: ${kb.toFixed(1)} KB`);
  if (kb > 100) { console.error('over the 100 KB budget'); process.exitCode = 1; }
}
