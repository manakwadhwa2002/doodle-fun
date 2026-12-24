# Bot Suspect
A suspicious verification machine runs fourteen tests to decide whether you are human, and slowly starts to doubt itself.

**Premise of the scoring.** Tired, resigned, slightly guilty answers look human. Correct, efficient ones look like a bot. The player works this out from the machine's remarks.

**Controls.** Tap or click. Keys: Tab and Enter, or 1 to 9 for an option. Every test has Skip (50%), and nothing depends on drawing, timing or sight alone.

**Tests** (always in this order, contents drawn from pools)
1. Low chair: choose the sound you make getting up.
2. Tone: pick every message that means "I am furious". All of them do.
3. Meeting: choose the least bad time. It is rejected; choose again.
4. Weekend: pick the pictures of things you said you would deal with. Extra guilt counts for you.
5. Silence: hold a button for an awkward length of time. 4 to 8 seconds is best. Other route: mention the weather.
6. Terms: say whether you read them. Lying quickly is the most human answer; honesty is close.
7. Signature: sign twice. An identical copy is a forgery, a similar one is you. Other route: an X.
8. Thermostat: set it, someone moves it back. Fight a little, then give up.
9. Doorway: remember three things, walk through a door, say why you came in.
10. Reflexes: answer three pleasantries that do not apply to you ("You too").
11. Microwave: open it just before it beeps, at night.
12. Cables: throw one away, or keep them all.
13. Cancel: three confusing cancellation questions. Getting some wrong is normal.
14. Its turn: the machine wants to be asked something, then wants its own box ticked.

**Score.** Each test gives 0 to 100; humanity is the rounded mean so far, shown on the dial. Verdicts at 85, 70, 50 and 30. Tired play must average above 88, random play about 70, efficient play under 45.

**Surprise.** The machine cannot tick "I am not a robot" for itself. Whether you do it changes the ending. Share text: percentage, verdict, and whether it was ticked.

**Scene.** A steel kiosk on a tiled wall: glass lens with shutter lids, needle dial from BOT to HUMAN, paper slot. As it opens up it gains a note to self, a framed toaster, a scarf and one tear of oil. Pictures are small lit still lifes.

**Logic.** `makeRun(seed)` for content, `judge[id](answer, data)` gives `{ h, say }`, `likeness(a, b)` compares signatures, `mean`, `verdict`.
