# Prompt log

The author's messages, word for word, and what each one changed. Newest first. It starts on 25 December 2026. The changes themselves are in the Git history (`git log`).

## 25 December 2026: the plane from Iran

> I don't like "B" bombs from Iran changing view
>
> And skip exhaust from the plane, it appears badly damaged

- The camera no longer follows the plane. It also arrives two seconds sooner.
- No plane has smoke, trails or a glow any more.

## 25 December 2026: closed drawers

> Diplomacy section disappeared completely :(

- It was not gone, it opens in area 3, but nothing said so. Closed drawers are now visible in grey, with the area in which they open, like the weapons.

## 25 December 2026: the people inside

> What is "t" doing? whow detail?
>
> when I hover over buildings I prefer to see people inside by default

- Pointing at a building names up to four people inside, with their age and what they are doing. Before, this needed T.
- The button "Show details" is called "Show the truth" now, and "Hide the truth" when it is on.

## 25 December 2026: loose limbs

> Loose limbs?
>
> https://www.972mag.com/gaza-palestinian-bodies-israel-transfer-chaos/
>
> We need some loose limbs actually...

- "Return the bodies" opens in area 5 instead of 7. It has three statements and three answers, one after the other: numbered bodies, then loose parts that nobody can count, then no DNA kits.
- It has its own scene: a container with closed blue parcels. The last ones are much too small, and the soldier stops counting. No limb is shown.
- About names the source, and says who it relies on.

## 25 December 2026: the numbers in one file, a simple start, dominoes, KAPOOF, agents

> Thank you, bro. I've read the rules. It was a very interesting experience. It was very, very, very, very interesting. And I think we have loads of excuses, loads of rules. Yeah, the rules are generated from. Yeah, I think that the parameters should be in the easily configurable JSON file or YAML or that is both machine readable and human readable. Because currently we've extracted from code into the rules, but I think if the files are, I would say, the human readable files are the source of truth. I also like the rules, and I think that we should just build an API so then we can just do agents playing and developing new strategies. Like currently, I would love if the game was playable by the agents so that other can play. And yeah, I made some comments, and yeah, currently the game seems a little bit monotonous, and I think that we should start from simple thing. We start from a refugee camp that there is no complex. Refugee camp is kind of boring. We just start from a flat, and then we add more and more stuff. So we just need to. At first, there will be just the flat buildings, and then we add a little bit more stuff. So yeah, I'm enjoying it. This is artistic project. I love it. Thank you very much. I'm also gonna give you some other comments. Yeah, keep working, keep doing it.
>
> Toppling buildings ! ! ! !
>
> "falls on in the same direction, up to four in a row" ---> no limit, any number of falling down
>
> It's one of these quirky mechanics to get extra points
>
> Just like ambulances destroyed by buildings.
>
> New rule: thermobaric weapons do not generate outrage because people KAPOOF disappear. Make a flashy animation like a kitsch-glitchy car salesman promo advert and simply say "KAPOOF, no bodies, PEKABOO, nothing to see"
>
> The carpet bombing happens through rotating the map
>
> "The more often you say something, the less it does." ----> yeah, the same excuse becomes less effective
>
> "It was the building." is only possible after a building fell on an ambulance, once for each time. ----> automatically ! ! ! ! ! ! ! !
>
> A house on fire: ----> useful to know... Need to learn how to do the debris
>
> Send troops for healing trip to India
> Send troops for healing trip to IThailand
>
> IDEAS for the future:
>
> * Let the dogs eat bodies
> * Rat infestations (Gaza speciality food rat on a stick)
>
> (maybe write it in readme so google can find it, we can add starvation as weapon of war)
>
> D9 bulldozer ----> when selling scrap metal
>
> And yeah, I like the various missions with the insider trading, where you buy stock and then within the same day do some diplomatic action that increases the stock price. That is a very, very nice little side quest mission. So yeah, and yeah, we have this different excuses. Increase the propaganda meter, like a bullshit level, and yeah, you cannot use the same excuse too much because then it stops working. So it's like a little incentive to use other excuses. And yeah, I think the biggest change is to change the architecture slightly so the stuff is editable in the config. But yeah, I'm enjoying it a lot, bro. This is a masterpiece. Masterpiece, like it's just a piece. But I'm enjoying it a lot.

(With a photo of a yellow Caterpillar D9.)

- `rules.json` is now the original of every number: weapons, prices, areas, missions, outrage, support, shares, modes, points, accomplishments. It is edited by hand, and typing mistakes are explained, as in `excuses.json`.
- The game starts small: low houses, one weapon, two drawers, no ambulances. Every area adds something. `opens_in_area` in `rules.json` decides when.
- Dominoes have no limit. The tower area has rows of six now. Each building in the row pays more points than the one before.
- The thermobaric bomb causes no outrage. Its advert (`src/kapoof.js`) says the author's words, and one line of truth below.
- A yellow D9 pushes the scrap out when it is sold.
- "It was the building." is said by itself.
- The orders are now bonus missions, two or three in most areas. They teach things: how debris sets the next house on fire, how to make dominoes. Insider trading is one of them.
- The bombing run turns with the map. The R key is gone.
- Agents can play: `agent.py` keeps a game open and answers in JSON, `Game.forecast` says what a strike would do, and `arena.py` compares the strategies in `agents/`.
- `README.md` is new, with the ideas for the future and their sources.
- Two new cards: healing trips to India and Thailand.

## 25 December 2026: commits, one file for the texts, this log

> Bro... We have git repo... So we do git repo...
>
> and my comments / instructions as change log / prompt log... Ignore the past / whetever we should be simply committing.
>
> I prefer single source of truth and some hand-editable file so I can easily update it.
>
> All good, pleasure working with you :)

- Everything is committed. From now on there is a commit after every finished step. The zip snapshots are no longer needed.
- `excuses.json` is now the original of all 110 cards: texts, prices, outrage, support, area, share prices. Before, they were spread over four places in the code.
- A typing mistake in that file is explained in plain words, with the line or the card. Every text can be rewritten without breaking a test.
- This log.
