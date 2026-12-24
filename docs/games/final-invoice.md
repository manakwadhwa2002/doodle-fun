# Final Invoice (not daily)
1. **Premise.** The universe's accounts department bills you for your life so far, and a very old tortoise at the counter hears your disputes.
2. **Controls.** Tap a charge, read the small print, pick one of three arguments. Keys: up and down move, Enter picks, Escape goes back. Looking at a charge is free.
3. **Rules.** 14 charges from a pool of 22, six disputes, one per charge. The small print shows which argument fits.
   - Rulings: cancelled (0), halved, no change, increased (x1.5), credit (the charge turns into 2.5 to 4 times its value, owed to you).
   - Some arguments put a claim on record ("sleeps badly"). Using its opposite later doubles that charge.
   - After the third dispute a handling fee of 135 appears; it can be disputed too.
   - Existence tax is 12% of a positive subtotal, and tax on that tax 12% again. Score = percent off the opening balance; above 100% the universe owes you.
   - Example: subtotal 10,000 gives tax 1,200, tax on tax 144, balance 11,344.
4. **Balance** (400 invoices): random play 9% off, right arguments on random charges 55%, right arguments on the best charges 98%, and the universe ends up owing in 4 of 10 of those.
5. **Dates.** A year, or a full date. Year alone counts as 1 July, or 1 January if July is still to come. 29 February birthdays turn over on 1 March in other years, and get their own charge. Oldest: 120 years. Impossible and future dates are refused politely. A birthday today brings a 200 gift.
6. **Under 18** (or possibly under 18, from a year alone): five gentle lines, three disputes, no bad answers, nothing to pay, nothing saved.
7. **Privacy.** The birth date is never stored, sent, put in the address or in the share text. Fields have no names. Saved: best percent off only. No death dates, life expectancy or health claims.
8. **Assumptions, all rough.** 365.2425 days a year; "adult" is after 18.
   | Charge | Estimate |
   |---|---|
   | Sleep | 5, 7 or 9 hours a night (asked) |
   | Heartbeats | 70 a minute, 100,800 a day |
   | Air | 20,000 breaths a day |
   | Trips round the Sun | whole years, 940 million km each |
   | Queues | 6 minutes per adult day |
   | Meetings | 2.5 a week, 46 weeks, up to 45 working years |
   | "Fine, thanks" 90, books 3, late birthdays 1.5 | per adult year |
   | Chargers 1.3, passwords 7, terms 24 | per adult year since 1998 |
   | Socks | 1.6 pairs a year |
   | Weather remarks | 0.7 per adult day |
   | Hot drinks 0, 2 or 5 a day; snooze 0, 1 or 4 presses, 5 days in 7 | asked |
9. **Scene.** Filing drawers running into a galaxy, wooden counter, brass lamp, a tortoise with visor and half-moon glasses who sinks into the shell when beaten. The invoice is listing paper with sprocket holes, printed line by line from the machine below.
10. **Pure functions.** `readAge`, `amounts`, `makeInvoice`, `dispute`, `total`, `claims`, `verdict`.
