// Invented companies and headlines. % is the company, # is what it makes.
export const FIRMS = [
  { id: 'gravel', name: 'Grumpton Gravel', item: 'gravel', color: '#8b9298' }, { id: 'towel', name: 'Moist & Sons', item: 'towels', color: '#3f9296' }, { id: 'fog', name: 'Bulk Fog', item: 'fog', color: '#9fb3c4' },
  { id: 'eel', name: 'Eels by Post', item: 'eels', color: '#5a9a4b' }, { id: 'lid', name: 'Lids Without Jars', item: 'lids', color: '#dda233' }, { id: 'candle', name: 'Almost Candles', item: 'stubs', color: '#c8402f' },
  { id: 'soup', name: 'Yesterday Soup', item: 'soup', color: '#e2853a' }, { id: 'paint', name: 'Beige & Beige', item: 'paint', color: '#c9ad82' },
];
export const NEWS = {
  factUp: ['% sold twice the usual amount of #', 'A whole city has ordered # from %', '% now makes # for half the price', '% has paid off its debts, in coins', '% opens a second factory', '% is now the only maker of #'],
  factDown: ['% recalls all its #. They leak', '% has lost its only customer for #', 'The only % factory is under water', '% has no # left, and no more coming', '% must pay for the # incident', '% sold half the usual amount of #'],
  fuzzUp: ['EXPERT HAS A WARM FEELING ABOUT %', '% HAS A NEW LOGO! IT IS ROUNDER', 'MAN ON TRAIN CALLS % “THE NEXT BIG THING”', '% IS TRENDING! NOBODY KNOWS WHERE', 'HOROSCOPE SMILES ON %', 'CELEBRITY SEEN NEAR %!', '% SAYS “SYNERGY” NINE TIMES'],
  fuzzDown: ['PANIC AT %! REASON TO FOLLOW', 'CHAIRMAN OF % SEEN FROWNING', 'IS THIS THE END FOR %? (NO)', 'FEARS GROW THAT FEARS MAY GROW AT %', 'MAN HAS BAD FEELING ABOUT %', 'EVERYBODY IS SELLING %, SAYS SOMEBODY', 'PIGEON LANDS ON %. WHAT DOES IT KNOW?'],
  old: ['Repeat: ', 'Again: '],
  storm: ['MARKETS IN CHAOS! CHART POINTS DOWN!', 'EXPERTS: “AAAAAH”', 'GLOOM! DOOM! ALSO, RAIN!'],
};
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const SHOUT = {
  sell: ['SELL %! SELL IT TWICE!', '% IS FALLING! SO AM I!', 'GET OUT OF %! I LEFT MY COAT IN IT!', '%! NO! NO! NO!'],
  buy: ['BUY %! I BOUGHT IT IN MY SLEEP!', '% TO THE CEILING!', 'PUT IT ALL ON %! MUM DID!', '% CANNOT FALL! IT IS SHAPED LIKE UP!'],
  storm: ['EVERYTHING IS OVER! AGAIN!', 'I HAVE SOLD MY SHOES!', 'WHO IS HOLDING THE CEILING?'],
  calm: ['WHY IS IT QUIET? I HATE IT!', 'NOTHING IS HAPPENING! DO SOMETHING!'],
};
export const VERDICT = { fact: 'Mattered', fuzz: 'Noise', old: 'Old news', storm: 'Noise' };
