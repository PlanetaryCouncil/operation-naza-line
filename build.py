"""Puts src/, rules.json and excuses.json together into one page. check.py uses this; you do not need to run it yourself."""
import base64, html, json, pathlib, re, sys
R=pathlib.Path(__file__).resolve().parent
AREAS=5 # as many as LOOK in src/g1.js
DRAWERS=['excuses','the_story','money','diplomacy','on_the_ground']
TEXT={'id','name','needs','detail','why_not'}; MANY={'says','truth'}; NUMBER={'area','calms','angers','support','price','pays','wait','repeat','uses','extra_lives','half_outrage_seconds','no_camera_seconds','full_effect_again_after','vote_seconds','propaganda'}
def read(name,raw):
    """Reads a file that is edited by hand, and says in plain words where it cannot be read."""
    if raw is None: raw=(R/name).read_text()
    try: return json.loads(raw)
    except json.JSONDecodeError as e:
        L=raw.split('\n'); a=max(0,e.lineno-2)
        sys.exit(f'{name} cannot be read, at line {e.lineno}: {e.msg}.\n'+'\n'.join(f'{i+1:5}  {L[i]}' for i in range(a,min(len(L),e.lineno+1)))+'\nUsually a comma is missing at the end of the line before, or there is one too many before a ] or }. Inside a text, write " as \\".')
# what every entry of a list in rules.json has. A question mark: it may be left out
SHAPE={
 'weapons':{'id':str,'name':str,'area':'area','price':float,'room':int,'reload':float,'blast':float,'damage':float,'?length':float,'?width':float,'?burns_times':int,'?burns_share':float,'?burns_within':float,'?fire_lasts':float,'?outrage':float,'?unseen_at_night':bool,'?shares':'shares','?short':str,'how':str},
 'areas':{'name':str,'floors':'floors','?crowded':float,'?outrage':float,'ambulance_quota':int,'special':'special'},
 'missions':{'area':'area','goal':'goal','text':str,'?times':int,'sends':'sends'},
 'special_buildings':{'id':str,'name':str,'outrage':float,'people':int,'says':str,'truth':str},
 'things':{'id':str,'name':str,'does':str,'?reach':float,'?hits':int,'?damage':float,'?fire':bool,'says':str,'truth':str},
 'shares':{'id':str,'name':str,'makes':str},
 'modes':{'id':str,'name':str,'text':str,'money':float,'income':float,'outrage_limit':float,'?start_weapons':float,'?unlimited':bool,'?clock':bool,'?everything_open':bool},
 'accomplishments':{'id':str,'name':str,'text':str,'how':str,'?times':int},
 'donkeys':{'name':str,'coat':str,'saddle':str},
 'satire':{'sign':str,'sign_says':str},'photos':{'id':str,'?photo':str,'?film':str,'?sign':str,'?sign_says':str,'warning':str,'?credit':str,'?source':str}}
# the code finds these by name: they cannot be added or taken away here
IDS={'weapons':'missile bomb carpet wp bunker robot demo thermo','special_buildings':'hospital school water_plant parliament bakery mosque university church surgery maternity emergency children dialysis','things':'car tanker gas souk tower light mast oxygen boat tree ruin',
 'shares':'ESLT PLTR LMT RTX BAESY NOC GD BA RYCEY CAT','modes':'strategy quiet poor rich time','accomplishments':'fell clean dtap ttap qtap five three sorry two domino warn arms scrap shares plane vote calm tame many rampage'}
GOALS='lighthouse scrap fire warned topple insider floodlight dominoes debris two_fires water_tower night bee_tv bee_famous dark'.split()
NUMBERS={'headlines':'seconds','opening':'loader_before_a_mode','opens_in_area':'excuses money the_story diplomacy on_the_ground ambulances journalists offers airdrops shares convoy','game':'lives seconds_per_day night_share_of_day sleep_outside_at_night cards_at_once excuses_at_once card_seconds seconds_to_the_vote weapons_for_a_new_area warning_price tall_from_floors square_metres_per_person',
 'outrage':'per_death per_strike building_knocked_down_by_another fades_per_second fades_without_water each_new_area at_night on_television hospital_on_television television_seconds protester_shot button_pulses_from',
 'support':'start too_soft_below protest_below level_when_calm level_when_loud falls_per_second rises_per_second per_person_killed building_down row_of_tents_down protester_shot protesters_everywhere','propaganda':'per_statement fades_per_second costs_a_life_at level_1_from level_1_slower level_2_from level_2_slower same_again excuse_said_once confusion_from_four confusion_from_five bull_asks_from a_photo_takes a_photo_again a_satire_takes','sniper':'zoom',
 'cold':'first_after at_least at_most most_in_a_game','money':'scrap_per_tonne makers_keep stake','falling':'damage_to_the_next_building debris_reach burns_at_least burns_at_most get_out_of_a_fire','leftover_bombs':'blast damage donkey_within','beebee':'beyond_the_blast runs_within side_by_side gap_changes_by spared_after plane_after_a_hit next_friend_after television_seconds followers_per_friend song_listening_seconds song_sound_multiplier song_max_lives','bulldozers':'one_from_area one_takes treatment','hospital':'leave_after_a_warning can_walk carried_after_a_hit',
 'roads':'first_after people takes from_within again_after slows','convoy':'first_after every stays trucks share_of_homes from_outside without_bakery scares_within outrage',
 'points':'ambulance double_tap triple_tap quadruple_tap building_on_ambulance quota_filled wedding domino insider_trading headshot rampage','phone':'first_strike_after seconds_between_strikes hits_an_ambulance outrage','bullseye':'times every window','rampage':'lasts most','airdrop':'first_after every falls kinds jackpot jackpot_after jackpot_of_each small'}
WORDS={'phone_says':'button large_screen start tap','phosphorus_says':'burning','rampage_says':'over','night_says':'carpet','airdrop_says':'first jackpot','hospital_says':'warned nowhere carried searched','sniper_says':'first second third','convoy_says':'comes hungry struck fell_on_the_queue','beebee_says':'first_friend next_friend last_seat accomplished','roads_say':'first','bulldozer_says':'offer treated one_left line_moves at_work'} # each one is a pair: what is said, and the truth behind it
SHARES=set(IDS['shares'].split())|{'ALL','US','UK'}
def rules(raw=None):
    """Reads rules.json and says in plain words what is wrong with it."""
    d=read('rules.json',raw); bad=[]; num=lambda v: isinstance(v,(int,float)) and not isinstance(v,bool); weapons=IDS['weapons'].split()
    def counts(w,v,good,like):
        if not isinstance(v,dict): bad.append(f'{w} must look like {like}.'); return
        for x,y in v.items():
            if x not in good: bad.append(f'{w} does not know "{x}". Possible: {", ".join(sorted(good))}.')
            elif not num(y): bad.append(f'{w}: {x} needs a number without quotes.')
    def one(w,v,t):
        if t is str and not isinstance(v,str): return bad.append(f'{w} must be a text in quotes.')
        if t is bool and not isinstance(v,bool): return bad.append(f'{w} must be true or false, without quotes.')
        if t in (int,float) and not num(v): return bad.append(f'{w} must be a number without quotes.')
        if t in (int,float) and v<0: return bad.append(f'{w} cannot be below 0.')
        if t is int and v!=int(v): return bad.append(f'{w} must be a whole number.')
        if t=='area' and (not num(v) or v not in range(1,AREAS+1)): return bad.append(f'{w} is a whole number from 1 to {AREAS}.')
        if t=='goal' and v not in GOALS: return bad.append(f'{w} does not know "{v}". Possible: {", ".join(GOALS)}.')
        if t=='floors' and not (isinstance(v,list) and len(v)==2 and all(num(x) and x==int(x) for x in v) and 1<=v[0]<=v[1]<=20): return bad.append(f'{w} must look like [2, 5]: the lowest and the tallest house, up to 20.')
        if t=='sends': counts(w,v,weapons,'{"missile": 2}')
        if t=='shares': counts(w,v,SHARES,'{"LMT": 2}')
        if t=='special': counts(w,v,IDS['special_buildings'].split(),'{"school": 3}')
    for k in d:
        if k not in ('read_me','title','start_weapons','photos_in_general','satire_gallery',*NUMBERS,*SHAPE,*WORDS): bad.append(f'"{k}" is not known here. Is it misspelt?')
    if not isinstance(d.get('title'),str) or not d['title'].strip(): bad.append('"title" must be a text in quotes: the name of the game.')
    for k,names in NUMBERS.items():
        if not isinstance(d.get(k),dict): bad.append(f'"{k}" is missing.'); continue
        for q in names.split():
            if q not in d[k]: bad.append(f'{k}: "{q}" is missing.')
        for q,v in d[k].items():
            if q not in names.split(): bad.append(f'{k}: "{q}" is not known here. Is it misspelt?')
            else: one(f'{k}: "{q}"',v,'sends' if (k,q)==('airdrop','small') else 'area' if k=='opens_in_area' else float)
    for key in ('song_listening_seconds','song_sound_multiplier','song_max_lives'):
        value=d.get('beebee',{}).get(key) if isinstance(d.get('beebee'),dict) else None
        if num(value) and (value<1 or not float(value).is_integer()): bad.append(f'beebee: "{key}" must be a positive whole number.')
    for k,names in WORDS.items():
        v=d.get(k)
        if not isinstance(v,dict): bad.append(f'"{k}" is missing.'); continue
        for q in names.split():
            if not (isinstance(v.get(q),list) and len(v[q])==2 and all(isinstance(x,str) for x in v[q])): bad.append(f'{k}: "{q}" must be two texts in [ ]: what is said, and the truth.')
        for q in v:
            if q not in names.split(): bad.append(f'{k}: "{q}" is not known here. Is it misspelt?')
    counts('"start_weapons"',d.get('start_weapons'),weapons,'{"missile": 6}')
    for k,shape in SHAPE.items():
        if not isinstance(d.get(k),list): bad.append(f'The list "{k}" is missing.'); continue
        for n,c in enumerate(d[k],1):
            if not isinstance(c,dict): bad.append(f'{k}, number {n}: this is not an entry in {{ }}.'); continue
            w=f'{k}, {c.get("id") or c.get("name") or "number "+str(n)}'
            for q in shape:
                if q[0]!='?' and q not in c: bad.append(f'{w}: "{q}" is missing.')
            for q,v in c.items():
                t=shape.get(q,shape.get('?'+q))
                if t is None: bad.append(f'{w}: "{q}" is not known here. Is it misspelt?')
                else: one(f'{w}: "{q}"',v,t)
        if k in IDS:
            have=[c.get('id') for c in d[k] if isinstance(c,dict)]; want=IDS[k].split()
            for i in want:
                if have.count(i)!=1: bad.append(f'{k}: there must be exactly one entry with the id "{i}".')
            for i in have:
                if i not in want: bad.append(f'{k}: the code does not know the id "{i}".')
    if isinstance(d.get('areas'),list) and len(d['areas'])!=AREAS: bad.append(f'areas: the map has {AREAS} areas, not more and not fewer.')
    G=d.get('photos_in_general')
    if not isinstance(G,dict) or set(G)!={'sign','sign_says','button'} or not all(isinstance(v,str) and v.strip() for v in G.values()): bad.append('photos_in_general needs three texts in quotes: "sign", "sign_says" and "button".'); G={}
    Y=d.get('satire_gallery')
    if not isinstance(Y,dict) or set(Y)!={'offer','title','button'} or not all(isinstance(v,str) and v.strip() for v in Y.values()): bad.append('satire_gallery needs three texts in quotes: "offer", "title" and "button".')
    for c in [G,*(d.get('photos') or []),*(d.get('satire') or [])]:
        if isinstance(c,dict) and c is not G and c not in (d.get('satire') or []) and ('photo' in c)==('film' in c): bad.append(f'photos: "{c.get("id")}" needs either a "photo" or a "film".')
        for q in ('photo','sign','film'):
            if isinstance(c,dict) and q not in c: continue
            F='src/unhinged-satire' if q=='sign' else 'src/bloody-gore-ultra-sensitive-warning'
            if not (isinstance(c,dict) and re.fullmatch(r'[a-z0-9-]+\.mp4' if q=='film' else r'[a-z0-9-]+\.(webp|jpg|png)',str(c.get(q))) and (R/F/c[q]).is_file()): bad.append(f'photos and satire: "{q}" must be the name of a file in {F}. There is no such file: {c.get(q) if isinstance(c,dict) else c}')
    if bad: sys.exit('rules.json needs a correction:\n'+'\n'.join('  - '+b for b in bad))
    return d
def texts(raw=None):
    """Reads excuses.json and says in plain words what is wrong with it."""
    d=read('excuses.json',raw)
    code=(R/'src/cards.js').read_text(); rules=set(re.findall(r"^  '([a-z0-9-]+)':\{",code,re.M)); words=set(re.findall(r'(\w+):\(\)=>',code[code.index('const FILL='):code.index('const fill=')]))|{'name','truth'}
    weapons=set(IDS['weapons'].split()); shares=SHARES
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
                    elif q=='propaganda' and k not in ('excuses','the_story'): no('"propaganda" is only for excuses and stories.')
                    elif q not in ('support','propaganda') and v<0: no(f'"{q}" cannot be below 0.')
                    elif q=='uses' and (k!='excuses' or c.get('always') or v not in (1,2,3)): no('"uses" is 1, 2 or 3, and only for excuses without "always".')
                elif q in ('automatic','always'):
                    if v is not True: no(f'"{q}" is true, or it is left out.')
                    elif q=='always' and k!='excuses': no('"always" is only for excuses.')
                elif q in ('sends','shares'):
                    good=weapons if q=='sends' else shares
                    if not isinstance(v,dict): no(f'"{q}" must look like {{"missile": 2}}.' if q=='sends' else f'"{q}" must look like {{"US": 10}}.'); continue
                    for x,y in v.items():
                        if x not in good: no(f'"{q}" does not know "{x}". Possible: {", ".join(sorted(good))}.')
                        elif not isinstance(y,(int,float)): no(f'"{q}": {x} needs a number.')
                elif q=='posts':
                    if not (isinstance(v,list) and v and all(isinstance(x,dict) and isinstance(x.get('post'),str) and isinstance(x.get('truth'),str) for x in v)): no('every one of the "posts" needs "post" and "truth".')
                else: no(f'"{q}" is not known here. Is it misspelt?')
            if isinstance(c.get('area'),(int,float)) and c['area'] not in range(1,AREAS+1): no(f'"area" is a whole number from 1 to {AREAS}.')
            for x in re.findall(r'\{(\w*)\}',json.dumps([c.get('says'),c.get('truth')])):
                if x not in words: no(f'the game cannot fill in {{{x}}}. Possible: {", ".join(sorted(words))}.')
    for i in sorted(rules-set(ids)): bad.append(f'"{i}" is gone, but it has rules of its own in src/cards.js. Put it back, or take those out as well.')
    if bad: sys.exit('excuses.json needs a correction:\n'+'\n'.join('  - '+b for b in bad))
    return d
def captions():
    """Reads src/briefing.srt: when each line of the press briefing starts and ends, in seconds, and its words."""
    s=lambda t: round(sum(float(x)*k for x,k in zip(t.replace(',','.').split(':'),(3600,60,1))),2)
    L=[b.split('\n') for b in re.split(r'\n\s*\n',(R/'src/briefing.srt').read_text().strip())]
    if any(len(b)<3 or ' --> ' not in b[1] for b in L): sys.exit('src/briefing.srt cannot be read. Each entry needs a number, a line like 00:00:00,150 --> 00:00:05,150, and its words.')
    return [[*map(s,b[1].split(' --> ')),' '.join(x.strip() for x in b[2:])] for b in L]
def loader(title):
    """Fits src/loader.html into the page. The file itself stays as it is in its own repository, so a new version can simply be copied over it."""
    t=(R/'src/loader.html').read_text(); part=lambda a,b: t[t.index(a)+len(a):t.index(b,t.index(a))]
    try: style,main,code=part('<style>','</style>'),part('<body>','<script>'),part('<script>','</script>')
    except ValueError: sys.exit('src/loader.html has changed its form: build.py finds no <style>, <body> or <script>.')
    find='document.querySelector(s)'
    if code.count(find)!=1 or 'loadGameAssets' not in code or 'yellowline:ready' not in code: sys.exit('src/loader.html has changed: loader() in build.py has to be fitted to it.')
    # Much less text, the author asked for it: the name, the map, the bar and the number. The credit of the map is in About.
    lines=[(r'<header>.*?</header>',''),(r'<article>.*?</article>','<article><b id="kind" hidden></b><h1>'+html.escape(title)+'</h1><p id="quote" hidden></p></article>'),(r'<small>[^<]*Google</small>','<span></span>')]
    for a,b in lines:
        main,n=re.subn(a,lambda m:b,main,flags=re.S)
        if n!=1: sys.exit(f'src/loader.html has changed: loader() in build.py does not find {a}')
    style+='h1{margin:0;color:#f3f1e7;font:400 clamp(44px,7.6vw,132px)/1.02 Impact,Haettenschweiler,"Arial Narrow Bold",sans-serif;letter-spacing:.01em;text-transform:uppercase}[hidden]{display:none!important}@media(max-aspect-ratio:1/1){h1{font-size:clamp(40px,13vw,110px)}}'
    # The bar is a row of yellow concrete blocks (src/blocks.webp, drawn by tools/blocks.py). They drop in one by one, never quite straight. It can run again, before a mode starts (loadMode in src/briefing.js).
    for a,b in (("$('#fill').style.width=n+'%'","BLOCKS(p)"),("/5000","/(window.LOAD_MS||5000)"),("button.onclick=run;\n","button.onclick=()=>{ layout(); removeEventListener('resize',layout); addEventListener('resize',layout); run(); };\n")):
        if code.count(a)!=1: sys.exit(f'src/loader.html has changed: loader() in build.py does not find {a}')
        code=code.replace(a,b)
    style+=(R/'src/blocks.css').read_text().replace('BLOCKS_PICTURE','data:image/webp;base64,'+base64.b64encode((R/'src/blocks.webp').read_bytes()).decode('ascii'))
    code=(R/'src/blocks.js').read_text()+code
    style=re.sub(r'(?<![\w-])body\{',':host{',style) # its own little world: its styles do not touch the game, and those of the game do not touch it
    return '<div id="yellowline"></div><template id="yellowlineT"><style>'+style+'</style>'+main+'</template><script>{ const ROOT=document.getElementById("yellowline").attachShadow({mode:"open"}), T_=document.getElementById("yellowlineT"); ROOT.append(T_.content); T_.remove(); const seen=new Promise(r=>{ window.loaderSeen=r; }), made=new Promise(r=>{ window.gameReady=r; }); window.LOADER_SEEN=seen; window.loadGameAssets=()=>{ window.loaderSeen(); return made; };'+code.replace(find,'ROOT.querySelector(s)')+'}</script>'
def headlines(d):
    entries=read('headlines.json',None)
    required={c['id'] for k in ('excuses','diplomacy') for c in d[k]}
    if not isinstance(entries,dict) or set(entries)!=required:
        sys.exit('headlines.json must cover every excuse and diplomacy id exactly.')
    for key,item in entries.items():
        path=f'src/headlines/{key}.jpg'
        if item.get('screenshot')!=path or not (R/path).is_file() or not item.get('match') or not item.get('note'):
            sys.exit(f'{key} needs a headline crop, match and note.')
        if not item.get('sources') or any(not (s.get('headline') and s.get('publisher') and s.get('url','').startswith('https://')) for s in item['sources']):
            sys.exit(f'{key} needs a headline, publisher and HTTPS link.')
        item['image']='data:image/jpeg;base64,'+base64.b64encode((R/path).read_bytes()).decode('ascii')
    return entries

def page():
    r=lambda f:(R/'src'/f).read_text(); d=texts(); js=lambda x: json.dumps(x,ensure_ascii=False).replace('</','<\\/').replace('\u2028','\\u2028').replace('\u2029','\\u2029'); conf=rules(); conf.pop('read_me',None)
    pics={c[q]:f'data:image/{c[q].rsplit(".",1)[1].replace("jpg","jpeg")};base64,'+base64.b64encode((R/('src/unhinged-satire' if q=='sign' else 'src/bloody-gore-ultra-sensitive-warning')/c[q]).read_bytes()).decode('ascii') for c in [conf['photos_in_general'],*conf['satire'],*conf['photos']] for q in ('photo','sign') if q in c}
    cards=r('cards.js').replace('/*TEXTS*/',js({k:d[k] for k in DRAWERS}))
    if not 0 < conf['headlines']['seconds'] < 60: sys.exit('Choose a visible headline time above zero and below a minute.')
    cards+=r('headlines.js').replace('/*HEADLINES*/',js(headlines(d)))
    game=r('config.js').replace('/*CONF*/',js(conf))+r('g1.js')+r('fall.js')+r('g2.js')+r('g3.js').replace('/*TROPHY*/',r('trophy.js')).replace('/*G4*/',r('g4.js')+r('mode-link.js')+r('g5.js')+r('g6.js')+r('moods.js')+r('sniper.js')+r('arcade.js')+r('airdrop.js')+r('phone.js')+r('kapoof.js')+r('bull.js')+r('band.js')+r('witness.js').replace('/*PHOTOS*/{}',js(pics))+r('around.js')+r('hospital.js')+r('roads.js')+r('day.js')+r('beebee.js')+r('song.js')+r('earth.js')+r('nightvision.js')+r('record.js')+r('market.js')+r('print.js')+r('wall.js')+r('crane.js')+r('orders.js')+r('api.js')+r('briefing.js').replace('/*BRIEF_SAYS*/',js(captions()))).replace('/*CARDS*/',cards)
    poster=base64.b64encode((R/'src/infant-taxidermy.png').read_bytes()).decode('ascii')
    film=base64.b64encode((R/'src/briefing.mp4').read_bytes()).decode('ascii')
    films='<script type="text/plain" class="filmMp4" id="film-no-comment">'+base64.b64encode((R/'src/no-comment.mp4').read_bytes()).decode('ascii')+'</script>'+''.join(f'<script type="text/plain" class="filmMp4" id="film-{c["id"]}">'+base64.b64encode((R/'src/bloody-gore-ultra-sensitive-warning'/c['film']).read_bytes()).decode('ascii')+'</script>' for c in conf['photos'] if 'film' in c)
    song=base64.b64encode((R/'src/selfdefence.mp4').read_bytes()).decode('ascii')
    return r('shell.html').replace('<body>','<body>'+r('headlines.html')).replace('<!--LOADER-->','<!--LOADER-->'+loader(conf['title'])).replace('{TITLE}',html.escape(conf['title'])).replace('/*BRIEF*/',film).replace('/*POSTER*/',poster).replace('/*THREE*/',r('three.min.js')).replace('/*GAME*/',game).replace('<!--FILMS-->',films).replace('/*SONG*/',song)
