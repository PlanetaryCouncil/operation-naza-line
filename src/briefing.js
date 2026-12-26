// ---------- the opening: the yellow line loads the game, then a real press briefing sets the frame ----------
// The loader is src/loader.html, an unchanged copy of github.com/PlanetaryCouncil/nasa-yellow-line-loader.
// build.py puts it into a shadow root at the top of the page, so that it shows while the rest still arrives.
// The film is src/briefing.mp4, uncut from the first word to the last, its words are src/briefing.srt.
const BRIEF_SAYS=/*BRIEF_SAYS*/, briefV=$('briefV'); let briefOn=false, briefTold='', briefEnd=0;
const briefReady=()=>new Promise(done=>{ if(briefV.src) return done(); const raw=atob($('briefMp4').textContent.trim()), a=new Uint8Array(raw.length); for(let i=0;i<a.length;i++) a[i]=raw.charCodeAt(i); $('briefMp4').remove();
  for(const e of ['canplaythrough','error']) briefV.addEventListener(e,()=>done(),{once:true}); setTimeout(done,3000); briefV.src=URL.createObjectURL(new Blob([a],{type:'video/mp4'})); briefV.load(); }); // a film that does not load never keeps anybody out
const briefSound=()=>{ $('briefS').textContent=briefV.paused?'Play':briefV.muted?'Play with sound':'Mute'; };
function briefing(){ if(briefV.error) return; clearTimeout(briefEnd); briefOn=true; briefV.muted=true; briefV.currentTime=0; briefTold=''; $('briefT').textContent=''; $('brief').hidden=false; briefV.play().then(briefSound,briefSound); briefTick(); }
function briefTick(){ if(!briefOn) return; const t=briefV.currentTime, s=BRIEF_SAYS.find(q=>t>=q[0]&&t<q[1])?.[2]||''; if(s&&s!==briefTold) $('briefT').textContent=briefTold=s; requestAnimationFrame(briefTick); }
function briefOff(){ if(!briefOn) return; briefOn=false; clearTimeout(briefEnd); briefV.pause(); $('brief').hidden=true; }
// with sound it starts again: nobody should miss the first half of the sentence
function briefVoice(){ if(briefV.paused){ briefV.muted=false; briefV.currentTime=0; } else if(briefV.muted){ briefV.muted=false; briefV.currentTime=0; } else briefV.muted=true; clearTimeout(briefEnd); briefV.play().then(briefSound,briefSound); }
briefV.addEventListener('ended',()=>{ briefEnd=setTimeout(briefOff,900); }); briefV.addEventListener('error',briefOff);
$('brief').onclick=briefOff; $('briefS').onclick=e=>{ e.stopPropagation(); briefVoice(); }; $('briefAgain').onclick=()=>briefReady().then(briefing);
// while the loader or the briefing is there, no key reaches the game behind it
let loading_=false; addEventListener('keydown',e=>{ if(!loading_&&!briefOn||e.metaKey||e.ctrlKey||e.altKey) return; e.stopImmediatePropagation(); if(!briefOn||e.key==='Tab') return; const k=e.key.toLowerCase(); if(k==='m'){ briefVoice(); return; } if((k===' '||k==='enter')&&document.activeElement===$('briefS')) return; if([' ','enter','escape'].includes(k)){ e.preventDefault(); if(!e.repeat) briefOff(); } },true);
// The clock of the game starts when the loader has gone. A link to a mode goes straight into the game.
function opening(){ loading_=true; $('card').inert=true;
 addEventListener('yellowline:ready',()=>{ loading_=false; $('card').inert=false; $('yellowline').remove(); if(state==='intro') briefing(); requestAnimationFrame(frame); },{once:true}); window.LOADER_SEEN.then(()=>requestAnimationFrame(()=>setTimeout(()=>{ setUp(); view(0); render(); briefReady().then(()=>window.gameReady()); }))); }
