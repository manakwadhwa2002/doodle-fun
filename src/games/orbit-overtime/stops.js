// Everything on the way up, lowest first. alt in metres. Sources for every fact are in docs/games/orbit-overtime.md.
// job: [kind, how many times, the work order, the button]
export const STOPS = [
  { id: 'gnome', alt: 1, name: 'Garden gnome', fact: 'Down here the air presses on everything at about 1,013 hPa.', joke: 'He has taken it for years and never asked for a raise.' },
  { id: 'gutter', alt: 5, name: 'Gutter', job: ['swing', 2, 'The spare bulb is in the gutter. Nobody will say why.', 'Grab'], fact: 'Safe ladders lean: one step out for every four up.', joke: 'This one goes straight up. Sign here.' },
  { id: 'vane', alt: 10, name: 'Weather vane', job: ['press', 2, 'It squeaks. Oil it, but not too much.', 'Oil'], fact: 'A weather vane points to where the wind comes from.', joke: 'Rare, these days, to be told the source.' },
  { id: 'turbine', alt: 103, name: 'Wind turbine', job: ['press', 2, 'One bolt is loose. It has been loose since the ribbon was cut.', 'Tighten'], fact: 'In 2023 the average new US turbine had its hub 103 m up.', joke: 'Goes round in circles all day and is called the future.' },
  { id: 'drone', alt: 120, name: 'Drone', fact: 'In Europe, everyday drones must stay within 120 m of the ground.', joke: 'You are now above the rules. Do wave.' },
  { id: 'balloon', alt: 600, name: 'Hot-air balloon', job: ['level', 1, 'They dropped a picnic basket on your ladder. Hold level and hand it back.', 'Hand over'], fact: 'The record for a hot-air balloon is 21,027 m, set in 2005.', joke: 'These two are at 600 m and already not speaking.' },
  { id: 'tower', alt: 828, name: 'The tallest building', fact: 'The world’s tallest building, in Dubai, is 828 m high.', joke: 'Someone up there is still in a meeting. It has a view.' },
  { id: 'cumulus', alt: 1500, name: 'Cumulus cloud', fact: 'A fluffy cloud 1 km across holds about 500 tonnes of water.', joke: 'It floats anyway. Confidence is everything.' },
  { id: 'swifts', alt: 2500, name: 'Common swifts', fact: 'Some swifts stay in the air for ten months without landing.', joke: 'No desk, no chair, no feedback.' },
  { id: 'kite', alt: 4880, name: 'Record kite', fact: 'The highest flight by a single kite reached 4,880 m, in 2014.', joke: 'Somewhere below, a man will not let go.' },
  { id: 'summit', alt: 8849, name: 'Mount Everest, 8,849 m', fact: 'At the top, air pressure is about a third of what it is at sea level.', joke: 'You took the ladder. The others are still queueing.' },
  { id: 'jet', alt: 10700, name: 'Airliner', job: ['swing', 3, 'Seat 14A left his suitcase at home. You have been asked to pass it in.', 'Throw'], fact: 'Cabin air is kept as thin as on a mountain of 1,800 to 2,400 m.', joke: 'So is the sandwich.' },
  { id: 'vulture', alt: 11300, name: 'Rüppell’s vulture', fact: 'The highest bird on record was a vulture at about 11,300 m, in 1973.', joke: 'It was an airliner that noticed. Both were surprised.' },
  { id: 'tea', alt: 19000, name: 'Somebody’s tea', fact: 'At this pressure, water boils at body temperature: 37 °C.', joke: 'The kettle is always on. The tea is never hot.' },
  { id: 'ozone', alt: 25000, name: 'Ozone layer', fact: 'Squeezed flat at sea level, all the ozone overhead is about 3 mm thick.', joke: 'It works alone, unpaid, in full sun.' },
  { id: 'sonde', alt: 32000, name: 'Weather balloon', job: ['level', 1, 'Its battery is flat. Hold level while you change it. It moves about.', 'Change it'], fact: 'Some 900 places launch these twice a day. They burst at 6 to 8 m wide.', joke: 'And still it rained on the barbecue.' },
  { id: 'jump', alt: 41419, name: 'Highest parachute jump', fact: 'In 2014 someone jumped from here, 41,419 m up, and landed safely.', joke: 'You have used the ladder like an adult.' },
  { id: 'film', alt: 53700, name: 'Research balloon', fact: 'In 2013 an uncrewed balloon got to 53.7 km. Its skin was 0.0028 mm thick.', joke: 'Thinner than the reason you were given for this shift.' },
  { id: 'night', alt: 80000, name: 'Night-shining clouds', fact: 'The highest clouds of all: ice grown on the smoke of burnt-up meteors.', joke: 'Even up here, nobody dusts.' },
  { id: 'meteor', alt: 95000, name: 'Shooting star', fact: 'Most are only pebbles or grains of sand, burning up 80 to 120 km high.', joke: 'Small, brilliant, gone by lunch. We had a trainee like that.' },
  { id: 'line', alt: 100000, name: 'The edge of space', fact: 'By the usual definition, space begins here, 100 km up.', joke: 'There is no line. There is a form.' },
  { id: 'aurora', alt: 150000, name: 'Aurora', job: ['press', 3, 'There has been a complaint about the brightness. Turn it down gently.', 'Dim'], fact: 'The green is oxygen, glowing between about 100 and 300 km up.', joke: 'The same gas you are running out of.' },
  { id: 'heat', alt: 200000, name: 'Thermometer', fact: 'The gas here is about 580 °C, but far too thin to warm you.', joke: 'Like praise from head office.' },
  { id: 'sat', alt: 255000, name: 'Low satellite', job: ['swing', 3, 'It still has the price sticker on. Three good peels.', 'Peel'], fact: 'One science satellite flew this low for years, its engine always on.', joke: 'It was described as a self-starter.' },
  { id: 'station', alt: 400000, name: 'Space station', fact: 'It rounds the Earth 16 times a day, at about 8 km a second.', joke: 'Sixteen sunrises. Not one lie-in.' },
];
// Repairs outside the station: [x, y, kind, times, order, button]
export const REPAIRS = [
  { x: 150, y: 250, job: ['press', 2, 'Tighten the loose solar panel.', 'Tighten'] },
  { x: 560, y: 205, job: ['swing', 3, 'Change the bulb. You did bring the bulb.', 'Twist'] },
  { x: 400, y: 360, job: ['press', 1, 'Now the switch. Firmly, but like you mean well.', 'Switch'] },
];
