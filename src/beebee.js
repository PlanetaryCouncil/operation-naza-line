// ---------- BeeBee the donkey: any damage to him costs a life. Nothing on the page says so before it has happened once ----------
// He cannot be killed, and nobody sees him hurt: a plane is always found for him. There are two of them, and both are called BeeBee: when one flies, the other one stays, and a new one trots in.
const BEE=CONF.beebee, ERICR=r=>r*.62+BEE.beyond_the_blast; let beeKnown=false; // it stays a surprise only once, not once in every game
const beeWithin=(e,pt,w)=>{ const a=e.x-pt.x,b=e.z-pt.z; if(!w.len) return Math.hypot(a,b)<ERICR(w.r); const d=stripDir(); return Math.abs(a*d.x+b*d.z)<w.len+ERICR(w.r)&&Math.abs(-a*d.z+b*d.x)<w.wid*.7+ERICR(w.r); }, ericNear=(pt,w)=>!!pt&&donkeys.some(e=>beeWithin(e,pt,w));
// whichever of the two is hit is the one that flies. What was already in the air when it happened cannot take a second life
const beeSafe=()=>eric.hit!==null||T<eric.ht+BEE.spared_after, beeHit=(e,t)=>{ if(e===pal) [eric.x,pal.x]=[pal.x,eric.x]; eric.hit=T+t; };
// close by: he runs. In reach: the life is lost a moment later, so that the player sees what happened
function hurtEric(x,z,r){ if(beeSafe()) return; const D=donkeys.map(e=>Math.hypot(e.x-x,e.z-z)), k=D[1]<D[0]?1:0, d=D[k], e=donkeys[k]; if(d<ERICR(r)){ beeHit(e,.7); return; } if(d<ERICR(r)+BEE.runs_within){ eric.v=Math.sign(e.x-x)||-eric.v; eric.sc=T; } }
function fallOnEric(b,k){ if(!k||beeSafe()) return; const e=donkeys.find(e=>crushes(b,k,e)); if(e) beeHit(e,1.9); }
function ericDown(){
  eric.hit=null; eric.ht=T; voteAfter=null; outrage=0; beeKnown=true; airlift(); vetoes--;
  if(vetoes<=0){ vetoes=0; state='halt'; doneT=T; endCard('eric'); return; }
  if(sim) say('You hit the donkey.','He is on a plane.'); else stopCard('eric');
}

// ---------- BeeBee TV: Gaza as the donkey sees it. By card, and now and then by itself while nothing else is on ----------
let beeTV=-99, beeNext=0, beeSaid=0;
const beeOn=()=>T<beeTV&&state==='play';
function beeReset(){ beeTV=-99; beeNext=T+BEE.television_every*.5; }
function beeShow(){ beeTV=T+BEE.television_seconds; beeNext=beeTV+BEE.television_every; }
// the camera sits behind his ears and turns to the houses as he walks
function beeCam(){ const d=eric.v, w=.5+.5*Math.sin(T*.45), nod=Math.sin(eric.t*6)*.04, a=.12+w*.42; tvCam.position.set(eric.x-d*1.25*Math.cos(a),3.5+nod,eric.z+1.25*Math.sin(a)); tvCam.lookAt(eric.x+d*10,3.1+w*.5,eric.z-10*Math.tan(a)); }
const BEESKY=[new T3.Color(0x05070d),new T3.Color(0x8fb4cf)], beeSky=new T3.Color(); // by night, by day
// ---------- his bonus missions: close to him but never at him, on television, famous ----------
function nearBee(b){ if(eric.hit!==null||T<eric.ht+1||donkeys.every(e=>Math.hypot(b.x-e.x,b.z-e.z)>BEE.near)) return; later(.2,()=>{ if(eric.hit===null) obey('bee_near'); }); }
function updateBee(){
  if(mission()?.goal==='bee_famous'&&ericF>=mission().times) obey('bee_famous',Math.floor(ericF));
  if(beeOn()&&feeds.some(f=>!f.hit)) obey('bee_tv');
  if(sim||T<beeNext) return; if(filmed()||show||!isOpen('the_story')) beeNext=T+6; else beeShow();
}

