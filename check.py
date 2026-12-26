"""The workflow for the game.
  python3 check.py            build, run every test, and only if all pass replace naza.html
  python3 check.py unit       run only one group, or several: page-1,play-2. Changes nothing
  python3 check.py opening    the loader and the press briefing, in real time (15 seconds)
  python3 check.py quick      build and run the fast tests, change nothing
  python3 check.py pictures   take pictures of the main screens, into pictures/ (or only some: pictures aim,market)
"""
import shutil, sys
from build import R, page
sys.path.insert(0,str(R/'tests')); import run
what=sys.argv[1] if len(sys.argv)>1 else 'all'
if what=='opening': import opening; sys.exit(opening.check())
some=what.split(',') if set(what.split(','))<=set(run.ALL) else None
if what not in ('all','quick','pictures') and not some: sys.exit(__doc__)
import texts
new=page()
if what!='pictures' and texts.check(): sys.exit(1)
if what=='pictures': sys.exit(run.pictures(new,R/'pictures',sys.argv[2].split(',') if len(sys.argv)>2 else None))
bad=run.tests(new,some if some else run.QUICK if what=='quick' else run.ALL)
if what=='all':
    import agents, opening; bad+=agents.check()+opening.check(new)
if bad: sys.exit('\nNot released. naza.html is still the last good version.')
if what=='all':
    f=R/'naza.html'
    if f.exists() and f.read_text()!=new: shutil.copy2(f,R/'naza-previous.html')
    f.write_text(new); print(f'Released: naza.html ({len(new)//1000} KB)')
    import rules; sys.exit(rules.write(new))
