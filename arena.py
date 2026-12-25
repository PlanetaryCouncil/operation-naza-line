"""Lets the strategies in agents/ play, and compares them.
  python3 arena.py                       every agent, strategy mode, two games each
  python3 arena.py careful,domino        only these
  python3 arena.py careful quiet 3       this one, in this mode, three games
An agent is one file, agents/name.js: a function (Game, state, memory) => { ... }. It is called once for every second of play.
Game is the API (python3 agent.py help), state is Game.state(), memory is an empty object that lasts one game.
The table does not say whether the number of dead is good or bad. The game does not either.
"""
import concurrent.futures as cf, json, sys
from build import R, page
sys.path.insert(0,str(R/'tests')); import run
RUN='''const turn=%s; const rows=[]; for(const seed of %s){ let s=Game.start(%s,{seed}), n=0, fail='', bad=0; const memory={};
 while(n++<1500&&!['halt','end'].includes(s.state)){ if(s.state==='between'){ Game.next(); s=Game.state(); continue; } try{ turn(Game,s,memory); }catch(e){ fail=e.message; if(++bad>20) break; } s=Game.wait(1); }
 rows.push({seed,won:s.state==='end',area:s.area,lives:s.lives,seconds:n,points:s.points,missions:s.missionsDone,accomplished:s.accomplished.length,money:s.money,support:s.support,killed:s.killed,fail}); } return rows;'''
def play(new,name,mode,games):
    js=(R/'agents'/f'{name}.js').read_text().strip().rstrip(';'); out,bad=run.script(new,RUN%(js,json.dumps(list(range(1,games+1))),json.dumps(mode)))
    try: r=json.loads(out)
    except ValueError: r={'error':out}
    return name,r
def main(a):
    have=sorted(p.stem for p in (R/'agents').glob('*.js')); names=a[0].split(',') if a and a[0]!='all' else have
    for n in names:
        if n not in have: sys.exit(f'There is no agents/{n}.js. There are: {", ".join(have)}')
    mode=a[1] if len(a)>1 else 'strategy'; games=int(a[2]) if len(a)>2 else 2; new=page(); rows=[]
    with cf.ThreadPoolExecutor(run.COPIES) as ex:
        for name,r in ex.map(lambda n:play(new,n,mode,games),names):
            if isinstance(r,dict): print(f'{name}: {r.get("error")}'); continue
            rows+=[(name,q) for q in r]
    rows.sort(key=lambda x:(not x[1]['won'],-x[1]['area'],-x[1]['lives'],x[1]['seconds']))
    print(f'{"agent":12}{"seed":>5}  {"result":18}{"lives":>6}{"seconds":>9}{"points":>9}{"missions":>10}{"accomplished":>14}{"money":>8}{"support":>9}{"killed":>8}')
    for n,q in rows: print(f'{n:12}{q["seed"]:>5}  {"wins" if q["won"] else "area "+str(q["area"]):18}{q["lives"]:>6}{q["seconds"]:>9}{q["points"]:>9}{q["missions"]:>10}{q["accomplished"]:>14}{q["money"]:>8}{q["support"]:>9}{q["killed"]:>8}'+(f'   mistake: {q["fail"]}' if q['fail'] else ''))
if __name__=='__main__': main(sys.argv[1:])
