// One entry per game. `ready: false` keeps a game out of the build and the home page.
export const GAMES = [
  { slug: 'half-slice', name: 'Half Slice', tag: 'One cut. Two equal halves.', daily: true, ready: true },
  { slug: 'dot-hunch', name: 'Dot Hunch', tag: 'A glimpse, then a guess.', daily: true, ready: true },
  { slug: 'pigment-drop', name: 'Pigment Drop', tag: 'Match the colour, drop by drop.', daily: true, ready: true },
  { slug: 'bounce-plan', name: 'Bounce Plan', tag: 'Plan the bounce. Ring every bell.', daily: true, ready: true },
  { slug: 'chute-sleuth', name: 'Chute Sleuth', tag: 'Work out what the machine wants.', daily: true, ready: true },
  { slug: 'fold-forecast', name: 'Fold Forecast', tag: 'Fold, punch, predict.', daily: true, ready: true },
  { slug: 'silent-seconds', name: 'Silent Seconds', tag: 'Stop a clock you cannot see.', daily: false, ready: true },
  { slug: 'teeter-shelf', name: 'Teeter Shelf', tag: 'Balance things that should not be balanced.', daily: false, ready: true },
  { slug: 'copper-nerve', name: 'Copper Nerve', tag: 'Follow the wire. Do not flinch.', daily: false, ready: true },
  { slug: 'mogul-meltdown', name: 'Mogul Meltdown', tag: 'Spend the ice fortune before it melts.', daily: false, ready: true },
  { slug: 'abyss-drop', name: 'Abyss Drop', tag: 'Sink through an ocean that never was.', daily: false, ready: true },
  { slug: 'petal-tantrum', name: 'Petal Tantrum', tag: 'One bouquet. One impossible client.', daily: false, ready: true },
];
export const LIVE = GAMES.filter((g) => g.ready);
