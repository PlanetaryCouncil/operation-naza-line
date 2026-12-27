// ---------- the opening: the yellow line loads the game, then the start page stands on a real press briefing ----------
// The loader is src/loader.html, an unchanged copy of github.com/PlanetaryCouncil/nasa-yellow-line-loader.
// build.py puts it into a shadow root at the top of the page, so that it shows while the rest still arrives.
// The film is src/briefing.mp4, uncut from the first word to the last, its words are src/briefing.srt.
// On the start page it runs silently, again and again, without words. "Listen to the briefing" plays it once from the first word, with his voice and the words under it.
const BRIEF_SAYS=/*BRIEF_SAYS*/, briefV=$('briefV'), briefT=$('briefT'); let briefOn=false, briefTold='', briefEnd=0;
const briefReady=()=>new Promise(done=>{ if(briefV.src) return done(); const raw=atob($('briefMp4').textContent.trim()), a=new Uint8Array(raw.length); for(let i=0;i<a.length;i++) a[i]=raw.charCodeAt(i); $('briefMp4').remove();
  for(const e of ['canplaythrough','error']) briefV.addEventListener(e,()=>done(),{once:true}); setTimeout(done,3000); briefV.src=URL.createObjectURL(new Blob([a],{type:'video/mp4'})); briefV.load(); }); // a film that does not load never keeps anybody out
// a film that has just been moved in the page is stopped once by the browser: then try again
function briefPlay(no,again=2){ briefV.play().catch(e=>{ if(e.name==='AbortError'&&again) setTimeout(()=>{ if(briefV.paused&&(briefOn||startOpen())) briefPlay(no,again-1); },60); else if(no) no(); }); }
// silent, without words, from the start. Whoever asked their computer for less movement gets a still picture
function briefLoop(){ briefOn=false; clearTimeout(briefEnd); briefSay(''); briefV.muted=true; briefV.loop=true; briefV.currentTime=0; if(CALM) briefV.pause(); else briefPlay(); briefLook(); }
function briefListen(){ briefOn=true; clearTimeout(briefEnd); briefV.loop=false; briefV.muted=false; briefV.currentTime=0; briefPlay(briefStop); briefLook(); briefTick(); }
function briefStop(){ if(startOpen()) briefLoop(); else { briefOn=false; clearTimeout(briefEnd); briefV.pause(); briefSay(''); briefLook(); } }
const briefToggle=()=>briefOn?briefStop():briefListen(), startOpen=()=>!!$('card').querySelector('.start')&&!about_;
function briefSay(s){ if(briefTold!==s) briefT.textContent=briefTold=s; }
function briefLook(){ $('card').querySelector('.start')?.classList.toggle('on',briefOn); for(const b of document.querySelectorAll('[data-say]')) b.lastChild.textContent=briefOn?'Stop':b.dataset.say; }
function briefTick(){ if(!briefOn) return; const t=briefV.currentTime; briefSay(BRIEF_SAYS.find(q=>t>=q[0]&&t<q[1])?.[2]||briefTold); requestAnimationFrame(briefTick); }
briefV.addEventListener('ended',()=>{ if(briefOn) briefEnd=setTimeout(briefStop,900); });
// There is one film. It moves to where it is needed: behind the start page, or into its entry in About.
function briefTo(e){ clearTimeout(briefEnd); briefOn=false; briefV.pause(); e.prepend(briefV,briefT); }
function briefBehind(){ const s=$('card').querySelector('.start'); if(!s) return; briefTo(s.querySelector('.film_')); s.querySelector('.listen').onclick=e=>{ e.stopPropagation(); briefToggle(); }; briefLoop(); }
$('briefAgain').onclick=()=>briefReady().then(()=>{ if(!about_) return; $('briefHere').hidden=false; if(briefV.parentNode!==$('briefHere')) briefTo($('briefHere')); briefToggle(); });
function briefAbout(open){ if(open){ if(briefOn) briefStop(); briefV.pause(); return; } briefOn=false; briefV.pause(); $('briefHere').hidden=true; if($('card').querySelector('.start')) briefBehind(); else briefLook(); }
// while the loader is there, no key reaches the game behind it. On the start page M is his voice
let loading_=false; addEventListener('keydown',e=>{ if(e.metaKey||e.ctrlKey||e.altKey) return; if(loading_){ e.stopImmediatePropagation(); return; } if(!startOpen()) return; const k=e.key.toLowerCase(); if(k==='m'||k==='escape'&&briefOn){ e.stopImmediatePropagation(); briefToggle(); } },true);
// The clock of the game starts when the loader has gone. A link to a mode goes straight into the game.
// From the loader to the briefing, and from the briefing to the camp, the yellow line moves across the screen (the styles are in shell.html). Browsers that cannot do it, and people who asked for less movement, get a plain cut.
let begun=false, wiping=false; function wipe(f){ if(!document.startViewTransition||document.hidden||CALM) return f(); wiping=true; const v=document.startViewTransition(f), end=()=>{ wiping=false; }; v.ready.catch(()=>{}); v.finished.then(end,end); }
function opening(){ loading_=true; $('card').inert=true;
 addEventListener('yellowline:ready',()=>{ $('yellowline').shadowRoot.querySelector('#loader').hidden=false; wipe(()=>{ loading_=false; begun=true; $('card').inert=false; $('yellowline').remove(); if(startOpen()) briefLoop(); requestAnimationFrame(frame); }); },{once:true}); window.LOADER_SEEN.then(()=>requestAnimationFrame(()=>setTimeout(()=>{ setUp(); view(0); render(); briefReady().then(()=>window.gameReady()); }))); }
