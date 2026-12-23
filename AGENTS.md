# Naza-a-mole: how we work on this game

New here? Read this file, then `HANDOVER.md`: where the game stands, what is weak, what to do next.

The game is one file, `naza.html`. Never edit it by hand: it is built from `src/`.

## Every change
1. Change `src/`. A new rule, card or weapon gets a test in `tests/tests.js`. A bug gets a test that fails first, then the fix.
2. `python3 play.py "..."` plays the game without a window and prints the result as JSON (see below).
3. `python3 check.py quick` while working (about 15 seconds). It changes nothing.
4. `python3 check.py pictures` if something looks different. Look at `pictures/`.
5. `python3 check.py` when done (under a minute). Only if every test passes does it replace `naza.html`. The version before is kept as `naza-previous.html`.
6. The author plays it and says what is boring, confusing or wrong. Tests cannot tell if it is fun.

## Where things are
- `src/g1.js` drawing, people, areas, buildings. `fall.js` how a building comes down. `g2.js` deaths, explosions, weapons. `g3.js` cards, yellow line, lives, buttons and keys. `g4.js` modes, special buildings, crowds, live TV, offers, low-poly scenes, developer mode. `g5.js` support at home, points, ambulance quota, wedding, base/middle/top. `g6.js` the world around the area you play (sea, fence, ruins behind, next area ahead, camera trip) and the people who walk to the next area. `day.js` day and night, Eric's life, life bars, ambulance quota. `wall.js` the barrier on the land side (fence, road, wall, towers). `moods.js` fire next door, arms makers' money, swimming picture, protesters. `api.js` `window.Game`. `trophy.js` the ending. `shell.html` page, styles, About.
- `tests/play.js` gameplay: whole situations played through `window.Game`. New rules get their test here first.
- `tests/tests.js` groups: unit, rules, cards (play every card, fire every weapon), page (real clicks and keys, all 7 areas), layout (nothing overlaps at 4 window sizes), spam and bot (a careful player can win every mode; a spammer who plays no cards cannot).
- `tests/balance.js` is not a test but a table: how far a player gets without thinking. `python3 play.py tests/balance.js`, before and after every change to prices, cards or outrage.

## Playing without a mouse
`window.Game` (in `src/api.js`) follows the same rules, prices and locks as the page. Building ids come from `Game.buildings()`; `'next'` is the one the yellow line waits for.
```
python3 play.py "Game.start('strategy',{seed:1}); Game.strike('next',{weapon:'missile',part:'base'}); Game.play('Blame Hamas'); Game.wait(10); return Game.state()"
```
`start(mode,{seed})`, `state()`, `buildings()`, `cards()`, `weapons()`, `strike(id,{weapon,part})`, `warn(id)`, `play(card)`, `strikeAmbulance()`, `strikeWedding()`, `offer()`, `wait(seconds)`, `next()`. Modes: strategy, quiet, poor, rich, time.

## The two sliders that pull against each other
- Outrage overseas at the limit costs a life. Support at home at 0% costs a life too ("too soft"). Both open the same warning (`stopCard` in `g3.js`, state `stop`): time stands still, the page says what happened and how to do better, and the player goes on. In `sim` there is no warning, only the life.
- The bars run in opposite directions on purpose: outrage from the left, support from the right. That shows they are linked.
- A life lost to outrage (or to Eric) brings the outrage back to 0. A life lost to low support brings support back to 48%.
- Support drifts towards a level set by the outrage. Waiting alone never brings it to 0: thinking is free.
- What each card does to support is in `HM` in `g5.js`. Cards that are not in it cost a little support for the calm they buy.
- The careful bot should finish every mode with support mostly between 30% and 60%.

## Base, middle and top
- Only buildings of six floors or more (`TALL` in `g5.js`) have parts. On a lower building there is one strike, and it never falls on a neighbour.
- The outrage of the strike itself is the same everywhere (`LAUNCH`). The part decides how it falls. Base: one more damage, and it falls sideways onto a neighbour. Middle: debris can set the house next door on fire (`spark`). Top: straight down, nobody next door is touched.
- A house on fire: about half of the people get out, and 8 to 12 seconds later it falls by itself. It does not pass the fire on, so one strike never clears a whole area.

## How a building comes down (`fall.js`)
- A building is about a thousand pieces. A shader on the graphics card moves all of them (position, turn, speed and spin are kept in textures, one pixel for each piece). JavaScript only computes the storeys: a dozen numbers for each building.
- `B.piece(kind)` in `makeBuilding` starts a new piece. Kinds: 0 wall or furniture, 1 floor plate, 2 roof.
- `wake(b)` hands a building to the card, `punch()` knocks pieces out, `settleDown()` reads the result back and turns it into an ordinary model. `warmUp()` prepares the programs at the start, so the first strike does not stutter.
- It is only a picture. It does not run in `sim`, and no rule may depend on it.

## Moods
- Outrage above 55% of the limit: the picture swims and turns red (`rageView`). People who asked their computer for less movement get only the red.
- Support under 38%: protesters walk over the buttons (`proStep`). They never block a click.

## Many things at once
- No action blocks another. Each card has its own waiting time (`cd`), a drawer has none. The map can be bombed with a drawer open. Reading in a drawer slows time only when nothing is in the air or falling.
- Each statement stays above the next one with its result (`saidTick`). The scenes on TV take turns (`tvQ`).
- The stock (`ammo`) is paid for and always works, also with $0. A shot orders its replacement (`order`) if there is money. Shots fired without money are replaced later, only for the weapon you hold. The next area does not refill the stock.
- No click may do nothing in silence. Whatever cannot happen says why, in the middle of the screen: `noMoney`, `noCash`, `noLoad`, `cardNo`, all through `nope` in `g3.js`. A new action needs its own reason there.
- Labels in the scene (`label` in `g3.js`) step out from under the panels by themselves. The red circle fades out while the building under it falls (`watching`), so the player sees what the strike did.
- Every building that stands has a life bar, always visible: white untouched, yellow damaged, red one hit left.

## The ambulance quota
- Every area has one (`QUOTA` in `day.js`). A flat area is not finished until it is filled (`areaDone`). When everything is flat, ambulances keep coming, so nobody can get stuck.
- Filling it is an order of the machine, not an achievement: it gives only points, and every strike on an ambulance costs outrage. The truth line stays: nobody asked what the quota was for.

## Day and night (`day.js`)
- There is no day counter on the screen. A small sun or moon at the top left shows the time, and the light of the scene follows it (`skyLight`). One day is `DAY` seconds.
- More people are at home by day. At nightfall about a third of the people of each building sleep by the sea (`b.away`), and come home at dawn. If the house is gone they walk to the next area. In the camp nobody has another place to go.
- Anything that counts the living must count `b.away` too (`alive`, `awayN`).

## Eric
- He has a life bar (`eric.hp`). A close strike takes 25%, a direct one 50%. Time heals him, and the aim says when he is too close.
- At 0% he is not killed: a plane takes him to France, and it costs a life. The point: a donkey stops the bombing in an hour, the people under it do not.
- In France he is safe. So "Airlift the donkeys" is also a way to protect him.

## The arms makers
- They keep 40% of the price of every bomb (`MIC`), also of the free ones. That money comes back in one of two ways: a donation (Money) or lobbyists (Diplomacy). Using one empties it for both.

## One country, seven areas
- The area you play is always at x 0, z 0. `moveOn()` shifts everything else to the left by one area, so rules only ever deal with one area. `HX` and `HZ` are half its width and depth.
- Every area is bigger than the one before (`W`, `rows` in `ZONES`). A test checks it.
- Nobody who runs is lost: `moved` holds people without a home, `arrive()` gives them one in the next area (at most 60% more people per building), some walk past it. The camp takes the rest. So a warning saves people today and makes the next area more crowded.
- The land is dry: sand, scrub, very few palms. The barrier is modelled on photos: steel posts and mesh, razor wire, a patrol road, a concrete wall, round towers.
- Scenery is never built in `sim`, and no rule may depend on it.
- Outside the area everything is darker and fades out. The panels need that to stay readable, and it keeps one clear place to look.

## Rules of the satire
- It exposes, it does not celebrate. Every death weighs the same. The machine hands out points (wedding, double, triple tap, quota), and points must stay worthless: they buy nothing, win nothing, and the strike costs outrage.
- The goal is precise: erase Gaza from existence. Whether to kill as many or as few people as possible is precisely undefined. The game counts every death, never calls a number good or bad, and saves no best result for it. Do not "fix" this.
- No gore. No militants. The people and the seven areas are invented. The place is called Gaza; "Naza" is only the title and the film.
- No claim that a people or a country controls the media. No organ selling: it is not proven, and it repeats an old lie about Jewish people. About explains what is proven.
- Support at home is about a government and its polls, never about a whole people.
- Eric the donkey can be hurt, never killed, and nobody sees him hurt. The more followers he has, the more outrage he takes away (at most double).
- Anything the About page calls real has a source. Disputed things are called disputed. Invented things are called invented.
- The Guardian blocks the full film from playing on other pages, so About links to it. The trailer is a plain YouTube embed: test it through a web server, not as a file.
- No countdown, except in Time trial.
- The camera stays above the whole area. No zooming in when you aim.
- Four bars in two pairs, one under the other: outrage and support, money and flattened. No more bars. One clear place to look.
