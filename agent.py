"""One game that stays open, played command by command. For AI agents, scripts, and anybody without a mouse.
  python3 agent.py start strategy '{"seed": 1}'      a new game (opens the game in the background when needed)
  python3 agent.py help                              everything you can do
  python3 agent.py state                             what the screen shows
  python3 agent.py forecast next '{"part": "base"}'  what a strike would do, without firing
  python3 agent.py strike next '{"part": "base"}'
  python3 agent.py play blame-hamas
  python3 agent.py stop                              close the game

The same over HTTP, while it is open:
  curl -s 127.0.0.1:8765 -H 'Content-Type: application/json' -d '{"do": "strike", "with": ["next", {"part": "base"}]}'

--port 8766 as the first argument is a second game next to the first. The game closes by itself after 30 minutes without a command.
The rules are in RULES.md. A strategy that plays by itself goes into agents/, and python3 arena.py compares it with the others.
"""
import http.server, json, queue, shutil, signal, subprocess, sys, threading, time, urllib.error, urllib.request
from build import R, page
sys.path.insert(0,str(R/'tests')); import run
LOOP='''
const SCRIPT=()=>{ (async()=>{ for(;;){ try{ const c=await (await fetch('ask',{cache:'no-store'})).json(); if(!c.do) continue; let a;
  try{ if(!Object.hasOwn(Game,c.do)) throw new Error('There is no command '+c.do+'. Try: '+Object.keys(Game).join(', ')); a=Game[c.do](...c.with); }catch(e){ a={error:e.message}; }
  await fetch('answer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a??null)}); }catch(e){ await new Promise(r=>setTimeout(r,300)); } } })(); return 'open'; };'''
def serve(port):
    d=run.prepare(page(),LOOP); ask,answer=queue.Queue(),queue.Queue(); one=threading.Lock(); here=threading.Event(); last=[time.time()]; local={f'127.0.0.1:{port}',f'localhost:{port}'}
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self,*a): pass
        def send(self,body,kind='application/json',code=200):
            b=body.encode(); self.send_response(code); self.send_header('Content-Type',kind+'; charset=utf-8'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
        def mine(self): # only this computer, and never a web page from somewhere else
            o=self.headers.get('Origin'); return self.headers.get('Host') in local and (o is None or o.removeprefix('http://') in local)
        def do_GET(self):
            if not self.mine(): return self.send('{}',code=403)
            if self.path=='/game': return self.send((d/'t.html').read_text(),'text/html')
            if self.path=='/ask':
                here.set()
                try: return self.send(ask.get(timeout=20))
                except queue.Empty: return self.send('{}')
            self.send(json.dumps({'read':__doc__}))
        def do_POST(self):
            if not self.mine() or not self.headers.get('Content-Type','').startswith('application/json'): return self.send('{"error":"Send JSON: Content-Type: application/json"}',code=403)
            raw=self.rfile.read(int(self.headers.get('Content-Length',0))).decode()
            if self.path=='/answer': answer.put(raw); return self.send('{}')
            last[0]=time.time()
            try: c=json.loads(raw); c={'do':str(c['do']),'with':list(c.get('with',[]))}
            except Exception: return self.send('{"error":"It must look like {\\"do\\": \\"strike\\", \\"with\\": [\\"next\\"]}"}',code=400)
            if c['do']=='stop': self.send('"closed"'); return over.set()
            with one:
                if not here.wait(30): return self.send('{"error":"The game did not open. Is Chrome installed?"}',code=504)
                ask.put(json.dumps(c))
                try: self.send(answer.get(timeout=60))
                except queue.Empty: self.send('{"error":"The game does not answer. Stop it and start again."}',code=504)
    over=threading.Event(); signal.signal(signal.SIGTERM,lambda *a: over.set()); s=http.server.ThreadingHTTPServer(('127.0.0.1',port),H); s.daemon_threads=True; threading.Thread(target=s.serve_forever,daemon=True).start()
    p=subprocess.Popen([run.chrome(),'--headless=new','--use-angle='+('metal' if sys.platform=='darwin' else 'swiftshader'),'--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars',f'--user-data-dir={d}/chrome','--no-first-run','--window-size=800,600',f'http://127.0.0.1:{port}/game#agent'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:
        while not over.wait(5) and p.poll() is None and time.time()-last[0]<1800: pass
    finally: time.sleep(.2); p.terminate(); p.wait(); s.shutdown(); shutil.rmtree(d,ignore_errors=True)
def call(port,do,args):
    q=urllib.request.Request(f'http://127.0.0.1:{port}/',json.dumps({'do':do,'with':args}).encode(),{'Content-Type':'application/json'})
    try: return json.loads(urllib.request.urlopen(q,timeout=110).read())
    except urllib.error.HTTPError as e: return json.loads(e.read() or '{"error":"refused"}')
def is_open(port):
    try: urllib.request.urlopen(f'http://127.0.0.1:{port}/',timeout=3).read(); return True
    except OSError: return False
def value(a):
    try: return json.loads(a)
    except ValueError: return a
def main(a):
    port=8765
    if a[:1]==['--port']: port=int(a[1]); a=a[2:]
    if not a: print(__doc__); return 1
    if a[0]=='serve': serve(port); return 0
    if not is_open(port):
        if a[0]=='stop': print('"it was not open"'); return 0
        if a[0] not in ('start','help','rules'): print('{"error": "No game is open. Begin with: python3 agent.py start"}'); return 1
        subprocess.Popen([sys.executable,str(R/'agent.py'),'--port',str(port),'serve'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True,cwd=R)
        for _ in range(100):
            if is_open(port): break
            time.sleep(.1)
        else: print('{"error": "The game did not open."}'); return 1
    r=call(port,a[0],[value(x) for x in a[1:]]); print(json.dumps(r,ensure_ascii=False,separators=(', ',': '))); return 1 if isinstance(r,dict) and 'error' in r else 0
if __name__=='__main__': sys.exit(main(sys.argv[1:]))
