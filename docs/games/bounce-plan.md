# Bounce Plan (daily)
**Premise:** one shot of a steel ball must bounce around a felt table and ring every hanging brass bell.

**Controls:** drag to aim, small turn buttons for fine changes (hold to keep turning), Shoot. Keyboard: left/right turn 1 degree, Shift 0.1 degree, Enter shoots, speeds up a roll, and moves on.

**Rules**
- Three tables a day: 3, 4 then 5 bells, and 2, 3 then 4 wooden blocks. The ball always leaves at the same speed.
- Bells hang above the table; the ball rings one by rolling under it and is not deflected.
- Three tries a table; the best counts. A faint line shows the last path.
- Score: 10 a bell, plus 10 for each unused try once every bell is rung. 3 of 3 on try 1 = 30 + 20 = 50. 2 of 3 = 20. Daily maximum 180.
- Every shot is saved as its aim, so a reload continues the day where it was.
- After the third miss, dashes show one shot that rings them all.

**Seed and fairness:** aim is a whole number of tenths of a degree and steps are fixed, so every device rolls the same shot. The generator traces a shot, hangs bells along it, then checks by simulation:
- the run of good angles around the answer is at least 2.0, 1.4 and 0.9 degrees wide, and at most 6;
- at most 5%, 4% and 3% of all aims ring everything;
- the first bell comes after a bounce, and the answer needs at most 2, 3 and 5 bounces before the last bell.

**Surprise:** seeing the path you nearly found. **Share:** filled and empty dots for each table, and the total.

**Scene:** burgundy felt, walnut rails with pearl inlays and brass corners, screwed-down maple blocks, bells hanging well above their shadows. Rung bells glow and keep small rays, so colour is not the only sign.

**Pure functions:** `roll`, `makeTable`, `survey`, `windowAt`, `aimAt`, `points`. Edge cases: ball never inside a block or rail, a bell counts once, no bells, wrap at 360 degrees.
