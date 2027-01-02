// ---------- the bullseye: the second click at the right moment does more damage ----------
// Numbers: "bullseye" in rules.json. Inside the FIRE mark on a locked building a red disc grows and shrinks. Whoever fires while it is a bright dot in the centre does so many times the damage to that building.
// Any other moment is a normal shot. The yellow ring and the ×2 show only where they would change something. Never on an ambulance, never on people in the open.
const EYE=CONF.bullseye; let eyePlan=null, eyeLeft=0, eyeFx=null;
const eyeMore=(w,part)=>(EYE.times-1)*(w.dmg+partDmg(part)); // what comes on top
const eyeWeapon=w=>!w.len&&!['robot','demo'].includes(w.id);
// what the same shot would do on the red. Called just before the normal plan of the same frame, because both write _dm and _need on the buildings
function eyeLook(a){ eyePlan=null; if(!a||a!==pendingLock||!a.b||a.ambulance||a.thing||!eyeWeapon(WEAP[wi])) return; const n=planAt(a); if(!n||n.one!==a.b||a.b._dm>=a.b.hp) return; eyePlan=planAt(a,true); eyeLeft=a.b._need-1; }
// where the pulse is now. off: seconds away from the exact moment, far: 1 wide, 0 a dot in the centre
function eyeAt(a,now=performance.now()){ const x=((now-a.t0)/1000%EYE.every+EYE.every)%EYE.every, off=x-EYE.every/2; return {off,on:Math.abs(off)<=EYE.window/2,far:.5+.5*Math.cos(x/EYE.every*Math.PI*2)}; }
const eyeHit=(a,now)=>!!eyePlan&&a===pendingLock&&eyeAt(a,now).on;
function eyeDone(a,x,y){ eyeFx={x,y,t:performance.now()}; sfx.eye(); floatT(`Bullseye. ${EYE.times}× damage`,a.b.x,a.b.h,a.b.z); }
// The FIRE mark itself is the target: the red inside it grows and shrinks, always. In the centre it lights up, and that is the moment. With less movement asked for it only lights up
function drawEye(x,y,over){
  const a=pendingLock; if(!a||!a.b||a.ambulance||a.thing||!eyeWeapon(WEAP[wi])) return false; const e=eyeAt(a), on=e.on&&!!eyePlan, R=over?25:22, C=(r,f,l,w)=>{ g.beginPath(); g.arc(x,y,r,0,7); if(f){ g.fillStyle=f; g.fill(); } if(l){ g.strokeStyle=l; g.lineWidth=w; g.stroke(); } };
  C(R,'rgba(20,12,12,.92)'); C(R*(CALM?(on?.5:.9):.36+.58*e.far),over?'#ff2418':on?'#ff3a26':'#b81d12'); if(on) C(R*(CALM?.5:.36+.58*e.far)+2.5,null,'#ffe14a',2.5); C(R,null,on?'#ffe14a':over?'#fff':'#ffac92',on?4:2); txt(on?'×'+EYE.times:'FIRE',x,y+(on?5:4),on?14:11,'#fff','center','700'); return true;
}
function drawEyeFx(){ if(!eyeFx) return; const u=(performance.now()-eyeFx.t)/420; if(u>=1){ eyeFx=null; return; } g.save(); g.globalAlpha=1-u; g.strokeStyle='#ffe14a'; g.lineWidth=7*(1-u)+1; for(const k of CALM?[24]:[22+u*50,22+u*84]){ g.beginPath(); g.arc(eyeFx.x,eyeFx.y,k,0,7); g.stroke(); } g.restore(); }

// ---------- the rampage: buildings that come down one after the other, without a pause ----------
// Numbers: "rampage" and points.rampage in rules.json. Each building that falls makes it one longer and starts the clock again, a hit keeps it going.
// It counts buildings, never people, and an ambulance or a wedding is no part of it. It pays only points, and points buy nothing. That is the trap: whoever hurries for them pays with outrage.
const RAMP=CONF.rampage; let rampN=0, rampT=-99, rampBest=0, rampDead=0, rampPts=0, rampAt=null;
const rampOn=()=>rampN>1&&T<=rampT;
function rampReset(all){ rampN=0; rampT=-99; rampAt=null; if(all) rampBest=0; }
function ramp(b){ // a building falls
  if(state!=='play'||phone_) return; if(T>rampT) rampEnd(); if(!rampN){ rampDead=ledger.length; rampPts=0; }
  rampN++; rampT=T+RAMP.lasts; rampAt={x:b.x,z:b.z,t:T}; if(rampN<2) return;
  const n=POINTS.rampage*Math.min(rampN,RAMP.most); pts+=n; rampPts+=n; sfx.step(Math.min(rampN,RAMP.most)); if(rampN>=RAMP_GOAL) done('rampage');
}
const RAMP_GOAL=CONF.accomplishments.find(r=>r.id==='rampage').times;
function rampHit(){ if(T<=rampT&&rampN) rampT=T+RAMP.lasts; }
// it is over: said only when it was longer than every one before
function rampEnd(){ const n=rampN; rampN=0; if(n<3||n<=rampBest) return; rampBest=n; const [a,b]=CONF.rampage_says.over; const fill_=s=>s.replace('{n}',n).replace('{points}',rampPts.toLocaleString('en-US')).replace('{dead}',num(ledger.length-rampDead,'person').replace('persons','people')); if(state==='play') say(fill_(a),fill_(b),7); }
const rampTick=()=>{ if(rampN&&T>rampT) rampEnd(); };
// over the building that fell last: how many in a row, and the time that is left
function drawRamp(){
  if(state!=='play'||!rampOn()||!rampAt) return; const q=proj(rampAt.x,9,rampAt.z); if(!q[2]) return;
  const n=Math.min(rampN,RAMP.most), a=T-rampAt.t, z=Math.min(70,26+n*5)*(CALM?1:1+.35*Math.max(0,1-a*4)), w=Math.max(96,z*1.5), h=z+24;
  let x=clamp(q[0]-w/2,12,W-w-(W>760?210:12)), y=clearOf(x,Math.max(q[1]-112-h,W<1331?208:150),w,h); if(y+h>H-150) return;
  if(open_>=0){ const r=$('tray').getBoundingClientRect(); if(x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top) return; } if(hitsCap(x,y,w,h)) y=capBox.bottom+6; if(tvBox&&x+w>tvBox.left&&y<tvBox.bottom+6) x=tvBox.left-w-8;
  labs.push({x,y,w,h,al:'center',s:'×'+rampN}); const c=n>6?'#ff3b30':n>3?'#ff8a2a':'#f2b90f';
  g.save(); g.shadowColor='rgba(0,0,0,.9)'; g.shadowBlur=10; txt('×'+rampN,x+w/2,y+z*.86,z,c,'center','800'); txt(`+${(POINTS.rampage*n).toLocaleString('en-US')} points`,x+w/2,y+z+9,12,'#fff','center','700'); g.restore();
  g.fillStyle='rgba(6,5,5,.75)'; g.fillRect(x+w/2-46,y+h-8,92,6); g.fillStyle=c; g.fillRect(x+w/2-45,y+h-7,90*clamp((rampT-T)/RAMP.lasts,0,1),4);
}
