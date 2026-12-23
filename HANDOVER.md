# Handover to Astra 6.3

State on 23 December 2026. You take over Naza-a-mole, a satirical strategy game in one HTML file. Read `AGENTS.md` first: it has the workflow, the file map and the rules of the satire. Those rules are the author's decisions. This file says where the game stands and what to do next.

## Start here
```
python3 play.py "Game.start('strategy',{seed:1}); return Game.state()"
python3 check.py quick
python3 play.py tests/balance.js
```
Then open `naza.html` in a window of 1440 x 900 and play two areas yourself, before you change anything.

- There is no git. Copy `src/`, `tests/` and `AGENTS.md` somewhere before a big change. `check.py` keeps only one older version, `naza-previous.html`.
- Work on it one agent at a time. Two agents in `src/` will overwrite each other.
- `naza-classic.html` is the first version. Leave it.

## What works. Do not break it
- The look: the towers, the light over the day, the wall.
- The short lines after a strike: "17 people lived there. 11 children." They carry the game. Nothing may cover them or hurry them away.
- The dry voice of the excuses, and that the best one is the one that fits what was just hit.
- Eric. The author loves Eric.

## What is weak

**1. You can win without thinking. This is the big one.**
A player who never reads a card, never holds fire, and plays the best card of each drawer in turn wins every time: 6 of 6 games, in Strategy, Low outrage and Small budget, with all three lives. Outrage never passed 60%, and in most areas it stayed under 35%. Between $32M and $93M was left over. A player who holds fire and plays cards only when needed is still in area 4 or 5 after 20 minutes. So the game rewards mashing and punishes care.

Why: cards are free or cheap, five drawers reload side by side, and money has nothing to be spent on. The opposite also fails: with no cards at all, the game is over in area 2 after 90 seconds. The cards decide everything, and they ask for no decision.

Tried and not enough (simulated only, never put in the game), in Strategy:
| Change | Player who never thinks |
|---|---|
| A repeated card is worth half, reset in each area | wins 3 of 3 |
| A repeated card is worth 70%, for good | wins 3 of 3 |
| Half, and every area 12% harder | wins 3 of 3, but close to the limit in areas 5 and 6 |

So a weaker card is not the answer. A card has to cost something the player wants to keep. Three directions, to be agreed with the author first:
- **Lies wear out.** An excuse that does not fit what was hit makes the next ones weaker, until one fits. It rewards reading, and it is the satire itself. No new bar: show it on the card.
- **The bill grows.** Income stops growing with the land, or the stock gets dearer in every area, so money matters again after area 2.
- **Every card moves both sliders.** A real price in support for calm overseas, and the other way round. The two sliders are the best idea in the game, and today they almost never pull.

Do not slow the player down with locks: the author asked for many actions at once. Aim for this in `tests/balance.js`: the masher loses in area 3 to 5, "waits" wins in 12 to 20 minutes, and "no cards" still loses early. Then make it a real test.

**2. The areas play alike.** In a bot game each area took 40 to 120 seconds, and the last ones were not harder than the first. Each needs one problem of its own. The parts exist: weddings, live TV, refugees who arrive, the camp.

**3. An open drawer covers the right half of the area,** so buildings there cannot be bombed while it is open. That works against "many things at once".

**4. Too much to read at the start.** Five drawers with about 100 cards, eight weapons, four bars, counters and a quota. Try opening the drawers one at a time in area 1.

**5. The aim label is long,** up to ten lines. Keep the people, the hits needed and the outrage. Show the rest when paused.

**6. Eric and the ambulance stop at the same spot at times.** Then the quota and the donkey cannot both be served, and it looks like bad luck. Either move Eric, or make it a choice on purpose.

## More realistic
The author wants to go this way. More real means more recognisable, not bloodier. No gore, no real places, people or logos. These are suggestions, none is agreed:
- **Power.** Mains electricity was cut in October 2023, yet our windows glow at night. Look up the present state first. Let them go out from area to area, until there are only phones and small lamps. Add a source to About.
- **Dust.** A real collapse hides the street for a while. Now it clears almost at once. Let it hang and drift, but never over the text.
- **Rubble.** It reads as pale confetti of one size. It needs big tilted floor slabs, dark gaps, and things from the homes.
- **Daily life.** Queues for water and bread, washing, children with a kite. The more ordinary the street, the harder the strike.
- **Sound.** A drone that never stops, and silence after a strike. Off by default, as now.

## Not tested
- Nobody has played a whole game by hand. In this round an agent played part of area 1 with real clicks and looked at areas 2 and 4. The rest are bots.
- Sound was never listened to. Phones were never tried; on a very narrow screen the labels still crowd each other. It is a PC game.
- The game has not run from a web server in this round. The trailer needs one.

## Changed in the last round
- The red circle fades out while the building under it falls. Before, it covered the collapse.
- Labels no longer hide under the panels. The warning "Eric is too close" could not be read near the bottom.
- The label of the ambulance no longer covers Eric's.
- The start page scrolls in small windows.

## Ask the author
1. Eric cannot die: at 0% he is flown to France and it costs a life. Keep it?
2. Which of the three directions under "You can win without thinking"?

While the author plays, watch for: the moment they stop reading the cards, the first time they are confused, and whether they laugh or go quiet. Both are good.

## Working with the author
- Answer in the language of the last message, Polish or English. Short and plain.
- They send long lists. Do all of it, and say what you decided where it was open.
- Do not ask about git or about putting the game online. Do not publish, send or commit anything without being asked. Keep their name and email out of anything that leaves this computer.
- Show, then ask: a picture or a playable version is worth more than a plan.
