# Fold Forecast (daily)
1. **Premise.** Watch a sheet get folded and punched once, then mark where the holes will be when it opens.
2. **Controls.** Tap or click a square to pencil a ring, again to rub it out. Keyboard: arrow keys move, Space marks, Enter opens the sheet. "Watch again" replays the folds as often as you like. Small pictures of each step stay under the board.
3. **Rules.** Five sheets on a 6 x 6 grid. Points for a sheet = 100 x (correct - extra) / holes, rounded, never below 0. Total 500.
   - 4 holes, 3 found, 1 extra: 50. 2 holes, both found: 100. 3 holes, 1 found: 33.
   - Marks are final once the sheet starts to open, reload or not.
   - Difficulty: one straight fold; one diagonal; two straight; two with a diagonal; three with a diagonal.
4. **Seed.** Each fold picks a line (halfway or off-centre) and a side to lift; the flap must land inside the original square. The punch lands on a square centre that is not on any crease or edge.
   - Fewest holes per sheet: 2, 2, 3, 3, 5. An off-centre fold may not reach the punch, which is the trap.
5. **Surprise.** One clunk, then the paper opens flap by flap and the holes multiply; on a perfect sheet the punched-out dots flutter down. Share text: one square per sheet and the total.
6. **Scene.** Dark walnut desk. Thick cream paper, visible fibre, faint printed grid; the back is blue with a fine woven print, so folded parts read without colour alone. Creases stay in the sheet after opening. Brass hand punch. Light from top-left.
7. **Pure functions.** `makeSheet`, `foldLayers`, `holesOf` (layer by layer), `refold` (sends a point through the folds), `score`. Edge cases: squares cut by a diagonal crease, flaps that miss the punch, reversed layer order, punches on inner creases.
