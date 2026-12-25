"""Typical typing mistakes in excuses.json and rules.json. Each one must be refused, with a sentence that says where and why. check.py runs this first."""
import build
TRY=[('a comma is missing','"name": "Blame Hamas.",','"name": "Blame Hamas."','cannot be read, at line'),
('a number in quotes','"calms": 6','"calms": "6"','must be a number'),
('a misspelt word','"calms": 6','"clams": 6','misspelt'),
('an unknown word in { }','was {youngest}','was {yungest}','cannot fill in {yungest}'),
('the same id twice','"id": "it-is-self-defence"','"id": "blame-hamas"','already used'),
('area 9','"area": 1,','"area": 9,','from 1 to 5'),
('the id of a card with its own rules','"id": "taxpayers"','"id": "tax-payers"','has rules of its own'),
('an unknown weapon','"sends": {"missile"','"sends": {"rocket"','does not know "rocket"')]
RULES=[('a comma is missing','"lives": 3,','"lives": 3','cannot be read, at line'),
('a number in quotes','"lives": 3','"lives": "3"','must be a number'),
('a misspelt word','"per_death"','"per_deth"','misspelt'),
('a line is gone','"stake": 1','"steak": 1','"stake" is missing'),
('an unknown weapon','"sends": { "missile"','"sends": { "rocket"','does not know "rocket"'),
('an unknown goal','"goal": "topple"','"goal": "topple_it"','does not know "topple_it"'),
('a changed id','"id": "bomb"','"id": "big-bomb"','exactly one entry with the id "bomb"'),
('floors the wrong way round','"floors": [8, 13]','"floors": [13, 8]','the lowest and the tallest'),
('area 9','"diplomacy": 3','"diplomacy": 9','from 1 to 5')]
def check(): return one('excuses.json',build.texts,TRY)+one('rules.json',build.rules,RULES)
def one(file,read,tries):
    raw=(build.R/file).read_text(); read(raw); bad=0
    for name,a,b,want in tries:
        if a not in raw: continue # the author has changed that line
        try: read(raw.replace(a,b,1)); got='accepted'
        except SystemExit as e: got=str(e)
        if want not in got: bad+=1; print(f'FAIL  {file}: {name}\n        {got}')
    if not bad: print(f'ok    {file} is correct, and typing mistakes in it are explained')
    return bad
