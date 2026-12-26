"""The opening as a visitor sees it, in real time and served like a web page: loader, press briefing, start screen. The other tests leave it out."""
import concurrent.futures as cf, http.server, json, pathlib, queue, shutil, subprocess, sys, tempfile, threading
R=pathlib.Path(__file__).resolve().parent.parent; sys.path[:0]=[str(R),str(R/'tests')]
import run
from build import page
PROBE='''<script>(async()=>{ const bad=[], ok=(v,m)=>{ if(!v) bad.push(m); }, wait=(f,s)=>new Promise(r=>{ const t=performance.now(), q=()=>f()||performance.now()-t>s*1000?r(f()):setTimeout(q,40); q(); }), press=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true})), took={};
try{ const W=location.pathname; ok($('yellowline').shadowRoot.querySelector('output'),'there is no loader'); let gone=0; addEventListener('yellowline:ready',()=>{ gone=performance.now(); });
  const at=T; press('Enter'); press(' '); ok(W==='/link'||state==='intro','a key during the loader started the game'); ok(!paused,'a key during the loader paused the game');
  await wait(()=>gone,20); took.loader=Math.round(gone); ok(gone,'the loader never ended'); ok(gone>4900,'the loader is shorter than five seconds'); ok(gone<14000,'the loader took '+gone); ok(!$('yellowline'),'the loader is still in the page');
  if(W==='/link'){ ok(state==='play'&&mode.id==='poor','a link to a mode does not start it: '+state); ok(at<.1&&T<1,'time ran behind the loader: '+T); ok($('brief').hidden,'the briefing covers a game that has started'); }
  else{ ok(!$('brief').hidden&&briefOn,'no briefing'); ok(briefV.muted,'the briefing has sound before anybody asked for it'); ok(Math.abs(briefV.duration-12.72)<.2,'the film is '+briefV.duration+' s long');
    await wait(()=>briefV.currentTime>.6,6); ok(briefV.currentTime>.5,'the film does not play by itself'); ok($('briefT').textContent===BRIEF_SAYS[0][2],'the first words are missing: '+$('briefT').textContent);
    for(const id of ['briefV','briefT','briefS','briefX']){ const r=$(id).getBoundingClientRect(); ok(r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&r.width>20,id+' is not wholly on the screen'); }
    if(W==='/skip'){ press('ArrowUp'); ok(briefOn,'any key ends the briefing'); press(' '); ok(!briefOn&&$('brief').hidden&&briefV.paused,'Space does not skip it'); ok(state==='intro','Space went on into the game'); }
    else{ briefV.currentTime=7; await wait(()=>$('briefT').textContent===BRIEF_SAYS[1][2],3); ok($('briefT').textContent===BRIEF_SAYS[1][2],'the second words are missing'); briefV.currentTime=12.2; await wait(()=>!briefOn,5); ok(!briefOn&&$('brief').hidden,'the briefing does not end by itself'); ok(state==='intro','it does not lead to the start screen'); }
    ok($('card').querySelector('[data-m]')&&!$('card').inert,'the start screen cannot be used'); $('card').querySelector('[data-m]').click(); await wait(()=>T>.1,3); ok(state==='play'&&T>0,'the game does not run after the opening'); }
}catch(e){ bad.push(String(e.stack)); } await fetch('/result',{method:'POST',body:JSON.stringify([location.pathname,bad,took])}); })();</script>'''
def check(new=None):
    raw=((new or page()).replace('</body></html>',PROBE+'</body></html>')).encode(); answers=queue.Queue()
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self,*a): pass
        def send(self,b,code=200): self.send_response(code); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
        def do_GET(self): self.send(raw) if self.path.split('?')[0] in ('/skip','/end','/link') else self.send(b'',404)
        def do_POST(self): answers.put(json.loads(self.rfile.read(int(self.headers['Content-Length'])))); self.send(b'')
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); s.daemon_threads=True; threading.Thread(target=s.serve_forever,daemon=True).start(); d=pathlib.Path(tempfile.mkdtemp(prefix='naza-opening-')); P=[]; got={}
    try:
        for i,(w,size) in enumerate({'skip':'1440,900','end':'1024,768','link?gameMode=small-budget':'1280,800'}.items()):
            P.append(subprocess.Popen([run.chrome(),'--headless=new','--use-angle='+('metal' if sys.platform=='darwin' else 'swiftshader'),'--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--no-first-run',f'--user-data-dir={d}/{i}','--window-size='+size,f'http://127.0.0.1:{s.server_port}/{w}'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL))
        try:
            while len(got)<3: w,bad,took=answers.get(timeout=45); got[w[1:]]=bad; print(f'        {w[1:]}: {took}')
        except queue.Empty: pass
    finally:
        for p in P: p.terminate()
        for p in P: p.wait()
        s.shutdown(); shutil.rmtree(d,ignore_errors=True)
    n=0
    for w,name in (('skip','loader, briefing without sound, Space skips it, the game starts'),('end','the briefing shows its words and ends by itself'),('link','a link to a mode goes from the loader straight into the game')):
        bad=got.get(w,['no answer: the page crashed or took too long']); n+=bool(bad); print(('FAIL  ' if bad else 'ok    ')+'opening: '+name+''.join('\n        '+b for b in bad))
    return n
if __name__=='__main__': sys.exit(check())
