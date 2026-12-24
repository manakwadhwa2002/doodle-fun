// One entry per game. `ready: false` keeps a game out of the build and the home page.
export const GAMES = [
  { slug: 'half-slice', name: 'Half Slice', tag: 'One cut. Two equal halves.', daily: true, ready: true },
  { slug: 'dot-hunch', name: 'Dot Hunch', tag: 'A glimpse, then a guess.', daily: true, ready: false },
  { slug: 'pigment-drop', name: 'Pigment Drop', tag: 'Match the colour, drop by drop.', daily: true, ready: false },
  { slug: 'bounce-plan', name: 'Bounce Plan', tag: 'One shot. Every wall counts.', daily: true, ready: false },
  { slug: 'secret-sorter', name: 'Secret Sorter', tag: 'Work out what the machine wants.', daily: true, ready: false },
  { slug: 'fold-forecast', name: 'Fold Forecast', tag: 'Fold, punch, predict.', daily: true, ready: false },
  { slug: 'silent-seconds', name: 'Silent Seconds', tag: 'Stop a clock you cannot see.', daily: false, ready: false },
  { slug: 'teeter-shelf', name: 'Teeter Shelf', tag: 'Balance things that should not be balanced.', daily: false, ready: false },
  { slug: 'copper-nerve', name: 'Copper Nerve', tag: 'Follow the wire. Do not flinch.', daily: false, ready: false },
  { slug: 'mogul-meltdown', name: 'Mogul Meltdown', tag: 'Spend the ice fortune before it melts.', daily: false, ready: false },
  { slug: 'abyss-drop', name: 'Abyss Drop', tag: 'Sink through an ocean that never was.', daily: false, ready: false },
  { slug: 'rule-riot', name: 'Rule Riot', tag: 'One bouquet. One impossible client.', daily: false, ready: false },
];
export const LIVE = GAMES.filter((g) => g.ready);
