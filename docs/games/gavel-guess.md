# Gavel Guess
Guess what ten absurd lots will sell for at Mould & Daughter, a provincial auction house that does not exist.

**Made up, and said so.** Every lot, person and price is invented. The how-to and a line under the controls say it.

**Controls.** Start from the printed estimate. Buttons: half, a little less, a little more, double. A slider does the same. "Bid" commits. Keys: Left and Right for a little, Down and Up for half and double, Enter to bid, N for the notes.

**The price.** `estimate x every clue that applies x the mood of the room`, rounded to two figures. The mood is random, 0.92 to 1.09: small enough that a good reader scores over 90. The estimate is honest about the kind of thing and ignores everything else.

**Clues.** Each has one fixed meaning, always marked by the same underlined words.
| Clue | Effect |
|---|---|
| honest wear | half: it is broken |
| later repairs | x0.7 |
| still in its box | double |
| signed | x1.5 |
| attributed to | half: it is not by them |
| owned by a bishop | double |
| found in a skip | half |
| said to be cursed | triple, and nobody minds damage: honest wear and later repairs stop counting |
| Colonel Thripp, Mrs Vane | nothing alone; both in the room, double: they are rivals |
| Mr Pell, the dealer | x1.5 |
| telephone bidder | x1.5 |
| heavy rain | half: the room is empty |

**Learning.** Lots 1 to 6 bring in new clues, one or two at a time; lots 7 to 10 use only clues seen before, three or four together. After each sale the sum is shown line by line and goes into the pencil notes, which can be opened at any time.

**Score.** By ratio: `100 x (1 - |log2(guess / price)| / 2)`, never below 0. 10% out is 93, half or double is 50, four times out is 0. Run score: mean of ten.

**Balance, tested.** Reading the clues with the notes must average above 85, always bidding the estimate below 60, a random bid below 45. Learning from nothing must beat the estimate by 15 points.

**Surprise.** The last page lists what you now own at your own guesses, and what the room made of you. Share text: score and rank, no prices.

**Scene.** A draughty hall. Left, the lot on a draped plinth under a warm lamp; right, the bidders behind a rail: a badger with a moustache, a heron in a terrible hat, a fox in a yellow waistcoat, a mole on the telephone. Rain on the window when it rains.

**Logic.** `makeSale(seed)`, `priceOf(lot)`, `reasons(lot)`, `points(guess, price)`, `nice`, `rank`.

**Small screens.** At 320 x 640 and sideways the title and slider are hidden; the four bid buttons remain, so the buttons always end on the screen.
