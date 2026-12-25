"""Writes the rule book out of the running game, so it can never be out of date.
  python3 rules.py      RULES.md: all rules, weapons, cards
check.py does this by itself after every release. The statements themselves are in excuses.json, which is edited by hand.
"""
import json, sys
from build import R, page
sys.path.insert(0,str(R/'tests')); import run
def write(new=None):
    out,bad=run.script(new or page(),(R/'tools/rules.js').read_text())
    if bad: print(out); return 1
    (R/'RULES.md').write_text(json.loads(out)+'\n'); print('Written: RULES.md'); return 0
if __name__=='__main__': sys.exit(write())
