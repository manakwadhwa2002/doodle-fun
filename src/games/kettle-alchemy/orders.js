// Three days of twelve customers: who | what they say | what will do | what they say when it does.
export const ORDERS = `
Commuter|Something hot that is not tea. I have a train to miss.|Coffee,Espresso,Soup|Perfect. Now I am awake and late.
Landlady|I need someone who hears everything. For the stairwell.|Neighbour|She has already told me about you.
Nervous man|I have an interview. Something for round my neck.|Tie|I look like my father. Good.
Sailor|I want a string that has made a decision.|Knot|Firm. I respect that.
Woman in the rain|It is falling on me. I want it to fall on something else.|Umbrella|It has turned inside out. Lovely.
Birthday guest|Tall, sweet and about to be set on fire. He is forty.|Cake,Birthday|He cried. We are calling it joy.
New owner|Four walls and a roof. The bank said I could dream.|House,Mortgage|Only thirty years to go.
Bad cook|A machine that makes bread smaller and darker.|Toaster|It has one setting: regret.
Tired director|I have worked every weekend since spring. What do I have?|Burnout,Back Pain,Insomnia|That is the one. I shall schedule it.
Homeowner|Water is coming through the light. Send a person.|Plumber|He whistled. That is never cheap.
Traveller|My bag went round the belt without me. What is that called?|Lost Luggage|It sent a postcard.
Student|Dinner from last night, but with more character.|Leftovers,Mould|It moved. I respect it now.
Schoolteacher|Something that swings and proves a point.|Pendulum|To and fro, like my class.
Farmer|I like eggs. I would like someone to make them.|Chicken,Farm|She looked at me and sat down.
Manager|I need an hour in which nothing happens to six people.|Meeting,Committee|Wonderful. We agreed to meet again.
Builder|My drive is bare. Small grey things, please, and many.|Gravel|It crunches. I have arrived.
Night nurse|I want to close my eyes and have it work.|Sleep,Nap|Zzz. Keep the change.
Uncle|A gift for a boy. I do not like his parents.|Drum|They have stopped answering my calls.
Dog walker|I have a lead. There is nothing on the end of it.|Dog|He has eaten the lead.
Librarian|Something long that people pretend to have finished.|Book,Terms and Conditions|I loved the ending, I expect.
Unhappy pair|We agree on nothing. We want somebody to charge us for it.|Lawyer,Therapist,Divorce|For once, we both said yes.
Founder|My slide says “growth”. Now I need someone to believe it.|Investor|He owns my chair now.
Gardener|Someone small to guard the lawn. He must not talk.|Garden Gnome|He is looking at my window.
Shopper|What keeps telling me there is something in my bag?|Self-checkout|Unexpected customer in the kettle area.
Clerk|I have a wall. It needs all the days until Sunday.|Week|Seven. I had hoped for fewer.
Sculptor|Someone important who can hold a pose.|Statue,Celebrity|He has not blinked once.
Secretary|A machine that rings only when I sit down.|Telephone|I sat down. It rang.
Bored widow|The latest on everybody. Printed, if possible.|News|I knew it. I knew it first.
Apologetic man|It smells nice and it says sorry for me.|Flower|She asked what I had done.
Baker|I have an oven and good arms. What goes in?|Dough,Flour,Bread|It rose. More than I did today.
Cat person|I want to be ignored by something soft.|Cat|He has taken my chair. I am honoured.
Office worker|I would like a machine to shout at.|Printer,Computer,Paper Jam,Washing Machine,Robot,Self-checkout|It blinked at me. We are at war.
Man in new shoes|I would like to sing badly in front of colleagues.|Karaoke|Nobody will mention it. Ever.
Reader of skies|Tell me the stars are to blame.|Horoscope|A stranger will overcharge me. Thank you.
Grandmother|Two weeks, no email, sun if there is any left.|Holiday,Retirement|I have packed four cardigans.
The kettle|A cup of tea. A perfect one, when nobody needs anything.|Perfect Cup of Tea|Oh. So this is what it is for.
`.trim().split('\n').map((l) => { const [who, ask, ok, thanks] = l.split('|'); return { who, ask, ok: ok.split(','), thanks }; });
export const NOTHING = ['They nodded politely and went home.', 'Damp. That is all we can report.', 'The kettle has seen this before. It did not work then.', 'A committee will look into it. Do not wait up.', 'They exchanged cards. Nothing will come of it.', 'Brave. Wrong, but brave.', 'It made a small noise and an apology.', 'Technically soup. Legally nothing.', 'They would rather just be friends.', 'The kettle pretended not to see that.', 'Somewhere, a chemist felt a chill.', 'Both are fine. Neither has changed.', 'We tried it twice, to be fair to you.', 'It smelled of a rented flat for a moment.', 'An interesting idea. That is not praise.', 'The result was a long silence.', 'They have asked not to be seated together again.', 'Warm, but only in temperature.', 'Your enthusiasm has been noted and filed.', 'No reaction. Much like the 9 am call.'];
export const TWICE = ['Now you have two. Then one. Then a lesson.', 'More of the same. The same agrees.', 'It is beside itself. Nothing else happened.', 'Twice nothing is still a good try.', 'A matching pair. That is all it is.'];
export const WRONG = ['No, thank you. I have one at home.', 'That is not what I said. It is what you heard.', 'Closer than my last kettle. Not close.', 'I will pretend you did not bring me that.', 'Lovely. For somebody else.', 'Is this a joke? It is quite good. No.', 'I asked nicely and this is what I get.'];
