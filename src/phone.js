// ---------- a phone: the bombs fall by themselves, and you only send the excuses ----------
// The game needs a large screen, so a phone gets one part of it, the part that matters to the author: war goes on by itself, somebody only has to explain it.
// Numbers: "phone" in rules.json, texts: "phone_says". Everything else is hidden (body.phone in shell.html). The same rules count: outrage, support and propaganda, lives, five areas, the quota.
const PHONE=CONF.phone, isPhone=()=>innerWidth<=600||innerHeight<=430&&innerWidth<=960||matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<=500;
let phone_=false, phoneAsked=false, autoT=0; // phoneAsked: tests and Game.start(...,{phone:true}) play it without a phone
function phoneSet(v){ phone_=v; document.body.classList.toggle('phone',v); if(v){ autoT=T+PHONE.first_strike_after; } }
const phoneLook=()=>{ if(!sim&&state==='intro') document.body.classList.toggle('phone',isPhone()); };
addEventListener('resize',phoneLook);
// The machine: next house in the line, any weapon that is open, no money, no waiting for the outrage. The donkey is safe with it. When all is flat it fills the quota.
function autoFire(){
  if(!phone_||state!=='play') return; if(lineCan()) moveLine(); if(T<autoT) return;
  const old=wi, shot=(i,pt,a)=>{ if(ericNear(pt,WEAP[i])||donkeyFalls(i,pt)) return false; wi=i; ammo[i]=Math.max(1,ammo[i]|0); loadT[i]=-99; const ok=fire(pt,a); wi=old; return ok; };
  const L=builds.filter(b=>b.state==='up').sort((a,b)=>(a.x-a.w/2)-(b.x-b.w/2)), guns=WEAP.map((w,i)=>i).filter(i=>!WEAP[i].hide&&WEAP[i].zone<=lvl()&&!['robot','bunker','thermo'].includes(WEAP[i].id));
  autoT=T+PHONE.seconds_between_strikes*(L.length?1:.4);
  if(!L.length){ if(amb&&quotaLeft()&&Math.abs(amb.x)<HX) shot(0,V(amb.x,1,amb.z),amb); return; }
  if(amb&&quotaLeft()&&Math.abs(amb.x)<HX&&rnd()<PHONE.hits_an_ambulance&&shot(0,V(amb.x,1,amb.z),amb)) return;
  for(const b of L.slice(0,4)) if(shot(rnd()<.6?0:pick(guns),V(b.x,b.h,b.z+b.d*.45))) return; // from the top: straight down
  autoT=T+1;
}
const donkeyFalls=(i,pt)=>{ const old=wi, b=builds.find(b=>b.state==='up'&&Math.abs(pt.x-b.x)<b.w/2+.6&&Math.abs(pt.z-b.z)<b.d/2+.6); wi=i; const p=b?planAt({b,pt}):null; wi=old; return !!p&&p.donkey; };

// The list covers a part of the picture, so the area moves into the part that is left: up, or to the left when the phone is held sideways
function phoneShift(r,a){ if(!phone_) return [0,0]; const h=2*r*Math.tan(cam.fov*Math.PI/360), s=Math.sin(a), c=Math.cos(a), k=W>H?h*cam.aspect*.24:0, d=W>H?0:h*.045/Math.max(.4,Math.sin(camP)); return [c*k+s*d,-s*k+c*d]; }

// ---------- the list of excuses ----------
let phoneK='';
function uiPhone(){
  const e=$('phone'); if(!phone_||state!=='play'){ if(e.style.display!=='none') e.style.display='none'; return; } if(e.style.display!=='grid') e.style.display='grid';
  const C=CATS[0], L=C.L.map((c,i)=>i).filter(i=>C.L[i].z<=lvl()).sort((a,b)=>(C.L[b]===regrets)-(C.L[a]===regrets)), k=L.join();
  if(k!==phoneK){ phoneK=k; e.innerHTML=L.map(i=>`<button data-i="${i}"><s></s><b></b><em></em></button>`).join(''); e.scrollTop=0; for(const b of e.children) b.onclick=()=>play(0,+b.dataset.i); }
  for(const b of e.children){ const c=C.L[+b.dataset.i], used=spent(c), st=used?'used':cardStatus(C,c), wait=used?0:cardWait(C,c), k=[c.n,st,wait,Math.round(worth(c))].join('|');
    if(b._k!==k){ b._k=k; b.className=st; b.children[1].textContent=c===regrets?`${bare(c.n)} (${usesLeft(c)})`:bare(c.n); b.children[2].textContent=used?'said':wait?wait+'s':`−${Math.round(c===regrets?c.k:worth(c))}%`; }
    b.children[0].style.width=!used&&['running','reload'].includes(st)?100*clamp(1-leftNow(C,c)/Math.max(c.run?c.run.dur:0,c.once?0:c.rt||c.cd||C.gap||0,1),0,1)+'%':'0'; }
}
