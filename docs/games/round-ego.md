# Round Ego
Draw seven shapes, each in one stroke, for a very round and very pompous critic.

**Shapes, in order.** Circle, square, egg, straight line, star, heart, spiral. Any size from a quarter of the paper up. A square, star, line, circle or spiral may be turned any way; egg and heart stand upright (30 degrees of lean allowed). The star may be the five crossing lines or the outline. The spiral may have 2 to 5 turns, either way round.

**Controls.** Finger or mouse: press, draw, lift. Keys: a steered pen. Up moves it, Left and Right turn it, Enter hands the drawing in. The pen drifts a little, so holding two keys does not make a perfect circle. "Blank" gives 35%: a conceptual piece, and a way through for anyone who cannot draw. Strokes that are too small are refused and cost nothing. Three appeals per run redraw a shape; the new score counts.

**Score.** The stroke is resampled evenly by length, so speed does not matter. The ideal shape is moved, scaled and turned to its best fit, so place and size do not matter. Following the stroke in order along the ideal gives:
- `off`: mean distance from the ideal, compared with the shape's size
- `gap`: mean distance from the ideal to the nearest ink, so missing parts cost
- extra: length more than 7% over or under, and ends of a closed shape that do not meet
`score = 100 x exp(-(e / 0.11) ^ 1.4)`. An error of 2.5% of the radius is about 88, 6% about 65, 10% about 42. Run score: mean of seven.

**Fairness tests.** Same stroke at any size, place, speed and direction scores the same. Steady hands beat wobbly ones. Scribbles, dots, double traces, half shapes and the wrong shape score low.

**Reveal.** The ideal appears in gold over the ink and the worst spot is ringed and named ("top left").

**Surprise.** The critic swells with every remark. The result hangs all seven drawings in a gallery. Share text: score, title, best and worst shape.

**Scene.** Heavy paper pinned to a paint-marked studio board, window light from the top left, black ink. The critic is a spherical bird with a monocle and a cravat, in his own small picture beside his remarks.

**Logic.** `SHAPES`, `judge(points, id)`, `resample`, `band`, `remark`, `title`.
