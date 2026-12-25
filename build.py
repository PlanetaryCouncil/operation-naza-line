"""Puts src/ together into one page. check.py uses this; you do not need to run it yourself."""
import base64, pathlib
R=pathlib.Path(__file__).resolve().parent
def page():
    r=lambda f:(R/'src'/f).read_text()
    game=r('g1.js')+r('fall.js')+r('g2.js')+r('g3.js').replace('/*TROPHY*/',r('trophy.js')).replace('/*G4*/',r('earth.js')+r('g4.js')+r('mode-link.js')+r('g5.js')+r('g6.js')+r('moods.js')+r('around.js')+r('day.js')+r('record.js')+r('market.js')+r('print.js')+r('wall.js')+r('crane.js')+r('orders.js')+r('api.js'))
    poster=base64.b64encode((R/'src/infant-taxidermy.png').read_bytes()).decode('ascii')
    return r('shell.html').replace('/*POSTER*/',poster).replace('/*THREE*/',r('three.min.js')).replace('/*GAME*/',game)
