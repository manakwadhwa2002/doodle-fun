// Everything a game page shares: header actions, how-to, canvas, results, streaks and sharing.
import { GAMES } from './games.js';
import { dayKey, previousDay } from './rng.js';
import { isMuted, setMuted, chime } from './audio.js';
import { mountAds } from './ads.js';

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

// Pure: what the saved record becomes after finishing a game.
export function nextRecord(prev, day, score, daily, lowerIsBetter = false) {
  const p = prev || { best: null, streak: 0, day: null, first: null };
  const best = p.best === null ? score : lowerIsBetter ? Math.min(p.best, score) : Math.max(p.best, score);
  if (daily && p.day === day) return { ...p, best };
  const streak = !daily ? 0 : p.day === previousDay(day) ? p.streak + 1 : 1;
  return { best, streak, day, first: score };
}

export function mount({ slug, how }) {
  const game = GAMES.find((g) => g.slug === slug);
  const day = new URLSearchParams(location.search).get('day')?.match(/^\d{4}-\d\d-\d\d$/)?.[0] || dayKey(new Date());
  const $ = (id) => document.getElementById(id);
  const status = $('status'), live = $('live'), dialog = $('result'), howDialog = $('how');
  $('how-list').replaceChildren(...how.map((t) => el('li', { textContent: t })));
  $('how-open').onclick = () => howDialog.showModal();
  if (!read(`df:seen:${slug}`)) { howDialog.showModal(); write(`df:seen:${slug}`, 1); }
  const snd = $('sound');
  const paint = () => { snd.textContent = isMuted() ? 'Sound off' : 'Sound on'; snd.setAttribute('aria-pressed', String(!isMuted())); };
  snd.onclick = () => { setMuted(!isMuted()); paint(); }; paint();
  mountAds();

  const api = {
    day, seed: `${slug}:${day}`, stage: $('stage'), controls: $('controls'),
    status: (t) => { status.textContent = t; },
    announce: (t) => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = t; }); },
    // `detail` is a DOM node or text; `share` must not give the answer away.
    finish({ score, headline, detail = '', share, onReplay, lowerIsBetter = false, format = String }) {
      const rec = nextRecord(read(`df:rec:${slug}`), day, score, game.daily, lowerIsBetter);
      write(`df:rec:${slug}`, rec);
      $('r-title').textContent = headline;
      $('r-detail').replaceChildren(detail);
      $('r-stats').textContent = game.daily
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
      $('r-again').onclick = () => { dialog.close(); onReplay(); };
      document.body.classList.add('done');
      chime(true); dialog.showModal();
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

// Runs step(dt, t) in seconds until it returns false. Hidden tabs do not advance time.
export function animate(step) {
  let last = null, t = 0, on = true;
  const f = (now) => {
    if (!on) return;
    const dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now; t += dt;
    if (step(dt, t) === false) on = false; else requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  return () => { on = false; };
}
