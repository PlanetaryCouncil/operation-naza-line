# Operation Naza Line

**Play it: https://naza.warcrimes.planetarycouncil.org**

A satirical strategy game about the destruction of Gaza, in one HTML file. You are the machine. You flatten five areas, a camp, small houses, a city, a hospital and towers, one after the other, and you explain it: with excuses, stories, money and diplomacy. The game counts every death and gives it a name and an age.

**We are not normalising. We are exposing.** The excuses are satire of real talking points. What the About page calls real has a source. What is disputed is called disputed, and what is invented is called invented. The five places are real: Jabalya Camp, Rafah, Khan Yunis, Al-Shifa Hospital and Gaza City. The people, streets and houses are invented. There is no gore in the drawing. The game also has two real photographs and a real film of people who were killed. It asks before it shows them.

"Naza" is the word Israeli intelligence uses for the number of civilians a strike is expected to kill. It is also the name of a film.

## Play
Open `naza.html` in a browser, on a computer with a mouse. Click a building once to aim and a second time to fire. Fire when the ring touches the red, and it does extra damage. From area 2 on, crates land by parachute: click one, or press **P**, to collect the weapons. Everything else opens step by step.

On a phone there is a small version: the bombs fall by themselves, and you only send the excuses. A tablet plays the whole game.

Hold **Shift** and move the mouse to turn the map. Hold **Shift and drag** to move it. The wheel brings you closer.

### The eight weapons
Each one is good at something else. The number is its key. Prices, reach and reload times are in `RULES.md`.

| | Weapon | What is special | Good for | The catch |
|---|---|---|---|---|
| 1 | **Missile** | Hits one building and nothing else. On a tower of six floors or more you choose the side and the height. **Base**: one more damage, and it falls over, away from the side you hit, onto whatever stands there. **Middle**: debris can set the house next door on fire. **Top**: it comes straight down. | Dominoes. Dropping a tower on its neighbour, which costs no outrage for the neighbour. Ambulances, gas, water towers. | One damage only. A tower needs several. |
| 2 | **Bombs** | Come from above and hit everything in the circle. The one in the middle takes two damage, the others one. They can also fall between two buildings. | Low houses that stand close together. | You cannot choose how a tower falls. |
| 3 | **Carpet bombing** | A long strip across the area. Turn the map to turn it. The whole run is one news story, so many deaths cost less outrage than the same number one by one. At night nobody sees it: no outrage, and no support. | Rows of low houses. | Little damage to each house, and a long reload. |
| 4 | **White phosphorus** | A wide circle that goes on burning for about five seconds, also in the houses next to it. **It sets every house in the circle on fire**, and while a house burns, any hit brings it down. | One wide strike, then one cheap missile for each house that burns. | It kills far more people than it brings down houses, so the outrage is high. |
| 5 | **Bunker buster** | Goes off under the ground. The most damage in the widest circle. | A whole block of towers with one shot. | Expensive and slow to reload. It kills a whole block of people at once, so the outrage is high. |
| 6 | **Explosive robot** | An old armoured vehicle that drives in along the street. Almost as strong as the bunker buster, and cheaper. | A tower and its neighbours. | It needs a building as its target, and time to get there. |
| 7 | **Controlled demolition** | One building of any height, with one shot, straight down. Next door nothing happens. | The one tall building that is left. Beside the donkey, a hospital or a camera. | Only one building. The wiring takes about four seconds. |
| 8 | **Thermobaric bomb** | No bodies, so no outrage, and the counter does not count its dead. **T** still shows their names. | When outrage is close to the limit. | The most expensive. Nobody counted the dead, so they do not lift support at home either. |

Whatever you aim at, the label says beforehand what will come down, how many people are expected to die, and what it costs in outrage. If the television is live, all of it counts double.

## Change the game
Two files, edited by hand. Both explain themselves in their first lines, and a typing mistake is explained in plain words.

| File | What is in it |
|---|---|
| `rules.json` | every number: weapons, prices, areas, missions, outrage, support, shares, points, what opens when |
| `excuses.json` | every statement, its answer, and what it does |

Then run `python3 check.py`. It plays the game through several hundred tests and builds `naza.html`. It needs Python 3 and Chrome, nothing else. `RULES.md` is the rule book, written from the running game.

## Let an AI agent play
```
python3 agent.py start strategy '{"seed": 1}'
python3 agent.py help
python3 agent.py forecast next '{"part": "base"}'
python3 agent.py strike next '{"part": "base"}'
```
The game stays open between commands, and answers in JSON. The same works over HTTP on this computer (`python3 agent.py` explains it).

A strategy that plays by itself is one small file in `agents/`. `python3 arena.py` lets them all play and prints a table. Three are there to beat: `careful`, `domino` and `masher`, who never thinks.

## Ideas for the future
Not in the game yet. Each one starts from something that was reported. None of it will be shown as gore: a statement, a number, a line of truth.

- **Starvation as a weapon of war.** A crossing you can close. Support at home rises, and a spokesperson says that nobody is hungry. On 21 November 2024 the International Criminal Court issued arrest warrants for Benjamin Netanyahu and Yoav Gallant. The charges include starvation as a method of warfare ([UN News](https://news.un.org/en/story/2024/11/1157286)). Israel rejects them. On 22 August 2025 the IPC, the international authority on food crises, confirmed famine in and around Gaza City ([International Bar Association](https://www.ibanet.org/Gaza-is-being-subjected-to-the-worst-case-scenario-of-famine)).
- **Let the dogs eat the bodies.** Ambulances that never arrive have a consequence. In October 2024 the head of the emergency services in northern Gaza told CNN that hungry stray dogs were eating the dead in the street, which makes it hard to say who they were ([CNN, on KVIA](https://kvia.com/news/us-world/cnn-world/2024/10/16/stray-dogs-are-eating-dead-bodies-in-the-streets-of-northern-gaza-emergency-services-chief-says)).
- **Rats.** The spokesperson presents a menu: "Gaza speciality: rat on a stick." In April 2026 rats or other pests were frequently seen at 1,326 of 1,644 displacement sites that were checked, 81% ([Save the Children, with UN figures](https://www.savethechildren.org.uk/news/media-centre/press-releases/2026/gaza-two-three-children-risk-infection-due-plague-rats-and)). Israel's COGAT says it let in pesticides and thousands of traps ([Irish Times](https://www.irishtimes.com/world/middle-east/2026/06/10/they-have-been-feeding-on-bodies-under-the-rubble-rodents-are-latest-scourge-to-hit-gaza/)).

## For whoever works on it
`AGENTS.md` says how, `CHANGELOG.md` what was added, changed and fixed, `HANDOVER.md` where it stands, `PROMPTS.md` what the author asked for, word for word.
