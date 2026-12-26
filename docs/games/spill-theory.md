# Spill Theory
A glass tank, twelve things to pour and nobody responsible. Funny because half of the materials are office supplies and they behave as badly.
## Play
- Drag to pour; the tank is always open. Work orders sit on a card beside it and can be skipped, hinted at or ignored.
- An order counts only what happens while it is on the card, so nothing is finished before it is read. "Mix 14" counts what is in the tank now (at least 3 cells of each).
- 15 orders, 15 things to discover. Notes and finished orders are saved on the device; "Clock off" (two taps) ends the shift, "Empty" (two taps) empties the tank.
- Score: orders done, of 15.
## Materials
Pour: sand, water, oil, fire, seeds, ice, memos, coffee, toner, staples, hot air (from meetings), policy (thick, slow).
Made: glass, steam, smoke, ash, plant, flower, ink, pulp, cardboard, report, red tape, decaf, iced coffee, rust, popcorn.
## Rules of the tank
- 120 x 90 cells, 50 steps a second, one material per cell. No temperatures: only what touches what, each with a chance per step. The full table is `RULES` in `logic.js`.
- Heavier sinks through lighter liquids and gases. Liquids look along their row for the nearest way down, so they end flat. Poured fire and hot air go down until they meet something; hot air then rises.
- A cell is never lost silently: poured = present + doused + burnt out + dispersed + wiped (unit test, every step). A plant grows one cell for each cell of water it drinks.
- Why nothing loops: movement only lowers the total height of weight, every reaction uses something up, and the one circle (water, steam, water) costs a fire each time. Tests: 40 random tanks and all 144 pairs come to rest.
- Settled 10 x 10 blocks sleep. Once a second all blocks look again, because a way down can open far along a row; if nothing moves, the tank stops working entirely.
## Light and speed
- Flames are eased in and out (about a quarter and half a second), never switched. With reduced motion they are slower and do not lean. The browser test averages 108 areas of the tank from all pixels and fails at 3 swings a second.
- A step over 7 ms drops the tank to one step per frame: slower, never stuck.
## Solutions
`test/play/spill-solutions.mjs` holds one scripted solution per order, run with 8 seeds each. It is not shipped.
