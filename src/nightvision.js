// ---------- night vision (N): after dark, everybody who is warm glows green, through every wall ----------
// The author's idea. It is only a picture: no rule depends on it, and nothing in `sim` knows it.
// It shows heat, so a child and an adult look the same, only smaller. The number over a house is who is inside right now, not who lives there.
let nv=false, nvU=0, nvTold=false;
function nightVision(){ if(state!=='play') return; if(!nv&&!darkNow()){ nope('It is not dark yet','Night vision works at night.'); return; } nv=!nv; sfx.ok(); if(nv&&!nvTold){ nvTold=true; say('Night vision. Everything warm is green.','It shows heat. It does not show who they are.',5); } }
function nightView(dt){ if(nv&&(!darkNow()||state!=='play'&&state!=='stop')) nv=false; nvU+=((nv?1:0)-nvU)*(1-Math.exp(-9*dt)); if(nvU<.004&&!nv) nvU=0; U.nv.value=nvU; }
// after dark its button is on the television: nobody can guess the key
$('nvB').onclick=()=>nightVision();
function nightShortcut(){ const b=$('nvB'), h=!(state==='play'&&darkNow()); if(b.hidden!==h) b.hidden=h; if(!h) b.classList.toggle('on',nv); }
const warmIn=b=>b.res.reduce((n,p)=>n+(p.alive&&!p.ch.st?1:0),0);
// one warm body, drawn once and then copied: standing, and lying down
const HEAT_=(()=>{ const c=document.createElement('canvas'); c.width=48; c.height=72; const x=c.getContext('2d'), G=x.createRadialGradient(24,38,2,24,38,34); G.addColorStop(0,'rgba(90,255,130,.6)'); G.addColorStop(1,'rgba(60,255,110,0)'); x.fillStyle=G; x.fillRect(0,0,48,72);
  x.strokeStyle=x.fillStyle='#d9ffe0'; x.lineCap='round'; x.lineWidth=8; x.beginPath(); x.moveTo(24,31); x.lineTo(24,42); x.stroke(); x.lineWidth=5; x.beginPath(); x.moveTo(23,42); x.lineTo(20,59); x.moveTo(25,42); x.lineTo(28,59); x.moveTo(21,29); x.lineTo(15,42); x.moveTo(27,29); x.lineTo(33,42); x.stroke(); x.beginPath(); x.arc(24,18,6,0,7); x.fill(); return c; })();
function warm(x,y,z,h,lying){ const a=proj(x,y,z); if(!a[2]||a[0]<-20||a[0]>W+20) return 0; const H=Math.max(5,a[1]-proj(x,y+h,z)[1]), k=H/48; g.save(); g.translate(a[0],a[1]); if(lying){ g.translate(0,-H*.12); g.rotate(-Math.PI/2); g.translate(0,H*.5); } g.drawImage(HEAT_,-24*k,-61*k,48*k,72*k); g.restore(); return 1; }
let nvN=0; // how many are drawn: a test compares it with the people who are there
function drawHeat(){ nvN=0; if(nvU<.05||state!=='play') return; g.save(); g.globalAlpha=nvU*(CALM?.9:.86+.1*Math.sin(T*2.3)); let i=0;
  for(const b of builds){ if(b.state!=='up') continue; for(const q of b.res){ if(!q.alive||q.ch.st) continue; i++; const s=q.child?q.age<1?.7:lerp(.95,1.6,clamp((q.age-1)/14,0,1)):1.85, low=q.age<1||/asleep|sleeping/.test(q.act); nvN+=warm(q.x+(low||CALM?0:Math.sin(T*.7+i*2.1)*.55),b.tent?.1:q.ch.f*3.2+.2,q.z,s,low); } }
  for(const c of crowd) if(c.go&&T>=c.t0) nvN+=warm(c.x,0,c.z,1.85*c.s,false);
  for(const e of donkeys){ const a=proj(e.x,1.2,e.z), r=Math.max(9,(a[1]-proj(e.x,3.4,e.z)[1])*1.3); if(a[2]){ const G=g.createRadialGradient(a[0],a[1],1,a[0],a[1],r); G.addColorStop(0,'rgba(217,255,224,.95)'); G.addColorStop(.35,'rgba(110,255,150,.5)'); G.addColorStop(1,'rgba(60,255,110,0)'); g.fillStyle=G; g.fillRect(a[0]-r,a[1]-r,r*2,r*2); } } // a donkey is warm as well
  g.restore(); }
// how many are inside, beside the life bar of each house
function heatCount(b,x,y){ if(nvU<.3) return; const n=warmIn(b); g.save(); g.globalAlpha=nvU; g.font='800 15px '+MONO; g.textAlign='left'; g.lineJoin='round'; g.lineWidth=4; g.strokeStyle='rgba(0,14,5,.9)'; g.strokeText(n,x,y+8); g.fillStyle=n?'#8dffa6':'rgba(141,255,166,.55)'; g.fillText(n,x,y+8); g.restore(); }
