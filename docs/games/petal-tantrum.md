# Petal Tantrum (not daily)
1. **Premise.** Arrange a bouquet for Dame Slope, a snail of means, whose demands pile up and never go away.
2. **Controls.** Tap a place (1 to 6), then a flower, colour, height, move or Remove. Drag a flower onto another place to swap them. Keyboard: left and right pick a place, 1 to 5 choose a flower, C colour, H height, Shift + arrows move, Delete removes. Every action is also a button.
3. **Rules.** Six places in a row. A stem has a kind (rose, daisy, tulip, thistle, lily), a colour (red, yellow, white, blue) and a height (tall, short). Neighbours are places one apart.
   - Each demand shows met or not met as you work, unmet ones first. When all are met, the next arrives. 18 in all.
   - "Hand it over", tapped twice, ends the game at any time. Score = demands met at that moment. All 18 gives the ending.
   - "Ask florist" sets one place to match the hidden bouquet. Three per game; the share text says how many were used.
   - Example: demand 12 arrives and breaks 3 of the 12; handing over now scores 9.
4. **Always possible.** Each game secretly makes one bouquet first and only draws demands that are true of it, so any prefix, in any order, can be met. Among those, it picks one the player's bouquet currently breaks, so no turn is free. Tiers go from counting, to neighbours, to patterns, to nonsense.
5. **Surprises.** Demand 9: a bee moves in and has a favourite colour. Demand 13: a stem wilts and must be replaced. Demand 15: a sneeze swaps two stems. Ending: she eats the bouquet. It was lunch.
6. **Scene.** Florist's counter, warm plaster wall, glazed vase, stems fanning out under a rail with brass numbers. Snail on the right with pearls and watchful eyes. Colour also shown by letter tags.
7. **Pure functions.** `makeGame`, `nextDemand`, `met`, `edit`. Edge cases: gaps, rules about flowers that are absent, wilted stems, events that break finished demands.
