// Ad slots. A slot shows a Google ad once its AdSense unit ID is filled in below and the page is on the
// public site. Otherwise, or if Google has no ad to show, it promotes another of our games.
import { LIVE } from './games.js';
export const ADS = {
  client: 'ca-pub-4423993827357111',
  // Numeric "data-ad-slot" IDs of two AdSense display units. AdMob IDs (ca-app-pub-...) do not work on web pages.
  slots: { banner: '', side: '' },
};
export const adsReady = Object.values(ADS.slots).some(Boolean);

let turn = Math.floor(Math.random() * LIVE.length);
async function promo(el) {
  const here = (g) => location.pathname.includes(`/${g.slug}/`), pool = LIVE.filter((g) => !here(g));
  if (!pool.length) return;
  const g = pool[turn++ % pool.length], link = document.createElement('a'), pic = document.createElement('canvas'), text = document.createElement('span');
  link.href = new URL(`../games/${g.slug}/index.html`, import.meta.url); link.className = 'promo';
  pic.width = 320; pic.height = 240; pic.setAttribute('aria-hidden', 'true');
  for (const [tag, t] of [['strong', g.name], ['span', g.tag], ['b', 'Play']]) text.append(Object.assign(document.createElement(tag), { textContent: t }));
  link.append(pic, text); el.replaceChildren(link); el.classList.add('own');
  // Drawn only when it comes near the screen, so it never slows a game's start.
  const io = new IntersectionObserver(async ([e]) => { if (!e.isIntersecting) return; io.disconnect(); (await import(`../games/${g.slug}/thumb.js`)).thumb(pic.getContext('2d'), 320, 240); }, { rootMargin: '150px' });
  io.observe(pic);
}
let loaded = false;
function google(el, slot) {
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle'; ins.style.cssText = `display:inline-block;width:${el.clientWidth}px;height:${el.clientHeight}px`;
  ins.dataset.adClient = ADS.client; ins.dataset.adSlot = slot;
  el.replaceChildren(ins); el.classList.add('google');
  const giveUp = () => { el.classList.remove('google'); promo(el); };
  new MutationObserver((_, o) => { if (ins.dataset.adStatus === 'unfilled') { o.disconnect(); giveUp(); } }).observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
  if (!loaded) {
    loaded = true;
    const s = Object.assign(document.createElement('script'), { async: true, crossOrigin: 'anonymous', src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS.client}` });
    s.onerror = () => document.querySelectorAll('.google').forEach((e) => { e.classList.remove('google'); promo(e); }); // blocked
    document.head.append(s);
  }
  (window.adsbygoogle = window.adsbygoogle || []).push({});
}
export function mountAds(root = document) {
  const live = location.hostname.endsWith('.github.io'); // never request real ads while testing
  root.querySelectorAll('[data-ad]').forEach((el) => {
    if (!el.offsetWidth) return; // hidden at this screen size
    const slot = ADS.slots[el.dataset.ad];
    if (el.tagName !== 'LI') { el.setAttribute('role', 'complementary'); el.setAttribute('aria-label', live && slot ? 'Advertisement' : 'More from Doodle Fun'); }
    if (live && slot) google(el, slot); else promo(el);
  });
}
