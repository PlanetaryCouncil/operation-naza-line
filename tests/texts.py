"""Typical typing mistakes in excuses.json. Each one must be refused, with a sentence that says where and why. check.py runs this first."""
import build
TRY=[('a comma is missing','"name": "Blame Hamas.",','"name": "Blame Hamas."','cannot be read, at line'),
('a number in quotes','"calms": 6','"calms": "6"','must be a number'),
('a misspelt word','"calms": 6','"clams": 6','misspelt'),
('an unknown word in { }','was {youngest}','was {yungest}','cannot fill in {yungest}'),
('the same id twice','"id": "it-is-self-defence"','"id": "blame-hamas"','already used'),
('area 9','"area": 1,','"area": 9,','from 1 to 7'),
('the id of a card with its own rules','"id": "taxpayers"','"id": "tax-payers"','has rules of its own'),
('an unknown weapon','"sends": {"missile"','"sends": {"rocket"','does not know "rocket"')]
def check():
    raw=(build.R/'excuses.json').read_text(); build.texts(raw); bad=0
    for name,a,b,want in TRY:
        if a not in raw: continue # the author has changed that text
        try: build.texts(raw.replace(a,b,1)); got='accepted'
        except SystemExit as e: got=str(e)
        if want not in got: bad+=1; print(f'FAIL  excuses.json: {name}\n        {got}')
    if not bad: print('ok    excuses.json is correct, and typing mistakes in it are explained')
    return bad
