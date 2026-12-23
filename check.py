"""The workflow for the game.
  python3 check.py            build, run every test, and only if all pass replace naza.html
  python3 check.py quick      build and run the fast tests, change nothing
  python3 check.py pictures   take pictures of the main screens, into pictures/
"""
import shutil, sys
from build import R, page
sys.path.insert(0,str(R/'tests')); import run
what=sys.argv[1] if len(sys.argv)>1 else 'all'
if what not in ('all','quick','pictures'): sys.exit(__doc__)
new=page()
if what=='pictures': sys.exit(run.pictures(new,R/'pictures'))
bad=run.tests(new,run.QUICK if what=='quick' else run.ALL)
if bad: sys.exit('\nNot released. naza.html is still the last good version.')
if what=='all':
    f=R/'naza.html'
    if f.exists() and f.read_text()!=new: shutil.copy2(f,R/'naza-previous.html')
    f.write_text(new); print(f'Released: naza.html ({len(new)//1000} KB)')
