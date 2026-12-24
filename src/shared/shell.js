// Everything a game page shares: header actions, how-to, canvas, results, streaks and sharing.
import './compat.js';
import { GAMES } from './games.js';
import { dayKey, previousDay } from './rng.js';
import { isMuted, setMuted, chime, unlockOnGesture } from './audio.js';
import { mountAds } from './ads.js';

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

// Pure: what the saved record becomes after finishing a game.
export function nextRecord(prev, day, score, daily, lowerIsBetter = false) {
  const num = (v, or) => (Number.isFinite(v) ? v : or); // saved data may be damaged
  const p = { best: num(prev?.best, null), streak: num(prev?.streak, 0), day: typeof prev?.day === 'string' ? prev.day : null, first: num(prev?.first, score) };
  const best = p.best === null ? score : lowerIsBetter ? Math.min(p.best, score) : Math.max(p.best, score);
  if (daily && p.day >= day) return { ...p, best };
  const streak = !daily ? 0 : p.day === previousDay(day) ? p.streak + 1 : 1;
  return { best, streak, day, first: score };
}

export function mount({ slug, how }) {
  const game = GAMES.find((g) => g.slug === slug);
  const today = () => dayKey(new Date());
  const asked = new URLSearchParams(location.search).get('day')?.match(/^\d{4}-\d\d-\d\d$/)?.[0], day = asked || today();
  const stale = () => game.daily && !asked && day !== today(); // the page was left open past midnight
  const $ = (id) => document.getElementById(id);
  const status = $('status'), live = $('live'), dialog = $('result'), howDialog = $('how');
  $('how-list').replaceChildren(...how.map((t) => el('li', { textContent: t })));
  $('how-open').onclick = () => howDialog.showModal();
  if (!read(`df:seen:${slug}`)) { howDialog.showModal(); write(`df:seen:${slug}`, 1); }
  const snd = $('sound');
  const paint = () => { snd.textContent = isMuted() ? 'Sound off' : 'Sound on'; snd.setAttribute('aria-pressed', String(!isMuted())); };
  snd.onclick = () => { setMuted(!isMuted()); paint(); }; paint();
  mountAds(); unlockOnGesture();
  // A held Enter must not press one button after another.
  document.addEventListener('keydown', (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('button,a')) e.preventDefault(); }, true);
  let playing = false;
  for (const id of ['stage', 'controls']) for (const t of ['pointerdown', 'keydown']) $(id).addEventListener(t, () => { playing = true; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !playing && stale()) location.reload(); });

  const real = !asked || asked === today(); // a real game, not a practice day
  const runKey = `df:run:${slug}`, first = () => real && read(`df:rec:${slug}`)?.day !== day;
  const api = {
    // Daily games: call keep(data) after every committed answer and start from kept(), so a reload cannot replay a puzzle whose answer was shown.
    kept: () => { const r = read(runKey); return game.daily && first() && r?.day === day ? r.data : null; },
    keep: (data) => { if (game.daily && first()) write(runKey, { day, data }); },
    day, seed: `${slug}:${day}`, stage: $('stage'), controls: $('controls'),
    status: (t) => { status.textContent = t; },
    announce: (t) => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = t; }); },
    // `detail` is a DOM node or text; `share` must not give the answer away.
    finish({ score, headline, detail = '', share, onReplay, lowerIsBetter = false, format = String, save = true }) {
      const keep = save && (!game.daily || real);
      const rec = nextRecord(read(`df:rec:${slug}`), day, score, game.daily, lowerIsBetter);
      if (keep) write(`df:rec:${slug}`, rec);
      $('r-title').textContent = headline;
      $('r-detail').replaceChildren(detail);
      $('r-stats').textContent = !keep ? 'Practice game: not saved' : game.daily
        ? `First score today ${format(rec.first)} · Best ${format(rec.best)} · Streak ${rec.streak}`
        : `Best ${format(rec.best)}`;
      const url = location.origin + location.pathname;
      const text = `${game.name}${game.daily ? ' ' + day : ''}\n${share}\n${url}`;
      const box = $('r-share-text'); box.hidden = true; box.value = text;
      const btn = $('r-share'); btn.textContent = 'Share result';
      btn.onclick = async () => {
        if (navigator.share && matchMedia('(pointer: coarse)').matches) {
          try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; }
        }
        try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
        catch { box.hidden = false; box.focus(); box.select(); }
      };
      $('r-again').onclick = () => dialog.close();
      dialog.onclose = () => { // also reached with Escape or the Android back button
        if (stale()) { location.reload(); return; }
        document.body.classList.remove('done'); onReplay();
        const at = document.activeElement;
        if (!at || at === document.body || !at.offsetParent) ([...api.controls.querySelectorAll('button:enabled')].find((b) => b.offsetParent) || api.stage.querySelector('.board'))?.focus({ preventScroll: true });
      };
      document.body.classList.add('done'); playing = false;
      chime(true); dialog.showModal(); btn.focus({ preventScroll: true });
    },
  };
  return api;
}

// A canvas with fixed logical size; CSS scales it, so game code never deals with pixels.
export function board(stage, w, h, label) {
  const c = el('canvas', { className: 'board', tabIndex: 0 });
  c.setAttribute('role', 'application'); c.setAttribute('aria-label', label);
  c.style.aspectRatio = `${w} / ${h}`;
  stage.replaceChildren(c);
  const ctx = c.getContext('2d');
  const api = { canvas: c, ctx, w, h, onresize: null };
  const fit = () => {
    const s = Math.min(window.devicePixelRatio || 1, 2) * (c.clientWidth || w) / w;
    c.width = Math.round(w * s); c.height = Math.round(h * s);
    ctx.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
    api.onresize?.();
  };
  new ResizeObserver(fit).observe(c); fit();
  api.point = (e) => { const b = c.getBoundingClientRect(); return { x: (e.clientX - b.left) * w / b.width, y: (e.clientY - b.top) * h / b.height }; };
  return api;
}

// Runs step(dt, t) in seconds until it returns false. Hidden tabs and the how-to dialog do not advance time.
export function animate(step) {
  let last = null, t = 0, on = true;
  const f = (now) => {
    if (!on) return;
    if (document.getElementById('how').open) { last = null; requestAnimationFrame(f); return; }
    const dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now; t += dt;
    if (step(dt, t) === false) on = false; else requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  return () => { on = false; };
}
