# Moral Mess (not daily)
1. **Premise.** Night shift at the Bureau of Consequences: 24 small adult problems arrive by pneumatic tube, each with two bad answers, and the lever decides which one happens.
2. **Controls.** Drag the lever past two thirds of its travel (a short pull springs back), tap an arrow plate, or tap an answer. Keys: an arrow leans, the same arrow or Enter chooses, Enter goes on. All 24 cases can be played with any one of them.
3. **Rules.** A run has 24 cases from a pool of 41, about 5 to 7 minutes.
   - 7 of 8 chains: an opening case, then at least five cases later a return. Which of two returns arrives depends on the opening choice, and it says which case it came from.
   - 9 of 16 single cases, and a fixed last case.
   - Some choices set something loose (a trolley, a robot vacuum, the lunch). It wanders through later windows.
   - Example: leave the trolley in the rain at case 3, and at case 11 you are in the dentist's chair: it was her car.
4. **Hidden profile.** Five axes: truth, loyalty, money kept, duty, nerve. Each option carries weights from -3 to 3. Axis score = chosen minus the middle of the two options, over the most possible, so -1 to 1 whatever cases were drawn.
5. **Ending.** A character reference: a title from the two strongest axes (40 word pairs), a line for each with a case quoted as proof, up to three contradictions and a suitable job. Contradictions come first from 24 written pairs, then from the strongest opposite choices on one axis. There is no score. Never show or imply other players' answers.
6. **Scene.** Green enamel switchboard, glass tubes, two brass windows with peg-people sets, wooden desk, brass quadrant, red-knobbed lever. The window not chosen shuts; the other shakes and throws paper, coins, steam or stars.
7. **Content limits.** Work, money, neighbours, friends, technology, ageing. No cruelty to groups, self-harm, sex, politics, brands or real people.
8. **State.** Seed and choices stay in `sessionStorage` so a reload resumes the shift; cleared at the end. Nothing is sent.
9. **Pure functions.** `makeRun`, `caseAt`, `choose`, `haunts`, `guest`, `profile`, `clashes`, `reference`.
