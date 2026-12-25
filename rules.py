"""Writes the rule book and the list of statements out of the running game, so they can never be out of date.
  python3 rules.py      RULES.md (all rules, weapons, cards) and excuses.json (every statement, for another AI)
check.py does this by itself after every release.
"""
import json, sys
import concurrent.futures as cf
from build import R, page
sys.path.insert(0,str(R/'tests')); import run
def write(new=None):
    new=new or page(); get=lambda n: run.script(new,(R/'tools'/n).read_text())
    with cf.ThreadPoolExecutor(2) as ex: a,b=ex.map(get,['rules.js','excuses.js'])
    for out,bad in (a,b):
        if bad: print(out); return 1
    md,ex_=json.loads(a[0]),json.loads(b[0])
    (R/'RULES.md').write_text(md+'\n'); (R/'excuses.json').write_text(json.dumps(ex_,ensure_ascii=False,indent=1)+'\n')
    print('Written: RULES.md, excuses.json'); return 0
if __name__=='__main__': sys.exit(write())
