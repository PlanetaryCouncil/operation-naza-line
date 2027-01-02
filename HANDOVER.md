# Handover to Astra 6.3

State on 25 December 2026. You take over Operation Naza Line (until 27 December: Naza-a-mole), a satirical strategy game in one HTML file. Read `AGENTS.md` first: it has the workflow, the file map and the rules of the satire. Those rules are the author's decisions. This file says where the game stands and what to do next.

## Latest checkpoint

Newest, 2 January 2027, twenty-third round: about twenty small wishes of the author, all in CHANGELOG.md.
- **`src/roads.js`** is new: the way of an ambulance (around the line or through the gate) and the neighbours who clear the road. The aim guesses with the same step that moves the ambulance, keep it that way.
- **The gate travels with the line** (the day before it stood still: the author changed their mind). **One bulldozer** is less slow, and J pays for the second driver.
- **Missiles** look for a free way (`wayIn`), **falling houses** lean to the free side or come straight down (`leanTo`), and debris next to a lower house falls between the two.
- **Balance**: `careful` in the arena, strategy: 27 of 48 games won, 18 of 32 the round before. `masher` still loses in area 2.
- What to watch in play: does anybody notice the neighbours? Is $500K for the driver worth it?

The round before, 1 January 2027, twenty-second round: details are in AGENTS.md and CHANGELOG.md.
- **Carpet bombing at night** costs no outrage and brings no support. **Regrets** are endless, every 10 seconds. **The crate** holds three kinds of weapon.
- **Marsita** on every last life. **A white rabbit** and **a second real film** (euronews, Yoav Gallant) belong to "Listen to the briefing with audio".
- **Falling buildings** touch houses with their real corners (`fall.js`).
- **Balance**, `careful` in the arena, strategy, 32 games each: 19 wins before, 18 now. It does not use the night. A person who does may find areas 3 to 5 easier: then look at the price or the reload of the carpet.
- What to watch in play: does everybody wait for the night now? Is one regret every 10 seconds too good in Low outrage?

The round before, 30 December, twenty-first round: fire, bullseye, rampage, airdrops, and a phone version. Details are in AGENTS.md.
- **Balance**, careful bot in Low outrage: about 60% in 60 games when it ignores the crates, 77% when it opens them (66% before). The test bot opens them now, and plays 40 games there instead of 20, because 20 were too much luck. It never uses the bullseye.
- **On a phone** sensible excuses win about 7 of 10 games, 9 of 10 with the footage. If that is too easy or too hard: `outrage` and `seconds_between_strikes` in "phone".
- What to watch in play: is the ring clear without a word of explanation? Does the crate come too often? Nobody has tried the phone version on a real phone yet.

The round before, 30 December, twentieth round: new names and a hospital.
- **Jabalya Camp, Rafah, Khan Yunis, Al-Shifa Hospital, Gaza City.** Area 4 is new: `src/hospital.js`. Patients are carried from one hospital building into the next.
- The football pitch and the school moved to Khan Yunis, the university too. The old church moved to Gaza City, the parliament to the hospital level.
- **Balance**, careful bot in Low outrage, 120 games each: 73% before, 66% now. Outrage in areas 4 and 5 counts 1.1 instead of 1.2 times to make up for the hospital. If the author finds level 4 too hard: `outrage` of the area, or of the hospital buildings.
- **`CHANGELOG.md`** is new: keep it up to date.
- The author is working on the final screen: do not redesign the ending until it arrives.

The round before, 30 December, nineteenth round: small improvements. No price and no number of a card was changed. Details are in AGENTS.md and PROMPTS.md.
- **The protest wanders** in every direction and leaves over the edges. A click raises **a scope** (`src/sniper.js`), a headshot gives points: "No head, no food."
- **The support bar** is restless when it is low. **Regrets**: five in each area, also between two areas. The old documents need no slot.
- **Real footage** can be watched at any time (V): 20% once for each in every area, then 5%.
- **Two television screens** stand under each other. **The yellow line** goes from the fence into the fog, with a barrier over the road. Fewer shacks outside.
- **Five regrets matter in Low outrage.** The careful bot won 31 of 40 there without a limit and 25 of 40 with it, because it sent them all at once. Since it saves them until outrage is above 75% of the limit it wins 31 of 40 again. (Since 1 January there is no limit any more.)
- What to watch in play: footage counts again in every area, so propaganda is a little easier to hold than before.

The round before, 28 December, eighteenth round.
- **The gallery of unhinged satire** (U, the bull, or About): all five signs of the author, each 1% off the propaganda. New signs go into `src/unhinged-satire` and `satire` in `rules.json`.
- **The author's general warning sign** stands on "Bullshit level exceeded", with a button that shows a real photograph. More photographs and films can be added in `rules.json`, with or without a sign of their own. There are two photographs and a film from a morgue so far, the author has more.
- **A flamingo mariachi band** dances on "Listen to the briefing with audio". The button is pink and grows with the film.
- **Every lost life is a full new start**: outrage 0, support 100, propaganda 0.
- **The free bombs from Iran** reach less far and hurt a donkey only when they fall almost on it.

The round before, 28 December, seventeenth round.
- **Bars in danger**: the button that helps pulses. With very low support the protesters walk all over the picture.
- **BeeBee TV** is always on, with a button for night vision after dark. The donkeys turn slowly, and after a hit the plane and the next friend take their time.
- **A new area** brings two of every weapon, the new ones too. The old Hamas documents work from area 1 on.
- **Al-Shati** no longer looks like a resort, and the desalination plant looks like one.
- An idea of the author, not built: championships, for people and for agents. `arena.py`, seeds and Time trial are there already. Never rank by the dead.

The round before, 28 December, sixteenth round (Codex began it, Claude finished it). Details are in AGENTS.md and PROMPTS.md.
- **Marsita**: the author's music video plays on the first BeeBee warning. Listening gives up to five lives.
- **The D9** lift their blocks, carry them and put them down. They take the nearest ones and never overlap.
- **Less glitch**, only in the scene, with a button beside the bar that says why and releases old Hamas documents. Rubble is darker. Points no longer move the sidebar.
- `naza.html` is about 44 MB now because of the video. If the page should load faster, the video could be a file of its own beside it.

The round before, 27 December, fifteenth round.
- **Propaganda**: every excuse has a number of its own, old Hamas documents take some away, and much of it makes the picture a bad signal (`glitchView`).
- **A new area** brings two more of each weapon. **Bombs lock on to ambulances.** The machines drive around the harbour. The donkey mission with houses close to him is gone.
- About does not say that President Herzog is sorry about that speech: no source for it was found, only that he defends it. The author knows.

The round before, 27 December, fourteenth round.
- **The first impression**: the bar of the loader is a row of real-looking yellow concrete blocks. The start page is simpler: the film whole on top, Herzog's words appear one by one as he says them, the button right under them, the modes one under the other, Strategy in green. After a mode was chosen the blocks come once more for two seconds.

The round before, 27 December, thirteenth round.
- **Cards that need no explaining**: blue squares or a blue ∞ in the upper right corner, or the money. The time is in the lower right corner. The legend is gone: pointing at a card says what it does and lights up the bars it moves. Five excuses work twice in an area.
- **Yoga** for soldiers, paid for by a Scottish charity (The story, area 4). Achievements stand at the right edge. Bulldozers and donkeys are less in step.
- An idea of the author, not built: a card that pays to move share prices.

Before that, 27 December, twelfth round.
- **BeeBee and his friends**: BeeBee stays, his named friends fly out one after the other, and he takes the last seat after area 5. **One bulldozer less** from area 3 on. The donkeys are your idea, the bulldozer is the author's.
- **The address** is https://naza.warcrimes.planetarycouncil.org. The start page is quieter, and the yellow line moves across the screen between loader, briefing and camp.
- **Every statement adds 10% propaganda**, however many run at once. The bar stands beside outrage. "Show the truth" is called "Names". Achievements are on the right. A child freezes by chance, never at the start.

Before that, 27 December, eleventh round.
- **The bull asks** from 67% propaganda if you want to see some brutality of war: a real film and two real photographs, each behind a sign and a plain warning. Looking takes 20% off the bar. `src/witness.js`, texts in `rules.json` ("photos").
- **It is online** (GitHub Pages, see AGENTS.md). Still open: both photographs are sourced (who posted them, where, when), but the photographers are unknown and nobody has asked for permission. The author wants **GitHub Pages**: violent content is allowed there for documentary and creative work with a clear warning, but GitHub decides. A shop must not be the main purpose of a Pages site. The author decided: everything is public, and the name of the folder is the warning.
- **The Earth in space** looks like the author's screenshot again: the whole planet, one plane that is too big.

The round before, 27 December, tenth round. Details are in AGENTS.md and PROMPTS.md.
- **The name** is Operation Naza Line, `title` in `rules.json`. The loader has almost no text any more.
- **Two donkeys**, so there is never a moment without one. **The time on every card.** The bars are top left in every window.
- **The Earth in space** is back on the television for the bombs from Iran (`globe` in `g4.js`).
- **The propaganda bar** stands with the others at the top left. The author filled it without noticing before.
- `node record.js` plays a short game and films it (`gameplay.mp4`, not in Git).

The round before, 26 December, ninth round. The author likes the balance ("Trzeba kminic"): do not upset it. Details are in AGENTS.md and PROMPTS.md.
- **BeeBee** (was Eric): any damage to the donkey costs a life, by surprise. There are always two, BeeBee and a friend. `src/beebee.js` has all of it, with BeeBee TV and his missions.
- **Achievements** come the moment they are earned.
- **The start page stands on the briefing**: he runs silently behind it, a button plays his voice, one click on a mode starts the game.
- The number of the weapon you hold buys one more. Three cards of The story lift support at home.
- Open: the author is preparing a mosaic for the background of the loader, Wait for it.

The round before, 26 December, eighth round. Details are in AGENTS.md and PROMPTS.md.
- **The opening**: the author's yellow line loader, then 12 real seconds of President Herzog's press briefing of 12 October 2023, then the start page. `python3 check.py opening` tests it.
- Before it goes online, the author should know: the film belongs to i24NEWS and the map in the loader to Google. Both are credited in About. Nobody has asked for permission yet.

The round before, 25 December, seventh round.
- **The map moves** with Shift and drag. Outrage and support have a line each in the aim. `README.md` explains the eight weapons. The aim of white phosphorus was wrong: it left out the burning.
- **The bulldozer story** has a new name and opens in area 2. The third donkey plane says that they are not coming back.
- Many excuses at once work better (they no longer fill the propaganda bar faster). **Achievements** have a drawer (H). Two **D9** push the yellow line. The plane from Iran flies level and leaves over the sea.
- **Fog of war**: the next area is hidden, so the view from that side is free.
- **The donkey's plane** has its own button from area 1 on: $150K for less outrage, then half outrage for 20 seconds. A new donkey comes in each area.
- **Support at home** falls faster and rises with each person killed.
- **Bullshit level exceeded**: a full propaganda bar costs a life. With `fades_per_second` 0.7 a careful player wins 24 of 24 games in three modes, with 0.5 only 4 of 8 in Low outrage.
- **Cards never move.** A blue square means once in each area. Squares stand in rows and are never squeezed.
- **The television is split** when a live report and a statement run together (since 30 December: two screens under each other).
- The church was rebuilt in old stone. Buy is green, Sell is red. The D9 has real tracks.
- Measured: a careful player wins 8 of 8 in Strategy, in Low outrage and in Small budget. A blind one wins none of 24.

What to watch in play: is the donkey's plane now a button people press without thinking, at the start of each area? Is it clear why support falls while nothing happens?

The round before, 25 December, sixth round, after the author played it again. Details are in AGENTS.md and PROMPTS.md.
- **Five excuses at once**, with a bonus for confusion. Each works once per area and stays in the drawer. "Send regrets" is always there (since 1 January: again after 10 seconds).
- **Almost no money at the start.** Area 1 teaches the Money drawer. Each share price has a Buy or Sell button.
- **Dominoes cost no outrage**, only the building that was aimed at does. The tunnels are blamed. In the arena `domino` wins with three lives, faster than `careful`.
- **Real districts**: Al-Mawasi, Al-Shati, Zeitoun, Shuja’iyya, Rimal. A football pitch instead of the funfair. Older notes below use the old names.
- **Vehicles stay on a road.** The yellow line moves only when it is clicked, or when the area is finished. The internet switch is on the television.
- **"Achievement unlocked"** has a banner with a medal.
- A bug is gone: a click on an ambulance next to a locked building fired at the building.
- Measured over 24 games, a blind player wins none. A careful one wins 6 of 6 in Strategy and 8 of 9 in both Low outrage and Small budget. `outrage` of areas 3 to 5 is 1.4, 1.2, 1.2.

What to watch in play: is it clear at once where the first money comes from? Are dominoes now too good in Rimal? Is one regret after the other a trick, or is losing 3 support each time enough?

The round before, 25 December, fifth round.
- **Food convoy** from area 3 on: loads of people around four trucks. The houses are emptier meanwhile, the street is full. Hit a truck and no more food comes.
- **The old church** in the Old City, a **desalination plant** in the Harbour as well as in Seafront Towers. Without it outrage fades more slowly.
- **Live TV says that it counts for the whole area.** Turning off the internet now stops all of it, also after a wedding or a school.
- **A blind player really loses now.** Measured over 24 games instead of 3 or 6, the one who plays every card without looking won 10 of 24 before. The old test did not see it: its bot paused by accident, because its missiles at ambulances were refused. Now it wins 1 of 24, and a careful player wins 6 of 6 in Strategy and 9 of 9 in Low outrage. What changed in `rules.json`: `outrage` of areas 3 to 5 is 1.5, 1.4, 1.6. Bullshit level 2 makes statements 5 times slower, not 3. Low outrage ends at 60%, not at 50%.
- The author prints with Gelato. The small server for orders is still missing.

What to watch in play: does the player wait for the convoy to come or to leave? Do they see that the houses are emptier? Is Bullshit level 2 annoying, or does it teach?

The round before, 25 December, fourth round, after the author played it. Details are in AGENTS.md and PROMPTS.md.
- **Five areas, small to tall**: tents, low houses, then towers. Aid Road and the Food Site are gone. The aid trucks are in the Funfair District now.
- **More outrage early**: `outrage` of an area in `rules.json` (2, 1.8, 1.3, 1.2, 1.4). With 1 in the last two areas the blind player won 5 of 6 games, because the game is two areas shorter now. With these numbers it wins 2 of 6, with one life left. The one who thinks wins 6 of 6 with three.
- **Missiles aim at one building, bombs fall from above**, also between buildings.
- **Each excuse works once**, a few always work. Cards are a name and dots, all on one page. What is closed is blurred.
- **Little people in the building** you point at, babies in cots. Names only with T.
- **The machines come only when the yellow line moves.** The market comes apart when it is bombed.
- A bug is gone: the last tower of a row took 500 points away instead of adding them.

What to watch in play: is the first area hard in a good way, or unfair, with double outrage and only two drawers? Do people see the cots from the normal distance? Does the game feel less repetitive with five areas, or does each area still play alike?

The round before, 25 December, third round. The author read the rule book and asked for one big thing: every number in a file they can edit. Details are in AGENTS.md and PROMPTS.md.
- **`rules.json`** is the original of every number, as `excuses.json` is of every card.
- **It starts small** and opens step by step. The author found the game monotonous and too full at the start.
- **Dominoes** without a limit, in rows of six towers. **KAPOOF**: the thermobaric bomb has an advert and no outrage. **Bonus missions**, with insider trading. "It was the building." by itself. A D9 pushes out the scrap.
- **Agents can play**: `agent.py`, `arena.py`, `agents/`. In the arena `domino` wins faster than `careful`. `masher` loses in area 3.

What to watch in play: is area 1 too thin now? Is the thermobaric bomb too good, now that it costs no outrage? Its price (1.1) and its area (5) are the brakes. Does anybody find the dominoes without the mission?

The round before:

25 December, second round. 353 tests. The author's word for some of the mechanics was "too obscure and too complicated", so this round removes more than it adds. Details are in AGENTS.md.
- **One click on the yellow line moves it.** Then the scrap behind it can be sold. The card "Move the yellow line" is gone.
- **A locked target shows the blast**: circle, every building it hits, the life it takes, where a tower falls.
- **The side you click decides** where a tower falls and which neighbours are hit. The four arrows are gone.
- **Bombs are there the moment you buy them.** The only delay is the reload of the same weapon.
- **"It was the building."** only after a building fell on an ambulance.
- **`excuses.json` is the original of every card**, edited by the author by hand. `src/cards.js` holds only the special rules. `RULES.md` is written out of the running game after every release.
- **Git is used now**: a commit after every finished step. `PROMPTS.md` keeps the author's messages and what they changed. `checkpoint.py` is no longer needed.

What to watch in play: does the player find the yellow arrow on the line? Is the blast circle clear behind tall buildings? In Seafront Towers the houses stand so far apart that missiles and bombs almost never reach a neighbour.

The round before, the same day, after a long list from the author. 347 tests.
- **Buy, then fire.** No money arrives by itself. Weapons are bought one by one, or sent by friends through diplomacy.
- **Propaganda bar** with Bullshit level 1 and 2. Too many excuses make all excuses slower.
- **The player decides which way a tower falls**, and towers can knock each other over. (Then with arrows, now with the side of the click.)
- **One order in every area**, paid in weapons (`src/orders.js`).
- **Clicking blindly now loses.** `HEAT` went from .82 to 1.25, money is scarce. See the table below.
- The bombs from Iran arrive in a plane that comes down from space, crosses Gaza and leaves. Machines carry the yellow blocks. An ambulance can be locked while it drives. Drawers have pages. Full company names. Excuses no longer have to fit what was hit: the author found that too complicated. Do not bring it back.

| `tests/balance.js`, Strategy | Before | Now |
|---|---|---|
| plays every card without looking | wins 6 of 6, $35M or more left | loses, mostly in area 3 or 4 of five |
| warns, holds fire, plays when needed | wins in 12 minutes | gets through with all three lives, about 20 minutes |
| no cards | loses in area 2 | stuck in area 1, without money |

What to watch in play: is running out of money interesting or annoying? With $50K and no missiles the way out is the Money drawer. Does anyone read the orders? The end of a blind game comes late: area 4 or 5 would be better.

Older notes. Where they differ from the above, the above is right.

Newest, night of 24 December: everything can be bombed, not only buildings (`src/around.js`). Cars, gas, a petrol tanker, market roofs, a lighthouse and a Ferris wheel damage houses, burn them or fall on them. Areas 1 to 3 are now the Harbour, the Old City and the Funfair District. Ten real stock symbols with invented prices. The yellow line is concrete blocks only. Shorter labels, exact error messages. Tests run in groups, four at a time. 328 tests. The lighthouse falls on Block 1, the first house of the line: a good first trick to find.

What to watch in play: does anyone notice that gas and the wheel are cheaper than a second missile? The masher does not use them, so `tests/balance.js` says nothing about it.

Before that, the same evening: a building that falls on an ambulance fills the quota without outrage (`src/record.js`, see AGENTS.md), fourteen accomplishments, an excuse card "It was the building.", ambulances come to damaged buildings that still stand. Later the same evening: a much calmer screen, share prices tied to diplomacy, posters for every lost life, and the author's wording on the start page and in About. The card "Sell defence shares" is gone, the prices replace it. "Phone Washington" is new.

Still open: "Order a print" needs a payment account and a small server that talks to Gelato, the author's print shop (see Prints in AGENTS.md). Until then the button is hidden. The masher still wins with $35M to $96M unspent.

The author is playing it to find new mechanics. Ask what they found before you build more.

The build before that passed 277 checks at five window sizes. Drawers use one grid with scrolling on smaller screens. Locking keeps the cursor visible. Regrets remove five outrage points immediately. Hospital broadcasts take precedence at ×5 outrage and ×2 support. Show details (T, now "Show the truth") reveals names, context and uncounted deaths. The end report embeds the supplied poster and prints it locally. Mode links start fresh via gameMode in src/mode-link.js. The author wants to play it before the next change. Work on one module at a time and use the checkpoint instructions in `AGENTS.md`. A five-hour usage limit can interrupt a session.

Click once to lock and click FIRE to confirm. The four public drawers have separate limits of three actions per ten seconds. Money handles scrap sales. A new donkey arrives in each area. Zero health now ends the game immediately. Earlier design notes below describe the previous version.

## Start here
```
python3 play.py "Game.start('strategy',{seed:1}); return Game.state()"
python3 check.py quick
python3 play.py tests/balance.js
```
Then open `naza.html` in a window of 1440 x 900 and play two areas yourself, before you change anything.

- The working directory is a Git repository without a remote. Commit after every finished step. `check.py` keeps one older version, `naza-previous.html`.
- Work on it one agent at a time. Two agents in `src/` will overwrite each other.
- `naza-classic.html` is the first version. Leave it.

## What works. Do not break it
- The look: the towers, the light over the day, the wall.
- The short lines after a strike: "17 people lived there. 11 children." They carry the game. Nothing may cover them or hurry them away.
- The dry voice of the excuses.
- The donkey. The author loves him. He was called Eric and is now BeeBee.

## What is weak

**1. Thinking pays now, but only just.** The player who never looks loses, but late. If the author still finds it easy: raise `per_death` in `rules.json` a little, or lower the money cards. Change one number at a time and run `tests/balance.js` before and after. The careful bot must keep winning every mode. Low outrage is the closest: it wins 2 of 3.

**2. The areas play alike.** The areas look different now and have different things to blow up, but the rules are the same. The orders are a first step: one different problem in each area. The parts exist: weddings, live TV, refugees who arrive, the camp.

**3. An open drawer covers the right half of the area,** so buildings there cannot be bombed while it is open. That works against "many things at once".

**4. Too much to read later on.** The start is small now, but from area 4 there are five drawers with about 100 cards and up to eight weapons.

**5. The aim label is long,** up to ten lines. Keep the people, the hits needed and the outrage. Show the rest when paused.

**6. The donkey and the ambulance stop at the same spot at times.** Now that any damage to him costs a life, this is a choice on purpose: wait until he has walked on, or let a building fall on the ambulance.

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
1. Is it hard in the right places now, or only slower?
2. Which missions were fun, and which were ignored?

While the author plays, watch for: the moment they stop reading the cards, the first time they are confused, and whether they laugh or go quiet. Both are good.

## Working with the author
- Answer in the language of the last message, Polish or English. Short and plain.
- They send long lists. Do all of it, and say what you decided where it was open.
- Commit after every finished step without asking. Do not ask about putting the game online. Push finished, released work to `main` without asking (the author, 31 December: "we always ship to prod directly"), after fetching and merging what other agents pushed. Do not publish or send anything else without being asked. Keep the author's name and email out of anything that leaves this computer.
- Show, then ask: a picture or a playable version is worth more than a plan.
