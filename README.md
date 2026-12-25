# Naza-a-mole

A satirical strategy game about the destruction of Gaza, in one HTML file. You are the machine. You flatten five areas, from tents to towers, one after the other, and you explain it: with excuses, stories, money and diplomacy. The game counts every death and gives it a name and an age.

**We are not normalising. We are exposing.** The excuses are satire of real talking points. What the About page calls real has a source. What is disputed is called disputed, and what is invented is called invented. The five districts are real. The people, streets and houses are invented. There is no gore.

"Naza" is the word Israeli intelligence uses for the number of civilians a strike is expected to kill. It is also the name of a film.

## Play
Open `naza.html` in a browser, on a computer with a mouse. Click a building once to aim and a second time to fire. Everything else opens step by step.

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
`AGENTS.md` says how, `HANDOVER.md` where it stands, `PROMPTS.md` what the author asked for, word for word.
