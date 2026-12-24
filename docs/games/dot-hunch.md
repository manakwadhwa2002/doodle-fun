# Dot Hunch (daily)

**Premise.** A tray lid slides open for a moment. How many things were on it?

**Controls.** Ready opens the lid. Set the number with the slider, or − and + for single steps, then Guess. All are ordinary buttons and a range input, so touch, mouse, Tab, arrow keys and Enter all work. Enter on the slider also guesses.

**Rounds.** Five, each with a different object and a trickier layout. The order of objects changes daily; the layouts do not.

| Round | Count | Open for | Layout |
|---|---|---|---|
| 1 | 12-24 | 1.3 s | even scatter |
| 2 | 28-48 | 1.4 s | a few clumps |
| 3 | 55-85 | 1.5 s | ring with an empty middle |
| 4 | 90-135 | 1.7 s | big and small mixed |
| 5 | 150-210 | 1.9 s | crowded at one side, thin at the other |

**Score.** `100 - 200 x |guess - count| / count`, never below 0, rounded. Exact is 100; 10% off is 80; 25% off is 50; half as many or fewer is 0. Total out of 500.

**Fairness.** Objects never overlap or touch the rim. Each has a bounding circle, at least 2 units clear of every other, and is at least 9 units in radius. The slider always runs 1-300 and starts at 50, so it gives nothing away. If the tab is hidden while the lid is open, the lid shuts.

**Surprise.** After a guess the lid opens again and a wave counts the objects, left to right, up to the true number. The result says which way you lean: "You tend to guess 14% low."

**Share.** One square per round and the total. No counts.

**Scene.** A walnut tray lined with cloth, seen from above, light from the top left. Glass marbles on cream linen, coffee beans on pale linen, ladybirds on leaf-green felt, brass buttons on navy velvet, blueberries on butter-yellow cloth. A brass plate on the front edge carries the numbers.

**Pure functions.** `makeRound(seed, i)`, `score(guess, count)`, `lean(rounds)`. Test: 1,000 days of counts, spacing and bounds; repeatability; all five objects used once; scoring edges.

**Reloading.** Guesses are kept as they are made. A tray counts as seen from the moment Ready is pressed, so a reload goes straight to the guess. Opening the help also shuts the lid. Holding − or + repeats and speeds up.
