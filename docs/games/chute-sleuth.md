# Chute Sleuth (daily)
1. **Premise.** A brass machine with opinions sorts curios left or right by a rule it will not tell you. Work it out.
2. **Controls.** Buttons "Left" and "Right"; swipe the item in the porthole; left and right arrow keys. "Test me now" button, or T. Tap an item in a tray to read its description.
3. **Rules.** Three machines. Each has practice items (7, 10, 12), then a five-item test.
   - Practice guesses cost nothing. The item then falls where the rule sends it and stays in that tray as evidence.
   - Test: 10 points per correct guess, 150 in all.
   - Start the test early and each skipped practice item adds 2 points, but only if the test is perfect. At most 4 can be left unseen on machine 1, 7 on machine 2, 9 on machine 3 (three items must be seen). Best possible: 150 + 40 = 190.
   - Examples: 5/5, 4/5, 3/5 with no skipping = 120. 5/5 after skipping 3 = 56.
   - The rule is shown after each test. Every guess is saved, so a reload carries on from there.
4. **Seed.** Items have shape (4), material (4), size (2), string (2), holes (0 to 3).
   - Machine 1: one attribute. Machine 2: two joined by "and" or "or". Machine 3: size or string decides which second question counts.
   - The practice items leave exactly one rule standing out of every rule of that difficulty and all easier ones, compared by what they do to all 256 items.
   - Test items are new, with at least two on each side. No tray holds more than nine items.
5. **Surprise.** The machine is a face: gauge eyes follow the item, squint when you are wrong. Skipping practice is a gamble. Share text: squares per machine and the total, no rules.
6. **Scene.** Dark workshop wall, polished metal body (brass, copper, steel), porthole, copper pipes, two felt-lined trays. Materials differ by texture: wood rings, metal sheen, clear glass, speckled stone. Light from top-left.
7. **Pure functions.** `makeMachine`, `sideOf`, `POOLS`, `ruleText`, `describe`, `score`. Edge cases: rules that act the same, lopsided rules, trays overflowing, skipping with an imperfect test.
