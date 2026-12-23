// ---------- day and night. There is no day counter: the sun says it ----------
// One day is DAY seconds of play. The first SUNUP of it is light. At night some people sleep by the sea, because they think it is safer.
// They come back at dawn. If the house is gone by then, they walk to the next area with everybody else.
const SUNUP=.64, MORNING=.2, NIGHTOUT=.35; let night=false, nightTold=0;
const dayU=()=>(playT/DAY+MORNING)%1, darkNow=()=>dayU()>=SUNUP;
// h: how high the sun or the moon is (0 to 1), l: how much daylight there is, q: how far along its way
function skyNow(){ const u=dayU(), d=u<SUNUP, q=d?u/SUNUP:(u-SUNUP)/(1-SUNUP), h=Math.sin(Math.PI*q); return {d,q,h,l:d?ss(0,.3,h):0}; }
const awayN=b=>(b.away||[]).filter(p=>p.alive).length;
function nightfall(){ if(zone.camp) return; const busy=new Set(crowd.map(c=>c.p)); let n=0; for(const b of builds){ if(b.state!=='up'||b.burn) continue; const go=b.res.filter(p=>p.alive&&!p.trap&&!p.press&&!busy.has(p)&&rnd()<NIGHTOUT); if(!go.length) continue; const S=new Set(go); b.res=b.res.filter(p=>!S.has(p)); b.away=(b.away||[]).concat(go); n+=go.length; }
  if(n&&!nightTold++) say('Night. Fewer people are at home.',`${n} people are sleeping by the sea. They think it is safer there.`,7); }
function homecoming(){ let n=0; for(const b of builds){ if(!b.away||!b.away.length) continue; const L=b.away; b.away=[]; if(b.state==='up'){ b.res.push(...L); continue; } for(const p of L){ p.runs=(p.runs||0)+1; walkOn({p},b.x+rr(-2,2),b.lane); n++; } } return n; }
function updateDay(){ const k=darkNow(); if(k===night) return; night=k; if(k) nightfall(); else { const n=homecoming(); if(n) say(`Good morning. ${num(n,'person').replace('persons','people')} came home, and there was no home.`,whereTo(),7); } }
// the light of the area, moved along the sky
const LIT=ZONES.map(()=>null), DUSK=new T3.Color(0xff7f35), MOON=new T3.Color(0x9ab8f5), NSKY=new T3.Color(0x5673b0), NGND=new T3.Color(0x2b2d3a); let dayLight=1;
function skyLight(){ const s=skyNow(), a=Math.PI*s.q; dayLight=s.l; if(s.d){ sun.position.set(-Math.cos(a)*115,20+88*s.h,64).multiplyScalar(1.6); sun.color.lerp(DUSK,1-ss(.12,.62,s.h)); sun.intensity*=ss(0,.3,s.h); } else { sun.position.set(-Math.cos(a)*62,92,46).multiplyScalar(1.6); sun.color.copy(MOON); sun.intensity=1.25*ss(0,.3,s.h); }
  sun.position.x+=camX; sky.color.lerp(NSKY,1-s.l); sky.groundColor.lerp(NGND,1-s.l); sky.intensity*=lerp(.62,1,s.l); scene.environmentIntensity=lerp(.24,.5,s.l); }
// the small sky at the top left
function skyDial(){ const s=skyNow(), e=$('orb'), x=(10+176*s.q).toFixed(1), y=(45-33*s.h).toFixed(1), k=x+y+s.d; if(skyDial.k===k) return; skyDial.k=k; e.setAttribute('cx',x); e.setAttribute('cy',y); e.setAttribute('r',s.d?7:5); e.setAttribute('fill',s.d?'#ffd36b':'#dfe8ff'); const g_=$('glow'); g_.setAttribute('cx',x); g_.setAttribute('cy',y); g_.setAttribute('fill',s.d?'#ff9a3c':'#8fa8e0'); $('air').setAttribute('fill',s.d?`rgb(${lerp(150,64,ss(0,.5,s.h))|0},${lerp(74,120,ss(0,.5,s.h))|0},${lerp(48,176,ss(0,.5,s.h))|0})`:'#0d1530'); }

// ---------- Eric can be hurt. He cannot be killed: a plane is always found for him ----------
const ERICR=r=>r*.75+2;
const ericNear=(pt,w)=>{ if(eric.gone||!pt) return false; const a=eric.x-pt.x,b=eric.z-pt.z; if(!w.len) return Math.hypot(a,b)<ERICR(w.r); const d=stripDir(); return Math.abs(a*d.x+b*d.z)<w.len+ERICR(w.r)&&Math.abs(-a*d.z+b*d.x)<w.wid*.7+ERICR(w.r); };
function hurtEric(x,z,r){ const R=ERICR(r), d=Math.hypot(eric.x-x,eric.z-z); if(eric.gone||d>R||T-eric.ht<1.2) return; eric.ht=T; eric.hp=Math.max(0,eric.hp-(d<R*.4?50:25)); eric.v=Math.sign(eric.x-x)||-eric.v; const calm=T-eric.sc<14; eric.sc=T; if(eric.hp<=0){ ericDown(); return; }
  if(calm){ if(!sim) floatT(`Eric: ${Math.round(eric.hp)}%`,eric.x,5,eric.z); return; } outrage=Math.min(99,outrage+6); say(`The bomb hurt a donkey. Outrage +6%. Eric has ${Math.round(eric.hp)}% of his life left.`,'214,000 people signed a petition for him. Nobody signed one for the building.'); }
function ericDown(){ airlift(); vetoes--; outrage=0; if(vetoes>0){ if(!sim) stopCard('eric'); else say('You hit Eric. The world voted to stop you.','He is on a plane to a clinic in France.',8); return; } vetoes=0; state='halt'; doneT=T; endCard('eric'); }

// ---------- a life bar: over every building that still stands, and over Eric ----------
function lifeBar(x,y,w,n,v,c){ g.fillStyle='rgba(6,5,5,.82)'; g.fillRect(x-w/2-2,y-2,w+4,9); for(let i=0;i<n;i++){ const q=clamp(v-i,0,1), a=x-w/2+i*w/n, l=w/n-(n>1?1.5:0); g.fillStyle='rgba(243,239,233,.2)'; g.fillRect(a,y,l,5); if(q){ g.fillStyle=c; g.fillRect(a,y,l*q,5); } } }
const barCol=b=>b.hp>=b.hp0?'#f3efe9':b.hp<=1?'#ff3b30':'#f2b90f';

// ---------- the ambulance quota: every area has one, and you cannot move on before it is filled ----------
const QUOTA=[2,2,3,3,4,4,5]; let quotaTold=false;
const quotaLeft=()=>Math.max(0,quota.of-quota.n), allDown=()=>builds.every(b=>b.state!=='up');
function quotaReset(){ quota.n=0; quota.of=QUOTA[zi]; quotaTold=false; }
function quotaHit(){ if(++quota.n!==quota.of) return; quota.up++; pts+=1000; if(!sim) later(1.2,()=>{ if(state==='play'||state==='clear') say(`Ambulance quota filled: ${quota.of} of ${quota.of}. +1,000 points.${allDown()?'':' Now flatten the rest.'}`,'Nobody asked what the quota was for.',7); }); }
// the area is flat and the quota is not filled: more ambulances come, for the ones who came before
function areaDone(){ if(!allDown()||shots.length||pend.length) return false; if(!quotaLeft()) return true; if(!quotaTold){ quotaTold=true; ambNext=Math.min(ambNext,T+3); say(`Everything is flat, but the ambulance quota is not filled: ${quota.n} of ${quota.of}. You cannot move on.`,'More ambulances will come. They always come.',9); } return false; }
