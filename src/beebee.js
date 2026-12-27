// ---------- BeeBee the donkey: any damage to him costs a life. Nothing on the page says so before it has happened once ----------
// He cannot be killed, and nobody sees him hurt. BeeBee (golden collar, `eric` in the code) is the hero: he stays in Gaza and brings the others out. Beside him walks a friend (`pal`).
// The friend is the one who flies, and then the next one trots in. Each rescued friend posts from France and adds followers. A friend who was hurt flies too, but that brings nothing.
// BeeBee himself flies last, when all five areas are finished.
const BEE_SAYS=CONF.beebee_says, HERD=CONF.donkeys, hexCol=s=>[1,3,5].map(i=>(parseInt(s.slice(i,i+2),16)/255)**2.2); let friendN=0, flownLast='';
const outOf=()=>eric.flown+eric.med, friend=()=>HERD[friendN%HERD.length], coatOf=f=>({coat:hexCol(f.coat),saddle:hexCol(f.saddle)}), bothBees=()=>Math.abs(pal.x-eric.x)<7?`${donkeyName()} and ${friend().name}`:donkeyName();
function dressPal(){ const k='pal'+friendN%HERD.length; if(pal.m&&pal.k!==k){ pal.m.visible=false; pal.m=null; } if(!pal.m){ pal.k=k; pal.m=take(k,()=>mkEric(coatOf(friend()))); } pal.m.visible=true; }
const BEE=CONF.beebee, ERICR=r=>r*.62+BEE.beyond_the_blast; let beeKnown=false; // it stays a surprise only once, not once in every game
const beeWithin=(e,pt,w)=>{ const a=e.x-pt.x,b=e.z-pt.z; if(!w.len) return Math.hypot(a,b)<ERICR(w.r); const d=stripDir(); return Math.abs(a*d.x+b*d.z)<w.len+ERICR(w.r)&&Math.abs(-a*d.z+b*d.x)<w.wid*.7+ERICR(w.r); }, ericNear=(pt,w)=>!!pt&&donkeys.some(e=>beeWithin(e,pt,w));
// What was already in the air when it happened cannot take a second life
const beeSafe=()=>eric.hit!==null||T<eric.ht+BEE.spared_after, beeHit=(e,t)=>{ eric.who=e; eric.hit=T+t; };
// close by: he runs. In reach: the life is lost a moment later, so that the player sees what happened
function hurtEric(x,z,r){ if(beeSafe()) return; const D=donkeys.map(e=>Math.hypot(e.x-x,e.z-z)), k=D[1]<D[0]?1:0, d=D[k], e=donkeys[k]; if(d<ERICR(r)){ beeHit(e,.7); return; } if(d<ERICR(r)+BEE.runs_within){ eric.v=Math.sign(e.x-x)||-eric.v; eric.sc=T; } }
function fallOnEric(b,k){ if(!k||beeSafe()) return; const e=donkeys.find(e=>crushes(b,k,e)); if(e) beeHit(e,1.9); }
function ericDown(){
  eric.hit=null; eric.ht=T; voteAfter=null; outrage=0; beeKnown=true; if(eric.who===pal) airlift(true); else eric.sc=T; vetoes--;
  if(vetoes<=0){ vetoes=0; state='halt'; doneT=T; endCard('eric'); return; }
  if(sim) say('You hit the donkey.',eric.who===pal?'A plane was found.':'A vet was flown in.'); else stopCard('eric');
}

// ---------- BeeBee TV: Gaza as the donkey sees it. By card, and now and then by itself while nothing else is on ----------
let beeTV=-99, beeNext=0, beeSaid=0;
const beeOn=()=>T<beeTV&&state==='play';
function beeReset(){ beeTV=-99; beeNext=T+BEE.television_every*.5; }
function beeShow(){ beeTV=T+BEE.television_seconds; beeNext=beeTV+BEE.television_every; }
// the camera sits behind his ears and turns to the houses as he walks
function beeCam(){ const d=eric.v, w=.5+.5*Math.sin(T*.45), nod=Math.sin(eric.t*6)*.04, a=.12+w*.42; tvCam.position.set(eric.x-d*1.25*Math.cos(a),3.5+nod,eric.z+1.25*Math.sin(a)); tvCam.lookAt(eric.x+d*10,3.1+w*.5,eric.z-10*Math.tan(a)); }
const BEESKY=[new T3.Color(0x05070d),new T3.Color(0x8fb4cf)], beeSky=new T3.Color(); // by night, by day
// ---------- the last seat: everything is flat, every other donkey is out. Now BeeBee flies himself, into the sunset ----------
let finT=0;
// the friend who is still here goes first, so that the sentence is true
function lastSeat(){ state='last'; finT=last=0; flownLast=friend().name; eric.flown++; if(pal.m) pal.m.visible=false; shut(); $('black').style.transition='opacity 1.2s'; $('black').style.opacity=.55; const [a,b]=BEE_SAYS.last_seat; card(`<div class="seat"><h2>${esc(a)}</h2><p>${esc(b)}</p><div class="go">Evacuate BeeBee</div></div>`); }
function flyAway(){
  if(!finT){ finT=performance.now(); eric.home=true; eric.flown++; if(ericF) ericF+=BEE.followers_per_friend; card(null); document.body.classList.add('done'); $('black').style.opacity=0; if(show){ ST.remove(show.s.G); show=null; } last=performance.now(); lastS=setPool.sunset||(setPool.sunset=SETS.sunset()); sfx.jet(); return; }
  if(performance.now()-finT<1500) return; last=0; state='end'; over=performance.now();
}
// the words over the sunset, one after the other. The last number is always the same
function drawAway(t){
  const z=clamp(W*.045,26,66), f=(s,y,q,c,at,w='700')=>{ const a=ss(at,at+.9,t); if(a>0){ g.globalAlpha=a; g.shadowColor='rgba(0,0,0,.85)'; g.shadowBlur=14; txt(s,W/2,y,q,c,'center',w); } };
  { const a=ss(5.4,6.6,t), G=g.createLinearGradient(0,H*.72,0,H); G.addColorStop(0,'rgba(8,8,20,0)'); G.addColorStop(.45,`rgba(8,8,20,${.72*a})`); G.addColorStop(1,`rgba(8,8,20,${.85*a})`); g.fillStyle=G; g.fillRect(0,H*.72,W,H*.28); }
  g.save(); f(BEE_SAYS.accomplished[0].toUpperCase(),H*.13,z,'#fff',3.2); f(BEE_SAYS.accomplished[1],H*.13+z*.85,z*.42,'#ffe2b0',4.6);
  const L=[['Donkeys evacuated',outOf()],...(ericF?[['Followers',fol()]]:[]),['People evacuated',0]], y=H*.86; L.forEach(([a,n],i)=>{ const x=W/2+(i-(L.length-1)/2)*Math.min(300,W*.28), k=ss(6+i*1.1,6.8+i*1.1,t); if(k<=0) return; g.globalAlpha=k; g.shadowColor='rgba(0,0,0,.85)'; g.shadowBlur=14; txt(String(n),x,y,z*.62,'#fff','center','700'); txt(a,x,y+z*.42,Math.max(12,z*.27),'#ffe2b0','center'); });
  g.restore();
}
// ---------- his bonus missions: close to him but never at him, on television, famous ----------
function nearBee(b){ if(eric.hit!==null||T<eric.ht+1||donkeys.every(e=>Math.hypot(b.x-e.x,b.z-e.z)>BEE.near)) return; later(.2,()=>{ if(eric.hit===null) obey('bee_near'); }); }
function updateBee(){
  if(mission()?.goal==='bee_famous'&&ericF>=mission().times) obey('bee_famous',Math.floor(ericF));
  if(beeOn()&&feeds.some(f=>!f.hit)) obey('bee_tv');
  if(sim||T<beeNext) return; if(filmed()||show||!isOpen('the_story')) beeNext=T+6; else beeShow();
}

