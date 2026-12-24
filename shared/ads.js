// Ad slots. 'placeholder' shows labelled boxes, 'off' removes them, 'live' is reserved for a real network.
export const AD_MODE = 'placeholder';
export function mountAds(root = document) {
  root.querySelectorAll('[data-ad]').forEach((el) => {
    if (AD_MODE === 'off') { el.remove(); return; }
    if (el.tagName !== 'LI') { el.setAttribute('role', 'complementary'); el.setAttribute('aria-label', 'Advertisement'); }
    el.innerHTML = '<span>Advertisement</span>';
  });
}
