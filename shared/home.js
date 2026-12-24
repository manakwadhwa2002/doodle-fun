import { LIVE } from './games.js';
import { mountAds } from './ads.js';
mountAds();
const io = new IntersectionObserver((es) => es.forEach(async (e) => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  const c = e.target, { thumb } = await import(`../games/${c.dataset.slug}/thumb.js`);
  c.width = 560; c.height = 420; thumb(c.getContext('2d'), 560, 420);
}), { rootMargin: '300px' });
document.querySelectorAll('canvas[data-slug]').forEach((c) => io.observe(c));
export { LIVE };
