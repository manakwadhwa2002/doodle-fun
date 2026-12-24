// Office life in numbers. No clock, no page: step(state, seconds, holding) moves everything.
import { rng } from '../../shared/rng.js';
export const TITLES = ['Intern', 'Coordinator', 'Team Lead', 'Manager', 'Director', 'Vice President', 'Chief Email Officer'];
export const HOLD = 5; // replies a second while holding; tapping faster than 8 a second gains nothing
// p: size of each reply, h: helpers in replies a second, m: incoming mail, v: kudos per email. All multiply, except h, which adds.
const U = (stage, id, name, cost, fx, note) => ({ stage, id, name, cost, p: 1, h: 0, m: 1, v: 1, ...fx, note });
export const UPGRADES = [
  U(0, 'coffee', 'Second coffee', 40, { p: 2, m: 1.3 }, 'You reply faster. People notice, and write more.'),
  U(0, 'flags', 'Red flags for all', 90, { v: 1.6, m: 1.4 }, 'Everything is urgent, so everything is worth more.'),
  U(0, 'template', 'Reply template', 180, { h: 2, m: 1.8 }, '“Per my last email”, sent by itself, all day.'),
  U(0, 'promo1', 'Promotion', 350, { v: 2, m: 1.7 }, 'Coordinator. The same job, with more people in it.'),
  U(1, 'screen', 'Second screen', 900, { p: 1.7, m: 1.5 }, 'Twice the screen. The emails have more room to breed.'),
  U(1, 'chat', 'Team chat', 1500, { v: 1.6, m: 1.7 }, 'To reduce email. It emails you about new chats.'),
  U(1, 'calendar', 'Shared calendar', 2500, { h: 2, m: 1.4 }, 'Everyone can see you are free. You are not free.'),
  U(1, 'promo2', 'Promotion', 4500, { v: 2, m: 1.5 }, 'Team Lead. There is no team yet. There are emails.'),
  U(2, 'phone', 'Work phone', 7000, { p: 1.7, m: 1.5 }, 'Now you can be at work in the bath.'),
  U(2, 'dash', 'Live dashboard', 12000, { v: 1.6, m: 1.5 }, 'A chart of how behind you are, updated hourly.'),
  U(2, 'junior', 'Your own intern', 18000, { h: 4, m: 1.6 }, 'Eager. Copies you in on everything, twice.'),
  U(2, 'promo3', 'Promotion', 32000, { v: 2, m: 1.5 }, 'Manager. You no longer do the work. You attend it.'),
  U(3, 'chat2', 'Better team chat', 42e3, { v: 1.6, m: 1.7 }, 'Replaces the old chat. Both are now mandatory.'),
  U(3, 'standing', 'Standing desk', 7e4, { p: 1.7, m: 1.4 }, 'Good for the back. You will now drown upright.'),
  U(3, 'robot', 'AI assistant', 1e5, { h: 6, m: 2 }, 'Answers one email by sending two. Very confident.'),
  U(3, 'promo4', 'Promotion', 18e4, { v: 2, m: 1.5 }, 'Director. You are now copied in on being copied in.'),
  U(4, 'openplan', 'Open-plan office', 3e5, { v: 1.6, m: 1.5 }, 'For spontaneous ideas. So far: one, about the noise.'),
  U(4, 'wellness', 'Wellness webinar', 45e4, { p: 1.7, m: 1.4 }, 'Mandatory calm, 7 to 9 am. Cameras on.'),
  U(4, 'consult', 'Consultants', 9e5, { h: 8, m: 1.6 }, 'They asked what you do, then sent it to you as slides.'),
  U(4, 'promo5', 'Promotion', 14e5, { v: 2, m: 1.5 }, 'Vice President. There are forty of you.'),
  U(5, 'rebrand', 'Rebrand', 25e5, { v: 1.6, m: 1.6 }, 'The logo is now slightly rounder. 9,000 questions.'),
  U(5, 'robot2', 'AI for the AI', 5e6, { h: 12, m: 2 }, 'They get on well. They have started a newsletter.'),
  U(5, 'server', 'Kitchen server', 7e6, { p: 1.7, m: 1.5 }, 'It is very warm. Somebody put a lasagne on it.'),
  U(5, 'promo6', 'Promotion', 12e6, { v: 2, m: 1.5 }, 'Chief Email Officer. It is your face on the poster.'),
  U(6, 'merger', 'Merger', 23e6, { v: 1.6, m: 1.8 }, 'Two companies, one inbox. Yours.'),
  U(6, 'task', 'Less Email team', 37e6, { h: 16, m: 2 }, 'Sixty people. They report to you. By email.'),
  U(6, 'window', 'Open a window', 5e7, { p: 1.4, m: 1 }, 'There is a whole outside. Has it always been there?'),
  U(6, 'letter', 'Write the letter', 8e7, {}, 'Two lines. It took you eleven years.'),
];
export const UP = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const isPromo = (u) => /^promo|letter/.test(u.id);
export const stageOf = (owned) => owned.filter((id) => id.startsWith('promo')).length;
// What can be bought now: this stage's tools, then the promotion once at most one is missing. Skipped tools stay on offer.
export function offers(s) {
  const st = stageOf(s.owned), open = UPGRADES.filter((u) => u.stage <= st && !isPromo(u) && !s.owned.includes(u.id));
  const step = UPGRADES.find((u) => u.stage === st && isPromo(u) && !s.owned.includes(u.id)), missing = open.filter((u) => u.stage === st).length;
  if (step && (step.id === 'letter' ? !open.length : missing <= 1)) open.unshift(step);
  return open.sort((a, b) => a.cost - b.cost).slice(0, 4);
}
export const EVENTS = {
  meeting: { title: 'This meeting could have been an email', yes: 'Attend', no: 'Decline', yesText: 'You nodded for an hour. It was noticed.', noText: 'They sent the minutes. All of them.' },
  storm: { title: 'Reply-all storm', yes: 'Mute it', no: 'Reply: please stop', yesText: 'Muted. Somewhere, it rages on.', noText: 'Forty people replied to agree.' },
  drill: { title: 'Fire drill', yes: 'Stay and type', no: 'Go outside', yesText: 'No new mail for ten seconds. Triple kudos.', noText: 'Fresh air. It felt like something.' },
  cake: { title: 'Cake in the kitchen', yes: 'Have cake', no: 'I’m fine, thanks', yesText: 'Sugar. You type twice as fast.', noText: 'Your restraint was praised in a memo.' },
  outage: { title: 'The mail server is down', yes: 'Look worried', no: 'Offer to help', yesText: 'Nothing arrives. You look superb.', noText: 'You fixed it. It is now your job.' },
};
const KINDS = Object.keys(EVENTS);
export const create = (seed) => ({ seed: seed >>> 0, kudos: 0, unread: 40, cleared: 0, time: 0, owned: [], phase: 'work', n: 0, next: 50, event: null, buff: null, carry: 0, from: 0 });
export function stats(s) {
  let p = 1, h = 0, m = 4, v = 1; for (const id of s.owned) { const u = UP[id]; p *= u.p; h += u.h; m *= u.m; v *= u.v; }
  const b = s.buff?.fx || {}; return { p: p * (b.p ?? 1), h: h * (b.h ?? 1), m: m * (b.m ?? 1), v: v * (b.v ?? 1) };
}
// Kudos a second for someone who answers about half the time.
export const income = (s) => { const c = stats({ ...s, buff: null }); return c.v * Math.min(c.p * (HOLD * 0.6 + c.h), c.m * 1.5); };
const clear = (s, n, c) => { const k = Math.min(n, s.unread); s.unread -= k; s.cleared += k; if (s.phase === 'work') s.kudos += k * c.v; return k; };
const NOTICE = 40; // seconds the last inbox takes if you only watch
export function tap(s) { // one reply; returns the number of emails cleared
  if (s.phase === 'notice') return done(s, clear(s, Math.max(1, s.from / 220), stats(s)));
  if (s.phase !== 'work') return 0;
  const c = stats(s); return clear(s, c.p, c);
}
const done = (s, k) => { if (s.unread < 0.5) { s.unread = 1; s.phase = 'last'; } return k; };
export function step(s, dt, holding = false) {
  const out = []; if (s.phase === 'out') return out; s.time += dt;
  if (holding) { s.carry += dt * HOLD; while (s.carry >= 1) { s.carry--; const k = tap(s); out.push({ type: 'reply', k }); } } else s.carry = 0;
  if (s.phase === 'notice') { clear(s, s.from / NOTICE * dt, stats(s)); done(s, 0); if (s.phase === 'last') out.push({ type: 'last' }); return out; }
  if (s.phase !== 'work') return out;
  const c = stats(s); s.unread += c.m * dt; clear(s, c.p * c.h * dt, c);
  if (s.buff && (s.buff.left -= dt) <= 0) { const b = s.buff; s.buff = null; if (b.pay) { s.kudos += b.pay; out.push({ type: 'paid', pay: b.pay }); } }
  if (s.event) { if ((s.event.left -= dt) <= 0) out.push(answer(s, false)); }
  else if (!s.buff && s.time >= s.next) { const r = rng(`${s.seed}:${s.n}`), kind = s.n < KINDS.length ? rng(`${s.seed}`).shuffle(KINDS)[s.n] : r.pick(KINDS); s.n++; s.next = s.time + r.range(48, 70); s.event = { kind, left: 14 }; out.push({ type: 'event', kind }); }
  return out;
}
// Both answers help or hurt a little; neither can end a run.
export function answer(s, yes) {
  const kind = s.event?.kind; if (!kind) return null; const g = income(s), m = stats(s).m; s.event = null;
  const fx = { meeting: [{ left: 8, fx: { h: 0 }, pay: g * 20 }, null], storm: [{ left: 6, fx: { m: 3 } }, { left: 14, fx: { m: 6, v: 1.4 } }], drill: [{ left: 10, fx: { m: 0, v: 3 } }, null], cake: [{ left: 15, fx: { p: 2 } }, null], outage: [{ left: 10, fx: { m: 0, v: 2 } }, { left: 10, fx: { m: 3, h: 1.5 } }] }[kind][yes ? 0 : 1];
  if (fx) s.buff = { kind, ...fx };
  if (kind === 'meeting' && !yes) s.unread += m * 15; if (kind === 'cake' && !yes) s.kudos += g * 10;
  if (kind === 'drill' && !yes) s.unread = Math.floor(s.unread * 0.9);
  return { type: 'answered', kind, yes, text: EVENTS[kind][yes ? 'yesText' : 'noText'] };
}
export function buy(s, id) {
  const u = offers(s).find((x) => x.id === id); if (s.phase !== 'work' || !u || s.kudos < u.cost) return null;
  s.kudos -= u.cost; s.owned.push(id);
  if (id === 'letter') { s.phase = 'notice'; s.event = s.buff = null; s.unread = Math.max(200, s.unread); s.from = s.unread; }
  return u;
}
export function last(s, answerIt) { // the one email that is always left
  if (s.phase !== 'last') return false;
  if (answerIt) { s.phase = 'notice'; s.unread = s.from = 9; } else s.phase = 'out'; return true;
}
// Time away is worth a twentieth, for at most an hour: three minutes of helpers.
export function away(s, seconds) {
  if (s.phase !== 'work' || !(seconds > 60)) return null; const t = Math.min(3600, seconds) / 20, c = stats({ ...s, buff: null }), k = Math.min(c.p * c.h, c.m) * t;
  s.cleared += k; s.kudos += k * c.v; s.unread += c.m * t - k; return { cleared: k, mail: c.m * t };
}
export const pack = (s) => ({ v: 1, seed: s.seed, kudos: s.kudos, unread: s.unread, cleared: s.cleared, time: s.time, owned: s.owned, n: s.n, phase: s.phase, from: s.from });
// Saved data may be damaged or edited: rebuild it purchase by purchase, or refuse it.
export function unpack(d) {
  const ok = (n, hi = 1e18) => typeof n === 'number' && n >= 0 && n <= hi;
  if (!d || typeof d !== 'object' || d.v !== 1 || !ok(d.seed, 4294967295) || ![d.kudos, d.unread, d.cleared, d.from].every((n) => ok(n)) || !ok(d.time, 1e8) || !ok(d.n, 1e7) || !Array.isArray(d.owned) || d.owned.length > UPGRADES.length) return null;
  const s = create(d.seed); for (const id of d.owned) { if (!offers(s).some((u) => u.id === id)) return null; s.owned.push(id); }
  const left = s.owned.includes('letter'); if (left ? !['notice', 'last'].includes(d.phase) : d.phase !== 'work') return null;
  Object.assign(s, { kudos: d.kudos, unread: d.unread, cleared: d.cleared, time: d.time, n: Math.floor(d.n), next: d.time + 30, phase: d.phase, from: d.from }); return s;
}
const UNITS = ['', 'k', 'm', 'bn', 'tn'];
export function big(n) { // 950, 12.4k, 3.1m
  n = Math.floor(n); let i = 0, x = n; while (x >= 999.5 && i < 4) { x /= 1000; i++; } return i ? `${x >= 99.95 ? Math.round(x) : x.toFixed(1).replace('.0', '')}${UNITS[i]}` : String(n);
}
export const clock = (t) => `${Math.floor(t / 60)}m ${String(Math.floor(t % 60)).padStart(2, '0')}s`;
