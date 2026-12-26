// ---------- BeeBee the donkey: any damage to him costs a life. Nothing on the page says so before it has happened once ----------
// He cannot be killed, and nobody sees him hurt: a plane is always found for him. A little later the next donkey walks in. That one is called BeeBee, too.
const BEE=CONF.beebee, ERICR=r=>r*.62+BEE.beyond_the_blast; let beeKnown=false; // it stays a surprise only once, not once in every game
const ericNear=(pt,w)=>{ if(eric.gone||!pt) return false; const a=eric.x-pt.x,b=eric.z-pt.z; if(!w.len) return Math.hypot(a,b)<ERICR(w.r); const d=stripDir(); return Math.abs(a*d.x+b*d.z)<w.len+ERICR(w.r)&&Math.abs(-a*d.z+b*d.x)<w.wid*.7+ERICR(w.r); };
// close by: he runs. In reach: the life is lost a moment later, so that the player sees what happened
function hurtEric(x,z,r){ if(eric.gone||eric.hit!==null) return; const d=Math.hypot(eric.x-x,eric.z-z); if(d<ERICR(r)){ eric.hit=T+.7; return; } if(d<ERICR(r)+BEE.runs_within){ eric.v=Math.sign(eric.x-x)||-eric.v; eric.sc=T; } }
function fallOnEric(b,k){ if(k&&!eric.gone&&eric.hit===null&&crushes(b,k,eric)) eric.hit=T+1.9; }
function ericDown(){
  eric.hit=null; eric.ht=T; voteAfter=null; outrage=0; beeKnown=true; airlift(); vetoes--;
  if(vetoes<=0){ vetoes=0; state='halt'; doneT=T; endCard('eric'); return; }
  if(sim) say('You hit the donkey.','He is on a plane.'); else stopCard('eric');
}

// ---------- BeeBee TV: Gaza as the donkey sees it. By card, and now and then by itself while nothing else is on ----------
let beeTV=-99, beeNext=0, beeSaid=0;
const beeOn=()=>T<beeTV&&!eric.gone&&state==='play';
function beeReset(){ beeTV=-99; beeNext=T+BEE.television_every*.5; }
function beeShow(){ beeTV=T+BEE.television_seconds; beeNext=beeTV+BEE.television_every; }
// the camera sits behind his ears and turns to the houses as he walks
function beeCam(){ const d=eric.v, w=.5+.5*Math.sin(T*.45), nod=Math.sin(eric.t*6)*.04, a=.12+w*.42; tvCam.position.set(eric.x-d*1.25*Math.cos(a),3.5+nod,eric.z+1.25*Math.sin(a)); tvCam.lookAt(eric.x+d*10,3.1+w*.5,eric.z-10*Math.tan(a)); }
const BEESKY=[new T3.Color(0x05070d),new T3.Color(0x8fb4cf)], beeSky=new T3.Color(); // by night, by day
// ---------- his bonus missions: close to him but never at him, on television, famous ----------
function nearBee(b){ if(eric.gone||Math.hypot(b.x-eric.x,b.z-eric.z)>BEE.near) return; later(.2,()=>{ if(!eric.gone&&eric.hit===null) obey('bee_near'); }); }
function updateBee(){
  if(mission()?.goal==='bee_famous'&&ericF>=mission().times) obey('bee_famous',Math.floor(ericF));
  if(beeOn()&&feeds.some(f=>!f.hit)) obey('bee_tv');
  if(sim||T<beeNext) return; if(eric.gone||filmed()||show||!isOpen('the_story')) beeNext=T+6; else beeShow();
}

