# Copper Nerve (endless replays)
**Premise:** guide a brass ring along a bent copper wire without letting it touch, against the clock.

**Controls:** hold the red handle, which hangs below the ring so a finger never hides it, and drag. The ring keeps the exact distance from the pointer that it had when grabbed, and never jumps. A finger must start on the handle; a mouse may also grab the ring. Keyboard: arrow keys steer in eight directions at a fixed 150 px a second, Shift at half speed.

**Rules**
- Three wires. Every wire stays high enough for the whole handle to fit on the board. Hole radius 38, 33, 29. Length about 960, 1400 and 2000 px, within 4%, so times compare fairly between games.
- The clock starts when the ring first moves and runs even if the handle is let go.
- A touch adds 1 second. After a half-second grace, staying in contact adds another.
- Score = all three times plus penalties, one decimal, lower is better. 10.04 s with 2 touches, then 5 s clean = 17.0 s.

**Generation:** a random walk over a 5 by 4 grid that never revisits a cell, smoothed by a cubic B-spline. Kept only if every bend is wider than the ring's play and separate strands stay clear of a passing ring.

**No short cuts:** the ring moves in 2 px steps and may shift at most 6 px along the wire in each, so it cannot hop to another strand. Scraping costs eight times the travel.

**Surprise:** sparks, a buzz and a jolt at the worst moment. **Share:** time and touches.

**Scene:** dark blue painted planks, bright copper rod with porcelain ends, brass ring in true front and back halves, turned red handle, three lamps for progress (ticked when done).

**Pure functions:** `makeWire`, `advance`, `finished`, `progress`, `tightest`, `closest`, `total`. Edge cases: ends of the wire, sustained contact, a pointer held at the far end.
