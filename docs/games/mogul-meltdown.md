# Mogul Meltdown
Your whole fortune is a block of ice in the sun: turn it into splendid nonsense before it is a puddle.

**Controls.** Tap or click an offer card, or press 1, 2 or 3. Tab and Enter also work. The sun starts with the first purchase.

**Rules**
- 1,000 kg of ice, 90 seconds, two building crews, three offers. Offers rotate every 9 to 14 seconds; prices vary from 65% to 145% of the usual price.
- Each offer has a price (kg), splendour, building time and a set. A purchase scores only when finished; unfinished jobs score nothing, so one that cannot finish by sunset is refused.
- Melt per second = `(6.6 + 0.011 x ice) x sun x items`. Sun rises from 0.7 to 1.4 over the run. Items: each cooling purchase x0.7, each hot one x1.3, once built (limits 0.3 to 2.5).
- Sets (Music, Garden, Beasts, Pomp; five items each): the 1st counts x1, then x1.5, x2, x2.5, x3. Example: Piano (95) as second Music item = 143.
- The run ends at 90 seconds, or when the ice is gone and the crews are idle. Score = splendour.

**Balance.** 400 seeds: random about 950, greedy (always the brightest offer) about 1,050, careful (price, time, melt, sets) about 1,530. The test needs careful to beat greedy by 20% on average and in 75% of runs.

**Surprise.** A crown is frozen in the block. When the ice is gone it sits in the puddle: it was a paperweight. Share text gives score, number of treasures and rank.

**Scene.** Marble table on a sea terrace, afternoon sun moving to sunset. Clear ice with displaced, mirrored background, cracks that multiply, wet beads, drips, silver tray, growing puddle with reflection. Purchases rise inside scaffolds and stay on show.

**Test parameters.** `?run=9` plays the whole 90 seconds in 9 (same rules, faster clock; 5 to 90). `?seed=abc` fixes the offers. Both save nothing.

**Logic.** `create(seed)`, `step(state, dt)` (returns events), `buy(state, i)`, `blocked(state, offer)`, `value`, `multiplier`, `meltRate`, `rank`.
