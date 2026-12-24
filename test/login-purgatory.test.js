import test from 'node:test'; import assert from 'node:assert/strict';
import { makeGame, reveal, check, waive, leak, empty, clean, score, verdict, live, RULES, TOTAL, INDEX, QUEUE, BANS, BLOT, MAX, STILL, FILL, WAIVERS, fee } from '../src/games/login-purgatory/logic.js';
import { solve } from './play/login-purgatory.mjs';
const broken = (p, e) => RULES.filter((r) => !r.test(p, { ...e, still: STILL })).map((r) => r.id);

test('every possible state of the office has a password that meets all rules', () => {
  let n = 0, longest = 0;
  for (const serving of QUEUE) for (let hour = 1; hour <= 12; hour++) for (let leaves = 2; leaves <= 6; leaves++) for (const banned of BANS) for (const row of [3, 4, 5]) for (let sum = 6; sum <= 12; sum++) {
    const e = { serving, hour, leaves, banned, row, sum }, p = solve(e), bad = broken(p, e); longest = Math.max(longest, p.length); n++;
    if (bad.length) assert.fail(`${JSON.stringify(e)} ${p} breaks ${bad}`);
  }
  console.log(`${n} states solved, longest ${longest} of ${MAX}`); assert.ok(longest <= MAX - 5);
});
test('3,000 whole games: each stage can be passed, live things move, the leak is managed', () => {
  for (let k = 0; k < 3000; k++) {
    const g = makeGame(`g${k}`); let p = '', edits = 0;
    while (g.shown < TOTAL) {
      reveal(g, p); if (live(g, 'leak') && k % 2) empty(g);
      if (g.shown === TOTAL) g.env.still = STILL;
      if (check(g, p).includes(false)) { p = solve(g.env); edits++; }
      assert.ok(check(g, p).every(Boolean), `${k} ${g.shown} ${p}`);
    }
    assert.equal(score(g, p), TOTAL); assert.ok(edits > 5);
  }
});
test('the final wait fits between two bucket trips', () => {
  const g = makeGame('w'); while (g.shown < TOTAL) reveal(g); empty(g); const p = solve(g.env);
  for (let t = 0; t < STILL + 5; t += 0.05) assert.equal(leak(g, 0.05, p), null);
});
test('the bucket: fills, smudges one character at a time, and each trip changes the plant', () => {
  const g = makeGame('b'); assert.equal(leak(g, 999, 'abc'), null); while (!live(g, 'leak')) reveal(g);
  let p = 'abcdefgh', drips = 0; for (let t = 0; t < FILL + 20; t += 0.05) { const q = leak(g, 0.05, p); if (q) { assert.equal(q.length, 8); p = q; drips++; } }
  assert.equal(drips, 3); assert.equal(p.split(BLOT).length - 1, 3); assert.equal(check(g, p)[INDEX.leak], false);
  const seen = new Set(); for (let i = 0; i < 5; i++) { empty(g); seen.add(g.env.leaves); } assert.deepEqual([...seen].sort(), [2, 3, 4, 5, 6]); assert.equal(g.water, 0);
  g.waived.add(INDEX.leak); assert.equal(leak(g, 999, 'abc'), null);
});
test('waivers: two, newest broken rule first, never the last rule', () => {
  const g = makeGame('v'); reveal(g); reveal(g); assert.equal(waive(g, ''), 1); assert.equal(waive(g, ''), 0); reveal(g); assert.equal(waive(g, ''), -1); assert.equal(g.waived.size, WAIVERS); assert.equal(score(g, 'A'), 1);
  const h = makeGame('v2'); while (h.shown < TOTAL) reveal(h); assert.equal(waive(h, solve(h.env)), -1);
});
test('rules one by one', () => {
  const t = (id, p, e = {}) => RULES[INDEX[id]].test(p, e);
  assert.ok(RULES[INDEX.apart].text().includes(`Rule ${INDEX.capital + 1} `)); assert.ok(RULES[INDEX.max].text().includes(`Rule ${INDEX.length + 1} `));
  assert.ok(t('ends', 'a4b9c5', { sum: 9 })); assert.ok(!t('ends', '9', { sum: 18 }));
  assert.ok(!t('order', 'debt sorry')); assert.ok(t('order', 'Sorrydebt')); assert.ok(!t('order', 'sorry'));
  assert.ok(!t('fight', '-a')); assert.ok(!t('fight', 'a--b')); assert.ok(t('fight', 'a-b-c'));
  assert.ok(!t('twice', 'tidywise')); assert.ok(t('twice', 'tidyxTIDY')); assert.ok(!t('parity', 'none')); assert.ok(!t('symbol', BLOT));
  assert.ok(t('doubt', 'ab?cd')); assert.ok(!t('doubt', '?abcd')); assert.ok(!t('doubt', 'abcd?')); assert.equal('denied', [...'deined'].reverse().join(''));
  assert.ok(QUEUE.every((n) => fee(n) > 0) && QUEUE.length > 20);
});
test('the suspended letter is one the player used; every message can be written', () => {
  for (let k = 0; k < 200; k++) {
    const g = makeGame(`t${k}`); while (g.shown < TOTAL) { const { rule } = reveal(g, 'permitmonday'); for (const p of ['', 'abc', BLOT, '9-?A']) { assert.ok(rule.text(g.env).length < 100); assert.ok(!/undefined|NaN/.test(rule.text(g.env) + (rule.id === 'apart' ? '' : rule.why?.(p, g.env) || ''))); } }
    assert.ok('mp'.includes(g.env.banned));
  }
});
test('phone punctuation is turned back', () => { assert.equal(clean('a—b–c’\n“x”'), 'a-b-c\'"x"'); assert.notEqual(verdict(26, true), verdict(25, false)); });
