# Pigment Drop (daily)

**Premise.** Match a painted card by adding drops of pigment to a ceramic bowl.

**Controls.** Six pigment buttons, Undo and Done. All are ordinary buttons (touch, mouse, Tab + Enter). Shortcuts: 1-6 add a drop, Backspace undoes.

**Rules.** Five cards. Each bowl holds 12 drops. Three undos per card. The card says how many different pigments it was made from: 2, 2, 3, 3, 4. Amounts are what matter: 1 yellow + 1 blue is the same colour as 2 + 2. Done scores the bowl; then the card's recipe is shown and a stripe of the target is brushed across the paint.

**Score.** `match = 100 - 300 x OKLab distance`, rounded, never below 0. A just-visible difference (0.02) is 94; a clear one (0.1) is 70. The match shows as a number after every drop, so no colour judgement is required. Total out of 500.

**Mixing.** Kubelka-Munk per colour channel: each pigment has absorption/scattering K/S = (1-R)^2 / 2R, averaged by drop strength, then turned back into reflectance. Chalk covers strongly; soot is let down so that one drop does not ruin a bowl.

**Daily seed.** Recipes of 3-4, 4-5, 4-6, 6-8 and 7-10 drops. Rejected if: a single pigment already matches above 80; removing one of its pigments still matches above 90; two cards of the day are closer than 0.12; it is very dark; or the recipe is a multiple of a smaller one. Always reachable exactly, with at least two drops to spare. Always taking the drop that helps most does not usually give 100 in later rounds.

**Surprise.** Every colour gets a name of its own, such as "Nervous Custard" or "Proud Pickle".

**Share.** One square per card and the total. No recipes or names.

**Scene.** A plaster-topped studio table, light from the top left. A speckled glazed bowl with wet paint, a taped paper card with a brushed swatch, and a wooden strip with twelve wells that fills with the drops used.

**Pure functions.** `mix`, `oklab`, `distance`, `match`, `family`, `makeDay`. Test: masstones, paint-like behaviour, OKLab reference values, 2,000 days of reachable and distinct cards.

**Reloading.** Submitted cards, and the drops and undos of the card in progress, are kept.
