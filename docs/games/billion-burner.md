# Billion Burner
An aunt you never met leaves you exactly $1,000,000,000, and her will says all of it must go. The money has other plans.

**Controls.** Tap or click Buy and Sell in the catalogue; ×1, ×10, ×100 set how many; the menu jumps to a section. Keyboard: Tab, or arrow keys between products, Enter to press.

**Rules** (all sums in whole cents, one second is one week)
- Win at exactly $0.00, if weekly bills are at least as large as rent. Score is the number of weeks; lower is better.
- Interest: 5% a year on up to $1 billion, paid weekly: $961,538.46 in the first week. None under $100.
- "Terrible ideas" and "Little treats" cost money every week. Bills larger than the balance take half of it, down to $100: they never get the last of it, so the last dollars are spent by hand.
- "Sensible things" pay rent that doubles after a year and triples after two, then stops growing. The painting is bought back at +35% after 26 weeks; the film has a 40% chance of paying 2.5 times; public buildings bring a 25% tax refund.
- A windfall lands every 18 to 28 weeks while the balance is over $5 million.
- Big things have limited stock. Sold things return to the shop after 10 weeks. Resale never beats the price on the day.

**Balance** (bots, one purchase every 1.7 weeks, 150 seeds each). Heavy bills then property: about 88 weeks. Bills and gestures only: 105. The same with late property: 104. Random: 142. Property first: 180. Dearest first: 213. All end at exactly zero. A page left alone for 5,000 weeks can still be finished.

**Felt scale.** The accountant's remarks are worked out from the state (years of rent in one week's interest, years to earn the balance on $60,000). Ten pallets of $100 million each shrink as it is spent.

**Surprise.** Your aunt's note: that was the petty cash. The receipt itemises everything, and money in equals money out.

**Scene.** Steel strongroom, ten pallets of banknotes, an anxious accountant, the aunt's portrait. Below it, a mail-order catalogue on cream paper with 42 drawn products.

**Test parameters.** `?speed=8` runs the weeks faster (1 to 20), `?seed=abc` fixes luck. Both save nothing.

**Logic.** `create`, `buy`, `sell`, `tick`, `flow`, `left`, `worth`, `balances`, `FACTS`, `rank`.
