"""Plays the game from the command line, without a window. For people and for other AI models.
  python3 play.py "Game.start('strategy'); Game.strike('next',{part:'base'}); return Game.play('Blame Hamas')"
  python3 play.py my-game.js
The code uses window.Game (see src/api.js) and prints what it returns, as JSON. Add {seed:1} to Game.start for the same game every time.
"""
import os, sys
from build import R, page
sys.path.insert(0,str(R/'tests')); import run
if len(sys.argv)!=2: sys.exit(__doc__)
a=sys.argv[1]; js=open(a).read() if os.path.isfile(a) else a
out,bad=run.script(page(),js); print(out); sys.exit(1 if bad else 0)
