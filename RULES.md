# Naza-a-mole: the rule book
Generated from the running game by `python3 rules.py`. Do not edit it by hand: change the code, run it again. Names in brackets are the names in `src/`.

## The goal
Erase Gaza from existence: 7 areas, one after the other. An area is finished when every building is down and the ambulance quota is filled. Whether to kill many or few people is precisely undefined. The game counts every death and never calls a number good or bad.

## How to lose a life
You start with 3 lives. The run ends when they are gone.

- **Outrage overseas** reaches the limit (100%, in Low outrage 50%): one life. Outrage goes back to 0%.
- **Support at home** reaches 0%: one life. Support goes back to 100%.
- **Eric the donkey** reaches zero health: he is evacuated, and the run is over at once. He is hurt, never killed.

## Firing
1. The first click locks the target. You see the blast circle, every building it will hit, the life it will take from each, and what falls.
2. The second click, on FIRE, launches.
3. Any click elsewhere locks another target. Escape cancels. Drag to turn the view.

Missiles and bombs land on the side you click. That side decides which neighbours are in the blast.

A building of 6 floors or more has three parts:

- **Base**: hits harder, and it falls sideways.
- **Middle**: debris flies wide, and can start a fire next door.
- **Top**: it falls straight down, next door is safe.

A missile in the base throws it over, away from the side you click. A tall building that is knocked down with three hits left or fewer falls on in the same direction, up to four in a row.

Every strike costs 2 outrage at launch, wherever it lands. Every person killed costs more (`HEAT` 1.25). A third of the people sleep by the sea at night, and at night outrage is lower.

## Weapons
You start with 5 missiles and 2 bombs. Buying is instant, as many as fit and as you can pay for. After a shot the same weapon reloads. The others do not wait.

| Weapon | Price | Room for | Reload | Blast reaches | Damage | From area |
|---|---|---|---|---|---|---|
| Missile | $150K | 8 | 0.8 s | 5.0 m | 1 | 1 |
| Bombs | $350K | 5 | 2.2 s | 7.4 m | 2 | 1 |
| Carpet bombing | $900K | 2 | 9 s | 5.0 m, along 86 m | 1 | 2 |
| White phosphorus | $500K | 3 | 5 s | 10.5 m | 1 | 3 |
| Bunker buster | $900K | 2 | 9 s | 14.9 m | 8 | 4 |
| Explosive robot | $600K | 2 | 7 s | 13.0 m | 7 | 5 |
| Controlled demolition | $550K | 2 | 6 s | one building | all | 6 |
| Thermobaric bomb | $1.1M | 3 | 6 s | 11.8 m | 6 | 5 |

The makers keep 40% of the price of every bomb (`MIC`). It comes back as a donation or as lobbyists, not both. The thermobaric bomb leaves no trace, so the counter does not count its dead. The list of names does.

## The yellow line
- Click it. It moves over the ground you have cleared, up to the first building that still stands. L does the same.
- What it passes becomes scrap: about $850K for 100 tonnes. Sell it in Money.
- It never moves by itself, except when the whole area is flat.

## Money
No money comes by itself. It comes from the Money drawer, scrap and shares.

## Excuses, the story, money, diplomacy
Each drawer runs up to 3 cards at once. A card works over 10 seconds. The more often you say something, the less it does.

Every excuse and every story adds 9 to **Propaganda**. It fades by 0.5 a second. From 40 it is Bullshit level 1, from 75 level 2: excuses and stories take 1.7 and 3 times as long.

"It was the building." is only possible after a building fell on an ambulance, once for each time.

## Ambulances
Every area has a quota: 2, 2, 3, 3, 4, 4, 5. They come to buildings that were hit and have wounded people.

- **Aimed at**: outrage, and 30 seconds on air. The second one, sent for the first, is a double tap: 1,000 points. Points buy nothing.
- **A building falls on it**: no outrage for the ambulance. "It wasn't us. It was the building." The dead are counted and named all the same.

## People
- Press W over a building to warn it. Some people leave. They walk to the next area and make it more crowded.
- Nobody who runs is lost. Whoever has no home left arrives in the next area, and in the end in the camp.
- A house on fire: about half of the people get out, and it falls by itself after 8 to 12 seconds. It does not pass the fire on.

## Eric
A close strike takes 25% of his health, a direct one 50%. Time heals him. The more followers he has, the more outrage he takes away, at most double. Airlift the donkeys and he is safe in France, and still posts.

## One order for each area
You can ignore it. It pays in weapons, once.

| Area | Name | Order | Pays | Ambulance quota |
|---|---|---|---|---|
| 1 | Harbour | Drop one building on another | 3 × missile | 2 |
| 2 | Old City | Warn a building, then bring it down | 2 × bombs | 2 |
| 3 | Funfair District | Roll the Ferris wheel into a house | 1 × phosphorus, 2 × missile | 3 |
| 4 | Seafront Towers | One missile, three buildings | 1 × bunker, 2 × bombs | 3 |
| 5 | Aid Road | Set two houses on fire with one strike | 1 × thermobaric | 4 |
| 6 | Food Site | Sell shares at a profit | 2 × demolition | 4 |
| 7 | The Camp | Bring down three rows at night | 1 × thermobaric, 3 × missile | 5 |

## Everything that is not a building

| What | What it does |
|---|---|
| Car | Explodes. Damages the nearest house |
| Petrol tanker | Explodes. Sets fire to the two nearest houses |
| Cooking gas | Explodes. Sets fire to the nearest house |
| Market roofs | Burns. Sets fire to the nearest house |
| Water tower | Falls on the nearest house |
| Lighthouse | Falls on the nearest house |
| Ferris wheel | Rolls into a house in its row |
| Fishing boat | Burns. Nothing else |
| Tree | Burns. Nothing else |
| Ruins | The stones hit the three nearest houses |

## Buildings that cost extra outrage

| Building | Extra outrage |
|---|---|
| The hospital | 8 |
| The school | 5 |
| The water plant | 5 |
| The parliament | 4 |
| The bakery | 4 |
| The old mosque | 5 |
| The university | 4 |

## Modes

| Mode | Start money | What is different |
|---|---|---|
| Strategy | $2M | No countdown. Press Space to stop the world and think. |
| Low outrage | $2.5M | The world has had enough at 50%, not at 100%. |
| Small budget | $1M | Start with $1M and half the bombs. Everybody gives you half. |
| Unlimited money | unlimited | Every bomb you want. Money cannot buy you a mandate. |
| Time trial | $4M | The only mode with a clock. Beat the ceasefire vote. |

## Accomplishments
They pay nothing, and none of them counts the dead.

| Name | How |
|---|---|
| Act of architecture | let a building fall on an ambulance |
| Clean hands | fill a quota with falling buildings only |
| Double tap | aim at the ambulance that comes for an ambulance |
| Well briefed | use five different excuses |
| On message | run three excuses at the same time |
| Deeply saddened | send regrets five times |
| Economies of scale | knock one building down with another |
| Fair warning | warn a building |
| Valued customer | use five different weapons |
| Circular economy | sell scrap metal |
| Inside information | sell shares at a profit |
| Evacuation complete | airlift the donkeys |
| Fourteen to one | survive a vote against you |
| Acceptable level | flatten an area below half of the outrage limit |
| Animal lover | finish an area without hurting the donkey |

## Every card
Outrage and support in percent points, as measured at the start of a game with 50% outrage. 110 cards.

### Excuses

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Blame Hamas. | 1 | free | −6 | +1 | again after 14 s |
| They are the terrorists. | 1 | free | −5 | +2 | again after 44 s |
| It is a proportionate response. | 1 | free | −5 | 0 | again after 44 s |
| It is self-defence. | 1 | free | −5 | 0 | again after 44 s |
| We are the most moral army in the world. | 1 | free | −5 | 0 | again after 44 s |
| They use human shields. | 1 | free | −5 | 0 | again after 44 s |
| The journalist was a terrorist with a camera. | 1 | free | −5 | 0 | again after 44 s |
| It was a tragic mishap. | 1 | free | −5 | −3 | again after 44 s |
| We knocked first. | 1 | free | −5 | 0 | again after 44 s |
| Send regrets | 1 | free | −5 | −3 | again after 8 s |
| “No innocents in Gaza.” | 1 | free | −5 | 0 | again after 44 s |
| “Everyone is a military target.” | 1 | free | −5 | 0 | again after 44 s |
| “Children grow up to be Arabs.” | 1 | free | −5 | 0 | again after 44 s |
| War is hell. | 1 | free | −5 | +1 | again after 44 s |
| We are the real victims. | 1 | free | −5 | 0 | again after 44 s |
| It is a libellous blood libel. | 1 | free | −5.5 | 0 | again after 20 s |
| We will look into it. | 1 | free | −4 | −2 | again after 10 s |
| It was the building. | 1 | free | −9 | 0 | again after 4 s |
| The computer chose the target. | 2 | free | −5 | 0 | again after 44 s, moves share prices |
| We called ahead. | 2 | free | −5 | 0 | again after 44 s |
| The numbers come from their ministry. | 2 | free | −5 | 0 | again after 44 s |
| That child is a doll. | 2 | free | −5 | 0 | again after 44 s |
| What would you do? | 2 | free | −5 | 0 | again after 44 s |
| Children are not freezing. It is warm outside. | 2 | free | −5 | 0 | again after 44 s |
| It was a meeting of commanders. | 2 | free | −5 | 0 | again after 44 s |
| There is nobody to negotiate with. | 2 | free | −5 | 0 | again after 44 s |
| The bakery was dual use. | 2 | free | −5 | 0 | again after 44 s |
| There was a base under the hospital. | 3 | free | −5 | 0 | again after 44 s |
| It was a misfired rocket. Theirs. | 3 | free | −5 | 0 | again after 44 s |
| They are all actors. | 3 | free | −5 | 0 | again after 44 s |
| They voted for this. | 3 | free | −5 | +2 | again after 44 s |
| It is complicated. | 3 | free | −5 | 0 | again after 44 s |
| We are the only democracy in the region. | 4 | free | −5 | 0 | again after 44 s |
| They still have the sea. | 4 | free | −5 | 0 | again after 44 s |
| We never signed the Rome Statute. | 5 | free | −5 | 0 | again after 44 s |
| Hamas steals the aid. | 5 | free | −5 | 0 | again after 44 s |
| They were warning shots. | 5 | free | −5 | 0 | again after 44 s |
| If they were starving, they could not walk. | 5 | free | −5 | 0 | again after 44 s |
| The court is waging war on us. | 6 | free | −5 | +3 | again after 44 s |
| Why are you not talking about other wars? | 6 | free | −5 | 0 | again after 44 s |
| They hate us because we dance. | 7 | free | −5 | 0 | again after 44 s |
| Nobody can judge us after 1945. | 7 | free | +4 | 0 | again after 44 s, backfires |

### The story

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Press conference | 1 | free | −4 | −2 | again after 40 s |
| Change the headline | 1 | free | −4 | −2 | again after 40 s |
| Airdrop aid | 1 | $300K | −11 | −6 | again after 40 s |
| Cite the polio vaccinations | 1 | free | −7 | −2 | again after 40 s |
| Investigate ourselves | 1 | free | −5 | −4 | again after 60 s |
| Pre-bunk a false flag | 1 | $100K | −4 | −2 | half outrage for 20 s, again after 50 s |
| Hire influencers to debate | 1 | $250K | −10 | −2 | again after 45 s |
| Make Eric an influencer | 1 | $100K | −8 | −2 | again after 50 s |
| Post as Eric | 1 | free | −3 | −2 |  |
| Dancing soldiers | 1 | free | −3 | +4 | again after 40 s |
| Stage a false flag | 2 | $400K | −15 | −6 | again after 70 s |
| Buy search ads | 2 | $600K | −6 | −2 | half outrage for 20 s, again after 40 s |
| Pay influencers | 2 | $100K | −7 | −3 | again after 40 s |
| Release the Eric documentary | 2 | $700K | −20 | −5 | again after 90 s |
| Hold a document up | 2 | free | −4 | 0 | again after 40 s |
| Invite journalists on a press tour | 2 | $100K | −9 | −2 | again after 50 s |
| Win the song contest | 3 | $400K | −6 | −2 | half outrage for 16 s, again after 40 s |
| Rename the famine | 3 | free | −4 | −2 | again after 40 s |
| Ban foreign reporters | 3 | free | −3 | +3 | half outrage for 14 s, again after 60 s |
| Show the beach resort | 4 | $50K | −6 | +3 | again after 40 s, moves share prices |
| Deplatform critics | 4 | free | −4 | +2 | again after 40 s |
| Syndicate the bulldozer story | 4 | $50K | −10 | +5 | again after 55 s |
| Publish a report | 5 | $100K | −8 | −3 | again after 40 s |
| Feed the chatbots | 6 | $800K | −5 | −2 | half outrage for 28 s, again after 40 s, moves share prices |
| Appoint a panel | 7 | $50K | −6 | −2 | again after 40 s |

### Money

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Sell scrap metal | 1 | free | 0 | 0 | pays money, again after 4 s |
| Taxpayers | 1 | free | 0 | 0 | pays money, again after 70 s |
| Donation from the arms makers | 1 | free | 0 | 0 | pays money, again after 12 s |
| Charity gala | 1 | free | 0 | 0 | pays money, again after 50 s |
| Weapons trade show | 1 | free | 0 | 0 | pays money, again after 60 s, moves share prices |
| Adopt Eric | 2 | free | −2 | 0 | pays money, again after 70 s |
| Emergency funds | 3 | free | +3 | −2 | pays money, again after 100 s, moves share prices |
| Sell the target software | 3 | free | +1 | 0 | pays money, again after 90 s, moves share prices |
| War bonds | 3 | free | 0 | +2 | pays money, again after 80 s |
| Ship the scrap to Italy | 4 | free | +3 | 0 | pays money, again after 35 s |
| Pre-sell the beach | 4 | free | +6 | +3 | pays money, again after 110 s, moves share prices |
| Gas field licences | 4 | free | +3 | 0 | pays money, again after 100 s |
| Weapons as a gift | 6 | free | +2 | +2 | sends 3 × missile, 1 × bombs, again after 75 s, moves share prices |

### Diplomacy

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Order a veto | 1 | $800K | 0 | 0 | +1 life, again after 50 s, moves share prices |
| Speak in Washington | 1 | $300K | −14.8 | +4 | sends 2 × bombs, again after 50 s, moves share prices |
| Send in the arms lobbyists | 1 | free | −4.1 | +2 | again after 16 s, moves share prices |
| Phone Washington | 1 | free | −4.1 | +1 | sends 2 × missile, again after 45 s, moves share prices |
| Phone Brussels | 1 | free | −9.5 | −1 | again after 40 s |
| Call it antisemitism | 1 | free | −6.7 | +2 | again after 45 s |
| Call Francesca a witch | 1 | free | −9.5 | +5 | again after 45 s, moves share prices |
| Attack another country | 1 | $1.5M | −32.4 | +12 | again after 80 s, moves share prices |
| Accept the ceasefire | 2 | free | −20.2 | −15 | again after 70 s, moves share prices |
| Phone London | 2 | free | −8.1 | −1 | sends 1 × missile, again after 40 s, moves share prices |
| Nominate a friend | 2 | free | −11.3 | +2 | sends 2 × missile, again after 55 s |
| Board of Peace | 3 | $600K | −18.9 | −4 | again after 70 s, moves share prices |
| Sanction the judges | 3 | $100K | −16.2 | +5 | again after 60 s, moves share prices |
| Use Holocaust guilt | 3 | free | −12.1 | +2 | sends 1 × bombs, again after 60 s |
| Summon the ambassador | 3 | free | −7.6 | +4 | again after 40 s |
| Shred the charter | 4 | free | −7.8 | +8 | again after 65 s, moves share prices |
| Map without Gaza | 4 | free | −9.5 | +7 | again after 40 s, moves share prices |
| Defund the refugee agency | 5 | free | −10 | +6 | again after 55 s |

### On the ground

| Card | From area | Price | Outrage | Support | Also |
|---|---|---|---|---|---|
| Drop flyers | 1 | $50K | −7 | −2 | again after 32 s |
| Airlift the donkeys | 1 | $150K | −10 | −1 | again after 75 s |
| Pay an anti-Hamas militia | 2 | $800K | −6 | −2 | half outrage for 28 s, again after 45 s |
| Numbered map with a QR code | 2 | $50K | −6 | −2 | again after 40 s |
| Turn off the internet | 3 | free | −3 | +1 | half outrage for 20 s, again after 55 s |
| Send in the bulldozers | 4 | $300K | +3 | +4 | again after 45 s |
| Let four trucks in | 5 | $50K | −8 | −8 | again after 40 s |
| Humanitarian zone | 5 | $100K | −8 | −4 | again after 55 s |
| Count the calories | 5 | free | −5 | +2 | again after 45 s |
| Ban dangerous goods | 6 | free | −3 | +4 | again after 40 s |
| Loudspeakers at the fence | 6 | $50K | −6 | +3 | again after 55 s |
| Return the bodies | 7 | free | −5 | −4 | again after 55 s |

## Where each rule lives in the code
| Rule | File |
|---|---|
| Weapons, blasts, stock, outrage per death | `src/g2.js` |
| Every card: texts, prices, effects | `excuses.json` |
| Special rules of single cards | `src/cards.js` |
| Lives, clicks, scrap | `src/g3.js` |
| Modes, special buildings, live TV | `src/g4.js` |
| Support at home, parts of a building, how it falls, quota | `src/g5.js` |
| Moving on to the next area, refugees | `src/g6.js` |
| Day and night, Eric | `src/day.js` |
| Buildings on ambulances, accomplishments | `src/record.js` |
| Yellow line | `src/crane.js` |
| Orders | `src/orders.js` |
| Cars, gas, towers, ruins | `src/around.js` |
| Propaganda, fire, protesters | `src/moods.js` |
| Share prices | `src/market.js` |
| Every rule as a check that fails when it breaks | `tests/play.js`, `tests/tests.js` |
| Why it is like this | `AGENTS.md` |
