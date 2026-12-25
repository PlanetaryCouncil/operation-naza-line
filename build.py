"""Puts src/ and excuses.json together into one page. check.py uses this; you do not need to run it yourself."""
import base64, json, pathlib, re, sys
R=pathlib.Path(__file__).resolve().parent
DRAWERS=['excuses','the_story','money','diplomacy','on_the_ground']
TEXT={'id','name','needs','detail','why_not'}; MANY={'says','truth'}; NUMBER={'area','calms','angers','support','price','pays','wait','repeat','extra_lives','half_outrage_seconds','vote_seconds'}
def texts(raw=None):
    """Reads excuses.json and says in plain words what is wrong with it."""
    if raw is None: raw=(R/'excuses.json').read_text()
    try: d=json.loads(raw)
    except json.JSONDecodeError as e:
        L=raw.split('\n'); a=max(0,e.lineno-2)
        sys.exit(f'excuses.json cannot be read, at line {e.lineno}: {e.msg}.\n'+'\n'.join(f'{i+1:5}  {L[i]}' for i in range(a,min(len(L),e.lineno+1)))+'\nUsually a comma is missing at the end of the line before, or there is one too many before a ] or }. Inside a text, write " as \\".')
    code=(R/'src/cards.js').read_text(); rules=set(re.findall(r"^  '([a-z0-9-]+)':\{",code,re.M)); words=set(re.findall(r'(\w+):\(\)=>',code[code.index('const FILL='):code.index('const fill=')]))|{'name','truth'}
    weapons=set(re.findall(r"^  \{id:'(\w+)',name:",(R/'src/g2.js').read_text(),re.M)); shares=set(re.findall(r"^  \{id:'([A-Z]+)'",(R/'src/market.js').read_text(),re.M))|{'ALL','US','UK'}
    bad=[]; ids={}
    for k in DRAWERS:
        if not isinstance(d.get(k),list): bad.append(f'The list "{k}" is missing.'); continue
        for n,c in enumerate(d[k],1):
            if not isinstance(c,dict): bad.append(f'{k}, number {n}: this is not a card in {{ }}.'); continue
            w=f'{k}, {c.get("id") or "number "+str(n)}'; no=lambda s: bad.append(f'{w}: {s}')
            for q in ('id','name','truth','area'):
                if q not in c: no(f'"{q}" is missing.')
            i=c.get('id')
            if i in ids: no(f'the same id is already used in {ids[i]}.')
            elif isinstance(i,str):
                ids[i]=k
                if not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*',i): no('an id has only small letters, numbers and single hyphens.')
            for q,v in c.items():
                number=isinstance(v,(int,float)) and not isinstance(v,bool)
                if q in TEXT:
                    if not isinstance(v,str): no(f'"{q}" must be a text in quotes.')
                elif q in MANY:
                    if not (isinstance(v,str) or isinstance(v,list) and v and all(isinstance(x,str) for x in v)): no(f'"{q}" must be a text, or a list of texts in [ ].')
                elif q in NUMBER:
                    if not number: no(f'"{q}" must be a number without quotes.')
                    elif q!='support' and v<0: no(f'"{q}" cannot be below 0.')
                elif q in ('sends','shares'):
                    good=weapons if q=='sends' else shares
                    if not isinstance(v,dict): no(f'"{q}" must look like {{"missile": 2}}.' if q=='sends' else f'"{q}" must look like {{"US": 10}}.'); continue
                    for x,y in v.items():
                        if x not in good: no(f'"{q}" does not know "{x}". Possible: {", ".join(sorted(good))}.')
                        elif not isinstance(y,(int,float)): no(f'"{q}": {x} needs a number.')
                elif q=='posts':
                    if not (isinstance(v,list) and v and all(isinstance(x,dict) and isinstance(x.get('post'),str) and isinstance(x.get('truth'),str) for x in v)): no('every one of the "posts" needs "post" and "truth".')
                else: no(f'"{q}" is not known here. Is it misspelt?')
            if isinstance(c.get('area'),(int,float)) and c['area'] not in range(1,8): no('"area" is a whole number from 1 to 7.')
            for x in re.findall(r'\{(\w*)\}',json.dumps([c.get('says'),c.get('truth')])):
                if x not in words: no(f'the game cannot fill in {{{x}}}. Possible: {", ".join(sorted(words))}.')
    for i in sorted(rules-set(ids)): bad.append(f'"{i}" is gone, but it has rules of its own in src/cards.js. Put it back, or take those out as well.')
    if bad: sys.exit('excuses.json needs a correction:\n'+'\n'.join('  - '+b for b in bad))
    return d
def page():
    r=lambda f:(R/'src'/f).read_text(); d=texts()
    cards=r('cards.js').replace('/*TEXTS*/',json.dumps({k:d[k] for k in DRAWERS},ensure_ascii=False).replace('</','<\\/').replace('\u2028','\\u2028').replace('\u2029','\\u2029'))
    game=r('g1.js')+r('fall.js')+r('g2.js')+r('g3.js').replace('/*TROPHY*/',r('trophy.js')).replace('/*G4*/',r('earth.js')+r('g4.js')+r('mode-link.js')+r('g5.js')+r('g6.js')+r('moods.js')+r('around.js')+r('day.js')+r('record.js')+r('market.js')+r('print.js')+r('wall.js')+r('crane.js')+r('orders.js')+r('api.js')).replace('/*CARDS*/',cards)
    poster=base64.b64encode((R/'src/infant-taxidermy.png').read_bytes()).decode('ascii')
    return r('shell.html').replace('/*POSTER*/',poster).replace('/*THREE*/',r('three.min.js')).replace('/*GAME*/',game)
