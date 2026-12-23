"""Puts src/ together into one page. check.py uses this; you do not need to run it yourself."""
import pathlib
R=pathlib.Path(__file__).resolve().parent
def page():
    r=lambda f:(R/'src'/f).read_text()
    game=r('g1.js')+r('fall.js')+r('g2.js')+r('g3.js').replace('/*TROPHY*/',r('trophy.js')).replace('/*G4*/',r('g4.js')+r('g5.js')+r('g6.js')+r('moods.js')+r('day.js')+r('wall.js')+r('api.js'))
    return r('shell.html').replace('/*THREE*/',r('three.min.js')).replace('/*GAME*/',game)
