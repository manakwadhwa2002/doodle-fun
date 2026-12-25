// Ten invented, empty places. x in metres from the left edge of a scene `span` metres wide; `tall` blocks low comets.
// kind: [name, cost in millions of plinks, what is said if it is gone, what is said if it is only dusty]
export const KINDS = {
  bench: ['the bench', 0.1, '“I sat there in 1987.” B. Crumb', '“The bench is warm. I do not like it warm.” B. Crumb'],
  sign: ['the welcome sign', 0.1, '“We can no longer prove we are here.” Parish clerk', '“The sign now says WE COME.” Parish clerk'],
  statue: ['the statue', 2, '“He was a great man. Who was he?” Heritage group', '“His nose is in my soup.” Heritage group'],
  shed: ['the shed', 0.3, '“My whole personality was in that shed.” G. Pell', '“The shed leans. It leaned before, but for me.” G. Pell'],
  shelter: ['the bus shelter', 0.4, '“How am I to wait now?” Miss Oddy', '“The timetable has burned. No change to service.” Miss Oddy'],
  tea: ['the tea room', 3, '“The scones were in there. Were.” Mrs Lunt', '“There is moon in my jam.” Mrs Lunt'],
  house: ['a house', 1.2, '“The estate agent calls it open plan.” The Dabneys', '“We had just painted.” The Dabneys'],
  mall: ['the shopping centre', 60, '“I had eleven points on my card.” D. Mapp', '“The escalator works now. Explain.” D. Mapp'],
  clock: ['the clock tower', 8, '“What time is it? Exactly.” The bell ringers', '“It is right now. We preferred it wrong.” The bell ringers'],
  library: ['the library', 12, '“My book is no longer overdue. Thank you.” Anon', '“Somebody shouted BANG. In a library.” Librarian'],
  carpark: ['a car park', 6, '“My ticket was valid until six.” P. Tibbs', '“I still cannot find my car.” P. Tibbs'],
  mill: ['the windmill', 4, '“It went round once more, very fast.” Miller', '“It turns the other way now.” Miller'],
  castle: ['the castle', 40, '“It survived nine sieges and a wedding fair.” Lord Meh', '“Drafty before. Now it is weather.” Lord Meh'],
  gift: ['the gift shop', 2, '“Who will sell the tea towels?” Lord Meh’s nephew', '“All mugs are now rustic.” Lord Meh’s nephew'],
  chimney: ['the tall chimney', 15, '“It was ugly, but it was tall.” Chimney fans, both', '“It hums.” Chimney fans, both'],
  hall: ['the town hall', 25, '“The minutes are gone. So are the hours.” Councillor Brine', '“We shall form a committee, outdoors.” Councillor Brine'],
  golf: ['the golf club', 9, '“A nineteenth hole. Ha ha. I am suing.” Club captain', '“Sand everywhere. For once, not mine.” Club captain'],
  office: ['the office block', 30, '“Will I still need to come in on Monday?” Staff', '“The blinds are stuck again.” Staff'],
  pier: ['the pier', 5, '“It was a long walk to nothing. I miss it.” T. Wade', '“The slot machine has paid out!” T. Wade'],
};
export const MATTER = { snow: ['Old snow', 500], ice: ['Dirty ice', 1000], stone: ['Stone', 3000], iron: ['Iron', 8000] };
const a = (kind, x, tall = 0) => ({ kind, x, tall });
// goal: width [from, to] in metres, bill [from, to] in millions, hit and spare by position in `things`.
export const JOBS = [
  { place: 'Lower Wobbling', sky: 0, span: 3000, ask: 'The parish would like a pond. It filled in the form.', goal: { width: [500, 900] }, things: [a('sign', 420), a('bench', 2560)] },
  { place: 'Port Shrug', sky: 1, span: 3000, ask: 'A statue of a man. Nobody can say which man.', goal: { hit: [1], bill: [0, 7] }, things: [a('shelter', 900), a('statue', 1500), a('house', 2100), a('house', 2420), a('clock', 2740)] },
  { place: 'Beige Valley', sky: 2, span: 4000, ask: 'One shop is left in the mall. It sells closing signs.', goal: { hit: [2], spare: [1] }, things: [a('house', 700), a('tea', 1750), a('mall', 2300), a('library', 3300)] },
  { place: 'Upper Grumble', sky: 0, span: 4000, ask: 'A boating lake, please. The council will not pay much.', goal: { width: [1000, 1200], bill: [0, 7] }, things: [a('hall', 500), a('mill', 1300), a('house', 2750), a('house', 3150), a('shed', 3650)] },
  { place: 'Nether Yawn', sky: 3, span: 2000, ask: 'There was a mix-up with deliveries. We only have iron.', only: 'iron', goal: { hit: [1], width: [250, 480], spare: [0, 2] }, things: [a('house', 940), a('shed', 1200), a('golf', 1460)] },
  { place: 'Fort Nevermind', sky: 1, span: 3000, ask: 'The office must go. The chimney has a fan club.', goal: { hit: [2], spare: [1] }, things: [a('shelter', 520), a('chimney', 1300, 420), a('office', 1600), a('carpark', 2500)] },
  { place: 'Little Regret', sky: 2, span: 5000, ask: 'Two car parks, one comet. We are saving money.', goal: { hit: [1, 2], spare: [0, 3] }, things: [a('tea', 1150), a('carpark', 1900), a('carpark', 3000), a('library', 3500)] },
  { place: 'Great Dithering', sky: 3, span: 8000, ask: 'A hole for the postcards. All we have is ice, at 40 km/s.', only: 'ice', speed: 40, goal: { width: [2600, 3000], spare: [0] }, things: [a('hall', 1500), a('golf', 4300), a('house', 6600), a('mill', 7300)] },
  { place: 'Mildew Bay', sky: 1, span: 4000, ask: 'The mayor is insured for 45 million. He would like all of it.', goal: { bill: [40, 45] }, things: [a('pier', 420), a('hall', 1300), a('golf', 1900), a('clock', 2300), a('house', 2650), a('office', 3150), a('house', 3600)] },
  { place: 'Castle Meh', sky: 2, span: 3000, ask: 'The castle, not the gift shop. The gift shop makes money.', goal: { hit: [2], spare: [1, 3], width: [380, 460] }, things: [a('house', 500), a('chimney', 1420, 380), a('castle', 1750), a('gift', 1990), a('house', 2600)] },
];
export const GRIPES = ['“Will this affect my bins?” Resident', '“I would like it put back.” Resident', '“The dust has a taste. I have rated it.” Resident', '“My dog barked before it landed. He wants a fee.” Dog owner', '“Nobody told me. I was told, but nobody told me.” Resident', '“I had washing out.” Resident', '“It was louder than the leaflet said.” Resident', '“Can the next one be on a weekday?” Resident', '“I watched from the coach. Very moving. The coach moved.” Tourist', '“My house price went up. I am furious.” Resident', '“Was that the comet, or is there another?” Resident', '“The crater is off centre. I cannot unsee it.” Retired surveyor', '“I have parked in it.” Visitor', '“Is there a toilet?” Visitor', '“I blame the cyclists.” Resident', '“Lovely colours. One star.” Reviewer'];
export const OFFICER = {
  good: ['Approved. Please do not smile at me.', 'It is what they asked for. It never helps.', 'Correct, on paper. I live on paper.', 'I have stamped it. The stamp was the best part.', 'Good. I shall be here until nine.'],
  bad: ['That is not what the form says.', 'I will need the other form. The long one.', 'I had plans tonight. They were soup.', 'We tell them it was the wind.', 'Another one? I have only two pens.', 'Let us call it a rehearsal.'],
  miss: ['You hit the landscape. The landscape will write.', 'Nothing was damaged. I do not have a form for that.'],
  tall: ['It clipped something tall. Tall things do that.'],
  huge: ['The crater is wider than my map. I need a new map.'],
};
