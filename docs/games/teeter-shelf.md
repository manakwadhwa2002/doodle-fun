# Teeter Shelf (endless)
**Premise:** keep odd objects balanced on a shelf that rests on one brass pin.

**Controls:** slide the hanging object, let go to drop it. A mouse can hover, then click. A finger already down takes hold of the next object as it appears. Keyboard: arrow keys move, Shift for small steps, Enter drops.

**Rules**
- Lean asked for = sum of (kg x distance / 100) x looseness, reached through a damped spring that overshoots by about a third.
- Past 16 degrees everything slides off and the game ends. Score = objects held.
- An object lands on whatever is below it. If its middle has no support it slips to the side. A pale copy shows the exact spot. Piles have a height limit.
- The status line gives the usual weight. About 3 in 10 are odd versions (hollow anvil 1 kg, lead feather 8 kg). The true weight shows on a tag after landing. The first object is always honest.
- The shelf holds 6. When a seventh settles, the oldest is lifted away, which shifts the balance and lets anything it held up drop or slip aside: it wears a red tag with an arrow, so it can be planned for.
- Looseness starts at 0.62 degrees per unit and grows by 0.09 every 8 objects, up to 1.34.

Example: 2 kg at 100 right and 1 kg at 200 left cancel out exactly.

**Fairness:** bots play 300 games each without knowing real weights. Median held: random about 8, by-eye about 19, careful about 67 (worst tenth 37).

**Surprise:** the feather that was lead. **Share:** the score and what tipped it.

**Scene:** a sunlit room with striped paper, walnut shelf with brass ends, enamel dial with a needle, brass rail and trolley above. Danger zones are striped as well as red.

**Pure functions:** `makeQueue`, `land`, `restack`, `torque`, `step`, `peak`, `turn`. Edge cases: shelf ends, bridging two objects, a pile losing its bottom object.
