"""The opening as a visitor sees it, in real time and served like a web page: loader, then the start page on the press briefing. The other tests leave it out."""
import concurrent.futures as cf, http.server, json, pathlib, queue, shutil, subprocess, sys, tempfile, threading
R=pathlib.Path(__file__).resolve().parent.parent; sys.path[:0]=[str(R),str(R/'tests')]
import run
from build import page
PROBE='''<script>(async()=>{ const bad=[], ok=(v,m)=>{ if(!v) bad.push(m); }, wait=(f,s)=>new Promise(r=>{ const t=performance.now(), q=()=>f()||performance.now()-t>s*1000?r(f()):setTimeout(q,40); q(); }), press=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true})), took={};
try{ const W=location.pathname; ok($('yellowline').shadowRoot.querySelector('output'),'there is no loader'); let gone=0; addEventListener('yellowline:ready',()=>{ gone=performance.now(); });
  const at=T; press('Enter'); press(' '); ok(W==='/link'||state==='intro','a key during the loader started the game'); ok(!paused,'a key during the loader paused the game');
  await wait(()=>gone,20); took.loader=Math.round(gone); ok(gone,'the loader never ended'); ok(gone>4900,'the loader is shorter than five seconds'); ok(gone<14000,'the loader took '+gone); ok(!!document.startViewTransition===wiping,'the yellow line does not move across'); await wait(()=>!$('yellowline')&&!wiping,3); ok(!$('yellowline')&&!wiping,'the loader is still in the page');
  if(W==='/link'){ ok(state==='play'&&mode.id==='poor','a link to a mode does not start it: '+state); ok(at<.1&&T<2.5,'time ran behind the loader: '+T); ok(!startOpen()&&briefV.paused,'the briefing covers a game that has started'); }
  else{ const btn=$('card').querySelector('.listen'); ok(startOpen()&&!$('card').inert,'no start page'); ok(briefV.muted&&briefV.loop&&!briefOn,'the briefing has sound before anybody asked for it'); ok(Math.abs(briefV.duration-12.72)<.2,'the film is '+briefV.duration+' s long');
    await wait(()=>briefV.currentTime>.6,6); ok(briefV.currentTime>.5,'the film does not play by itself'); ok(!briefT.textContent,'words before anybody asked for them');
    briefV.currentTime=12.3; await wait(()=>briefV.currentTime<3,4); ok(briefV.currentTime<3&&!briefV.paused,'it does not run again and again');
    if(W==='/end'){ btn.click(); await wait(()=>briefT.textContent===BRIEF_SAYS[0][2],3); ok(briefT.textContent===BRIEF_SAYS[0][2],'the first words are missing: '+briefT.textContent); ok(!briefV.muted&&briefV.currentTime<2.5,'no voice, or not from the first word'); briefV.currentTime=7; await wait(()=>briefT.textContent===BRIEF_SAYS[1][2],3); ok(briefT.textContent===BRIEF_SAYS[1][2],'the second words are missing'); briefV.currentTime=12.2; await wait(()=>!briefOn,5); ok(!briefOn&&briefV.muted&&!briefT.textContent&&state==='intro','it does not go back to silence'); await wait(()=>!briefV.paused,2); ok(!briefV.paused,'it stops for good');
      press('m'); ok(briefOn,'M does not play his voice'); press('Escape'); ok(!briefOn&&startOpen(),'Escape does not stop it');
      aboutShow(true); ok(briefV.paused,'it goes on behind About'); $('briefAgain').click(); await wait(()=>briefOn&&briefV.currentTime>.2,3); ok(briefOn&&briefV.closest('#about')&&!briefV.muted,'no film in About: '+[briefOn,about_,briefV.parentNode.id,briefV.muted,briefV.paused,briefV.currentTime,briefV.error&&briefV.error.message]); aboutShow(false); await wait(()=>!briefV.paused,2); ok(briefV.closest('.start')&&briefV.muted&&!briefV.paused,'it does not come back from About'); }
    $('card').querySelector('[data-m]').click(); ok(!!document.startViewTransition===wiping,'no way from the briefing to the camp'); $('card').querySelector('[data-m]')?.click(); await wait(()=>state==='play'&&!wiping,4); ok(state==='play'&&T>0,'one click does not start the game: '+state); ok(briefV.paused&&!briefV.closest('#card'),'he goes on speaking behind the game'); }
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
            P.append(subprocess.Popen([run.chrome(),'--headless=new','--use-angle='+('metal' if sys.platform=='darwin' else 'swiftshader'),'--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','--no-first-run',f'--user-data-dir={d}/{i}','--window-size='+size,f'http://127.0.0.1:{s.server_port}/{w}'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL))
        try:
            while len(got)<3: w,bad,took=answers.get(timeout=45); got[w[1:]]=bad; print(f'        {w[1:]}: {took}')
        except queue.Empty: pass
    finally:
        for p in P: p.terminate()
        for p in P: p.wait()
        s.shutdown(); shutil.rmtree(d,ignore_errors=True)
    n=0
    for w,name in (('skip','loader, then the start page on the silent film, one click starts the game'),('end','"Listen to the briefing": his voice and his words, then silence again; also in About'),('link','a link to a mode goes from the loader straight into the game')):
        bad=got.get(w,['no answer: the page crashed or took too long']); n+=bool(bad); print(('FAIL  ' if bad else 'ok    ')+'opening: '+name+''.join('\n        '+b for b in bad))
    return n
if __name__=='__main__': sys.exit(check())
