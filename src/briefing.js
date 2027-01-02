// ---------- the opening: the yellow line loads the game, then the start page stands on a real press briefing ----------
// The loader is src/loader.html, an unchanged copy of github.com/PlanetaryCouncil/nasa-yellow-line-loader.
// build.py puts it into a shadow root at the top of the page, so that it shows while the rest still arrives.
// The film is src/briefing.mp4, uncut from the first word to the last, its words are src/briefing.srt.
// On the start page it runs silently, again and again, and his words appear one by one, each at the moment he says it. "Listen to the briefing with audio" plays it once from the first word, with his voice.
// After his last word, still with sound, comes a second real film: Yoav Gallant three days earlier, src/no-comment.mp4, euronews "No Comment", uncut up to the logo at its end (noPlay, NO_ENDS). From one film to the next the picture breaks up for a moment (glitchCut). Nothing stands on it, no band and no rabbit. Then the start page is silent again.
// When each word of briefing.srt begins, in seconds, measured in the sound of the film. If the words in the file change, the time of a line is divided evenly
const SPOKEN=[[.35,.56,.66,1.2,1.9,2.53,4,4.16,4.34],[5.55,5.69,5.85,6.23,6.37,6.76,7.9,8.5,8.88],[10.2,10.52,11.15,11.34,11.78,12.05]];
const BRIEF_SAYS=/*BRIEF_SAYS*/, briefV=$('briefV'), briefT=$('briefT'); let briefOn=false, briefTold=-1, briefEnd=0, ticking=false;
const LINES=BRIEF_SAYS.map(([a,b,t],i)=>{ const L=t.split(' '), S=SPOKEN[i]?.length===L.length?SPOKEN[i]:L.map((_,k)=>a+(b-a)*k/L.length); return L.map((w,k)=>[S[k],(k||i&&!/[.!?]$/.test(BRIEF_SAYS[i-1][2])?'':'“')+w+(k<L.length-1||!/[.!?]$/.test(w)?'':'”')]); });
const briefReady=()=>new Promise(done=>{ if(briefV.src) return done(); const raw=atob($('briefMp4').textContent.trim()), a=new Uint8Array(raw.length); for(let i=0;i<a.length;i++) a[i]=raw.charCodeAt(i); $('briefMp4').remove();
  for(const e of ['canplaythrough','error']) briefV.addEventListener(e,()=>done(),{once:true}); setTimeout(done,3000); briefV.src=URL.createObjectURL(new Blob([a],{type:'video/mp4'})); briefV.load(); }); // a film that does not load never keeps anybody out
// a film that has just been moved in the page is stopped once by the browser: then try again
function briefPlay(no,again=2){ briefV.play().catch(e=>{ if(e.name==='AbortError'&&again) setTimeout(()=>{ if(briefV.paused&&(briefOn||startOpen())) briefPlay(no,again-1); },60); else if(no) no(); }); }
// the second film: its own picture, its own subtitles. If it has not arrived yet, it is left out
const noV=$('noV'); let noOn=false; const NO_ENDS=15.85; /* then only their logo follows: the start page leaves it out, About shows it */ const noReady=()=>{ if(noV.src) return true; const e=$('film-no-comment'), t=e&&(e.nextElementSibling||document.readyState!=='loading')?e.textContent.trim():''; if(!t) return false; const raw=atob(t), a=new Uint8Array(raw.length); for(let i=0;i<a.length;i++) a[i]=raw.charCodeAt(i); noV.src=URL.createObjectURL(new Blob([a],{type:'video/mp4'})); e.remove(); return true; };
function noPlay(box){ if(!noReady()) return false; noOn=true; briefV.pause(); briefSay(-1); box.append(noV); $('card').querySelector('.start')?.classList.toggle('more',!about_); noV.controls=about_; noV.muted=false; noV.currentTime=0; noV.play().catch(e=>{ if(e.name!=='AbortError') briefStop(); }); return true; }
function noStop(){ if(!noOn) return; noOn=false; noV.pause(); $('briefHome').append(noV); $('noHere').hidden=true; $('card').querySelector('.start')?.classList.remove('more'); }
const briefNext=()=>{ if(!briefOn) return; glitchCut(()=>{ if(briefOn&&(!startOpen()||!noPlay($('card').querySelector('.film_')))) briefStop(); }); };
const noEnd=()=>{ if(!noOn||about_||noV.paused&&!noV.ended||!noV.ended&&noV.currentTime<NO_ENDS) return; noV.pause(); glitchCut(()=>{ if(noOn&&!about_) briefStop(); }); };
for(const e of ['ended','timeupdate']) noV.addEventListener(e,noEnd);
// A bad signal between two films, for CUT seconds: the last picture of one, then the first of the next, with the colours apart and bands that slip. It never lies on a film while somebody speaks. With less movement asked for it is a plain cut
const CUT=.7;
function glitchCut(next){
 const box=startOpen()&&$('card').querySelector('.film_'), film=()=>noOn?noV:briefV; if(!box||CALM||document.hidden) return next();
 const r=box.getBoundingClientRect(), w=Math.max(2,Math.min(960,Math.round(r.width))), h=Math.max(2,Math.round(w*r.height/r.width)), mk_=()=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; }, [c,x]=mk_(), [a,A]=mk_(), [t,K]=mk_();
 const take_=()=>{ const v=film(); if(v.readyState<2) return; const q=v.getBoundingClientRect(), k=w/r.width; A.fillStyle='#000'; A.fillRect(0,0,w,h); A.drawImage(v,(q.left-r.left)*k,(q.top-r.top)*k,q.width*k,q.height*k); };
 take_(); c.className='cutFx'; box.append(c); const t0=performance.now(); let over=false;
 const go=()=>{ if(!c.isConnected) return; const u=(performance.now()-t0)/CUT/1000; if(u>=.5&&!over){ over=true; next(); } if(u>=1||!startOpen()){ c.remove(); if(!over) next(); return; }
  if(over) take_(); const s=Math.sin(Math.PI*u), step=Math.floor(u*14), n=i=>{ const v=Math.sin((step*17+i)*91.7)*43758.5; return v-Math.floor(v)-.5; };
  x.globalCompositeOperation='source-over'; x.fillStyle='#000'; x.fillRect(0,0,w,h); ['#f00','#0f0','#00f'].forEach((f,i)=>{ K.globalCompositeOperation='copy'; K.drawImage(a,0,0); K.globalCompositeOperation='multiply'; K.fillStyle=f; K.fillRect(0,0,w,h); x.globalCompositeOperation='lighter'; x.drawImage(t,(i-1)*s*w*.022+n(i)*s*w*.02,n(i+5)*s*h*.012); });
  x.globalCompositeOperation='source-over'; for(let i=0;i<9;i++){ const y=Math.floor((n(i+10)+.5)*h), d=Math.max(2,Math.floor((n(i+30)+.5)*h*.11)); x.drawImage(c,0,y,w,d,n(i+50)*s*w*.24,y,w,d); }
  requestAnimationFrame(go); }; go();
}
// silent, without words, from the start. Whoever asked their computer for less movement gets a still picture
function briefLoop(){ noStop(); briefOn=false; clearTimeout(briefEnd); briefV.muted=true; briefV.loop=true; briefV.currentTime=0; if(CALM){ briefV.pause(); briefSay(5); } else briefPlay(); briefLook(); briefTick(); }
function briefListen(){ noStop(); briefOn=true; clearTimeout(briefEnd); briefV.loop=false; briefV.muted=false; briefV.currentTime=0; briefPlay(briefStop); briefLook(); briefTick(); }
function briefStop(){ noStop(); if(startOpen()) briefLoop(); else { briefOn=false; clearTimeout(briefEnd); briefV.pause(); briefSay(-1); briefLook(); } }
const briefToggle=()=>briefOn?briefStop():briefListen(), startOpen=()=>!!$('card').querySelector('.start')&&!about_;
// The whole line is there from its first word on, the words still to come are only invisible: nothing moves while he speaks
function briefSay(t){ const i=LINES.findLastIndex(L=>t>=L[0][0]); if(i!==briefTold){ briefTold=i; briefT.innerHTML=i<0?'':`<span>${LINES[i].map(w=>`<i>${w[1]}</i>`).join(' ')}</span>`; } if(i>=0) briefT.querySelectorAll('i').forEach((e,k)=>e.classList.toggle('on',t>=LINES[i][k][0])); }
function briefLook(){ $('card').querySelector('.start')?.classList.toggle('on',briefOn); for(const b of document.querySelectorAll('[data-say]')) b.lastChild.textContent=briefOn?'Stop':b.dataset.say; }
function briefTick(){ if(ticking) return; ticking=true; const go=()=>{ if(!briefOn&&(CALM||!startOpen())){ ticking=false; return; } if(!noOn) briefSay(briefV.currentTime); const g=$('card').querySelector('.glow'); if(g&&!(++glowN%6)&&(noOn?noV:briefV).readyState>1) g.getContext('2d').drawImage(noOn?noV:briefV,0,0,32,18); requestAnimationFrame(go); }; go(); }
let glowN=0;
briefV.addEventListener('ended',()=>{ if(briefOn) briefEnd=setTimeout(briefNext,900); });
// There is one film. It moves to where it is needed: behind the start page, or into its entry in About.
function briefTo(e,words){ noStop(); clearTimeout(briefEnd); briefOn=false; briefV.pause(); briefSay(-1); if(words){ e.prepend(briefV); words.prepend(briefT); } else e.prepend(briefV,briefT); }
function briefBehind(){ const s=$('card').querySelector('.start'); if(!s) return; briefTo(s.querySelector('.film_'),s.querySelector('.said_')); s.querySelector('.listen').onclick=e=>{ e.stopPropagation(); briefToggle(); }; briefLoop(); }
$('briefAgain').onclick=()=>briefReady().then(()=>{ if(!about_) return; $('briefHere').hidden=false; if(briefV.parentNode!==$('briefHere')) briefTo($('briefHere')); briefToggle(); });
$('noAgain').onclick=()=>{ if(noOn) return noStop(); if(briefOn) briefStop(); briefV.pause(); if(noPlay($('noHere'))) $('noHere').hidden=false; };
function briefAbout(open){ noStop(); if(open){ if(briefOn) briefStop(); briefV.pause(); return; } briefOn=false; briefV.pause(); $('briefHere').hidden=true; if($('card').querySelector('.start')) briefBehind(); else briefLook(); }
// while the loader is there, no key reaches the game behind it. On the start page M is his voice
let loading_=false; addEventListener('keydown',e=>{ if(e.metaKey||e.ctrlKey||e.altKey) return; if(loading_){ e.stopImmediatePropagation(); return; } if(!startOpen()) return; const k=e.key.toLowerCase(); if(k==='m'||k==='escape'&&briefOn){ e.stopImmediatePropagation(); briefToggle(); } },true);
// The clock of the game starts when the loader has gone. A link to a mode goes straight into the game.
// From the loader to the briefing, and from the briefing to the camp, the yellow line moves across the screen (the styles are in shell.html). Browsers that cannot do it, and people who asked for less movement, get a plain cut.
let begun=false, wiping=false; function wipe(f){ if(!document.startViewTransition||document.hidden||CALM) return f(); wiping=true; const v=document.startViewTransition(f), end=()=>{ wiping=false; }; v.ready.catch(()=>{}); v.finished.then(end,end); }
function opening(){ loading_=true; $('card').inert=true;
 addEventListener('yellowline:ready',()=>{ $('yellowline').shadowRoot.querySelector('#loader').hidden=false; wipe(()=>{ loading_=false; begun=true; $('card').inert=false; $('yellowline').hidden=true; if(startOpen()) briefLoop(); requestAnimationFrame(frame); }); },{once:true}); window.LOADER_SEEN.then(()=>requestAnimationFrame(()=>setTimeout(()=>{ setUp(); view(0); render(); briefReady().then(()=>window.gameReady()); }))); }
// Whoever chooses a mode sees the loader once more, for about two seconds: the mode, the area it begins in, and the yellow blocks. Then the line moves across, into the game
function loadMode(go){ const q=s=>$('yellowline').shadowRoot.querySelector(s); loading_=true; $('card').inert=true; noStop(); clearTimeout(briefEnd); briefOn=false; briefV.pause(); window.LOAD_MS=CONF.opening.loader_before_a_mode*1000; q('#kind').hidden=false; q('#kind').textContent=mode.n; q('h1').textContent=ZONES[0].name; $('yellowline').hidden=q('#loader').hidden=false;
 addEventListener('yellowline:ready',()=>{ q('#loader').hidden=false; wipe(()=>{ loading_=false; $('card').inert=false; $('yellowline').hidden=true; go(); }); },{once:true}); q('button').onclick(); }
