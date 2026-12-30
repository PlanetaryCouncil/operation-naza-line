// ---------- the airdrop: a crate under a parachute. It looks like aid, and it is weapons ----------
// Numbers: "airdrop" in rules.json, texts: "airdrop_says". It lands on open ground and waits there until it is opened: a click, or P.
// Mostly a little, now and then two of everything. Never nothing. What is in it is decided when it is opened. The big one comes at the latest after so many small ones.
// Not with unlimited money, where a crate would give nothing. It cannot be bombed: the player should not have to look out for it.
const DROP=CONF.airdrop; let drop=null, dropT=Infinity, dropSmall=0, dropTold=false, dropHot=false;
const mkDropBox=()=>body(B=>{ B.box(2,0,.95,0,2.7,1.9,2.7,[.27,.31,.2]); for(const s of [-1,1]){ B.box(2,s*.8,.97,0,.22,2,2.8,[.12,.13,.1]); B.box(2,0,.97,s*.8,2.8,2,.22,[.12,.13,.1]); } B.box(2,0,.08,0,3,.16,3,[.5,.38,.22]); B.box(2,0,1.93,0,1.1,.06,1.1,[.95,.72,.1]); });
const mkChute=()=>body(B=>{ B.ball(2,0,9.6,0,4.8,[1.05,1,.92],.52); for(const a of [-1,1]) for(const b of [-1,1]) B.box(2,a*1.75,5.3,b*1.75,.06,7.6,.06,[.85,.85,.8],b*.3,0,-a*.3); });
const mkCloth=()=>body(B=>{ B.ball(2,0,.05,0,3.4,[.95,.91,.83],.11); B.ball(2,2.1,.1,.9,1.7,[.88,.84,.76],.16); B.ball(2,-1.7,.1,-1.1,1.5,[.9,.86,.78],.2); });
const dropRoom=()=>WEAP.some((w,i)=>!w.hide&&w.zone<=lvl()&&shelf(i)>0), dropDown=()=>!!drop&&T>=drop.t0+DROP.falls;
function dropGone(){ if(drop) for(const m of [drop.m,drop.c,drop.l]) if(m) m.visible=false; drop=null; dropHot=false; }
function dropReset(all){ dropGone(); dropT=T+DROP.first_after; if(all){ dropSmall=0; dropTold=false; } }
// open ground, away from houses, things, the road of the trucks and the donkeys, and if possible not hidden behind a house
function dropSpot(){
  const up=builds.filter(b=>b.state==='up'), d=V(Math.sin(.5)*Math.cos(.68),Math.sin(.68),Math.cos(.5)*Math.cos(.68)), r=new T3.Ray(); let best=null, q=-1;
  for(let i=0;i<60&&q<3;i++){ const x=rr(-HX+4,HX-4), z=rr(-HZ+3,HZ-9);
    if(builds.some(b=>Math.abs(x-b.x)<b.w/2+2&&Math.abs(z-b.z)<b.d/2+2)||things.some(p=>Math.hypot(p.x-x,p.z-z)<(p.r||1)+2.4)||wed&&Math.hypot(wed.x-x,wed.z-z)<8) continue;
    let n=0; for(const h of [.6,1.6,3]){ r.set(V(x,h,z),d); if(!up.some(b=>r.intersectBox(b.box,_v))) n++; } if(n>q){ q=n; best=[x,z]; } }
  return best;
}
function updateDrop(){
  if(!drop){ if(T<=dropT||!isOpen('airdrops')||mode.rich||phone_||allDown()) return; const s=dropSpot(); if(!s){ dropT=T+10; return; }
    drop={x:s[0],z:s[1],t0:T,open:0,m:sim?null:take('dropBox',mkDropBox),c:sim?null:take('dropChute',mkChute),l:null}; if(!sim){ sfx.jet(); dropFx(); } return; }
  if(!drop.down&&dropDown()){ drop.down=1; if(!sim){ puffs(drop.x,.6,drop.z,0,1,0,2,1,5,DUST,.4); sfx.pop(); } if(!dropTold){ dropTold=true; say(...CONF.airdrop_says.first,7); } }
  if(drop.open&&T>=drop.open) dropGive();
}
// what a small one can hold: what is open and fits
function dropSmallOnes(){ const L=[]; for(const id in DROP.small){ const i=WEAP.findIndex(w=>w.id===id); if(WEAP[i].zone<=lvl()&&shelf(i)>0) L.push({[id]:Math.min(DROP.small[id],shelf(i))}); } if(L.length) return L; const i=WEAP.findIndex((w,i)=>!w.hide&&w.zone<=lvl()&&shelf(i)>0); return i<0?[]:[{[WEAP[i].id]:1}]; }
function dropGive(){
  const big=rnd()<DROP.jackpot||dropSmall>=DROP.jackpot_after, L=dropSmallOnes(), g_=big?Object.fromEntries(WEAP.filter(w=>!w.hide&&w.zone<=lvl()).map(w=>[w.id,DROP.jackpot_of_each])):L.length?pick(L):{}, {x,z}=drop;
  dropSmall=big?0:dropSmall+1; deliver(g_); drop.got=g_; dropGone(); dropT=T+DROP.every;
  if(big){ sfx.win(); say(...CONF.airdrop_says.jackpot.map(s=>s.replace('{n}',DROP.jackpot_of_each)),7); } else sfx.ok();
  if(!sim){ floatT(big?`Jackpot. +${DROP.jackpot_of_each} of every weapon`:crateText(g_),x,3,z); for(let i=0;i<(big?70:16);i++){ const a=rnd()*6.283,s=rr(2,big?13:6); puffs(x,1.6,z,Math.cos(a)*s,rr(3,big?17:8),Math.sin(a)*s,rr(.5,1.3),.5,.2,big?[1.6,1.15,.3]:[1,.9,.6],.9,{add:1,g:9}); } }
}
function openDrop(){
  if(state!=='play') return false; if(!drop){ nope('No airdrop now','The next one comes by itself.'); return false; } if(drop.open) return false;
  if(!dropDown()){ nope('Still in the air','It can be opened when it is down.'); return false; }
  if(!dropRoom()){ nope('No room','Every weapon you have is full. Fire something first.'); return false; }
  pendingLock=null; drop.open=T+DROP.opens_in; sfx.ok(); return true;
}
const dropPoint=()=>drop&&proj(drop.x,1.2,drop.z);
function overDrop(x,y){ if(!drop||state!=='play'||x<-900) return false; const q=dropPoint(), e=proj(drop.x+1.6,1.2,drop.z); return dropDown()&&!drop.open&&q[2]&&Math.hypot(q[0]-x,q[1]-y)<Math.max(20,Math.abs(e[0]-q[0])*1.3); }
// only the picture
function dropFx(){
  if(!drop||!drop.m) return; const u=clamp((T-drop.t0)/DROP.falls,0,1), y=58*(1-u), s=CALM?0:Math.sin(T*1.3)*(1-u);
  drop.m.position.set(drop.x+s*1.5,y,drop.z); drop.m.rotation.set(0,.4,drop.open&&!CALM?Math.sin(T*40)*.05:s*.12);
  if(u<1){ drop.c.position.copy(drop.m.position); drop.c.rotation.copy(drop.m.rotation); } else if(drop.c){ drop.c.visible=false; drop.c=null; drop.l=take('dropCloth',mkCloth); drop.l.position.set(drop.x+(drop.x>0?-3.6:3.6),0,drop.z+.6); drop.m.rotation.set(0,.4,0); }
}
// the names of the weapons run past while it opens, like the wheels of a slot machine, slower and slower
function drawDrop(){
  if(!drop||state!=='play') return; const q=proj(drop.x,dropDown()?2.6:58*(1-clamp((T-drop.t0)/DROP.falls,0,1))+2.6,drop.z); if(!q[2]) return;
  if(drop.open){ const L=WEAP.filter(w=>!w.hide&&w.zone<=lvl()), u=clamp(1-(drop.open-T)/DROP.opens_in,0,1), i=CALM?-1:Math.floor(14*(1-(1-u)**2)); label([[i<0?'…':L[i%L.length].short||L[i%L.length].name,1,'#ffda79']],q[0],q[1]-46,'center'); return; }
  if(!dropDown()){ label([['Airdrop',0,'#ffda79']],q[0],q[1]-20,'center'); return; }
  label([[dropHot?'Open the crate':'Airdrop',0,'#ffda79']],q[0],q[1]-46,'center'); g.fillStyle=dropHot?'#fff':'#ffda79'; g.beginPath(); g.moveTo(q[0]-7,q[1]-12); g.lineTo(q[0]+7,q[1]-12); g.lineTo(q[0],q[1]-2); g.fill();
}
