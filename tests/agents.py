"""The way agents play: one game stays open between commands, pages from elsewhere are refused, and it closes without leaving anything behind."""
import json, pathlib, subprocess, sys, time, urllib.error, urllib.request
R=pathlib.Path(__file__).resolve().parent.parent; PORT='8791'
def do(*a):
    p=subprocess.run([sys.executable,str(R/'agent.py'),'--port',PORT,*a],capture_output=True,text=True,timeout=100); return json.loads(p.stdout)
def check():
    bad=[]
    def ok(v,m):
        if not v: bad.append(m)
    try:
        s=do('start','strategy','{"seed": 1}'); ok(s.get('area')==1,f'start: {s}'); n=s.get('standing')
        f=do('forecast','next','{"part": "base"}'); ok('outrage' in f,f'forecast: {f}')
        while do('strike','next')['state']['standing']==n: pass
        ok(do('state')['killed']>0,'the game was not kept between two commands'); ok('error' in do('nonsense'),'an unknown command')
        q=urllib.request.Request(f'http://127.0.0.1:{PORT}/',b'{"do":"state"}',{'Content-Type':'application/json','Origin':'http://elsewhere.example'})
        try: urllib.request.urlopen(q,timeout=5); ok(False,'a page from elsewhere may play')
        except urllib.error.HTTPError as e: ok(e.code==403,f'a page from elsewhere: {e.code}')
    except Exception as e: bad.append(f'{type(e).__name__}: {e}')
    finally: do('stop')
    print('\n'.join('FAIL  agents: '+b for b in bad) if bad else 'ok    an agent can play command by command (agent.py)'); return len(bad)
if __name__=='__main__': sys.exit(1 if check() else 0)
