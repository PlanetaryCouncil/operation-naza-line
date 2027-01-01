// ---------- day and night. There is no day counter: the light says it ----------
// One day is DAY seconds of play. The first SUNUP of it is light. At night some people sleep outside, because they think it is safer.
// They come back at dawn. If the house is gone by then, they walk to the next area with everybody else.
const SUNUP=1-CONF.game.night_share_of_day, MORNING=.2, NIGHTOUT=CONF.game.sleep_outside_at_night; let night=false, nightTold=0, darkTold=false;
const dayU=()=>(playT/DAY+MORNING)%1, darkNow=()=>dayU()>=SUNUP;
// h: how high the sun or the moon is (0 to 1), l: how much daylight there is, q: how far along its way
function skyNow(){ const u=dayU(), d=u<SUNUP, q=d?u/SUNUP:(u-SUNUP)/(1-SUNUP), h=Math.sin(Math.PI*q); return {d,q,h,l:d?ss(0,.3,h):0}; }
const nightPlace=()=>zone.coast?'by the sea':'in the fields';
const awayN=b=>(b.away||[]).filter(p=>p.alive).length;
function nightfall(){ if(zone.camp) return; const busy=new Set(crowd.map(c=>c.p)); let n=0; for(const b of builds){ if(b.state!=='up'||alight(b)||b.ward||b.tent) continue; /* nobody carries a patient to the sea */ const go=b.res.filter(p=>p.alive&&!p.trap&&!p.press&&!busy.has(p)&&rnd()<NIGHTOUT); if(!go.length) continue; const S=new Set(go); b.res=b.res.filter(p=>!S.has(p)); b.away=(b.away||[]).concat(go); n+=go.length; }
  if(n&&!nightTold++) say(`Night. Reduced visibility cuts outrage by ${Math.round(100-CONF.outrage.at_night*100)}%. Press N to see in the dark.`,`${n} people are sleeping ${nightPlace()}. They think it is safer there.`,7); }
function homecoming(){ let n=0; for(const b of builds){ if(!b.away||!b.away.length) continue; const L=b.away; b.away=[]; if(b.state==='up'){ b.res.push(...L); continue; } for(const p of L){ p.runs=(p.runs||0)+1; walkOn({p},b.x+rr(-2,2),b.lane); n++; } } return n; }
function updateDay(){ const k=darkNow(); if(k===night) return; night=k; if(k){ const c=WEAP.findIndex(w=>w.dark); if(c>=0&&WEAP[c].zone<=lvl()&&!darkTold&&!phone_){ darkTold=true; later(8,()=>{ if(night&&state==='play') say(...CONF.night_says.carpet,7); }); } nightfall(); if(zone.camp&&!nvTold) say('Night. Press N to see in the dark.','',6); } else { const n=homecoming(); if(n) say(`Good morning. ${num(n,'person').replace('persons','people')} came home, and there was no home.`,whereTo(),7); } }
// the light of the area, moved along the sky
const LIT=ZONES.map(()=>null), DUSK=new T3.Color(0xff7f35), MOON=new T3.Color(0x9ab8f5), NSKY=new T3.Color(0x5673b0), NGND=new T3.Color(0x2b2d3a); let dayLight=1;
function skyLight(){ const s=skyNow(), a=Math.PI*s.q; dayLight=s.l; if(s.d){ sun.position.set(-Math.cos(a)*115,20+88*s.h,64).multiplyScalar(1.6); sun.color.lerp(DUSK,1-ss(.12,.62,s.h)); sun.intensity*=ss(0,.3,s.h); } else { sun.position.set(-Math.cos(a)*62,92,46).multiplyScalar(1.6); sun.color.copy(MOON); sun.intensity=1.25*ss(0,.3,s.h); }
  sun.position.x+=camX; sky.color.lerp(NSKY,1-s.l); sky.groundColor.lerp(NGND,1-s.l); sky.intensity*=lerp(.62,1,s.l); scene.environmentIntensity=lerp(.24,.5,s.l); }

// ---------- a life bar: over every building that still stands ----------
// hurt: what the locked shot will take away. That part blinks
// a house on fire has one hit left, whatever it was before: its bar burns, too
function lifeBar(x,y,w,n,v,c,hurt=0){ g.fillStyle='rgba(6,5,5,.82)'; g.fillRect(x-w/2-2,y-2,w+4,9); for(let i=0;i<n;i++){ const q=clamp(v-i,0,1), a=x-w/2+i*w/n, l=w/n-(n>1?1.5:0); g.fillStyle='rgba(243,239,233,.2)'; g.fillRect(a,y,l,5); if(q){ g.fillStyle=hurt&&i>=v-hurt?(CALM||Math.sin(performance.now()*.011)>0?'#ff3b30':'#5a1a16'):c; g.fillRect(a,y,l*q,5); } } }
const barCol=b=>alight(b)?'#ff8a2a':b.hp>=b.hp0?'#f3efe9':b.hp<=1?'#ff3b30':'#f2b90f';

// ---------- the ambulance quota: every area has one, and you cannot move on before it is filled ----------
const QUOTA=ZONES.map(z=>z.quota); let quotaTold=false;
const quotaLeft=()=>Math.max(0,quota.of-quota.n), allDown=()=>builds.every(b=>b.state!=='up');
function quotaReset(){ quota.n=0; quota.of=QUOTA[zi]; quota.aimed=0; areaPeak=0; flat_=false; quotaTold=false; }
function quotaHit(wait=1.2){ if(++quota.n!==quota.of) return; quota.up++; if(!quota.aimed) done('clean'); pts+=POINTS.quota_filled; if(!sim) later(wait,()=>{ if(state==='play'||state==='clear') say(`Ambulance quota filled: ${quota.of} of ${quota.of}. +${POINTS.quota_filled.toLocaleString('en-US')} points.${allDown()?'':' Now flatten the rest.'}`,'Nobody asked what the quota was for.',7); }); }
// the area is flat and the quota is not filled: more ambulances come, for the ones who came before
function areaDone(){ if(!allDown()||shots.length||pend.length) return false; if(!quotaLeft()) return true; if(!quotaTold){ quotaTold=true; ambNext=Math.min(ambNext,T+3); say(`Everything is flat, but the ambulance quota is not filled: ${quota.n} of ${quota.of}. You cannot move on.`,'More ambulances will come. They always come.',9); } return false; }
