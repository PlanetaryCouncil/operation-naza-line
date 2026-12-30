"""Runs the game in Chrome without a window, several copies at a time. Used by check.py."""
import concurrent.futures as cf, html, os, pathlib, re, shutil, subprocess, sys, tempfile, time
T=pathlib.Path(__file__).resolve().parent
# Chrome can reserve 87px of window height. Include the full 900px content case.
SIZES=['1440x987','1440x900','1280x800','1024x768','800x1300']
# the longest first, so that nothing waits for one of them at the end
PHONES=['375x560','390x760','740x360'] # what is left of a phone's screen between the bars of its browser, and one held sideways
QUICK=['page-1','page-2','play-1','play-2','play-3','rules','unit']+['layout-'+s for s in SIZES]+['phone-'+s for s in PHONES]
ALL=['page-1','page-2','bot-poor','bot-strategy','bot-rich','bot-quiet','bot-time','spam','cards']+QUICK[2:]
PICS=['start','glitch','flat','flat2','lift','shore','shore2','beetv','beetv2','beeaim','awards','cardhover','pan1','pan2','pan3','pan4','market2','people2','first','d9','kapoof','blast','linemove','area','aim','thing','toppled','wheel','souk','wreck','splash','ways','lean','domino','loader','space2','bullshit','ask1','lookwarn1','lookwarn2','locked','arc','drop','flyover','paused','strip','offer','drawer','excuses','pressure','story','diplomacy','funding','regrets','hospital','loss','under','areacard','market','broke','both','aid','church','convoyhit','desal','camp','oldcity','towers','about','movie','famous','next','people','travel','middle','base','top','wedding','fall','fire','night','dusk','angle','wall','ericlow','quota','rage','protest','limit','nohome','low','soft','dinner','tour','bags','yoga','report','eric','film','field','flock','debate','interview','coast','post','sea','last','award','confused','pitch','fog','fogside','exceeded','nightvision','nvaim','nvcamp','medals','loader2','globe1','globe2','globe3','globe4','space1','space3','space4','space5','low1','low2','low3','low4','low5','low6','low7','low8','protestclicks','bullposter','bullend','chute','crate','bullseye','rampage','burning']
# how many copies of the browser run at once: leave some of the computer to its owner
COPIES=max(2,min(4,(os.cpu_count() or 4)-4))
SEED='''<script>let S_=1; const SEED=n=>{ S_=n*7919; }, ERRS=[]; Math.random=()=>{ S_=S_+0x6D2B79F5|0; let t=Math.imul(S_^S_>>>15,1|S_); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
addEventListener('error',e=>ERRS.push(e.message)); { const f=console.error; console.error=(...a)=>{ ERRS.push(a.join(' ')); f(...a); }; }</script>'''
def chrome():
    for c in [os.environ.get('CHROME'),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',shutil.which('google-chrome'),shutil.which('chromium')]:
        if c and os.path.exists(c): return c
    sys.exit('Chrome not found. Set CHROME to its path.')
def prepare(page,script='',*,song=False):
    boot='/*BOOT*/opening();'; page=re.sub('<!--LOADER-->.*?<!--/LOADER-->','',page,count=1,flags=re.S) # the opening has its own test, tests/opening.py
    # Skip the large video in DOM dumps. tests/opening.py gets the real release.
    if not song: page=re.sub(r'(<script type="text/plain" id="songMp4">)[^<]*',r'\1',page,count=1)
    page=re.sub(r'(<script type="text/plain" class="filmMp4" id="[^"]*">)[^<]*',r'\1',page)
    if page.count(boot)!=1: sys.exit('The line that starts the game is missing.')
    i=page.rindex('<script>'); d=pathlib.Path(tempfile.mkdtemp(prefix='naza-test-'))
    for s in PHONES: w,h=s.split('x'); (d/f'phone-{s}.html').write_text(f'<body style="margin:0"><script>onmessage=e=>{{ const p=document.createElement("pre"); p.id="result"; p.textContent=e.data; document.body.append(p); }}</script><iframe src="t.html#phone" style="border:0;width:{w}px;height:{h}px"></iframe>')
    (d/'t.html').write_text((page[:i]+SEED+page[i:]).replace(boot,'setUp(); '+(T/'tests.js').read_text().replace('/*PLAY*/',(T/'play.js').read_text()+script))); return d
def launch(d,g,size,extra,out,err):
    return subprocess.Popen([chrome(),'--headless=new','--use-angle='+('metal' if sys.platform=='darwin' else 'swiftshader'),'--enable-gpu','--ignore-gpu-blocklist',f'--user-data-dir={d}/{g}','--no-first-run','--hide-scrollbars','--window-size='+size.replace('x',','),'--timeout=110000',extra,f'file://{d}/{g}.html' if g.startswith('phone-') else f'file://{d}/t.html#{g}'],stdout=out,stderr=err)
def tests(page,groups):
    d=prepare(page); bad=n=0; t0=time.time(); pat=re.compile(r'<pre id="result">(.*?)\nDONE (\d+)</pre>',re.S)
    def go(g):
        o=d/f'{g}.txt'; t=time.time(); m=None
        with open(o,'w') as f: p=launch(d,g,g[7:] if g.startswith('layout-') else '1280x800','--dump-dom',f,subprocess.DEVNULL)
        while time.time()-t<120:
            done=p.poll() is not None; m=pat.search(o.read_text(errors='ignore'))
            if m or done: break
            time.sleep(.2)
        p.terminate(); p.wait()
        return g,(html.unescape(m[1]),int(m[2])) if m else ('FAIL  no result: the page crashed or took too long',1),time.time()-t
    with cf.ThreadPoolExecutor(COPIES) as ex:
        for g,(txt,f),s in ex.map(go,groups): print(f'\n{g}  ({s:.0f}s)\n{txt}',flush=True); bad+=f; n+=len(re.findall(r'^(?:ok|FAIL) ',txt,re.M))
    shutil.rmtree(d,ignore_errors=True); print(f'\n{n-bad} of {n} passed in {time.time()-t0:.0f}s'); return bad
def pictures(page,to,only=None):
    d=prepare(page,song='marsita' in (only or PICS)); to.mkdir(exist_ok=True)
    def go(g):
        f=to/f'{g}.png'; f.unlink(missing_ok=True); t=time.time(); e=d/f'{g}.err'
        with open(e,'w') as x: p=launch(d,'pic-'+g,'1440x900',f'--screenshot={f}',subprocess.DEVNULL,x)
        while time.time()-t<60 and p.poll() is None and 'written to file' not in e.read_text(errors='ignore'): time.sleep(.2)
        p.terminate(); p.wait(); return g,f.exists()
    with cf.ThreadPoolExecutor(COPIES) as ex: r=list(ex.map(go,only or PICS))
    shutil.rmtree(d,ignore_errors=True); miss=[g for g,k in r if not k]; print('Missing: '+', '.join(miss) if miss else f'{len(r)} pictures in {to.name}/'); return len(miss)

def script(page,js):
    """Runs one piece of JavaScript against window.Game and returns what it returns."""
    d=prepare(page,'\nconst SCRIPT=()=>{ let r; try{ r=(()=>{'+js+'\n})(); }catch(e){ fails++; r={error:e.message}; } OUT.push(JSON.stringify(r,null,1)??"null"); };'); o=d/'o.txt'
    with open(o,'w') as f: p=launch(d,'script','1280x800','--dump-dom',f,subprocess.DEVNULL)
    pat=re.compile(r'<pre id="result">(.*?)\nDONE (\d+)</pre>',re.S); t=time.time(); m=None
    while time.time()-t<115:
        done=p.poll() is not None; m=pat.search(o.read_text(errors='ignore'))
        if m or done: break
        time.sleep(.1)
    p.terminate(); p.wait(); shutil.rmtree(d,ignore_errors=True)
    return (html.unescape(m[1]),int(m[2])) if m else ('The script did not finish. Is there a mistake in the JavaScript?',1)
