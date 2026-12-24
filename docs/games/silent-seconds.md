# Silent Seconds

**Premise.** Start a stopwatch, watch it fog over, and stop it at the right moment by feel.

**Controls.** Press the watch or the Start / Stop button (touch or mouse; it acts on press, not release). Keyboard: Space or Enter.

**Rounds.** Five targets in tenths of a second, never a whole or half second: 4-6 s, 6-8 s, 8-10 s, 5-7 s, 10-13 s. The hand is visible for the first second, then the glass fogs. After Stop the fog clears, the hand runs to where you stopped, and a red flag marks the target.

**Tricks.** Round 1 has none. The other four come in random order, and each is named after its round:
- quick: ticks every 0.80 s
- slow: ticks every 1.25 s
- drift: ticks start at 0.75 s apart and stretch by 7% each time
- bell: silence, then a bell and a moth at 55-75% of the target

A lamp swings in time with the false ticks, so the tricks work without sound. With reduced motion there is sound only.

**Score.** Total error over five rounds, in seconds; lower is better. Example: 0.21 + 0.05 + 0.60 + 0.12 + 0.34 = 1.32 s. Errors are rounded to 0.01 s. The watch stops itself 30 s after the target. Timing uses `performance.now()`. If the tab is hidden, the round restarts.

**Surprise.** The result says how your inner clock runs: "Your inner clock runs fast: you stopped 0.21 s early on average."

**Share.** One square per round and the total error.

**Test mode.** `?quick=1` swaps the targets for 0.3-0.7 s ones and nothing else. Scores from it are not saved.

**Scene.** A silver and brass stopwatch on a walnut desk at night, enamel dial, blued hand, chain, warm lamp light from the top left.

**Pure functions.** `makeRounds(seed, quick)`, `error(elapsed, target)`, `total(errors)`, `lean(rounds)`. Test: target ranges and oddness, tick timings, one of each trick, rounding.
