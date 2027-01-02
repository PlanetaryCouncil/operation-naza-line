"""The opening as a visitor sees it, in real time and served like a web page: loader, then the start page on the press briefing. The other tests leave it out."""
import concurrent.futures as cf, http.server, json, pathlib, queue, shutil, subprocess, sys, tempfile, threading
R=pathlib.Path(__file__).resolve().parent.parent; sys.path[:0]=[str(R),str(R/'tests')]
import run
from build import page
PROBE='''<script>(async()=>{ const bad=[], ok=(v,m)=>{ if(!v) bad.push(m); }, wait=(f,s)=>new Promise(r=>{ const t=performance.now(), q=()=>f()||performance.now()-t>s*1000?r(f()):setTimeout(q,40); q(); }), press=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true})), took={};
try{ const W=location.pathname; const Y=q=>$('yellowline').shadowRoot.querySelectorAll(q); ok(Y('output').length,'there is no loader'); let few=1e9, all_=0; const look_=setInterval(()=>{ few=Math.min(few,Y('#bar .on').length||1e9); all_=Math.max(all_,Y('#bar .on').length/(Y('#bar b').length||1)); },60); let gone=0; addEventListener('yellowline:ready',()=>{ gone=performance.now(); });
  const at=T; press('Enter'); press(' '); ok(W==='/link'||state==='intro','a key during the loader started the game'); ok(!paused,'a key during the loader paused the game');
  await wait(()=>gone,20); took.loader=Math.round(gone); ok(gone,'the loader never ended'); ok(few<3&&all_===1,'the yellow blocks do not come one by one: '+[few,all_]); all_=0; ok(gone>4900,'the loader is shorter than five seconds'); ok(gone<14000,'the loader took '+gone); ok(!!document.startViewTransition===wiping,'the yellow line does not move across'); await wait(()=>$('yellowline').hidden&&!wiping,3); ok($('yellowline').hidden&&!wiping,'the loader is still there');
  if(W==='/link'){ ok(state==='play'&&mode.id==='poor','a link to a mode does not start it: '+state); ok(at<.1&&T<2.5,'time ran behind the loader: '+T); ok(!startOpen()&&briefV.paused,'the briefing covers a game that has started'); }
  else{ const btn=$('card').querySelector('.listen'); ok(startOpen()&&!$('card').inert,'no start page'); ok(briefV.muted&&briefV.loop&&!briefOn,'the briefing has sound before anybody asked for it'); ok(Math.abs(briefV.duration-12.72)<.2,'the film is '+briefV.duration+' s long');
    await wait(()=>briefV.currentTime>.6,6); ok(briefV.currentTime>.5,'the film does not play by itself'); const said=()=>[...briefT.querySelectorAll('.on')].length; const some=()=>said()>1&&said()<LINES[0].length; await wait(some,4); ok(some()&&briefT.textContent.length>40,'his words do not come one by one'); await wait(()=>said()===LINES[0].length,6); ok(said()===LINES[0].length,'the first line is never complete'); ok(briefV.muted,'it has sound');
    briefV.currentTime=12.3; await wait(()=>briefV.currentTime<3,4); ok(briefV.currentTime<3&&!briefV.paused,'it does not run again and again');
    if(W==='/end'){ btn.click(); await wait(()=>briefTold===0,3); ok(briefTold===0,'the first words are missing: '+briefT.textContent); ok(!briefV.muted&&briefV.currentTime<2.5,'no voice, or not from the first word'); briefV.currentTime=7; await wait(()=>briefTold===1,3); ok(briefTold===1,'the second words are missing'); briefV.currentTime=12.2; await wait(()=>$('card').querySelector('.cutFx'),4); ok($('card').querySelector('.cutFx')&&!noOn,'no bad signal between the films'); await wait(()=>noOn&&noV.currentTime>.3&&!$('card').querySelector('.cutFx'),6); ok(!$('card').querySelector('.cutFx'),'the bad signal stays'); { const r=noV.getBoundingClientRect(), b=btn.getBoundingClientRect(); ok(noOn&&!noV.muted&&briefV.paused,'the second film does not follow with its sound: '+[noOn,noV.muted,noV.error&&noV.error.message]); ok(Math.abs(noV.duration-20.46)<.3,'the second film is '+noV.duration+' s long'); ok(Math.abs(r.width-r.height)<1.5&&r.bottom<=b.top+1,'it is cut, or the button covers it: '+[r.width,r.height,r.bottom,b.top]); ok(getComputedStyle(document.querySelector('.bunny')).visibility==='hidden'&&!briefT.textContent,'something stands on it'); } noV.currentTime=NO_ENDS-.5; await wait(()=>$('card').querySelector('.cutFx'),4); ok($('card').querySelector('.cutFx')&&noV.currentTime<16.6,'the logo at the end is shown: '+noV.currentTime); await wait(()=>!briefOn,5); ok(!briefOn&&!noOn&&briefV.muted&&state==='intro','it does not go back to silence'); await wait(()=>!briefV.paused,2); ok(!briefV.paused,'it stops for good');
      press('m'); ok(briefOn,'M does not play his voice'); press('Escape'); ok(!briefOn&&startOpen(),'Escape does not stop it');
      aboutShow(true); ok(briefV.paused,'it goes on behind About'); $('briefAgain').click(); await wait(()=>briefOn&&briefV.currentTime>.2,3); ok(briefOn&&briefV.closest('#about')&&!briefV.muted,'no film in About: '+[briefOn,about_,briefV.parentNode.id,briefV.muted,briefV.paused,briefV.currentTime,briefV.error&&briefV.error.message]); aboutShow(false); await wait(()=>!briefV.paused,2); ok(briefV.closest('.start')&&briefV.muted&&!briefV.paused,'it does not come back from About'); }
    const t0=performance.now(); $('card').querySelector('[data-m]').click(); ok(loading_&&!$('yellowline').hidden&&state==='intro','no yellow blocks after a mode was chosen'); ok(briefV.paused,'he goes on speaking behind the loader'); ok(Y('#kind')[0].textContent===MODES[0].n&&Y('h1')[0].textContent===ZONES[0].name,'where does it go? '+Y('article')[0].textContent); $('card').querySelector('[data-m]')?.click(); press(' '); await wait(()=>state==='play',6); took.mode=Math.round(performance.now()-t0); ok(took.mode>1700&&took.mode<3400,'the blocks took '+took.mode); ok(all_===1,'not all the blocks came'); clearInterval(look_); ok(!!document.startViewTransition===wiping,'no way from the blocks to the camp'); await wait(()=>!wiping,4); ok(!paused&&!loading_&&$('yellowline').hidden,'the loader stays'); ok(state==='play'&&T>0,'one click does not start the game: '+state); ok(briefV.paused&&!briefV.closest('#card'),'he goes on speaking behind the game'); }
  if(W==='/link'){
    const lives=vetoes; beeHit(eric,0);
    await wait(()=>$('songPlayer'),3);
    const v=$('songPlayer'); ok(v.controls&&v.paused&&v.closest('.stop'),'missing inline player'); v.muted=true; await v.play();
    await wait(()=>v.currentTime>1.3||v.error,6);
    ok($('songTime').textContent.includes('Muted ×1'),'missing muted rate');
    v.muted=false; await wait(()=>$('songTime').textContent.includes('Sound ×'),4);
    ok($('songTime').textContent.includes('Sound ×'+BEE.song_sound_multiplier),'no audio multiplier');
    v.muted=true;
    ok(v.currentTime>0&&Math.abs(v.duration-319)<.2,'Marsita file missing or unplayable');
    v.currentTime=v.duration-.25; await wait(()=>v.ended,3);
    ok(v.ended&&vetoes===lives-1&&state==='stop','seeking to the end restored a life');
    v.muted=false; await v.play();
    await wait(()=>vetoes===lives,songSteps[0]+4);
    ok(vetoes===lives&&!v.paused&&state==='stop','first life did not arrive during playback');
    ok(document.querySelectorAll('.spiral .earned').length===1,'first mosaic tile missing');
    $('card').querySelector('.stop .go').click();
    ok(state==='play'&&vetoes===lives&&!$('songPlayer'),'the player did not keep the life on return');
  }
}catch(e){ bad.push(String(e.stack)); } await fetch('/result',{method:'POST',body:JSON.stringify([location.pathname,bad,took])}); })();</script>'''
def check(new=None):
    # Start measuring the loader as soon as the game script runs. Waiting for
    # the embedded music video to be parsed misses the first few blocks.
    marker='<script type="text/plain" class="filmMp4"'
    raw=(new or page()).replace(marker,PROBE+marker,1).encode(); answers=queue.Queue()
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self,*a): pass
        def send(self,b,code=200): self.send_response(code); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
        def do_GET(self): self.send(raw) if self.path.split('?')[0] in ('/skip','/end','/link') else self.send(b'',404)
        def do_POST(self): answers.put(json.loads(self.rfile.read(int(self.headers['Content-Length'])))); self.send(b'')
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); s.daemon_threads=True; threading.Thread(target=s.serve_forever,daemon=True).start(); d=pathlib.Path(tempfile.mkdtemp(prefix='naza-opening-')); P=[]; got={}
    try:
        for i,(w,size) in enumerate({'skip':'1440,900','end':'1024,768','link?gameMode=small-budget':'1280,800'}.items()):
            P.append(subprocess.Popen([run.chrome(),'--headless=new','--mute-audio','--disable-audio-output','--use-angle='+('metal' if sys.platform=='darwin' else 'swiftshader'),'--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','--no-first-run',f'--user-data-dir={d}/{i}','--window-size='+size,f'http://127.0.0.1:{s.server_port}/{w}'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL))
        try:
            while len(got)<3: w,bad,took=answers.get(timeout=45); got[w[1:]]=bad; print(f'        {w[1:]}: {took}')
        except queue.Empty: pass
    finally:
        for p in P: p.terminate()
        for p in P: p.wait()
        s.shutdown(); shutil.rmtree(d,ignore_errors=True)
    n=0
    for w,name in (('skip','loader, then the start page on the silent film, one click on a mode, two seconds of yellow blocks, then the game'),('end','"Listen to the briefing": his voice and his words, the second film, then silence again; also in About'),('link','a link to a mode goes from the loader straight into the game')):
        bad=got.get(w,['no answer: the page crashed or took too long']); n+=bool(bad); print(('FAIL  ' if bad else 'ok    ')+'opening: '+name+''.join('\n        '+b for b in bad))
    return n
if __name__=='__main__': sys.exit(check())
