# Abyss Drop
Sink a brass diving bell through an ocean that never was, and log what stares back.

**Controls.** The bell sinks by itself. Drag (or move the mouse) to steer; arrow keys or A and D also steer. Bright lamp: button or Space.

**Rules**
- A full dive is 150 seconds, six zones, 1,000 "glooms" (an invented unit; depths mean nothing real).
- Air starts at 100 and drains 2.35 a second. Big bubble +13, small +8. Burr or spiny ledge -14, then 1.2 seconds of safety. Bright lamp -7 for 2.6 seconds.
- Hold a creature in the beam for 0.9 seconds to log it. The beam leans the way the bell moves; the bright lamp is wider and longer.
- Score = glooms + 150 per new creature + 20 per repeat. Example: 640 glooms, 7 creatures, 2 repeats = 640 + 1,050 + 40 = 1,730.
- The dive ends at the bottom or when the air runs out.
- Zones: Lemon Shallows, Kelp Parlour, Violet Dither, Quiet Stairs, Ember Larder, Glow Below. Three creatures each, every one offered at least once per full dive. Hazards double from zone four.

**Balance.** 150 seeds: idle and random bots never reach the bottom (about 1,200 points); a careful bot does in 97% of dives (about 3,900).

**Surprise.** The seabed opens one eye. The journal of 18 creatures is kept between dives, with a dry note for each. Share text: glooms, creatures, score, and "Something down there blinked" only after reaching the bottom.

**Scene.** Sunlit coral, ribbon weed, lantern fungi, drowned stairs, ember crags, glowing fronds. Light shafts fade by zone three; far scenery is soft, near scenery sharp. Creatures are dark until the lamp finds them; deep ones carry their own lights.

**Test parameters.** `?run=14` makes a shorter ocean with all six zones (8 to 150 seconds; not every creature fits). `?seed=abc` fixes the ocean. Both save nothing.

**Logic.** `create(seed, run)`, `step(state, dt, { target, push })` (returns events), `fire`, `inLight`, `touching`, `zoneAt`, `depth`.
