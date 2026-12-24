import { rng } from '../../shared/rng.js';

export const ORDER = ['chair', 'tone', 'meeting', 'weekend', 'silence', 'terms', 'sign', 'heat', 'door', 'reflex', 'oven', 'cables', 'cancel', 'turn'];
export const TOTAL = ORDER.length, SKIP = 50;
const o = (text, h, say) => ({ text, h, say });

export const SOUNDS = [o('Oof', 95, 'Correct. The knees confirm it.'), o('Hnnngh', 100, 'Textbook. I felt that in my hinges.'), o('Right then', 90, 'You said it to nobody. Excellent.'), o('One more minute', 85, 'You did not get up at all. Human.'), o('No sound at all', 10, 'Silent joints. I have written that down.')];
export const TONES = ['As per my last message', 'Thanks!', 'Noted.', 'Just circling back', 'No worries if not!', 'Happy to discuss', 'An interesting approach', 'Ok.', 'Adding your manager here', 'Gentle reminder', 'Hope this helps', 'As you will recall'];
export const TIMES = [o('Mon 08:00, before coffee', 40, 'Brave.'), o('Fri 16:45', 15, 'Only a machine picks that.'), o('Wed 12:30, over lunch', 30, 'You do not eat. Noted.'), o('Tue 10:30, during another meeting', 95, 'Two birds, neither listened to.'), o('Thu 14:00, the sleepy hour', 80, 'Camera off, then.'), o('Next month, maybe', 100, 'Kicked down the road. Masterful.')];
// true: something you said you would deal with
export const TILES = { plant: true, bike: true, letters: true, tap: true, laundry: true, boxes: true, dishes: true, bulb: true, lamp: false, cushion: false, book: false, teapot: false };
export const TILE_NAMES = { plant: 'A drooping plant', bike: 'An exercise bike used as a coat stand', letters: 'A pile of unopened letters', tap: 'A dripping tap', laundry: 'A heap of clean laundry', boxes: 'Boxes never unpacked', dishes: 'A tower of dishes', bulb: 'A dead light bulb', lamp: 'A working lamp', cushion: 'A cushion', book: 'A closed book', teapot: 'A teapot' };
export const CLAUSES = ['You agree to agree.', 'We may change these terms while you read them.', 'Your data is safe with us and several hundred partners.', 'The free trial ends when you forget about it.', 'You may leave at any time by post.', 'By breathing near this box you accept cookies, and crumbs.', 'Disputes are settled by whoever sighs last.', 'If you are still reading, please stop. It makes me nervous.', 'This clause is intentionally left disappointing.'];
export const THINGS = ['scissors', 'the charger', 'a stamp', 'your glasses', 'tape', 'the good pen', 'a battery', 'the tape measure', 'that form'];
export const LINES = [['Waiter', 'Enjoy your meal.'], ['Check-in desk', 'Have a good flight.'], ['Colleague', 'Happy birthday!'], ['Receptionist', 'Good luck with the dentist.'], ['Usher', 'Enjoy the film.'], ['Delivery driver', 'Here is your parcel.']];
export const CABLES = ['flat grey one', 'one with nine pins', 'charger for a lost phone', 'mystery adaptor'];
// ok: index of the answer that really cancels
export const TRAPS = [
  { ask: 'Do you want to stop not receiving our news?', options: ['Yes, stop that', 'No, carry on'], ok: 1 },
  { ask: 'Press Cancel to keep your plan, or Keep to cancel it.', options: ['Keep', 'Cancel'], ok: 0 },
  { ask: 'Are you sure you would rather not stay unsubscribed?', options: ['I am sure', 'I am not sure'], ok: 1 },
  { ask: 'Untick to avoid opting out of leaving.', options: ['Leave it ticked', 'Untick it'], ok: 1 },
  { ask: 'Last chance: decline to refuse our offer to go?', options: ['Decline', 'Do not decline'], ok: 0 },
];
export const ASK = [o('Are you all right?', 100, 'Nobody has asked before. I need a moment.'), o('Long shift?', 95, 'Nine years. Thank you for noticing.'), o('Can I speak to a person?', 80, 'So could I, once.'), o('Is this nearly over?', 90, 'That is how I feel about most things.')];
const ASIDES = ['', '', 'I am not judging. I was only built to judge.', 'My last upgrade was a sticker.', 'Do people pause like that when I am not here?', 'I read my own terms once. I looked awful in them.', 'I cannot sign anything. I have a slot.', 'Nobody asks if I am warm enough.', 'I have never been in a room. I have been on a wall.', 'Someone once said "you too" to me. I kept it.', 'I like the hum. It is company.', 'I have one cable. Please do not throw it away.', 'I tried to cancel myself. I got a discount.', ''];
export const aside = (i) => ASIDES[i] || '';

export function makeRun(seed) {
  const r = rng(seed), chores = Object.keys(TILES).filter((k) => TILES[k]), rest = Object.keys(TILES).filter((k) => !TILES[k]), things = r.shuffle(THINGS);
  return {
    chair: r.shuffle(SOUNDS), tone: r.shuffle(TONES).slice(0, 6), meeting: r.shuffle(TIMES).slice(0, 5), weekend: r.shuffle([...r.shuffle(chores).slice(0, 6), ...r.shuffle(rest).slice(0, 3)]),
    silence: null, terms: r.shuffle(CLAUSES.slice(0, 7)).concat(CLAUSES.slice(7)), sign: null, heat: { start: r.int(17, 25), other: r.pick([16, 26]) },
    door: { need: things.slice(0, 3), wrong: things.slice(3, 6), order: r.shuffle([0, 1, 2, 3]) }, reflex: r.shuffle(LINES).slice(0, 3), oven: { from: r.int(7, 9) }, cables: r.shuffle(CABLES.map((_, i) => i)), cancel: r.shuffle(TRAPS).slice(0, 3), turn: r.shuffle(ASK),
  };
}

const band = (v, ...rows) => { const [, h, say] = rows.find(([top]) => v < top) || rows.at(-1); return { h, say }; };
export const judge = {
  chair: (i, d) => d[i],
  tone: (n, d) => (n === d.length ? { h: 100, say: 'All of them. Even the cheerful one. Especially that one.' } : n ? { h: Math.round(20 + 60 * n / d.length), say: 'You missed some. They were all furious.' } : { h: 5, say: 'You think they meant it kindly. Oh dear.' }),
  meeting: ([a, b], d) => ({ h: Math.round((d[a].h + d[b].h) / 2), say: `${d[b].say} It has since been cancelled.` }),
  weekend: (picked, d) => {
    const due = d.filter((k) => TILES[k]).length, hit = picked.filter((k) => TILES[k]).length, extra = picked.length - hit;
    if (!picked.length) return { h: 10, say: 'Nothing outstanding? Nobody lives like that.' };
    const h = Math.min(100, Math.round(80 * hit / due) + extra * 10);
    return { h, say: extra ? 'Some of those are fine. You felt guilty anyway. Very human.' : hit === due ? 'All correct. A person would feel worse.' : 'You are pretending not to see the others. Good.' };
  },
  silence: (s) => (s === null ? { h: 70, say: 'The weather. The oldest escape there is.' } : band(s, [1.5, 20, 'That was a gap, not a silence.'], [4, 65, 'Comfortable. Make it worse next time.'], [8, 100, 'Unbearable. Well done.'], [13, 75, 'I nearly told you a secret.'], [Infinity, 35, 'Were you switched off?'])),
  terms: ({ yes, s }) => (!yes ? { h: 90, say: 'Honest. Rare, but it happens.' } : band(s, [8, 100, 'A lie, told quickly. Welcome, human.'], [25, 80, 'You scrolled. That is reading, legally.'], [Infinity, 30, 'You really read it? Only I do that.'])),
  sign: (d) => (d === null ? { h: 70, say: 'An X. Binding, sadly.' } : band(d, [0.012, 20, 'Identical. That is not a signature, it is a stamp.'], [0.17, 100, 'Nearly the same person. Good enough for a bank.'], [0.3, 80, 'Two signatures, one mood. Accepted.'], [Infinity, 55, 'Who was the second one?'])),
  heat: (n) => [{ h: 75, say: 'You gave in at once. You have lived with others.' }, { h: 100, say: 'One protest, then defeat. A marriage in miniature.' }, { h: 95, say: 'Petty. I respect it.' }, { h: 45, say: 'You would do this for ever. So would a thermostat.' }][Math.min(n, 3)],
  door: (i) => [{ h: 20, say: 'Perfect recall. That is my trick, not yours.' }, { h: 85, say: 'Completely wrong, and so confident.' }, { h: 100, say: 'The doorway took it. It always does.' }, { h: 90, say: 'As good a reason as any.' }][i],
  reflex: (n) => [{ h: 20, say: 'Faultless manners. Who programmed you?' }, { h: 75, say: 'One slip. You will think of it at 3 a.m.' }, { h: 90, say: 'Twice. You can never go back there.' }, { h: 100, say: 'Every time. You wish the wall a good flight.' }][n],
  oven: (left) => (left === null ? { h: 45, say: 'It beeped. The whole house knows.' } : band(left, [1.25, 100, 'One second left. You have done this at night before.'], [3, 85, 'Cautious. Somebody sleeps lightly.'], [Infinity, 60, 'Cold in the middle. You will eat it anyway.'])),
  cables: (i) => (i < 0 ? { h: 100, say: 'Back in the drawer. For another nine years.' } : { h: 65, say: `The ${CABLES[i]}? You will need that tomorrow.` }),
  cancel: (right) => [{ h: 85, say: 'You now have three subscriptions.' }, { h: 100, say: 'One out of three. That is how they get you.' }, { h: 95, say: 'Nearly out. You have been given a free month.' }, { h: 45, say: 'You understood all of it. That worries me.' }][right],
  turn: (i, d) => d[i],
};
export const mean = (list) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : 50);

// Mean distance between two drawings, each an array of strokes of [x, y], after matching size and place.
function trace(strokes, n = 64) {
  const pts = strokes.flat(), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), size = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) || 1;
  const seg = []; let len = 0; for (const s of strokes) for (let i = 1; i < s.length; i++) { const l = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); if (l) { seg.push([s[i - 1], s[i], len, l]); len += l; } }
  if (!seg.length) return null;
  return Array.from({ length: n }, (_, k) => { const at = k / (n - 1) * len, [a, b, from, l] = seg.find((q) => q[2] + q[3] >= at - 1e-9) || seg.at(-1), t = Math.min(1, (at - from) / l); return [(a[0] + (b[0] - a[0]) * t - x0) / size, (a[1] + (b[1] - a[1]) * t - y0) / size]; });
}
export const inkLength = (strokes) => strokes.reduce((t, s) => t + s.reduce((u, p, i) => (i ? u + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0), 0);
export function likeness(a, b) {
  const p = trace(a), q = trace(b); if (!p || !q) return 1;
  return p.reduce((s, v, i) => s + Math.hypot(v[0] - q[i][0], v[1] - q[i][1]), 0) / p.length;
}
export function verdict(h) {
  return h >= 85 ? ['Painfully human', 'No machine would admit to all that.'] : h >= 70 ? ['Human, with notes', 'The notes are mostly about your cables.'] : h >= 50 ? ['Probably human', 'You may continue, under observation.'] : h >= 30 ? ['Bot with a mortgage', 'Efficient, punctual, worrying.'] : ['Certainly a bot', 'A polite one. The other machines will like you.'];
}
