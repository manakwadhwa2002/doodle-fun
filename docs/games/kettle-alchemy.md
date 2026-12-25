# Kettle Alchemy
Mix two things in a kettle to make a third, and serve customers who never quite say what they want.

**World.** 321 hand-written things and 914 pairs in `world.js`, one thing a line: name, drawer, picture, pairs, remark. No server, nothing generated. It starts from Tea, Egg, String, Pebble, Monday and Gossip; every pair of starters makes something. Pairs do not depend on order. A pair that makes nothing gets one of 20 dry answers, always the same one for that pair; doubling a thing has five of its own.

**Goal.** Twelve customers make a day, three different days are written (`orders.js`), then they come round again. A customer describes a thing; several things may do. A wrong one is refused politely and costs nothing. After a day the shelf stays. The score is the number of things owned, so the best score can only grow; filling the shelf also ends in a result.

**Controls**
- Tap two things, or drag one onto another, onto the counter or onto the customer. A mouse lifts at once; a finger holds for a quarter of a second or moves sideways, so the shelf still scrolls.
- Serve gives the customer the thing on the saucer, or else the last thing made.
- Keys: arrows and Enter on the shelf, `/` to find, S to serve, H for a hint, Escape to clear.
- The shelf shows the newest first. Things that can make nothing new are dimmed and go last.

**Hints.** A route finder counts the fewest pours to any answer the customer accepts. The first hint names one ingredient, the second the pair. If the thing is already owned it names the drawer, then the thing. Hints are free and counted in the result.

**Length.** Following hints, the days take 35, 24 and 16 pours. A curious player makes far more.

**Saving.** After every pour and order. The save is rebuilt find by find and refused if any thing could not have been made from those before it. "Start over" needs two taps.

**Pictures.** `art.js` draws about 150 shapes from paths with one shared light. A picture is two or three words, such as `house red book`: shape, colour and an optional small badge. No two things share a picture.

**Checks.** Unit tests: every thing can be reached, no pair is defined twice, every ingredient, shape and colour exists, all orders can be met by hints alone, and so can the whole collection.
