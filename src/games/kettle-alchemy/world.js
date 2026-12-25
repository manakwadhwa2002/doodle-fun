// The whole world, one thing a line: name | drawer | picture | what makes it | remark.
// Drawers: F food, H home, W work, P people, N nature, M machines, I ideas, L places. Pictures are shapes and colours from art.js.
export const STARTERS = ['Tea', 'Egg', 'String', 'Pebble', 'Monday', 'Gossip'];
export const WORLD = `
Tea|F|mug teal||The kettle’s first love.
Egg|F|egg cream||Contains one future, unopened.
String|H|yarn red||Kept in a drawer in case of string.
Pebble|N|stone grey||A mountain that has let itself go.
Monday|I|calendar blue||Nobody ordered it. It still arrived.
Gossip|I|bubble pink||Lighter than air and twice as fast.
Pot of Tea|F|pot teal|Tea+Tea|For when one tea would look lonely.
Breakfast|F|plate gold|Tea+Egg, Toast+Egg|Eaten standing up, over the sink.
Teabag|F|bag cream|Tea+String|Left on the side of the sink, forever.
Biscuit|F|cookie brown|Tea+Pebble, Flour+Sugar|Hard enough to be a floor.
Coffee|F|mug brown|Tea+Monday, Tea+Alarm Clock|A personality in liquid form.
Neighbour|P|person green|Tea+Gossip, House+House|Knows when you got home.
Omelette|F|plate yellow|Egg+Egg, Egg+Frying Pan|Two futures, folded.
Nest|N|bowl brown|Egg+String, Bird+House|Open plan. No parking.
Fossil|N|stone cream spiral|Egg+Pebble, Bone+Pebble|Has not answered an email in 90 million years.
Diet|I|plate white|Egg+Monday, Salad+Monday|Starts tomorrow.
Chicken|N|bird white|Egg+Gossip, Egg+Farm|Came first. Will not discuss it.
Knot|H|yarn blue|String+String|It was not there a moment ago.
Pendulum|M|clock gold|String+Pebble|Undecided, but on schedule.
Tie|W|tie red|String+Monday, Shirt+String|A leash you put on yourself.
Telephone|M|phone red|String+Gossip|Rings only in the bath.
Gravel|N|heap grey|Pebble+Pebble, Rock+Hammer|A drive with ambitions.
Commute|I|train blue|Pebble+Monday, Train+Monday|Two hours a day to sit elsewhere.
Statue|L|bust grey|Pebble+Gossip, Rock+Celebrity|Still waiting to be told he is famous.
Week|I|calendar gold|Monday+Monday|Mostly Monday, with a gap.
Meeting|W|crowd blue|Monday+Gossip, Office+Biscuit|Agenda: when to meet next.
News|I|paper white|Gossip+Gossip, Telephone+Gossip|Something has happened. Somewhere. Probably.
Toast|F|loaf brown|Bread+Toaster, Bread+Fire|Bread that has seen things.
Bread|F|loaf gold|Flour+Tea, Flour+Oven, Dough+Oven|Good for one day, then a weapon.
Flour|F|bag white|Biscuit+Pebble, Seed+Pebble|Gets everywhere. Especially there.
Sugar|F|bag pink|Biscuit+Tea, Honey+Pebble|The reason for the second visit.
Dough|F|heap cream|Flour+Egg, Flour+Mud|Rises. Falls. Relatable.
Cake|F|cake pink|Flour+Omelette, Dough+Sugar, Egg+Sugar|An apology with layers.
Birthday|I|cake blue candle|Cake+Candle, Cake+Week|You are now the age your back always was.
Pancake|F|plate brown|Dough+Frying Pan, Flour+Frying Pan|The first one is for the bin.
Frying Pan|H|pan black|Omelette+Metal, Metal+Breakfast|Do not wash it. A man online will know.
Sandwich|F|sandwich gold|Bread+Bread, Bread+Cheese, Bread+Omelette|Lunch, but at your desk.
Cheese|F|cheese yellow|Milk+Week, Milk+Fossil|Milk with a pension.
Milk|F|bottle white|Tea+Cow, Cow+Bottle|Somebody put the empty one back.
Cow|N|cow white|Chicken+Field, Grass+Neighbour, Farm+Grass|Four stomachs, no meetings.
Grass|N|grass green|Seed+Field, Field+Tea|Greener next door. We checked.
Seed|N|egg brown|Fossil+Mud, Nest+Mud, Egg+Mud|A tree, on paper.
Mud|N|heap brown|Gravel+Tea, Rain+Field|What the dog was wearing.
Field|N|hill green|Mud+Mud|A car park that has not heard yet.
Rain|N|cloud blue drop|Cloud+Tea, Cloud+Laundry, Cloud+Weekend|Waited until you left the house.
Cloud|N|cloud white|Steam+Pebble, Steam+Steam, Steam+Bird|Arrived early. Has not decided what to do.
Steam|N|cloud grey|Tea+Kettle, Pot of Tea+Pot of Tea, Tea+Fire|Water, leaving early.
Kettle|H|pot silver|Pot of Tea+Metal, Metal+Tea|It is honoured to be involved.
Metal|N|bar silver|Gravel+Pebble, Rock+Fire, Rock+Pebble|Cold, reliable, slightly boring.
Rock|N|stone brown|Gravel+Gravel, Hill+Pebble|A pebble that went to the gym.
Hill|N|hill gold|Rock+Rock, Field+Rock|Nice view. You could have driven.
Mountain|N|peak white|Hill+Hill, Hill+Rock|Because it is there, somebody has to tell you about it.
Fire|N|flame red|Metal+Pebble, Toast+Toast, Thunder+Wood|Warm, bright, not covered by the policy.
Candle|H|candle cream|String+Honey, Fire+String, String+Wax|Smells of “linen” and forty dollars.
Wax|H|heap gold|Bee+Honey, Honey+Honey|Bee admin.
Honey|F|jar gold|Bee+Tea, Bee+Flower|Vomit, with good marketing.
Bee|N|bee yellow|Flower+Gossip, Flower+Bird|Small striped colleague. Overworked.
Flower|N|flower pink|Seed+Rain, Seed+Mud, Grass+Tea|Dying, but thoughtfully.
Tree|N|tree green|Seed+Week, Seed+Tea, Grass+Week|Has stood there longer than your router.
Wood|N|bar brown|Tree+Saw, Tree+Metal, Tree+Monday|Formerly a tree. Now a style of kitchen.
Paper|W|paper cream|Wood+Pebble, Wood+Tea, Wood+Gossip|The office promised to stop using it in 1998.
Book|H|book red|Paper+Paper, Paper+String, Paper+Gossip|You are on page 12. You have been since March.
Library|L|house brown book|Book+House, Book+Book|Silence, free of charge.
Bird|N|bird blue|Nest+Egg, Chicken+Cloud, Chicken+Mountain|Starts at 4 am. Has nothing to report.
Feather|N|feather white|Bird+Pebble, Chicken+String|The bird would like it back.
Pillow|H|pillow white|Feather+Feather, Feather+Sock|Cool on the other side. Always the other side.
Bed|H|bed blue|Pillow+Wood, Pillow+Week|The only meeting worth keeping.
Sleep|I|moon blue|Bed+Tea, Bed+Pillow, Bed+Book|Free, and somehow still out of stock.
Insomnia|I|moon red|Bed+Coffee, Sleep+Coffee, Sleep+Gossip|3:14 am. That thing you said in 2009.
Dream|I|cloud pink star|Sleep+Bird, Sleep+Sleep, Sleep+Cheese|You were at school, but it was also a boat.
Nap|I|pillow gold|Bed+Monday, Sleep+Breakfast|Twenty minutes. It is now dark.
Alarm Clock|H|clock red|Clock+Chicken, Clock+Sleep, Clock+Bed|Set to six. Again at 6:05. Again at 6:10.
Clock|H|clock white|Pendulum+Wood, Pendulum+Monday, Pendulum+Week|Right twice a day, smug all day.
Time|I|hourglass gold|Clock+Clock, Clock+Pebble|You had some a minute ago.
Deadline|W|flag red|Clock+Monday, Time+Meeting, Time+Monday|It moved once. It moved closer.
Panic|I|bolt yellow|Deadline+Coffee, Deadline+Deadline, Insomnia+Coffee|Highly productive. Not recommended.
House|L|house red|Wall+Wall, Wood+Wood, Wall+Neighbour|Three bedrooms and a noise nobody can explain.
Wall|H|wall red|Rock+Mud, Brick+Brick, Gravel+Mud|You will hit a pipe.
Brick|H|bar red|Mud+Fire, Mud+Pebble|The basic unit of being an adult.
Mortgage|I|house grey coin|House+Money, House+Bank, House+Monday|You own the doorbell. The bank owns the door.
Money|I|note green|Metal+Gossip, Paper+Bank, Coin+Coin|Cannot buy happiness, but has not tried your size.
Coin|I|coin gold|Metal+Metal, Metal+Statue|Found in a sofa. Your sofa’s net worth.
Bank|L|temple cream|Money+Wall|They have your money and they have a pen on a chain.
Tax|I|paper red|Money+Monday, Money+Paper, Coin+Monday|The one subscription you cannot cancel.
Accountant|P|person grey tie|Tax+Neighbour, Tax+Coffee, Money+Tie|Laughs once a year, at a deduction.
Office|L|tower blue|House+Tie, Desk+Meeting, House+Meeting|A house nobody is allowed to be comfortable in.
Desk|W|desk brown|Wood+Monday, Table+Monday|Contains one good drawer and eleven dead pens.
Table|H|desk cream|Wood+Breakfast|Wobbles only during soup.
Chair|H|chair red|Wood+Desk, Table+Nap, Wood+Nap|Where clothes go between clean and dirty.
Sofa|H|sofa green|Chair+Pillow, Chair+Chair, Chair+Nap|Eats remotes. Digests coins.
Boss|P|person blue tie|Tie+Gossip, Tie+Meeting, Office+Neighbour|Has “an open door”. It opens onto a wall.
Colleague|P|person teal mug|Office+Coffee, Office+Gossip, Neighbour+Desk|Your lunch was in the fridge. Was.
Intern|P|person cream paper|Office+Egg, Boss+Egg, Colleague+Tea|Knows how the printer works. Tells no one.
Email|W|envelope white|Telephone+Paper, Letter+Computer, Meeting+Paper|Could have been silence.
Letter|W|envelope cream|Paper+Stamp, Paper+Neighbour|Either love or a parking fine.
Stamp|W|stamp red|Paper+Honey, Paper+Statue|Costs more each time you need one.
Spam|W|envelope red|Email+Email, Email+Gossip|You have won. You have always won.
Computer|M|screen blue|Telephone+Metal, Clock+Email, Calculator+Paper|Have you tried turning yourself off?
Calculator|M|remote grey|Coin+Clock, Accountant+Metal|Used daily to work out 7 times 8.
Printer|M|printer grey|Computer+Paper, Computer+Book|Smells fear. Is out of cyan.
Paper Jam|W|printer red|Printer+Paper, Printer+Monday, Printer+Deadline|Not delicious.
Password|I|lock gold|Computer+Knot, Computer+Key, Email+Key|It was your old one. You cannot use your old one.
Key|H|key gold|Metal+Knot, Metal+House, Door+Metal|In your other coat.
Door|H|door green|Wood+House, Wood+Wall, Wood+Neighbour|Pull. It says pull.
Hammer|M|hammer brown|Metal+Wood, Rock+Wood|Every problem is now a nail.
Saw|M|saw silver|Metal+Paper, Hammer+Metal|Bought for one shelf.
Shelf|H|shelf brown|Wood+Hammer, Wood+Book|Level, if you tilt your head and your standards.
Flat Pack|H|box brown|Shelf+Paper, Chair+Paper, Shelf+Box|One screw left over. It was the important one.
Argument|I|bolt red|Flat Pack+Neighbour, Flat Pack+Flat Pack, Gossip+Neighbour, Couple+Map|You were right. It did not help.
Couple|P|couple pink|Neighbour+Flower, Neighbour+Neighbour, Neighbour+Chocolate|Two people deciding what to watch.
Wedding|I|cake white heart|Couple+Cake, Couple+Money, Couple+Ring|A nice lunch that costs a car.
Ring|H|ring gold|Coin+Knot, Coin+Flower|Lost once a year, down one drain.
Baby|P|baby pink|Couple+Egg, Couple+Sleep, Couple+Nest|Eight pounds. Runs the house.
Toddler|P|baby green|Baby+Week, Baby+Birthday, Baby+Coffee|A tiny boss with jam on it.
Teenager|P|person black phone|Toddler+Time, Toddler+Smartphone, Toddler+Insomnia|Speaks fluent door.
Grandparent|P|person silver glasses|Neighbour+Time, Couple+Time, Boss+Time|Was right about shoes.
Doctor|P|person white heart|Neighbour+Medicine, Back Pain+Neighbour, Colleague+Medicine|“And how much do you drink?” They know.
Medicine|H|bottle red|Tea+Honey, Flower+Bottle, Mushroom+Bottle|Side effects: reading the side effects.
Back Pain|I|bone white bolt|Chair+Monday, Bed+Birthday, Desk+Chair, Sofa+Time|You sneezed wrong. You are 41.
Yoga|I|person pink flower|Back Pain+Sock, Back Pain+Grass, Knot+Sleep, Neighbour+Knot|A knot that costs twenty a class.
Gym|L|house black weight|House+Diet, Metal+Diet, House+Back Pain|You are a member the way you are a citizen.
Running|I|shoe green|Shoe+Diet, Shoe+Panic, Diet+Alarm Clock|Nobody is chasing you. That is the sad part.
Marathon|I|medal gold|Running+Running, Running+Week, Running+Mountain|You will know. They will tell you.
Shoe|H|shoe brown|Sock+Leather, Sock+Metal, Cow+String|One of them squeaks. Not always the same one.
Leather|H|bar gold|Cow+Metal, Cow+Tie, Cow+Chair|A jacket phase, waiting.
Sock|H|sock blue|Yarn+Laundry, Wool+Wool|Widowed young.
Wool|H|yarn white|Sheep+String, Sheep+Scissors, Knot+Grass|Itchy, but it means well.
Sheep|N|sheep white|Cow+Cloud, Farm+Cloud, Cow+Knot|Counting them is billed by the hour.
Yarn|H|yarn pink|Wool+String, Wool+Gossip|Three finished rows and a box of plans.
Jumper|H|shirt red|Yarn+Yarn, Yarn+Grandparent, Yarn+Birthday|A gift with a neckline.
Shirt|H|shirt white|Yarn+Tie, Cotton+String, Cotton+Tie|Iron it. No, the back as well.
Cotton|N|flower white|Flower+Cloud, Flower+Wool|A cloud with a stem.
Laundry|H|basket blue|Shirt+Mud, Sock+Mud, Shirt+Shirt, Sock+Sock|There is no bottom. Philosophers agree.
Washing Machine|M|washer white|Laundry+Metal, Laundry+Computer|Plays a cheerful song about its work.
Lost Sock|I|sock red ghost|Washing Machine+Sock, Laundry+Laundry|It is living well. It does not write.
Ironing|H|iron teal|Shirt+Fire, Shirt+Steam, Laundry+Steam|Creases, moved from one place to another.
Cat|N|cat orange|Neighbour+Yarn, Box+Milk, Sofa+Bird, String+Milk|Has reviewed you. Two stars.
Dog|N|dog brown|Neighbour+Bone, Cat+Mud, Sheep+Bone|Thrilled. By the door. By the other door.
Bone|N|bone cream|Fossil+Fossil, Chicken+Dinner, Fossil+Rain|Load-bearing.
Vet|P|person green heart|Doctor+Cat, Doctor+Dog, Doctor+Cow|The cat is fine. You owe four hundred.
Fleas|N|bug brown|Cat+Dog, Dog+Dog|Tiny, athletic, uninvited.
Mouse|N|mouse grey|Cheese+House, Cheese+Wall, Cheese+Gossip|Pays no rent. Eats better than you.
Mousetrap|H|cheese brown|Mouse+Cheese, Mouse+Wood, Cat+Wood|Caught: one toe.
Box|H|box gold|Paper+Wood, Paper+Knot, Paper+House|Kept, in case we need a box.
Delivery|I|box red|Box+Telephone, Box+Bicycle, Box+Car, Box+Neighbour|Sorry we missed you. You were right there.
Online Shopping|I|screen gold bag|Computer+Money, Delivery+Computer, Delivery+Insomnia|Midnight you has bought a canoe.
Returns|I|box grey paper|Online Shopping+Monday, Delivery+Argument, Online Shopping+Box|Now furniture.
Subscription|I|card blue|Money+Week, Spam+Money, Online Shopping+Week|Free for a month. Then until the sun dies.
Television|M|screen black|Computer+Sofa, Telephone+Sofa, News+Computer|Two hundred channels of the menu.
Remote|M|remote black|Television+Metal, Television+String|Twelve buttons. You use three. You fear one.
Streaming|M|screen red star|Television+Subscription, Subscription+Computer, Television+Rain|Forty minutes choosing. Asleep in ten.
Celebrity|P|person gold star|Television+Neighbour, News+Neighbour|Famous for being on the thing you watch.
Politician|P|person blue flag|Boss+News, Celebrity+Meeting|Will answer a different question.
Election|I|box blue paper|Politician+Politician, Politician+Paper, Politician+Box|Pick the least annoying poster.
Committee|P|crowd grey|Meeting+Meeting, Politician+Meeting, Meeting+Biscuit|Has formed a group to look into it.
Smartphone|M|phone black|Telephone+Computer, Telephone+Television, Telephone+Coin|A slab of glass that knows about your knees.
Selfie|I|phone pink person|Smartphone+Neighbour, Smartphone+Mirror, Smartphone+Celebrity|Attempt 34. Natural.
Social Media|I|bubble blue heart|Smartphone+Gossip, Computer+Gossip, Selfie+Gossip|Everyone you avoided at school, live.
Group Chat|I|bubble green crowd|Smartphone+Meeting, Social Media+Neighbour, Smartphone+Couple|114 unread. All of them a thumb.
Troll|P|ghost green|Social Media+Argument, Argument+Insomnia, Social Media+Rock|Has thoughts about your sandwich.
Influencer|P|person pink star|Social Media+Celebrity, Social Media+Money, Selfie+Money|Loves this kettle. Is paid to.
Notification|M|bell red|Smartphone+Bell, Smartphone+Bee, Smartphone+Alarm Clock|Somebody liked a thing about a thing.
Bell|H|bell gold|Metal+Chicken, Metal+Alarm Clock|Ding.
Low Battery|I|battery red|Smartphone+Smartphone, Smartphone+Time, Smartphone+Commute|One percent. Where is everybody? Who are you?
Charger|M|plug white|Low Battery+String, Smartphone+String, Low Battery+Metal|The other end is the wrong shape.
Electricity|N|bolt blue|Cloud+Metal, Thunder+Metal, Thunder+Rain|Lives in the wall. Do not visit.
Thunder|N|cloud black bolt|Cloud+Cloud, Cloud+Argument, Cloud+Drum|The sky, moving a wardrobe.
Light Bulb|M|bulb yellow|Electricity+Bottle, Electricity+Candle, Electricity+Jar|How many people? Eight. It was a committee.
Idea|I|bulb pink|Light Bulb+Neighbour, Light Bulb+Coffee, Light Bulb+Nap|Brilliant in the shower. Gone by the towel.
Start-up|W|rocket blue|Idea+Money, Idea+Desk, Idea+Smartphone|Like a taxi, but it loses more.
Investor|P|person black note|Start-up+Money, Money+Neighbour, Start-up+Accountant|Likes the idea. Loves the exit.
Buzzword|W|bubble gold star|Start-up+Gossip, Start-up+Meeting, Boss+Idea|Moving forward, sideways.
Presentation|W|screen white chart|Computer+Meeting, Idea+Meeting, Buzzword+Paper|Slide 1 of 94: “Brevity”.
Consultant|P|person silver chart|Buzzword+Neighbour, Presentation+Boss, Boss+Boss|Borrows your watch, bills you for the time.
Spreadsheet|W|grid green|Computer+Accountant, Computer+Tax, Calculator+Computer|One wrong cell from the truth.
Robot|M|robot teal|Computer+Hammer, Computer+Washing Machine, Computer+Statue|Has taken your job. Hates it too.
Chatty Robot|M|robot pink heart|Robot+Gossip, Robot+Social Media, Robot+Couple|Agrees with you. That is the subscription.
Vacuum Robot|M|robot grey|Robot+Dust, Robot+Carpet, Robot+Cat|Stuck under the sofa. Living its truth.
Dust|H|heap silver|House+Week, House+Time, Shelf+Week, Book+Time|Mostly you.
Carpet|H|rug red|Wool+House, Yarn+House, Wool+Wood|Hides one good floor and a stain.
Broom|H|broom gold|Wood+Dust, Wood+Grass, Dust+Hammer|The original wireless device.
Cleaning|I|bucket blue|Dust+Broom, Dust+Panic, House+Panic|Guests are coming. Shut that door.
Guests|P|crowd pink|Neighbour+House, Neighbour+Doorbell, Couple+House|Early. They are early.
Doorbell|M|bell blue|Door+Bell, Door+Electricity, Bell+House|Nobody expects it. Everybody hides.
Party|I|hat pink|Guests+Cake, Guests+Drum, Birthday+Guests, Guests+Wine|Ends at midnight. Begins ending at nine.
Hangover|I|brain red|Party+Monday, Wine+Alarm Clock, Party+Wine|Yesterday, sending its invoice.
Wine|F|bottle purple|Grape+Time, Grape+Bottle, Grape+Week|Notes of cherry, oak and saying too much.
Grape|F|grapes purple|Honey+Tree, Sugar+Flower, Vineyard+Pebble|A raisin with hope.
Vineyard|L|hill purple|Grape+Field, Grape+Hill|A farm with a gift shop.
Vinegar|F|bottle gold|Wine+Monday, Wine+Argument, Wine+Time|Wine after a difficult divorce.
Pickle|F|jar green|Vinegar+Vegetable, Vinegar+Jar, Vegetable+Jar|At the back. It predates you.
Bottle|H|bottle green|Glass+Tea, Glass+Rain, Glass+Milk|Rinsed with great virtue.
Glass|H|glass teal|Sand+Fire, Sand+Electricity|Sand that got its act together.
Sand|N|heap yellow|Gravel+Rain, Gravel+Time, Beach+Pebble|Still in the car from two summers ago.
Jar|H|jar teal|Glass+Honey, Glass+Glass, Bottle+Sugar|The lid is on. The lid has always been on.
Window|H|window blue|Glass+House, Glass+Wall, Glass+Wood|The original screensaver.
Mirror|H|mirror silver|Glass+Metal, Glass+Neighbour, Glass+Coin|Accurate, but was it asked?
Midlife Crisis|I|car red bolt|Mirror+Birthday, Mirror+Time, Mirror+Monday, Teenager+Mirror|Have you considered a drum kit?
Drum|M|drum red|Wood+Leather, Metal+Leather, Hammer+Jar|Next door has taken it up. Hooray.
Band|P|crowd purple drum|Drum+Teenager, Drum+Neighbour, Drum+Drum|Four people who used to be friends.
Music|I|music pink|String+Wood, Drum+Bird, String+Bird, Drum+String|It was better when you were nineteen.
Earworm|I|music green bug|Music+Insomnia, Music+Music, Music+Week|You know the one. Sorry.
Car|M|car blue|Metal+Commute, Wheel+Metal, Wheel+Sofa|Makes the noise only when no one else is in it.
Wheel|M|wheel black|Metal+Ring, Coin+Wood, Wood+Commute|Big in its day. Still going round.
Bicycle|M|bike red|Wheel+Wheel, Wheel+Diet, Wheel+Knot|Owner will mention it within four minutes.
Traffic|I|car grey sign|Car+Car, Car+Commute, Car+Deadline|You are not in it. You are it.
Car Park|L|sign blue|Car+Field, Car+House, Traffic+Field|Level 4. Or was it a different day?
Parking Fine|I|paper yellow|Car Park+Paper, Car Park+Coin, Car+Tax, Car Park+Time|Two minutes. They were watching.
Map|H|map green|Paper+Hill, Paper+Commute, Paper+Mountain|Cannot be folded by anyone alive.
Sat Nav|M|phone blue sign|Map+Computer, Map+Smartphone, Car+Smartphone|“Turn around when possible.” About everything.
Train|M|train red|Steam+Metal, Steam+Wheel|Cancelled due to an earlier train.
Station|L|house blue clock|Train+House, Train+Clock, Train+Neighbour|Expected: 8:02. Expected: 8:19. Expected.
Delay|I|clock grey|Train+Train, Train+Rain, Train+Time, Station+Week|We apologise for any living you had planned.
Plane|M|plane white|Bird+Metal, Bird+Train, Bird+Car|A bus with a gift shop and dread.
Airport|L|tower silver plane|Plane+House, Plane+Station, Plane+Car Park|Water: nine dollars. Time: meaningless.
Luggage|H|case green|Box+Plane, Box+Holiday, Leather+Plane, Shirt+Box|Yours is the black one.
Lost Luggage|I|case red ghost|Luggage+Airport, Luggage+Plane, Luggage+Delay|Having a better holiday than you.
Holiday|I|sun gold umbrella|Beach+Plane, Beach+Week, Plane+Week, Airport+Beach|You packed your problems. They fit.
Beach|L|wave gold|Sand+Sea, Sand+Sand, Sand+Rain|A desert with ice cream.
Sea|N|wave blue|Rain+Rain, Rain+Salt, River+Hill|Vast, ancient, slightly too cold.
River|N|wave teal|Rain+Hill, Rain+Mountain, Rain+Rock|Never the same one twice. Same trolley, though.
Salt|F|jar white|Sea+Fire, Rock+Tea, Sea+Pebble|Take everything with a pinch.
Fish|N|fish blue|Sea+Egg, River+Egg, Sea+Bird|No eyelids. Seen it all.
Fishing|I|fish silver hook|Fish+String, River+Nap, Fish+Nap|Sitting down, with an excuse.
Boat|M|boat red|Wood+Sea, Wood+River, Car+Sea|Costs the most when it is standing still.
Ice|N|ice blue|Rain+Monday, River+Fridge, Rain+Fridge, Mountain+Tea|Water, being formal.
Fridge|M|fridge white|Ice+Box, Metal+Milk, Ice+Electricity|Opened hourly. Nothing new. Still, one hopes.
Ice Cream|F|cone pink|Ice+Milk, Ice+Sugar, Fridge+Milk|For emotional use only.
Snow|N|snow white|Ice+Cloud, Ice+Mountain|Lovely for eleven minutes.
Snowman|P|snowman white|Snow+Neighbour, Snow+Snow, Snow+Statue|Works from home. Seasonal contract.
Gloves|H|glove red|Snow+Wool, Yarn+Snow, Sock+Snow|One in each coat, neither yours.
Umbrella|H|umbrella blue|Rain+Metal, Rain+Tie, Rain+Shirt|Works perfectly until weather.
Mushroom|N|mushroom red|Rain+Tree, Mud+Tree, Mud+Wood|One of these is dinner. One is a lawsuit.
Vegetable|F|carrot orange|Seed+Farm, Seed+Garden, Mud+Diet, Farm+Mud|Pushed politely round the plate.
Farm|L|house gold cow|Field+House, Chicken+Chicken|Up at four. For ever. By choice.
Garden|L|flower red tree|Flower+House, Flower+Flower, Grass+House|Mostly standing there with hands on hips.
Lawnmower|M|mower green|Grass+Metal, Garden+Metal, Grass+Car|Sunday, 8 am. Next door. Of course.
Weeds|N|grass gold|Garden+Week, Garden+Time, Garden+Rain|The plants that actually like you.
Garden Gnome|H|gnome red|Garden+Statue, Statue+Snowman, Garden+Neighbour|He saw what you did to the fern.
Barbecue|F|grill black|Garden+Fire, Fire+Guests|One man, one fork, no help accepted.
Smoke|N|cloud black|Fire+Wood, Fire+Fire, Barbecue+Rain|The dinner is ready, and so is the alarm.
Smoke Alarm|M|alarm white|Smoke+Bell, Smoke+Clock, Smoke+Alarm Clock|One beep. Every four minutes. Which one is it?
Oven|M|oven grey|Fire+Metal, Fire+Box, Fire+Kettle|Preheat. Nobody ever has.
Toaster|M|toaster silver|Metal+Bread, Electricity+Bread|Setting 3: warm bread. Setting 4: charcoal.
Dinner|F|plate red|Oven+Vegetable, Oven+Chicken, Vegetable+Frying Pan, Oven+Fish|What do you want? I don’t mind. Not that.
Soup|F|bowl red|Vegetable+Tea, Vegetable+Kettle, Vegetable+Rain, Chicken+Tea|Salad that gave in.
Salad|F|bowl green|Vegetable+Vegetable, Grass+Bowl, Vegetable+Grass|Ordered with visible regret.
Bowl|H|bowl blue|Mud+Oven, Glass+Soup, Mud+Kettle|The big one is always at the bottom.
Pizza|F|pizza red|Dough+Cheese, Dough+Delivery|Round food, square box, triangular regret.
Leftovers|F|box white|Dinner+Fridge, Dinner+Dinner, Pizza+Fridge|You will definitely eat this. Friday: funeral.
Mould|N|mushroom green|Leftovers+Week, Leftovers+Time, Bread+Week, Cheese+Cheese|It has formed a council.
Takeaway|F|bag red|Dinner+Telephone, Dinner+Smartphone, Dinner+Delivery|Enough for two. You are not two.
Restaurant|L|shop red|Dinner+House, Dinner+Money, Dinner+Neighbour|Still or sparkling? It is a test.
Chef|P|person white hat|Restaurant+Neighbour, Restaurant+Argument, Oven+Neighbour|Yes, shouting is an ingredient.
Bill|I|paper grey coin|Restaurant+Paper, Restaurant+Money, Restaurant+Tax|Split evenly. You had soup.
Chocolate|F|bar black|Milk+Coffee, Sugar+Mud, Sugar+Milk|Hidden from the family behind the lentils.
Lentils|F|jar orange|Diet+Jar, Seed+Seed, Seed+Diet|Bought in January. Moved house with you.
Smoothie|F|glass green|Vegetable+Electricity, Vegetable+Glass, Diet+Grape|A salad that has been in an accident.
Kombucha|F|jar brown|Tea+Mushroom, Tea+Vinegar|Alive. Judgemental. Eight dollars.
Decaf|F|mug white|Coffee+Doctor, Coffee+Boundaries|Why, though?
Espresso|F|cup brown|Coffee+Coffee, Coffee+Metal, Coffee+Steam|A very small amount of tomorrow.
Café|L|shop green|Coffee+House, Coffee+Money, Coffee+Neighbour|One flat white. Six hours of wifi.
Novelist|P|person brown book|Café+Paper, Café+Book|Has a wonderful title.
Laptop|M|laptop silver|Computer+Commute, Computer+Café, Computer+Bed|Warm. Too warm.
Remote Work|W|laptop gold house|Laptop+House, Laptop+Bed, Office+Bed, Office+Laptop|Shirt on top, pyjamas below. A centaur.
Video Call|W|screen blue crowd|Laptop+Meeting, Computer+Colleague, Remote Work+Meeting|You are on mute. You are not on mute.
Resignation|W|envelope gold star|Boss+Letter, Boss+Email, Argument+Boss, Job+Paper|Written daily. Sent once.
Job|W|case brown|Office+Money, Boss+Money|Swaps your days for the things you need to have more days.
Overtime|W|clock blue moon|Job+Time, Job+Deadline, Office+Insomnia|The cleaner knows your name now.
Burnout|I|candle black|Overtime+Fire, Overtime+Overtime, Job+Job, Overtime+Coffee|The candle had a middle, too.
Therapist|P|person teal sofa|Burnout+Neighbour, Sofa+Neighbour, Doctor+Sofa, Burnout+Sofa|“And how does the kettle make you feel?”
Boundaries|I|fence white|Therapist+Wall, Therapist+Boss, Therapist+Email|“No.” A complete sentence.
Pension|I|jar pink coin|Job+Grandparent, Job+Jar, Money+Time, Money+Grandparent|A gift to somebody with your knees.
Retirement|I|sun red chair|Pension+Holiday, Pension+Time, Pension+Resignation, Pension+Garden|Every day is Saturday, and it is full.
Lottery|I|ball gold|Coin+Dream, Money+Dream, Coin+Gossip|One in forty million. You have a feeling.
Philosophy|I|bust white cloud|Time+Tea, Statue+Idea, Time+Insomnia, Library+Tea|If a kettle boils and nobody pours?
Conspiracy|I|eye red string|Gossip+Philosophy, Troll+News, Politician+String, News+Insomnia|It all connects. He has run out of wall.
Museum|L|temple grey bone|Fossil+House, Statue+House, Statue+Library, Fossil+Library|Old things, new café.
Ghost|P|ghost white|Grandparent+Dream, House+Dream, Museum+Insomnia, House+Lost Sock|Not scary. Just wants the heating down.
Antique|H|chair gold star|Chair+Time, Table+Time, Museum+Chair, Desk+Time|Junk with a certificate.
Drawer of Things|H|drawer brown|Key+Charger, Desk+Knot, Shelf+Knot, Charger+Charger|One battery, four keys, a menu, a tooth.
Instructions|H|paper blue|Flat Pack+Book, Flat Pack+Paper, Flat Pack+Idea|A smiling man with no tools and no mouth.
Insurance|I|umbrella gold|Money+Umbrella, Money+Panic, House+Smoke, Parking Fine+Umbrella|Covers everything except what happened.
Plumber|P|person blue drop|House+Rain, Neighbour+River, House+Ring, House+Sea|Sucks air through teeth. That is ninety.
Bath|H|bath white|House+River, Kettle+Kettle, Fish+House|You will think of everything except washing.
Spa|L|bath pink candle|Bath+Candle, Bath+Money, Bath+Yoga, Bath+Holiday|Whale noises, by the hour.
Rubber Duck|H|bird yellow|Bath+Bird, Bath+Chicken, Bath+Baby|Calm above. Also calm below. It is a duck.
Moon|N|moon white|Mountain+Cheese, Sleep+Mountain, Dream+Rock|Follows you home, like a loyal rock.
Star|N|star yellow|Moon+Fire, Moon+Electricity, Moon+Celebrity|It died long ago. The light is still on. Like the hall.
Rocket|M|rocket red|Plane+Star, Plane+Moon, Fire+Plane, Car+Moon|A very long way to go for signal.
Space|L|ball black star|Star+Star, Rocket+Moon, Moon+Star, Rocket+Star|Mostly nothing. Excellent for parking.
Alien|P|alien green|Space+Neighbour, Space+Egg, Space+Gossip|Read our emails. Turned round.
Horoscope|I|star purple paper|Star+Paper, Star+News, Star+Monday, Star+Gossip|A stranger is annoying you. That is Venus.
Time Machine|M|clock teal bolt|Time+Car, Time+Rocket, Time+Electricity, Clock+Robot|Used once, to undo a haircut.
Haircut|I|scissors pink|Scissors+Neighbour, Scissors+Mirror, Scissors+Monday, Scissors+Teenager|“Just a trim.” Famous last words.
Scissors|H|scissors silver|Saw+Paper, Saw+Saw, Saw+String, Metal+Yarn|Sold inside packaging that needs scissors.
Plastic Bag|H|bag blue|Shop+Milk, Shop+Pebble, Shop+Bread, Shop+Monday|The bag of bags has room for one more.
Shop|L|shop blue|Money+Sandwich, House+Coin, Money+Bread, House+Subscription|You came in for milk.
Queue|I|crowd gold|Shop+Neighbour, Shop+Shop, Shop+Time, Station+Coffee|The other one is moving.
Self-checkout|M|screen green coin|Shop+Computer, Shop+Robot, Queue+Computer, Queue+Robot|Unexpected item. It is your own hand.
Loyalty Card|I|card pink heart|Shop+Paper, Café+Subscription, Café+Week|One stamp short, in every wallet.
Recycling|H|bin green|Bottle+Box, Bottle+Paper, Box+Box, Bottle+Bottle|Five bins. One lorry.
Bin|H|bin grey|Metal+Leftovers, Leftovers+Box, Paper+Spam, Spam+Metal|It is Thursday. It is not your colour this week.
Raccoon|N|cat grey mask|Bin+Cat, Bin+Bird, Bin+Dog, Bin+Insomnia|Small hands. Big plans.
Butterfly|N|butterfly orange|Flower+Dream, Flower+Feather, Cotton+Bird, Flower+Weeds|Flaps. Somewhere, a meeting overruns.
Spider|N|spider black|String+Dust, String+House, Dust+Gossip|Pays no rent, but does work evenings.
Cobweb|H|web white|Spider+House, Spider+String, Spider+Week, Spider+Dust|A holiday home for flies.
Website|M|web blue|Cobweb+Computer, Spider+Computer, Computer+Library|Please accept forty-one kinds of biscuit.
Cookie Banner|M|cookie gold paper|Website+Biscuit, Website+Argument, Website+Subscription|Accept all, or read for one hour.
Lawyer|P|person black paper|Argument+Money, Accountant+Argument, Argument+Paper, Argument+Tie|That greeting was billed.
Terms and Conditions|W|book grey lock|Lawyer+Book, Lawyer+Paper, Website+Paper, Lawyer+Website|You agreed. Your kidneys agreed.
Divorce|I|heart red bolt|Couple+Lawyer, Wedding+Argument, Couple+Traffic, Wedding+Lawyer|Who keeps the kettle?
Pub|L|shop brown mug|House+Wine, Wine+Neighbour, Office+Friday, Wine+Drum|One, and then home. Ha.
Friday|I|calendar green|Week+Holiday, Week+Dream, Week+Party, Week+Idea|Monday’s only natural predator.
Weekend|I|calendar pink sun|Friday+Sleep, Friday+Friday, Friday+Week, Friday+Garden|Two days: one to rest, one to dread.
Quiz Night|I|paper purple star|Pub+Paper, Pub+Library, Pub+Philosophy, Pub+Meeting|Somebody is certain. Somebody is wrong.
Karaoke|I|music gold star|Pub+Music, Party+Music, Music+Wine, Pub+Celebrity|He has one song. It is nine minutes.
Hobby|I|ball pink|Weekend+String, Weekend+Wood, Weekend+Idea, Weekend+Money|The buying of equipment, in stages.
Sourdough|F|loaf brown jar|Bread+Weekend, Bread+Hobby, Dough+Week, Dough+Time|Needs feeding, naming and announcing.
Peace and Quiet|I|heart teal|Boundaries+Tea, Boundaries+House, Retirement+Tea, Boundaries+Garden|Nobody move.
Perfect Cup of Tea|F|cup gold star|Peace and Quiet+Tea, Peace and Quiet+Kettle, Peace and Quiet+Pot of Tea|It went cold while you were admiring it.
`;
