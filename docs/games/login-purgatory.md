# Login Purgatory
Choose a password for a decrepit government portal whose clerk keeps finding one more rule.

**Controls.** One real text field. Enter (or the Go key, or the button) empties the bucket. Two waivers strike out the newest broken rule. Giving up takes two presses. Everything works by Tab and Enter.

**Rules.** 26, revealed one at a time when all earlier ones hold.
1-4 ordinary: length, digit, capital, symbol. 5 a weekday. 6 first digit + last digit = N. 7 a reason for the visit. 8 the number being served (live). 9 no two capitals side by side (rule 3 has complained). 10 as many odd digits as even. 11 the hour on the wall clock, in words (live, runs backwards). 12 an apology. 13 apology before reason. 14 one hyphen per leaf on the plant (live). 15 hyphens apart and not at the ends. 16 no smudges. 17 a compliment. 18 the same compliment twice. 19 the fee: the two served digits multiplied (live). 20 a banned letter, chosen from what the player typed when possible. 21 a question mark in the middle third. 22 as many capitals as the smallest digit. 23 DENIED backwards. 24 length a multiple of K. 25 a maximum length. 26 touch nothing for ten seconds.

**What moves, and why.** Queue: every second new rule. Clock: back an hour every third. Leaves: only when the bucket is emptied, because it goes on the plant (2 to 6, then overwatered, back to 2). Nothing else changes the targets, so the player always knows the cause.

**Damage.** From rule 16 the ceiling drips. The bucket fills in 45 s; when it overflows, one character smudges every 6 s until it is emptied. Waiving rule 16 repairs the ceiling. Time stops behind any dialog.

**Score.** Rules met at the end, waived ones not counted. 26 met with 1 waiver = 25.

**Solvable.** `solve(env)` in `test/play/login-purgatory.mjs` builds a password meeting all rules for any state. Queue numbers whose digits or fee contain a zero are never served, because a zero would demand no capitals while rule 3 demands one.

**Surprise.** The last rule is to do nothing. Success opens a page asking for a username. Share text: rules met, waivers, minutes.

**Privacy.** The typed text is never stored, sent, logged or shared. Players are told once to invent one.

**Phone.** Field and newest broken rule sit together in one block that sticks to the top; focusing scrolls it there. 17 px type. Typed dashes and quotes changed by the phone are turned back.

**Scene.** Service window in a damp office, morning light from the top left. A toad in an eyeshade behind a wooden counter; beige terminal with a green tube; tin bucket under a stain; wall clock; plant; stamps. As rules pile up, so does paper, and the toad comes apart.

**Logic.** `makeGame`, `reveal`, `check`, `waive`, `leak`, `empty`, `clean`, `verdict`.
