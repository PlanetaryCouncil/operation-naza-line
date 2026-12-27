# Operation Naza Line (was Naza-a-mole): how we work on this game

The name is `title` in `rules.json`: loader, start page, corner, tab and rule book all read it there. The files keep their old names.

New here? Read this file, then `HANDOVER.md`: where the game stands, what is weak, what to do next. `RULES.md` is the rule book with every number, weapon and card.

The game is one file, `naza.html`. Never edit it by hand: it is built from `src/`, `rules.json` and `excuses.json`.

## One place for everything
- `excuses.json`: every card, its texts and its numbers. The author edits it by hand. Read it before you change it, keep the author's wording, and never write it from a script. Its first lines explain the fields.
- `rules.json`: every number, and the texts of weapons, areas, missions, things, modes and accomplishments. The same rules as for `excuses.json`: the author edits it, read it before you change it. `src/config.js` hands it to the code as `CONF`. Never put a number of the rules into the code. `build.py` checks both files (`SHAPE`, `NUMBERS`): a new key has to be added there.
- `src/cards.js`: only what a text cannot do (conditions, special effects), by the `id` of the card. Never put a card's text or number into the code. A test looks a card up by its id, never by its wording: every text may be rewritten at any time.
- `src/`: all other rules. `RULES.md` is written from the running game, never by hand.
- `PROMPTS.md`: the author's messages, word for word, newest first, and what each one changed. Add every message that changes something, in the same commit. Leave out anything private.

## Save progress as you work
- Work on one small area at a time. Keep each change and its tests together. Only touch another module if this change requires it.
- Commit to Git after every finished step, with a message that says what changed. The author asked for this on 25 December, so do not ask each time. Nothing is pushed or published without being asked. It is on GitHub since 27 December: github.com/PlanetaryCouncil/operation-naza-line. Every push to `main` publishes `naza.html` as https://naza.warcrimes.planetarycouncil.org (`.github/workflows/pages.yml`; the name is a CNAME at Cloudflare, not proxied, and the setting in GitHub Pages), so only push what `check.py` has released. The real photographs stay in the folder with the warning in its name, never in `pictures/`, and the README does not link to it or name it: the author does not want the front page to lead there.
- On resuming, look at `git log` and `git status` first. Uncommitted changes may be the author's own edits: keep them, and commit them separately.

## Every change
1. Change `src/`. A new rule, card or weapon gets a test in `tests/tests.js`. A bug gets a test that fails first, then the fix.
2. `python3 play.py "..."` plays the game without a window and prints the result as JSON (see below).
   `python3 arena.py` lets the strategies in `agents/` play. Run it before and after a change of numbers: `careful` must win, `masher` must not. Three games can be luck: judge a number by about twenty (`tests/balance.js` shows how such a player is written).
3. `python3 check.py quick` while working (about 45 seconds, four browsers at once; more would overload the computer). It changes nothing. Only some groups: `python3 check.py play-1,page-2`. Groups: unit, rules, page-1, page-2, play-1 to play-3, layout at five sizes.
4. `python3 check.py pictures` if something looks different, or only some: `python3 check.py pictures area,souk,wheel`. Look at `pictures/`.
5. `python3 check.py` when done (about a minute). Only if every test passes does it replace `naza.html`. The version before is kept as `naza-previous.html`. It also writes `RULES.md` again (`rules.py`). The few hand-written sentences in `tools/rules.js` must change with the rule, and so must the table of the eight weapons in `README.md`.
6. The author plays it and says what is boring, confusing or wrong. Tests cannot tell if it is fun.

## Where things are
- `src/g1.js` drawing, people, areas, buildings. `fall.js` how a building comes down. `g2.js` deaths, explosions, weapons. `cards.js` reads `excuses.json` and adds the special rules. `g3.js` cards, yellow line, lives, buttons and keys. `g4.js` modes, special buildings, crowds, live TV, offers, low-poly scenes, developer mode. `g5.js` support at home, points, ambulance quota, wedding, base/middle/top. `g6.js` the world around the area you play (sea, fence, ruins behind, next area ahead, camera trip) and the people who walk to the next area. `day.js` day and night, life bars, ambulance quota. `beebee.js` the donkey: what hurts him, his television, his missions. `nightvision.js` the green picture at night. `record.js` a building that falls on an ambulance, accomplishments. `market.js` share prices. `print.js` posters, print, save, order. `wall.js` the barrier on the land side (fence, road, wall, towers). `crane.js` the machines that carry the yellow blocks. `orders.js` bonus missions. `kapoof.js` the advert of the thermobaric bomb. `bull.js` the bull on the toilet, one drawing for the page and the poster. `witness.js` the two real photographs the bull offers (`src/bloody-gore-ultra-sensitive-warning`). `config.js` rules.json as `CONF`, and what is open yet (`isOpen`). `around.js` everything that is not a building: cars, gas, towers, ruins, the sea, and the open grounds of areas 2 and 4. `moods.js` fire next door, arms makers' money, swimming picture, protesters, propaganda. `api.js` `window.Game`. `trophy.js` the ending. `shell.html` page, styles, About. `loader.html`, `briefing.js`, `briefing.mp4`, `briefing.srt` the opening.
- `tests/play.js` gameplay: whole situations played through `window.Game`. New rules get their test here first.
- `tests/tests.js` groups: unit, rules, cards (play every card, fire every weapon), page (real clicks and keys, all areas), layout (nothing overlaps at 5 window sizes), spam and bot (a careful player can win every mode; a spammer who plays no cards cannot, and one who plays every card without looking wins two games in twelve at most).
- `tests/balance.js` is not a test but a table: how far a player gets without thinking. `python3 play.py tests/balance.js`, before and after every change to prices, cards or outrage.

## Playing without a mouse
`window.Game` (in `src/api.js`) follows the same rules, prices and locks as the page. Building ids come from `Game.buildings()`; `'next'` is the one the yellow line waits for.
```
python3 play.py "Game.start('strategy',{seed:1}); Game.strike('next',{weapon:'missile',part:'base'}); Game.play('Blame Hamas'); Game.wait(10); return Game.state()"
```
`start(mode,{seed})`, `state()`, `buildings()`, `cards()`, `weapons()`, `strike(id,{weapon,part,falls})` (falls: back, front, left, right), `buy(weapon,count)`, `warn(id)`, `play(card)`, `strikeAmbulance()`, `strikeWedding()`, `offer()`, `wait(seconds)`, `next()`, `help()`, `rules()`, and `forecast(id,{weapon,part,falls})`: what a strike would do, without firing. Modes: strategy, quiet, poor, rich, time.

`agent.py` keeps one game open between commands (a hidden Chrome and a small server that only this computer can reach). `tests/agents.py` tests it.

## The opening (`src/briefing.js`)
- Loader, then the start page, and the start page stands on a real press briefing. The author asked for this: the briefing "will set the frame", and "less clicking, less waiting screens". There is no page between the loader and the start page. From one to the next the yellow line moves across the screen (`wipe` in `briefing.js`, the browser's own view transition, styles in `shell.html`), from the loader to the briefing and from the second loader to the camp. Without view transitions, or with less movement asked for, it is a plain cut.
- `src/loader.html` is an unchanged copy of https://github.com/PlanetaryCouncil/nasa-yellow-line-loader. Never edit it here: copy a new version over it. `loader()` in `build.py` fits it into the page, in a shadow root, and stops with a message if its form has changed. It also takes most of the text away: the author wants only the name, the map, the bar and the number. The credit of the map (Google) is in About. It keeps its five seconds. The author is preparing a mosaic for its background: wait for the picture.
- It is the first thing in the page, so it shows while the rest still downloads. `setUp()` in `g3.js` (everything slow) starts only when the loader is on the screen. The clock of the game starts when it has gone. No key reaches the game before.
- **The bar of the loader is a row of yellow concrete blocks** that drop in one by one, from one edge of the screen to the other, a little crooked (`src/blocks.js`, `src/blocks.css`). The author sent photographs and asked for the actual blocks. The picture `src/blocks.webp` is drawn by `python3 tools/blocks.py` (a small path tracer in `tools/blocks.html`, about a minute), only needed when they shall look different. The mark on them cannot be read, on purpose: on the real ones it is the name of a company.
- **After a mode was chosen the same loader comes once more, for about two seconds** (`loadMode`, `opening` in `rules.json`), with the mode and the name of area 1. The author asked for it: a mode should not start instantly. A link to a mode does not show it twice.
- The film is real: Isaac Herzog, 12 October 2023, 12 seconds without a cut. On the start page (`introCard`, `.start`) it stands on top, whole, and runs again and again, silent. **His words appear one by one**, each when he says it (`SPOKEN` in `briefing.js`, measured in the sound), between his face and the lower third, and the button "Listen to the briefing with audio" (or M) stands right under them. The author asked for exactly this place. The button plays the film once from the first word, with his voice. Nothing else on the page changes. Then it is silent again.
- Below the film: the name, the goal, and the modes one under the other. Strategy is the big green button. Everything else about the film is in About: the author found it confusing on the start page.
- Never cut inside the film, change the picture or the voice, or put other words under it. `briefing.srt` holds the words, from the author's file. They stand in quotation marks, so nobody takes the goal of the game for his. That the film is real, whose footage it is, and that the words of the game are not his, stands in About, and has to stay there. Nothing may cover his face, a test checks that. About says what he said besides, and what he answered later. That has to stay, too.
- There is one film in the page. It moves (`briefTo`): behind the start page, or into its entry in About ("Watch it again"). A film that does not load is left out by itself: the page is black then, and works. People who asked their computer for less movement get a still picture.
- A link to a mode goes from the loader straight into the game. One click on a mode is enough, also while he speaks.
- `python3 check.py opening` tests it in real time, like a visitor. All other tests leave the loader out (`prepare` in `tests/run.py`), and there the film is empty.

## It starts small
- Five areas, from small to tall: Al-Mawasi (tents), Al-Shati (1 to 3 floors, by the sea), Zeitoun (2 to 4), Shuja’iyya (3 to 8), Rimal (8 to 13). The author asked for real districts of Gaza. The streets and houses are invented, and About says so. No Ferris wheel, no funfair: "does not feel very Gaza like". Below, the Harbour is Al-Shati, the Old City is Zeitoun and Seafront Towers is Rimal. The author asked for this order and for five instead of seven. A test checks that each one is higher than the one before.
- Area 1: tents, missiles, two drawers, no ambulances. `outrage` of an area in `rules.json` multiplies all outrage there (`fatigue` in `g2.js`): the author found the first two too easy, so they count about double. The last three count 1.2 to 1.4 times. Lower, and a blind player wins; higher, and Small budget cannot be won by a careful one. `opens_in_area` in `rules.json` says when the rest opens, `openAll` in `g3.js` does it. Closed weapons, drawers and cards are visible but blurred, without a label. The hover text and a click say where they open. The author wants people to be curious. The author thought Diplomacy had disappeared when it was hidden. Share prices are blurred too. Everything else that is closed is not on the screen. Time trial has everything open.
- Most tests want everything open. `OPEN` in `tests/tests.js` does that. Bots, `play.py`, `agent.py` and the arena play the real thing.

- The game starts with almost no money (`money` of the modes in `rules.json`). The stock is not enough for area 1, so the player learns the Money drawer there. The author asked for this. A test checks both: it is not enough, and there is always a way to get more.

## The two sliders that pull against each other
- Outrage overseas at the limit costs a life. Support at home at 0% costs a life too ("too soft"). Both open the same warning (`stopCard` in `g3.js`, state `stop`): time stands still, the page says what happened and how to do better, and the player goes on. In `sim` there is no warning, only the life.
- The bars run in opposite directions on purpose: outrage from the left, support from the right. That shows they are linked.
- Losing a life to outrage resets outrage to 0%. Losing one to low support restores support to 100%.
- Support drifts towards a level set by the outrage. Waiting alone never brings it to 0: thinking is free.
- Support falls by itself towards a low level (`falls_per_second`), and rises with each person killed (`per_person_killed`) and each building. The author asked for this: "require to kill more people". Deaths by the thermobaric bomb are not in the poll, because nobody counted them. A test checks that waiting alone never costs a life.
- What each card does to support is `support` in `excuses.json`. Cards without it cost a little support for the calm they buy, if they are stories or diplomacy.
- The careful bot should finish every mode with support mostly between 30% and 60%.

## Buy, then fire
- No money arrives by itself: no daily income, nothing for a new area. It comes from the Money drawer, scrap and shares. The author asked for this.
- Every shot comes out of the stock (`ammo`) and costs nothing at that moment. The stock is bought: the yellow + on each weapon, E or its own number once more for the weapon you hold (1, then 1 again buys a missile), Shift+1 to 8 for the others. What is bought or sent is there at once, several clicks in a row work. The only delay is after a shot: the same weapon reloads (`rl`, `loadT`), the others do not wait. The author asked for this. Nothing is ever bought by itself, except in Unlimited money.
- Nothing slows the player down any more, so firing again before the last shot has landed is the easiest way to lose a life. The careful bot waits for its shot once outrage passes 30% of the limit. A bot that also reads the forecast of the aim (`planAt(...).heat`) won 12 of 12 games with about 40% fewer shots.
- Some cards send weapons instead of money: `g:{missile:2}` in the card, `deliver` in `g2.js`. The card says so ("+2 missiles"). There are no "free" weapons any more, that confused the author.

- An empty weapon offers to buy that weapon, or to get money. It never suggests another weapon. The author asked for this.

## Propaganda (`moods.js`)
- Every excuse and every story adds to one bar (`bull`, `#prop`). It stands with the other bars at the top left, beside outrage, because the protesters walk under support: the author filled it without noticing while it was down at the Excuses button. Three equal parts (the author asked for that): from 33 it is Bullshit level 1, from 67 level 2: excuses and stories take 1.7 and 5 times as long. A full bar (`costs_a_life_at`) costs a life, "Bullshit level exceeded." (`updateBull`, `STOP.bull`), and starts again at 0. Outrage goes back to 0 as well. The author asked for this and loves the circle: excuses lower the outrage, too many of them cost a life. Only the start page hints at it ("Keep the propaganda within the acceptable bullshit level.", the author's words). The bar itself does not say what happens when it is full. A test checks it. Only bots and the API can ask (`lastWord`). The message: "Even you stopped believing it." Beside it a bull sits on a toilet (`bull.js`), the author's idea and words, in the style of the KAPOOF advert. The bar is there from the first area on, and nothing may cover it. Every statement adds the same, 10%, however many run at once (`per_statement`): ten in a row fill it. It was more with four or five at once, and the author found that it filled too fast. This is what stops a player who plays every card. It fades by itself. Money, diplomacy and the ground do not add to it.
- **The bull asks** (`witness.js`, "photos" in `rules.json`): from `bull_asks_from` he offers "some brutality of war", with a button beside the free offers (V). Two real photographs, each behind the author's ironic sign and a plain warning that says what it shows. Looking takes `a_photo_takes` off the bar (20, the author's number), each one works once in a game, so nobody clicks through dead people for points. "Not now" is preselected and changes nothing. Time stands still. Nothing about a lost life is said there. The author asked for this: "I actually want to show the brutality of war".
- On the photograph itself: no joke, no bull, no sound, no change to the picture. It is not in the page before somebody says yes. They are never on a poster and never in the film of `record.js`. The button keeps the joke of the game ("people who no longer live there", the author's words). The warning after it stays plain. `credit` and `source` come from archivegenocide.com (its API: api.archivegenocide.com/v1/clips/ID; "Entry N" in its window is only a position in a list, not an id). Without a `credit` About says that the source is not confirmed yet. Never write a place, a date or a name there without a source.
- "It was the building." is said by itself after a building fell on an ambulance (`"automatic": true` in `excuses.json`, `byItself` in `g3.js`). It is in no drawer.
- "Send regrets" is always there, whatever else is running: no pause, no slot, no propaganda. The author asked for this. Its price is 3 support each time. Pressing A again and again plays the best excuse, never the regrets (`best`).
- The next area starts with 0 outrage and 0 propaganda.

## The food convoy (`g4.js`: `feed`, `convoyHit`, `fallOnQueue`; numbers and texts in `rules.json`)
- From area 3 on. Trucks stop on the free strip in front of the houses, and loads of people come: some from the homes, most from elsewhere. The author asked for it: "you need to be strategic. How to not generate too much outrage."
- The choice: while they queue the houses are emptier, so a strike far away costs less. A strike in the queue, or a tower that falls on it, kills whoever stands there, and everybody has a phone (`startCoverage`). The aim says so before (`inQueue`, `trucks` in `planAt`, `openAim` for open ground). A test checks that it is true.
- A truck that is hit ends the food for this area. Only "Let four trucks in" brings it back. If the bakery is gone, more people come.
- It pays nothing: no points, no mission, no accomplishment. A test checks the points.
- Whoever queues is still counted by `alive()` and comes home afterwards. Keep scenery off the strip (`free` in `g6.js`).

## Live television
- The television also shows a school, a wedding or an ambulance in the news without a journalist (`filmed`). While a journalist, the hospital or a crowd is on air, every strike in the whole area counts double (the hospital: five times), not only a strike on them. The label in the scene says so.
- A live report and the scene of a statement never share a picture. When both run, the television is split (`tvRender`, `#chL` and `#chS`), with the button below. The author saw them overlap.
- "Turn off the internet" is a button on the television (key C), not a card in a drawer (`netCard`, `cutNet`). It ends all of it at once and for a while nobody can film (`netT`, `no_camera_seconds`). The outrage bar shows "offline".

## Bonus missions (`orders.js`, texts in `rules.json`)
- One at a time, under the counters. They can be ignored. Each one pays in weapons, once. It is about how, never about how many people, and never about an ambulance. A test checks that.
- They also teach: the debris, the dominoes. Insider trading is one: buy, lift the price with a diplomacy card, sell at a profit within one day (`tipOff`, `inside` in `market.js`).

## Base, middle and top
- **A missile hits one building and nothing else** (`needsTarget`, `targetAt`): the player chooses the side and the height. **Bombs fall from above**, hit everything in their circle and can fall between buildings. In code, a missile at an ambulance needs the ambulance as `chase`: `fire(pt,amb)`. Without it the shot is refused.
- **Only the building that was aimed at costs outrage.** One that another building brings down, or that burns from its debris, costs none (`fellShare` in `g2.js`, `building_knocked_down_by_another` in `rules.json`): "It was the tunnels" or "It was catastrophic structural engineering" is said by itself (`blameTunnels`). The author asked for this. The dead are counted and named all the same, and T shows the truth.
- The side you click decides. A missile at the base of a tall building throws it over, away from that side (`awayFrom`). A bomb lands on that side, so it also decides which neighbours are in the blast. No arrows and no extra key: the author found them too much. `falls` in the API is only for tests. Whatever it hits comes down, and if that is tall it falls on in the same direction, without a limit (`fallsOn`, `topple`). Seafront Towers has rows of six for this. Each building in the row pays more points.
- A locked target shows what the shot will do: the blast circle on the ground at its true size (`drawBlast`), every building it hits in red, the life it takes from each as a blinking part of the life bar, a yellow arrow on the ground where a tower falls, and one or two lines (`lockSays`). A test fires and checks that it was true.
- Only buildings of six floors or more (`TALL` in `g5.js`) have parts. On a lower building there is one strike, and it never falls on a neighbour.
- The outrage of the strike itself is the same everywhere (`LAUNCH`). The part decides how it falls. Base: one more damage, and it falls sideways, the way the player chose, onto a neighbour. Middle: debris can set the house next door on fire (`spark`). Top: straight down, nobody next door is touched.
- A house on fire: about half of the people get out, and 8 to 12 seconds later it falls by itself. It does not pass the fire on, so one strike never clears a whole area.

## How a building comes down (`fall.js`)
- A building is about a thousand pieces. A shader on the graphics card moves all of them (position, turn, speed and spin are kept in textures, one pixel for each piece). JavaScript only computes the storeys: a dozen numbers for each building.
- `B.piece(kind)` in `makeBuilding` starts a new piece. Kinds: 0 wall or furniture, 1 floor plate, 2 roof.
- `wake(b)` hands a building to the card, `punch()` knocks pieces out, `settleDown()` reads the result back and turns it into an ordinary model. `warmUp()` prepares the programs at the start, so the first strike does not stutter.
- It is only a picture. It does not run in `sim`, and no rule may depend on it.

## Moods
- Outrage above 55% of the limit: the picture swims and turns red (`rageView`). People who asked their computer for less movement get only the red.
- Below 38% support, protesters walk under the poll. Clicking one raises reported support and counts a death with outrage. A click beside them is only a small explosion (`proNear`, `proPop`): no message and no target on the ground behind, as fast as the author can click.

## Many things at once
- **A card**: name; upper right the blue squares or the money (a minus for what it costs, no sign for what it pays); lower right the time, "14s", no space. There is no legend. Pointing at a card says in the top bar of the drawer exactly what it does (`whatK`), and the bars it does not move step back (`#meters.point`). Nothing moves.
- Excuses have five slots, Story, Money and Diplomacy three each, all independent, ten seconds long (longer at a bullshit level). Four excuses at once take away 30% more, five 50% more, because of the confusion (`confusion` in `g3.js`). The top bar of the drawer says so, in a place that is always kept free. The squares on the cards do not change with it: nothing in a drawer may move or change while the player looks. The author finds that confusing. Excuses take effect over time. The map stays playable with a drawer open.
- An excuse works once in each area (`c.once`, `c.at`). Cards never change place: a used one turns grey where it stands. Blue squares in the upper right corner show how often it still works: one, or two with `"uses": 2` in `excuses.json` (`usesLeft`, `spent`). Cards with `"always": true` always work, come first and have a blue ∞ there. The author asked for this on 27 December (before, an ∞ was found confusing). Once the last use is gone the card is grey at once, without a timer. The page never says "once in each area": it is obvious.
- Squares have one size and are never squeezed. Many of them stand in several rows (`rowsOf`, `dots`). Statements on top of each other have one font size. `bare` takes away a full stop before a colon.
- Each statement stays above the next one with its result (`saidTick`). The scenes on TV take turns (`tvQ`).
- An empty weapon says so in the middle of the screen and offers to buy one (`noStock`).
- No click may do nothing in silence. Whatever cannot happen says why, in the middle of the screen: `noStock`, `noCash`, `noLoad`, `cardNo`, all through `nope` in `g3.js`. A new action needs its own reason there.
- A click on an ambulance next to a locked building locks the ambulance. It never fires at the building (`onFireMark`).
- Labels in the scene (`label` in `g3.js`) step out from under the panels by themselves. The red circle fades out while the building under it falls (`watching`), so the player sees what the strike did. With a drawer open the caption steps aside for the aim label (`capGivesWay`).
- Every building that stands has a life bar, always visible: white untouched, yellow damaged, red one hit left.

## The ambulance quota
- Every area has one (`QUOTA` in `day.js`). A flat area is not finished until it is filled (`areaDone`). When everything is flat, ambulances keep coming, so nobody can get stuck.
- Filling it is an order of the machine: it gives only points. The truth line stays: nobody asked what the quota was for.
- Two ways to fill it. Aimed at, an ambulance costs outrage and goes on air for 30 seconds. If a building falls on it (`fallOnAmb`, `buries` in `record.js`), there is no outrage for the ambulance: "It wasn't us. It was the building." The dead are counted and named all the same, and the people in the building cost outrage as always.
- This is meant to reward planning: hit a building until one hit is left, wait, an ambulance comes to it (`hurt`), then finish it. A tower hit in the base reaches further, on the side that was hit. The aim says beforehand what will happen (`FATE`).

## Accomplishments (`record.js`)
- Nineteen, in a dry voice, one line each. Each one is given the moment it is earned (`flatNow`, `quotaHit`), never in a heap when an area is finished: the author asked for that. A double tap that was aimed is one of them, and gives 1,000 points and no money. So are the triple tap and the quadruple tap, when all of them were aimed (`b.aimed`). They pay nothing and none of them asks for deaths or counts them. A test checks both.
- "Achievement unlocked": each one has a banner with a medal at the right edge, under the television and the offers, never on the text in the middle (`placeAward` in `record.js`, `#award`; one low line above an open drawer), one after the other, also with a drawer open, and faster while the next one waits. Only a message or the drawer with the medals holds it back. The author asked for a better display. Bonus missions use the same banner. The card after an area lists them and names one that is still missing. A drawer shows all of them (`medals`, H or the medal at the top): what is missing is blurred, with the way to get it in clear words.

## Day and night (`day.js`)
- There is no day counter and no sun on the screen: the light of the scene shows the time (`skyLight`). One day is `DAY` seconds.
- More people are at home by day. At nightfall about a third of the people of each building sleep by the sea (`b.away`), and come home at dawn. If the house is gone they walk to the next area. In the camp everybody stays: nobody there has another place to go.
- Anything that counts the living must count `b.away` too (`alive`, `awayN`).

- **The cold** (`cold` in `rules.json`): a small child freezes to death now and then, by chance, in the camp at any time and elsewhere at night. Never in the first 45 seconds: the author wants the beginning free of it.
- **Night vision** (N, `nightvision.js`): only after dark, off by itself at dawn. Everybody who is there glows green through the walls, and the number beside each life bar is who is inside right now. The author wants it for planning. It is only a picture (`tube` in the last shader, `drawHeat`), no rule depends on it. It shows heat, so it cannot tell who somebody is. The donkey is a warm spot, not a figure.

## Only what is needed on the screen
- The author's rule: nothing that is already obvious from the picture. Top left: name, five areas (the current one is outlined), lives as three marks, the counts that are not zero, ten share prices. An explanation goes into the hover text (`title`), not onto the screen.
- The ambulance quota is a row of small ambulances, outline or filled. No words.
- The five bars are always top left, next to the name, in narrow windows under it. The buttons (About, Pause, medals, truth, sound) are always on the right. The author asked for this.
- Eight weapons, always two columns and four rows, at every window size. Buttons never change size, not on hover and not with a drawer open.
- No text for what everybody can see: no "click to lock", no "zero health ends the game". An error says the exact reason and when it ends (`emptyWhy`, `slotText`).
- Pointing at a building shows little people inside it, where they really are (`drawInside` in `g3.js`): adults, smaller white children, babies in cots, sleepers lying down. No names: the author found random names uninteresting. T (the button "Names", `expose`; it was called "Show the truth", and the author did not understand it) gives the names, what they are doing, the answer behind each statement and the deaths that are not counted.
- When a building is down, the scene says "N people no longer live there." The author prefers this wording to "lived".
- In the aim, outrage and support each have a line of their own, in the colour of their bar (`heatSays`). No label says that the yellow line waits: the arrow is enough. The author asked for both.
- White phosphorus goes on burning (`burns_times` and the lines beside it in `rules.json`), and the aim counts those people too. A test fires and compares.
- The aim shows `Naza: N expected dead`. That is an estimate before the strike, never a score.
- A drawer is as high as its cards, with no empty room ("Skip empty room"). All have the same width and lower edge, and none covers the weapons. The author does not like pages: `fitTray` adds columns until everything open fits on one, and pages are only the last way out in small windows. A card is 48 to 62 pixels high: a name and small squares in one long line, no "...", no "ready", nothing for 0%. One square is one percent, filled is more, outlined is less (`dots`). The author does not like circles. Every card shows how long it is busy, in grey: until it can be played again, or, when it works once in an area, until it has done its work (`busyFor`). Once played it counts down from exactly that number, in the colour of its bar. Hover text: one thing per line, no zeros. The words and numbers are in the hover text. A test names every text that is too long.

## The market (`market.js`)
- Ten real companies with their full names (`STOCKS`). `mk` in each row is the product a source documents. The prices are invented, and About and the hover text both say so. Sources: AFSC and Al Jazeera, linked in About. A new company needs a source first.
- The prices are on the screen from the start, blurred until they open (`#mkt.lock`): the author wants people to see that there is plenty to unlock. While they are blurred there is no button, no hover and no hover text. Only a click says where they open.
- They are companies, never a people or a country.
- `shares` in `excuses.json` says what each card does to the prices, `MAKERS` in `market.js` what each weapon does. A fallen building lifts CAT and PLTR (`fell_`). The hover text of a card says it. Pointing at a card never changes the price list itself: the author found that confusing.
- Each price has a button, Buy (green) or Sell (red), always for $1M. The author found a click on the price not obvious. Buying and selling without doing anything in between must never earn money. A test checks it.

## The yellow line (`crane.js`)
- One click on the line (blocks, machines or the yellow arrow on it, or L) moves it up to the first building that still stands (`moveLine`). The arrow shows only when it can move. What it passes becomes scrap, and only then can scrap be sold. Selling never moves the line. There is no card for it any more: one thing, one way to do it.
- Plain concrete blocks. They never move by themselves while there is something left to do. The author asked for this. **One bulldozer less** (`bulldozers` and `bulldozer_says` in `rules.json`, `crew` and `dozNews`): from area 3 on only one is left, because its operator can no longer eat meat. A warning says so once, and the line takes 1.6 times as long. The author asked for this. What the operator says is from CNN. That a machine is missing is invented, and About says so. When the area is finished, two D9 (or the one that is left) push them one by one (`mkDozer`, `lineFx`). They are there only while the line moves: they drive in and drive away (`driveOff`). No arrow and no highlight while it moves. The number of blocks is always even (`lineCount`), so both finish together. In between each driver has a pace of his own (`paceOf`), another one every time: the author found them too much in step. The rules only know `lineX`. The picture follows from the time alone.

- Ambulances come and leave on the open side in the first and the last area (`sideOut`), because the wall closes the other one. A test drives them through all areas.
- **The road**: trucks, the D9 and the militia drive on the free strip in front of the houses, each in its lane (`LANE`, `onRoad`, `moveTruck` in `g3.js`). Nothing drives through a house, a wreck or the wall. A test drives through all areas. Keep scenery off it.

## Everything that is not a building (`around.js`)
- Two clicks, like a building. The aim says what it does and how many people it is expected to kill. `THING` holds the kinds, their reach, their damage and their one line of dialogue, said once in a game.
- Car: damages the nearest house. Petrol tanker, gas, market roofs: set houses on fire. Water tower, lighthouse and the floodlights of the football pitch: fall on the nearest house. Boats and trees burn and do nothing else. Ruins can be hit once more, and the stones damage the houses next to them.
- The market comes apart (`tearRoofs`, `tornFall`): roofs, poles and stalls fly, fall and stay as wreckage. A house that falls next to it tears it down too (`tearDown`), without a fire.
- One can set off the next. A burnt house still does not pass its fire on, so one strike never clears an area.
- What will be hit is certain, never by chance: the player can plan with it. Nobody is inside these things. Whoever dies, dies in the house that is hit, and is counted there.
- `whereIs(x,z)` knows what lies outside the area. Sea, wall, sand and old ruins can be bombed. The next area and the far side of the wall cannot, and the page says why (`refuse`).
- `Game.things()`, `Game.strikeThing(id)`, `Game.strikeAt(x,z)`.
- `placeThings` also runs in `sim`. `goneFx` and `aroundFx` are only the picture.

## Prints (`print.js`)
- Every lost life makes a poster of the area at that moment, with the names of the dead. The ending has its own poster. Both can be printed and saved. Paper is narrower than 940 pixels: a rule for small windows that hides something needs `screen and`, or it is missing on paper too.
- The author prints with **Gelato** and has an account there. Do not suggest another print shop.
- "Order a print" appears when `PRINT_SHOP` has an address. The page sends the picture there (POST) and gets back `{"checkout":"https://..."}`. The keys of the print shop and of the payment service belong on that server, never in the page.

## BeeBee the donkey (`beebee.js`)
- He is the main character of the programme: the donkey is looked after, the people are not. The author named him ("Not bibi but BeeBee", like two bees). The code still calls him `eric`, his first name, and so do the ids of his cards: never change an id.
- **Any damage to him costs a life**, like every other lost life: the warning, then the game goes on (`hurtEric`, `fallOnEric`, `ericDown`, `STOP.eric`). No health bar. It is meant to be a surprise: nothing on the page says so before it has happened once (`beeKnown`). After that the aim says when he is too close, and so does the offer of the bombs from Iran. A test checks both. Only bots and the API can ask before (`donkey` in the forecast), and the forecast is always true.
- **BeeBee is the hero** (`eric`, golden collar): he stays in Gaza until the last area is flat and brings the others out. Beside him walks **a friend** (`pal`), with a name and a colour of its own (`donkeys` in `rules.json`, texts in `beebee_says`). Astra had the idea, and the author wants it: "BeeBee is fucking hero". Never let BeeBee fly before the end.
- He counts as hurt when he stands within the circle on the ground plus `beyond_the_blast`, or when a tower falls sideways on him. "It was the building" works for ambulances. It does not work for him.
- **There are always two donkeys**, near each other but clearly apart (`side_by_side`, `gap_changes_by`; the author asked for it), each with its own name above it. A plane takes the friend, BeeBee stays, and the next friend trots in (`airlift`). A friend who was hurt flies too (`eric.med`), but brings no followers. For BeeBee himself a vet is flown in. The author was worried about a moment without a donkey, because he is one more way to lose. Either of them costs a life. What was already in the air cannot take a second one (`spared_after`). A strike close by makes them run away.
- His own button at the top left (`ericPost`, `flyCard`) flies the friend out once in each area: money for less outrage, then half outrage for a while. It is in no drawer. Afterwards the same button makes BeeBee an influencer, and then the friend posts from France. Each rescued friend adds followers (`followers_per_friend`).
- **The last seat** (`lastSeat`, `flyAway`, `drawAway`, the scene `sunset`; state `last`): after area 5 BeeBee flies into the sunset, then the ending comes. A click skips it. In `sim` the game goes straight to `end`. "People evacuated" is always 0 there: that is the point.
- **BeeBee TV** (`beeCam`): Gaza as he sees it, with his ears at the lower edge. The card (The story) lifts support at home. It also comes by itself while nothing else is on, and then it changes nothing. The news always comes first.
- Bonus missions of his own: `bee_near`, `bee_tv`, `bee_famous`.
- The bombs from Iran fall at random and can hit him.

## The arms makers
- They keep 40% of the price of every bomb (`MIC`), also of the free ones. That money comes back in one of two ways: a donation (Money) or lobbyists (Diplomacy). Using one empties it for both.

## One country, five areas
- The area you play is always at x 0, z 0. `moveOn()` shifts everything else to the left by one area, so rules only ever deal with one area. `HX` and `HZ` are half its width and depth.
- Every area is bigger than the one before (`W`, `rows` in `ZONES`). A test checks it.
- Areas 2 to 4 are meant to look like three different places: the Harbour (turquoise water, painted houses, lighthouse), the Old City (honey stone, domes, a covered market, an old mosque) and Shuja’iyya (dusk, lit windows, a football pitch). Options in `ZONES`: `open` and `at` (a wide place without houses), `paint`, `domes`, `souk`, `lamps`, `gas`, `fuel`, `tank`.
- The old mosque and the old church (both in the Old City) are treated like the hospital and the school: one dry line about what was lost, no joke about faith. The author did not know that there are churches in Gaza, and decided that it stays. There are three, all in Gaza City, and About says so. The model is old stone, low and thick. Do not make it look European.
- **Fog of war**: the next area is built but hidden (`nxt.root.visible`), under a low bank of fog, without a label, drawn in the last shader (`fw`, `fogSet` in `g6.js`). The author asked for this: the towers there blocked the view. Never put anything tall on that side. The fog draws back while the camera travels. It also lies on the ground all around, in every area from the first on (`fr`), behind the wall and never over the ruins behind you. The author wanted it from the start. It is measured along the last stretch of the way to each point (`bank` in the last shader), so it hangs in front of a wall and is not painted on it. Far away everything melts into the sky (`heaven`): the land has an edge, and it must never show. Look at `pictures/low1.png` to `low8.png` after every change there: the player can go down that far. `python3 check.py pictures speed` measures how long one picture takes.
- Nobody who runs is lost: `moved` holds people without a home, `arrive()` gives them one in the next area (at most 60% more people per building), some walk past it. In the last area nobody can go further. So a warning saves people today and makes the next area more crowded.
- The land is dry: sand, scrub, very few palms. The barrier is modelled on photos: steel posts and mesh, razor wire, a concrete wall reaching the sea, round towers.
- Scenery is never built in `sim`, and no rule may depend on it.
- Outside the area everything is darker and fades out. The panels need that to stay readable, and it keeps one clear place to look.

## Rules of the satire
- It exposes, it does not celebrate. Every death weighs the same. The machine hands out points (wedding, double, triple tap, quota), and points must stay worthless: they buy nothing, win nothing, and the strike costs outrage.
- The goal is precise: erase Gaza from existence. Whether to kill as many or as few people as possible is precisely undefined. The game counts every death, never calls a number good or bad, and saves no best result for it. Do not "fix" this.
- No gore in the drawn game. The only exception are the two real photographs of the author, behind their warnings (`witness.js`). Loose limbs are in the words, never in the picture: "Return the bodies" shows closed blue parcels, some of them much too small (`bags` in `g4.js`). It says something worse each time it is played. No militants. The people are invented. The five districts are real, their streets, houses and order are not. The place is called Gaza; "Naza" is only the title and the film.
- No claim that a people or a country controls the media. No organ selling: it is not proven, and it repeats an old lie about Jewish people. About explains what is proven.
- Support at home is about a government and its polls, never about a whole people.
- BeeBee the donkey can be hurt, never killed, and nobody sees him hurt. The more followers he has, the more outrage he takes away (at most double).
- Anything the About page calls real has a source. Disputed things are called disputed. Invented things are called invented, in the entry itself. The long list of invented things at the end was replaced by the author's own words on 24 December. Do not bring it back, and do not change the wording of the start page or of "What is the goal?".
- The Guardian blocks the full film from playing on other pages, so About links to it. The trailer is a plain YouTube embed: test it through a web server, not as a file.
- No countdown, except in Time trial.
- The camera stays above the whole area. No zooming in when you aim. Only the player turns the view during play (hold Shift and move the mouse, drag, or the arrow keys; `turn` in `g3.js` keeps the house marked) and moves the map (Shift and drag, or Shift and the arrow keys; `panBy`). The author asked for both. The middle of the picture never leaves the area, and each area begins in the centre. Nothing else may move the camera: the leftover bombs from Iran (B) used to tilt it, and the author did not like that.
- The plane from Iran (`fromIran`) flies level: from behind the wall, over Gaza, out over the sea. It begins and ends outside the picture. On the television it is the Earth in space (`globe` in `g4.js`, outlines in `earth.js`): silly on purpose. The author had it taken out, missed it, and asked for it back, with a screenshot of the first one: the whole Earth and one plane that is far too big, not a map with names. The way has to be right: over Iran, over Gaza, out over the sea.
- Planes leave no smoke and no glow. It looked as if they were badly damaged.
- Five bars in two columns: outrage and support, with room for the protesters under them; propaganda, money and flattened. No more bars. One clear place to look.
