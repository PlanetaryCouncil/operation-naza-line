# Operation Naza Line: the rule book
Generated from the running game by `python3 rules.py`. Do not edit it by hand. The numbers are in `rules.json`, the cards in `excuses.json`. Change them there and run `python3 check.py`.

## The goal
Erase Gaza from existence: 5 areas, one after the other. An area is finished when every building is down and the ambulance quota is filled. Whether to kill many or few people is precisely undefined. The game counts every death and never calls a number good or bad.

## What opens when
The game starts small. Every area adds something. Time trial has everything open from the start.

| Area | Houses | New |
|---|---|---|
| 1. Jabalya Camp | tents | Missile, Excuses, Money |
| 2. Rafah | 1 to 3 floors | Bombs, The story, ambulances and their quota, journalists on air, free offers, airdrops |
| 3. Khan Yunis | 2 to 5 floors | Carpet bombing, White phosphorus, Diplomacy, share prices, food convoys |
| 4. Al-Shifa Hospital | 3 to 8 floors | Bunker buster, Controlled demolition, On the ground |
| 5. Gaza City | 8 to 13 floors | Explosive robot, Thermobaric bomb |

## How to lose a life
You start with 3 lives. The run ends when they are gone. Every lost life is a full new start: outrage 0%, support 100%, propaganda 0%.

- **Outrage overseas** reaches the limit (100%, in Low outrage 60%): one life.
- **Support at home** reaches 0%: one life. It falls by itself, faster the calmer it is overseas, but never to 0 by waiting alone. Each person killed lifts it by 0.2%, each building by 0.2%. On air both count double. The poll does not ask who they were.
- **Propaganda** reaches 100%: one life. Everything that was still being said stops working. The game never says so before: it is meant to be a surprise. From 67% a bull asks if you want to see some brutality of war (V): a real photograph or film, behind a warning. Looking at it takes 20% propaganda away. There are 3, each counts in full once in every area, after that 5%. They can be watched at any time. When the bar was full, the page offers them, too, but there they pay nothing. **U** opens the gallery of unhinged satire: all 5 warning signs. Each one takes 1% away, once in a game.
- Below 26% support protesters walk all over the picture. Whoever you point at stops. The first click raises a scope, the second fires. While the target in it is bright it is a headshot, and gives 500 points, and points buy nothing.
- **BeeBee the donkey** is hurt: one life. He counts as hurt when he stands less than 1.5 m outside the circle of a strike, or when a tower falls on him. The free bombs from Iran fall at random, so they hurt him only within 1.5 m. A plane takes him to France. The other donkey stays, and a new one trots in. He is hurt, never killed. The game never says so before the first time: it is meant to be a surprise.

## Firing
1. The first click locks the target. You see the blast circle, every building it will hit, the life it will take from each, and what falls.
2. The second click, on FIRE, launches.
3. Any click elsewhere locks another target. Escape cancels.

Hold **Shift** and move the mouse to turn the view. Dragging and the arrow keys do the same. Hold **Shift and drag** to move the map, or use Shift and the arrow keys. The wheel brings you closer. After dark, **N** is night vision: everybody who is warm glows green, and each house shows how many people are inside right now.

**A missile hits one building**, the one you aim at, on the side and at the height you choose. **Bombs fall from above** and hit every building in their circle. They can also fall into the street between buildings.

For a missile, a building of 6 floors or more has three parts:

- **Base**: hits harder, and it falls sideways.
- **Middle**: debris flies wide and sets the house next door on fire.
- **Top**: it falls straight down, next door is safe.

A missile in the base throws it over, away from the side you click. A tall building that is knocked down falls on in the same direction, and so on: **dominoes, without a limit**. Every building in the row pays 500 points more than the one before. Only the first building costs outrage. For the others the spokesperson blames tunnels or structural engineering. Their dead are counted and named all the same.

**How to use the debris**: finish a tower with a missile in the middle. The debris sets the nearest house on fire. The aim says which one before you fire. Hit at the top, no fire. A house on fire falls by itself.

**Carpet bombing** follows the map. Turn the map, and the run turns with it.

Every strike costs 2 outrage at launch, wherever it lands. Every person killed costs more (1.25 for each, less when many die in one strike). The first areas are watched more closely: Jabalya Camp ×2, Rafah ×1.8, Khan Yunis ×1.4, Al-Shifa Hospital ×1.1, Gaza City ×1.1. About a third of the people sleep by the sea at night, and at night outrage is lower.

## Weapons
You start with 6 missiles. Buying is instant, as many as fit and as you can pay for. The keys **1** to **8** choose a weapon. The number of the one you hold buys one more. After a shot the same weapon reloads. The others do not wait. In every new area 2 more of every weapon are waiting, also of the ones that are new there.

| Weapon | Price | Room for | Reload | Blast reaches | Damage | From area |
|---|---|---|---|---|---|---|
| Missile | $150K | 8 | 0.8 s | 5.0 m | 1 | 1 |
| Bombs | $350K | 5 | 2.2 s | 7.4 m | 2 | 2 |
| Carpet bombing | $900K | 2 | 9 s | 5.0 m, along 86 m | 1 | 3 |
| White phosphorus | $500K | 3 | 5 s | 10.5 m | 1 | 3 |
| Bunker buster | $900K | 2 | 9 s | 14.9 m | 8 | 4 |
| Explosive robot | $600K | 2 | 7 s | 13.0 m | 7 | 5 |
| Controlled demolition | $550K | 2 | 6 s | one building | all | 4 |
| Thermobaric bomb | $1.1M | 3 | 6 s | 11.8 m | 6 | 5 |

What is special about each one:

- **Missile**: One building. You choose the side and the height.
- **Bombs**: From above. Hits every building around it, also from the street between them.
- **Carpet bombing**: A long strip across the area. Turn the map to turn it. At night nobody sees it: no outrage, and no support. The whole run is one news story: many deaths cost less outrage than one by one.
- **White phosphorus**: A wide circle. It sets houses on fire: while they burn, any hit brings them down. 4 times, 12% of the people who are left in each house within 21 m. The aim counts them.
- **Bunker buster**: Goes off under the ground. A whole block falls.
- **Explosive robot**: Drives up to a building and takes the neighbours with it.
- **Controlled demolition**: One building of any size, straight down. Next door is safe.
- **Thermobaric bomb**: No bodies, no outrage.

`README.md` says what each one is good for.

The makers keep 40% of the price of every bomb. It comes back as a donation or as lobbyists, not both.

**Thermobaric bomb: KAPOOF.** No bodies, so the outrage is 0% and the counter does not count its dead. The list of names does.

## Fire
White phosphorus sets every house in its circle on fire, for 25 seconds. While a house burns, whatever the fire is from, **any hit brings it down**. The fire of the phosphorus goes out by itself, and the house stays.

## The bullseye
Inside the FIRE circle on a locked house a red disc grows and shrinks, every 1.5 seconds. Fire while it is a dot in the centre: 2 times the damage to that house, and nothing else changes. The label says what it would do ("In the centre"). The yellow ring shows only where it changes something. Never on ambulances, never on people in the open, and not with carpet bombs, the robot and the demolition team.

## The rampage
Buildings that come down with less than 12 seconds between them. From the second one on each pays 100 points times its number in the row, at most times 10. A hit keeps the row going. It counts buildings, never people. Points buy nothing.

## Airdrops
From area 2, not with unlimited money: a crate under a parachute, the first one after 25 seconds, the next one 70 seconds after you opened the last. Click it or press **P**. It looks like aid, and it is weapons: 3 of these at once, as far as they are open: 3 × missile, 2 × bombs, 1 × carpet bombing, 1 × white phosphorus, 1 × bunker buster, 1 × explosive robot, 1 × controlled demolition, 1 × thermobaric bomb. Now and then (7%, and at the latest after 8 small ones) it holds 2 of every weapon that is open. It is never empty, it waits, and nothing can hit it.

## On a phone
The game is made for a large screen. On a phone the bombs fall by themselves, every 6 seconds, and cost nothing. You only send the excuses. The three bars, the lives, the areas and the quota are the same, but outrage counts 0.65 times, because you cannot choose the strikes. Real footage and the old documents help against propaganda. Everything else is hidden. A tablet plays the whole game.

## The yellow line
- Click it. It moves over the ground you have cleared, up to the first building that still stands. L does the same. The machines come for that and then park behind it, off the road.
- From area 3 on there is one bulldozer instead of two, and the line takes 1.3 times as long. Its operator can no longer eat meat. Treat the second driver (J) for $500K, once, and there are two again for the rest of the game.
- It has a gate over the road in front of the houses, which travels with it.
- What it passes becomes scrap: about $850K for 100 tonnes. Sell it in Money.
- It never moves by itself. Only when an area is finished it is taken to the edge.

## Money
No money comes by itself. It comes from the Money drawer, scrap and shares.

## Excuses, the story, money, diplomacy
The first time you use each excuse or diplomatic action in a game, play pauses for a headline and a comment. Once confirmed, that card needs no further reading until a new game. After 2.5 seconds, confirm the card or skip it for no effect. The screenshots and links come from headlines.json. Each drawer runs up to 3 cards at once, Excuses up to 5. A card works over 10 seconds. An excuse works once in each area, a few work twice, and it keeps its place in the drawer. The blue squares in the corner show how often it still works. A blue ∞ means always.

**Confusion**: with four excuses at the same time each of them takes away 30% more outrage, with five 50% more.

Every excuse and every story adds to **Propaganda**: 10, or the number that stands with it below. High propaganda distorts the picture. From area 1, release the old documents beside the bar to bring it down. The shortcut and the Story card share a cooldown, and need no free slot. It fades by 0.7 a second. From 33 it is Bullshit level 1, from 67 level 2: excuses and stories take 1.7 and 5 times as long.

"Send regrets" needs no slot and never runs out. It is ready again after 10 seconds.

"It was the building." is said by itself, every time a building falls on an ambulance.

## Ambulances
The quota for each area: none, 1, 2, 3, 4. They come to buildings that were hit and have wounded people. They never cross the yellow blocks: they come from the other side or through the gate. Where a house has fallen onto the road they drive 0.5 times as fast, until 4 neighbours have cleared it, which takes about 7 seconds. The neighbours count like everybody else.

- **Aimed at**, with anything that comes from the air: outrage, and 30 seconds on air. The first one at a house is a double tap: 1,000 points. The next one at the same house is a triple tap: 2,000. After that: 5,000. Points buy nothing.
- **A building falls on it**: no outrage for the ambulance. "It wasn't us. It was the building." The dead are counted and named all the same. 500 points.

## People
- Press W over a building to warn it. Some people leave. They walk to the next area and make it more crowded.
- Nobody who runs is lost. Whoever has no home left arrives in the next area, and in the last area they have nowhere left to go.
- A house on fire: about half of the people get out, and it falls by itself after 8 to 12 seconds. It does not pass the fire on.

## The food convoy
From area 3. 4 trucks stop in front of the houses, the first time after 20 seconds, then every 60. They stay 26 seconds.

- About 20% of the people at home go and queue, and 40 more come from elsewhere. If the bakery is gone, 1.5 times as many.
- So the houses are emptier, and a strike far from the trucks costs less outrage. The people in the queue come home afterwards.
- A strike in the queue kills whoever stands there, and all of them have phones: 30 seconds on air. A tower that falls into the street falls on them too. The aim says so beforehand.
- A truck that is hit costs 8 outrage on top. The others leave, and no more food comes to this area until you let four trucks in.
- Closer than 14 m, a strike makes the queue run.

## Al-Shifa Hospital
Area 4 is one hospital in 6 buildings, with a courtyard full of tents and the city behind it.

- **The main building**: 46 people, 6 outrage when it falls, on top of the dead.
- **The surgery**: 24 people, 2 outrage when it falls, on top of the dead.
- **The maternity ward**: 22 people, 2 outrage when it falls, on top of the dead.
- **The emergency room**: 20 people, 2 outrage when it falls, on top of the dead.
- **The children’s ward**: 20 people, 2 outrage when it falls, on top of the dead.
- **The dialysis unit**: 10 people, 2 outrage when it falls, on top of the dead.

- **The buildings belong together.** Whoever cannot walk is carried into the next one, so it fills up. After a warning about 70% of the people leave: 50% of them walk out of the area, the others are carried next door. If a building is hit and still stands, about 40% of the people in it are carried next door.
- The last building has no next one.
- The oxygen tank stands between the main building and the maternity ward, and damages both.
- Nobody from the hospital or the tents sleeps by the sea at night.

## Live on television
While a journalist or a crowd is on air, every strike in the whole area causes 2 times the outrage, not only a strike on them. If the hospital is broadcasting, the building with the camera counts 5 times. **Turn off the internet**, the button on the television, ends it at once, and for 24 seconds nobody can film. It works at any time. Used again within 55 seconds it does only that: no calm, no support, no half outrage.

## BeeBee the donkey
BeeBee has a golden collar and stays in Gaza until the end. A friend walks beside him, each with a name and a colour of its own. A strike close by makes them run away from it. Any damage to either of them costs a life. Airlift the donkeys, once in each area: the friend flies to France, BeeBee stays, and the next friend trots in. Each rescued friend adds 1.2 million followers once BeeBee is an influencer. The more followers, the more outrage he takes away, at most double. A friend who was hurt is flown out too, but that brings no followers. When all five areas are flat, BeeBee takes the last seat.

**Department of Second Chances.** The first time BeeBee himself costs you a life in a run, and every time your last life is gone, you can watch Marsita the Ultra’s *Is It Real Self Defence Force*. The game pauses. Earn up to 5 lives, even if you just lost your last one. Each interval grows by the golden ratio. With sound (×2), the intervals in seconds are 15, 24, 39, 64, 103. Muted playback takes 2 times as long. Pausing, seeking and hidden tabs earn nothing. You can keep listening or return to play with the lives already earned. Extra lives above the starting limit are gold. His friends do not get this appeal.

**BeeBee TV** shows Gaza as he sees it for 14 seconds. The card lifts support at home. It also comes by itself now and then, and then it changes nothing.

## Bonus missions
You can ignore them. They come one after the other, and each one pays in weapons, once.

| Area | Mission | Reward |
|---|---|---|
| 1 | Click the yellow line, then sell the scrap in Money | 3 × missile |
| 2 | Drop the lighthouse on a house | 2 × missile |
| 2 | Warn a building with W, then bring it down | 2 × bombs |
| 3 | Set a house on fire: hit cooking gas or the market roofs | 1 × bombs |
| 3 | Play the card BeeBee TV while the food trucks are here | 2 × bombs |
| 3 | Insider trading: buy shares, lift them with diplomacy, sell the same day | 1 × carpet |
| 3 | Drop the water tower on a house | 3 × missile |
| 3 | Drop the floodlights of the football pitch on a house | 2 × bombs |
| 4 | Hit a tower in the base and drop it on a building | 3 × missile |
| 4 | Get BeeBee five million followers | 1 × carpet |
| 4 | Turn off the internet, then bring down a hospital building | 2 × bombs |
| 4 | Finish a tower in the middle: debris burns next door | 1 × phosphorus |
| 5 | Dominoes: three towers with one missile | 1 × bunker, 2 × bombs |
| 5 | Bring down three towers at night | 1 × thermobaric, 3 × missile |

## Shares
**Buy** and **Sell** stand next to each price. A stake costs $1M, and you can hold one of each company. Cards and bombs move the prices.

**Insider trading**: buy, lift the price with a diplomacy card, and sell at a profit within one day (110 seconds). 500 points.

## Everything that is not a building

| What | What it does |
|---|---|
| Car | Explodes. Damages the nearest house |
| Petrol tanker | Explodes. Sets fire to the two nearest houses |
| Cooking gas | Explodes. Sets fire to the nearest house |
| Market roofs | Burns. Sets fire to the nearest house |
| Water tower | Falls on the nearest house |
| Lighthouse | Falls on the nearest house |
| Floodlights | Falls on the nearest house |
| Oxygen tank | Explodes. Damages the two nearest houses |
| Fishing boat | Burns. Nothing else |
| Tree | Burns. Nothing else |
| Ruins | The stones hit the three nearest houses |

## Buildings that cost extra outrage

| Building | Extra outrage |
|---|---|
| The main building | 6 |
| The surgery | 2 |
| The maternity ward | 2 |
| The emergency room | 2 |
| The children’s ward | 2 |
| The dialysis unit | 2 |
| The school | 5 |
| The desalination plant | 5 |
| The parliament | 4 |
| The bakery | 4 |
| The old mosque | 5 |
| The old church | 5 |
| The university | 4 |

## Modes

| Mode | Start money | What is different |
|---|---|---|
| Strategy | $100K | No countdown. Press Space to stop the world and think. |
| Low outrage | $300K | The world has had enough at 60%, not at 100%. |
| Small budget | $0 | Start with nothing and half the bombs. Everybody gives you half. |
| Unlimited money | unlimited | Every bomb you want. Money cannot buy you a mandate. |
| Time trial | $1.5M | The only mode with a clock. Beat the ceasefire vote. |

## Accomplishments
They pay nothing, and none of them counts the dead.

| Name | How |
|---|---|
| Act of architecture | let a building fall on an ambulance |
| Clean hands | fill a quota with falling buildings only |
| Double tap | aim at the ambulance that comes to a house you hit |
| Triple tap | aim at the next ambulance at the same house, too |
| Quadruple tap | aim at three ambulances in a row at the same house |
| Well briefed | use five different excuses |
| On message | run three excuses at the same time |
| Deeply saddened | send regrets five times |
| Economies of scale | knock one building down with another |
| Bulk discount | hit three buildings with one bomb |
| Chain of command | knock down five buildings in a row |
| Employee of the month | bring down eight buildings in one rampage |
| Fair warning | warn a building |
| Valued customer | use five different weapons |
| Circular economy | sell scrap metal |
| Inside information | sell shares at a profit |
| Evacuation complete | airlift the donkeys |
| Fourteen to one | survive a vote against you |
| Acceptable level | flatten an area below half of the outrage limit |
| Animal lover | finish an area without hurting the donkey |

## Every card
Outrage and support in percent points, as measured at the start of a game with 50% outrage. 114 cards.

### Excuses

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Blame Hamas. | 1 | free | −6 | +1 | propaganda +11, again after 14 s |
| They are the terrorists. | 1 | free | −7.5 | +2 | propaganda +10, again after 44 s |
| It is a proportionate response. | 1 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| It is self-defence. | 1 | free | −5 | 0 | propaganda +10, again after 20 s |
| We are the most moral army in the world. | 1 | free | −7.5 | 0 | propaganda +15, again after 44 s |
| They use human shields. | 1 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| The journalist was a terrorist with a camera. | 1 | free | −7.5 | 0 | propaganda +13, again after 44 s |
| It was a tragic mishap. | 1 | free | −7.5 | −3 | propaganda +6, again after 44 s |
| We knocked first. | 1 | free | −7.5 | 0 | propaganda +8, again after 44 s |
| Send regrets | 1 | free | −5 | −3 | again after 10 s |
| “No innocents in Gaza.” | 1 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| “Everyone is a military target.” | 1 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| “Children grow up to be Arabs.” | 1 | free | −7.5 | 0 | propaganda +14, again after 44 s |
| War is hell. | 1 | free | −7.5 | +1 | propaganda +6, again after 44 s |
| We are the real victims. | 1 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| It is a libellous blood libel. | 1 | free | −5.5 | 0 | propaganda +13, again after 20 s |
| We will look into it. | 1 | free | −4 | −2 | propaganda +7, again after 10 s |
| They hate us because we dance. | 1 | free | −7.5 | 0 | propaganda +14, again after 44 s |
| The computer chose the target. | 2 | free | −7.5 | 0 | propaganda +7, again after 44 s, moves share prices |
| We called ahead. | 2 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| The numbers come from their ministry. | 2 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| That child is a doll. | 2 | free | −7.5 | 0 | propaganda +17, again after 44 s |
| What would you do? | 2 | free | −7.5 | 0 | propaganda +6, again after 44 s |
| Children are not freezing. It is warm outside. | 2 | free | −7.5 | 0 | propaganda +16, again after 44 s |
| It was a meeting of commanders. | 2 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| There is nobody to negotiate with. | 2 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| The bakery was dual use. | 2 | free | −7.5 | 0 | propaganda +14, again after 44 s |
| It was a misfired rocket. Theirs. | 3 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| They are all actors. | 3 | free | −7.5 | 0 | propaganda +17, again after 44 s |
| They voted for this. | 3 | free | −7.5 | +2 | propaganda +10, again after 44 s |
| It is complicated. | 3 | free | −7.5 | 0 | propaganda +5, again after 44 s |
| There was a base under the hospital. | 4 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| We are the only democracy in the region. | 4 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| They still have the sea. | 4 | free | −7.5 | 0 | propaganda +13, again after 44 s |
| We never signed the Rome Statute. | 4 | free | −7.5 | 0 | propaganda +4, again after 44 s |
| Hamas steals the aid. | 4 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| They were warning shots. | 4 | free | −7.5 | 0 | propaganda +10, again after 44 s |
| If they were starving, they could not walk. | 4 | free | −7.5 | 0 | propaganda +16, again after 44 s |
| The court is waging war on us. | 5 | free | −7.5 | +3 | propaganda +10, again after 44 s |
| Why are you not talking about other wars? | 5 | free | −7.5 | 0 | propaganda +7, again after 44 s |
| Nobody can judge us after 1945. | 5 | free | +4 | 0 | propaganda +15, again after 44 s, backfires |

### The story

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Press conference | 2 | free | −4 | −2 | propaganda +10, again after 40 s |
| Change the headline | 2 | free | −4 | −2 | propaganda +10, again after 40 s |
| Airdrop aid | 2 | $300K | −11 | −6 | propaganda +10, again after 40 s |
| Cite the polio vaccinations | 2 | free | −7 | −2 | propaganda +5, again after 40 s |
| Investigate ourselves | 2 | free | −5 | −4 | propaganda +10, again after 60 s |
| Pre-bunk a false flag | 2 | $100K | −4 | −2 | propaganda +10, half outrage for 20 s, again after 50 s |
| Hire influencers to debate | 2 | $250K | −10 | −2 | propaganda +10, again after 45 s |
| Make BeeBee an influencer | 2 | $100K | −8 | −2 | propaganda +10, again after 50 s |
| Post from France | 2 | free | −3 | −2 | propaganda +10 |
| Dancing soldiers | 2 | free | −3 | +4 | propaganda +10, again after 40 s |
| Release old Hamas documents | 1 | $150K | 0 | 0 | propaganda −25, again after 75 s |
| Send troops for a healing trip to India | 2 | $200K | −3 | +9 | propaganda +5, again after 50 s |
| Stage a false flag | 2 | $400K | −15 | −6 | propaganda +20, again after 70 s |
| Buy search ads | 2 | $600K | −6 | +6 | propaganda +10, half outrage for 20 s, again after 40 s |
| BeeBee TV | 2 | free | −3 | +7 | propaganda +10, again after 60 s |
| Pay influencers | 2 | $100K | −7 | −3 | propaganda +10, again after 40 s |
| Release the BeeBee documentary | 2 | $700K | −20 | −5 | propaganda +10, again after 90 s |
| Hold a document up | 2 | free | −4 | 0 | propaganda +10, again after 40 s |
| Invite journalists on a press tour | 2 | $100K | −9 | −2 | propaganda +10, again after 50 s |
| CNN: bulldozer operator can no longer eat meat | 2 | $50K | −10 | +5 | propaganda +10, again after 55 s |
| Send troops for a healing trip to Thailand | 3 | $300K | −4 | +12 | propaganda +5, again after 60 s |
| Win the song contest | 3 | $400K | −6 | +7 | propaganda +10, half outrage for 16 s, again after 40 s |
| Rename the famine | 3 | free | −4 | −2 | propaganda +10, again after 40 s |
| Ban foreign reporters | 3 | free | −3 | +3 | propaganda +10, half outrage for 14 s, again after 60 s |
| Scottish charity: yoga for soldiers with PTSD | 4 | free | +2 | +6 | propaganda +4, again after 60 s |
| Show the beach resort | 4 | $50K | −6 | +3 | propaganda +10, again after 40 s, moves share prices |
| Deplatform critics | 4 | free | −4 | +2 | propaganda +10, again after 40 s |
| Publish a report | 4 | $100K | −8 | −3 | propaganda +10, again after 40 s |
| Feed the chatbots | 5 | $800K | −5 | −2 | propaganda +10, half outrage for 28 s, again after 40 s, moves share prices |
| Appoint a panel | 5 | $50K | −6 | −2 | propaganda +10, again after 40 s |

### Money

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Sell scrap metal | 1 | free | 0 | 0 | pays money, again after 4 s |
| Taxpayers | 1 | free | 0 | 0 | pays money, again after 70 s |
| Donation from the arms makers | 1 | free | 0 | 0 | pays money, again after 12 s |
| Charity gala | 1 | free | 0 | 0 | pays money, again after 50 s |
| Weapons trade show | 1 | free | 0 | 0 | pays money, again after 60 s, moves share prices |
| Adopt BeeBee | 2 | free | −2 | 0 | pays money, again after 70 s |
| Emergency funds | 3 | free | +3 | −2 | pays money, again after 100 s, moves share prices |
| Sell the target software | 3 | free | +1 | 0 | pays money, again after 90 s, moves share prices |
| War bonds | 3 | free | 0 | +2 | pays money, again after 80 s |
| Ship the scrap to Italy | 4 | free | +3 | 0 | pays money, again after 35 s |
| Pre-sell the beach | 4 | free | +6 | +3 | pays money, again after 110 s, moves share prices |
| Gas field licences | 4 | free | +3 | 0 | pays money, again after 100 s |
| Weapons as a gift | 5 | free | +2 | +2 | sends 3 × missile, 1 × bombs, again after 75 s, moves share prices |

### Diplomacy

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Order a veto | 3 | $800K | 0 | 0 | +1 life, again after 50 s, moves share prices |
| Speak in Washington | 3 | $300K | −14.8 | +4 | sends 2 × bombs, again after 50 s, moves share prices |
| Send in the arms lobbyists | 3 | free | −4.1 | +2 | again after 16 s, moves share prices |
| Phone Washington | 3 | free | −4.1 | +1 | sends 2 × missile, again after 45 s, moves share prices |
| Phone Brussels | 3 | free | −9.5 | −1 | again after 40 s |
| Call it antisemitism | 3 | free | −6.7 | +2 | again after 45 s |
| Call Francesca a witch | 3 | free | −9.5 | +5 | again after 45 s, moves share prices |
| Attack another country | 3 | $1.5M | −32.4 | +12 | again after 80 s, moves share prices |
| Accept the ceasefire | 3 | free | −20.2 | −15 | again after 70 s, moves share prices |
| Phone London | 3 | free | −8.1 | −1 | sends 1 × missile, again after 40 s, moves share prices |
| Nominate a friend | 3 | free | −11.3 | +2 | sends 2 × missile, again after 55 s |
| Board of Peace | 3 | $600K | −18.9 | −4 | again after 70 s, moves share prices |
| Sanction the judges | 3 | $100K | −16.2 | +5 | again after 60 s, moves share prices |
| Use Holocaust guilt | 3 | free | −12.1 | +2 | sends 1 × bombs, again after 60 s |
| Summon the ambassador | 3 | free | −7.6 | +4 | again after 40 s |
| Shred the charter | 4 | free | −7.8 | +8 | again after 65 s, moves share prices |
| Map without Gaza | 4 | free | −9.5 | +7 | again after 40 s, moves share prices |
| Defund the refugee agency | 4 | free | −10 | +6 | again after 55 s |

### On the ground

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Drop flyers | 4 | $50K | −7 | −2 | again after 32 s |
| Airlift the donkeys | 1 | $150K | −10 | −1 | half outrage for 20 s, again after 75 s |
| Pay an anti-Hamas militia | 4 | $800K | −6 | −2 | half outrage for 28 s, again after 45 s |
| Numbered map with a QR code | 4 | $50K | −6 | −2 | again after 40 s |
| Turn off the internet | 2 | free | −3 | +1 | half outrage for 20 s, nobody can film for 24 s |
| Send in the bulldozers | 4 | $300K | +3 | +4 | again after 45 s |
| Let four trucks in | 4 | $50K | −8 | −8 | again after 40 s |
| Humanitarian zone | 4 | $100K | −8 | −4 | again after 55 s |
| Return the bodies | 4 | free | −5 | −4 | again after 55 s |
| Count the calories | 5 | free | −5 | +2 | again after 45 s |
| Ban dangerous goods | 5 | free | −3 | +4 | again after 40 s |
| Loudspeakers at the fence | 5 | $50K | −6 | +3 | again after 55 s |

## Where to change what
| What | File |
|---|---|
| Every number | `rules.json` |
| Every statement | `excuses.json` |
| How a rule works | `src/`, see the file map in `AGENTS.md` |
| Every rule as a check that fails when it breaks | `tests/play.js`, `tests/tests.js` |
| How an agent plays | `README.md` |
