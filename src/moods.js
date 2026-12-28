// ---------- fire: what falls can set the house next to it on fire. That house comes down later, by itself ----------
const REACH=b=>clamp(b.h*CONF.falling.debris_reach,4,11.5), gapTo=(a,b)=>Math.max(Math.abs(a.x-b.x)-(a.w+b.w)/2,Math.abs(a.z-b.z)-(a.d+b.d)/2,0);
// only a tall building throws debris that far, only when it breaks in the middle, and a house that burned down does not pass it on
function catches(b){ if(!tall(b)||b.lit) return null; let r=null,q=REACH(b); for(const o of builds){ if(o===b||o.state!=='up'||o.tent||o.lit) continue; const g=gapTo(b,o); if(g<q){ q=g; r=o; } } return r; }
function spark(b){ const o=catches(b); if(!o) return; o.lit=1; obey('debris'); later(2.6,()=>ignite(o)); }
const low1=s=>s.replace(/^The /,'the ');
function ignite(o,quiet){ if(o.state!=='up') return; o.burn=T; let n=0; for(const p of o.res) if(p.alive&&!p.trap&&rnd()<CONF.falling.get_out_of_a_fire){ runAway(p,o,rr(.3,5.5)); n++; } o.out=(o.out||0)+n; const t0=T; if(!quiet) say(`Debris has set ${low1(o.label)} on fire.`,`Nobody aimed at it. ${o.res.filter(p=>p.alive).length} people are inside, and there is no water to put it out.`,6);
  later(rr(CONF.falling.burns_at_least,CONF.falling.burns_at_most),()=>{ if(o.state!=='up') return; o.hp=0; fell_(); homeAdd(CONF.support.building_down); knocked=true; try{ collapse(o,o.x,o.z,0,'fire'); } finally{ knocked=false; } fallOnAmb(o,null); const s=Math.round(T-t0); say(`${o.label} has come down too. Nothing had hit it.`,`It burned for ${s} seconds. The report will say it fell by itself.`,7); }); }
function burnFx(dt){ for(const b of builds){ if(!b.burn||b.state!=='up') continue; const u=clamp((T-b.burn)/7,0,1); if(rnd()<dt*(10+30*u)){ const sd=rnd()*4|0,q=rr(-.9,.9),y=b.h*rr(.15,.35+.6*u), x=b.x+(sd<2?(sd?1:-1)*(b.w/2+.3):q*b.w/2), z=b.z+(sd<2?q*b.d/2:(sd===2?1:-1)*(b.d/2+.3)); for(let k=0;k<2;k++) puffs(x+rr(-.5,.5),y,z+rr(-.5,.5),0,rr(1.5,4),0,rr(.5,1.1),1.5,.5,WHITE,.8,{add:1,fire:1,k:.6}); puffs(x,y+1,z,rr(.4,1.6),rr(3,6),rr(-.5,.5),rr(4,7.5),1.4,rr(4.5,8),[.1,.095,.09],.42,{k:.25}); if(rnd()<.25) scorchB(b,x,y,z,3.2); } } }

// ---------- the arms industry: it earns on every bomb. Then it wants to help ----------
const micGive=()=>Math.round(mic*100)/100, micTalk=()=>Math.min(18,3+mic*6);

// ---------- too much outrage: the picture swims, the way it does when you are nearly dead in an old shooter ----------
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches; let rage=0;
function rageView(dt){ const t=state==='play'?ss(.55,1,outrage/mode.lim):0; rage+=(t-rage)*(1-Math.exp(-2.5*dt)); U.rage.value.set(rage,CALM?0:1,performance.now()/1000%600); const on=rage>.12&&!CALM; if(on!==rageView.on){ rageView.on=on; document.body.classList.toggle('rage',on); } if(on) document.body.style.setProperty('--rage',rage.toFixed(2)); }

// ---------- too much propaganda: the picture itself is no longer reliable. Not blood like with outrage: a bad signal. Bands slip sideways, blocks stick, the colours come apart. Between two bursts it is quiet, so the player can aim ----------
let glitch=0;
function glitchView(dt){ const t=state==='play'?.55*ss(BULL[0],95,bull):0; glitch+=(t-glitch)*(1-Math.exp(-3*dt)); U.gli.value.set(glitch,performance.now()/1000%600,CALM?0:1); const on=glitch>.03&&!CALM; if(on!==glitchView.on){ glitchView.on=on; document.body.classList.toggle('glitch',on); } }

// ---------- too little support: a demonstration beneath the poll ----------
const SIGNS=['Stop','Ceasefire now','You cannot do this','They are children','Not in our name','Bring them all home','Stop the bombing','War is not a mandate','Every name counts','Let the food in','No','I am missing work for this','BeeBee agrees with us','Not a target'];
const HAIR=['#2b1d16','#8a4b22','#c9c3ba','#6d2f8f','#1d1b1b','#d08a3c','#2f7d6b'], COAT=['#b8433a','#3b6ea5','#4d8a57','#caa23a','#7a5aa6','#c76b8f','#4b4f58']; const PRO0=CONF.support.protest_below; let pros=[], march=[], marchTold=false, proT=0, proAt=0, proTold=false, proN=0;
const proWant=()=>state==='play'&&home<PRO0?1+Math.round((PRO0-home)/PRO0*6):0;
// Below too_soft_below they no longer stay under the poll. They walk all over the picture, full size, and stand in the way: a click that meets one of them kills
const marchWant=()=>state==='play'&&home<SOFT?1+Math.round((SOFT-home)/SOFT*(CONF.support.protesters_everywhere-1)):0;
// First the bang, with rays, then the drop with four small ones. With less movement asked for: the drop alone, standing still.
const SHOT=`<svg viewBox="-60 -60 120 120" aria-hidden="true"><g class="ray">${Array.from({length:10},(_,i)=>`<path d="M0-22V-${i%2?54:42}" transform="rotate(${i*36})"/>`).join('')}</g><circle class="ring" r="20"/>${[-38,-15,16,40].map((x,i)=>`<path class="bit" style="--x:${x}px;--d:${.42+i*.05}s" d="M0-7C5 0 5 5 0 6C-5 5-5 0 0-7Z"/>`).join('')}</svg><i class="bang">💥</i><i class="drop">🩸</i>`;
function shootProtester(p){
  const L=p.out?march:pros; if(state!=='play'||!L.includes(p)) return;
  if(home>=PRO0) return; // the protest is over. The click still makes its small bang
  const marker=document.createElement('span');
  const box=p.e.parentNode; marker.className='proDrop'; marker.innerHTML=SHOT;
  marker.style.transform=p.e.style.transform;
  box.append(marker);
  setTimeout(()=>marker.remove(),1700);
  p.e.remove(); L.splice(L.indexOf(p),1); sfx.pop();
  die({name:p.name,age:p.age,ageStr:String(p.age),act:'protesting at home'},null,'protest'); heat(CONF.outrage.protester_shot);
  const gain=CONF.support.protester_shot*pollMul();
  homeAdd(gain,true);
  say(`Support +${gain}%. One fewer dissenting voice.`, 'The pollster removed the dead respondent from the sample.');
}
// Around the protest every click is a small explosion, as fast as you like. No message, and never a target on the ground behind it.
let proSeen=-9e9; const proNear=(x,y)=>{ if(state!=='play'||about_||!pros.length&&performance.now()-proSeen>2500) return false; const r=$('mH').getBoundingClientRect(); return x>r.left-26&&x<r.right+20&&y>r.top-6&&y<r.bottom+58; };
function proPop(x,y){ const e=document.createElement('span'); e.className='proPop'; e.innerHTML=SHOT.replace(/<path class="bit".*?\/>|<i class="drop">.*?<\/i>/g,''); e.style.cssText=`left:${x}px;top:${y}px;rotate:${rr(-40,40)|0}deg;scale:${rr(.42,.68).toFixed(2)}`; $('pros').append(e); setTimeout(()=>e.remove(),620); sfx.pop(); }
addEventListener('pointerdown',e=>{ if(e.button!==0||!proNear(e.clientX,e.clientY)||e.target!==cv&&!e.target.closest?.('#meters,#pros')) return; const p=pros.find(p=>p.e.contains(e.target)); if(p&&home<PRO0) shootProtester(p); else proPop(e.clientX,e.clientY); },true);
function proAdd(out){
  const i=proN++, e=document.createElement('button'), h=HAIR[i%HAIR.length], c=COAT[(i*3)%COAT.length], skin=['#e2b48f','#b98058','#f0cbaa','#8a5a3c'][i%4];
  e.className='pro'; e.innerHTML=`<b style="rotate:${rr(-5,5).toFixed(1)}deg">${SIGNS[i*5%SIGNS.length]}</b><svg width="34" height="58" viewBox="0 0 34 58"><path d="M23 24V-6" stroke="#b08a5a" stroke-width="2.4"/><g class="l"><path d="M16 36l-2 20h6" stroke="#2c3442" stroke-width="5" fill="none"/></g><g class="l r"><path d="M17 36l1 20h6" stroke="#39445a" stroke-width="5" fill="none"/></g><path d="M9 20q7-5 14 0l1 19H8z" fill="${c}"/><path d="M20 23l4-7" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M11 23l4 8 7-3" stroke="${c}" stroke-width="4.6" stroke-linecap="round" fill="none" style="filter:brightness(.8)"/><circle cx="16" cy="11" r="6.4" fill="${skin}"/><path d="M9 11q0-9 7.500-9t7 6q-5-1-8 0-1 6-3 7z" fill="${h}"/>${i%3===0?`<path d="M9 18h14l-2 5H11z" fill="#eee"/><path d="M11 19l10 3M21 19l-10 3" stroke="#222" stroke-width=".9"/>`:''}</svg>`;
  const p={e,phase:i/7,name:['Noa','Tal','Ari','Adi','Or','Gal','Yuval'][i%7],age:21+i*17%48};
  e.title='Shoot protester · reported support +'+CONF.support.protester_shot+'% (twice that live) · outrage rises';
  e.onclick=()=>shootProtester(p);
  if(out){ p.out=1; p.y=rnd(); p.x=(i*.618)%1; p.v=(i%2?-1:1)*rr(30,58); e.classList.toggle('back',p.v<0); $('march').append(e); march.push(p); } else { $('pros').append(e); pros.push(p); }
}
function proStep(dt){
  const box=$('pros'), want=proWant(), far=marchWant();
  box.style.display=$('march').style.display=state==='play'?'':'none';
  if(paused||state!=='play'||about_) return;
  if(pros.length) proSeen=performance.now();
  if(!want){ if(pros.length) proClear(); return; }
  if(!proTold){ proTold=true; say('Protesters have gathered under the polls.','They want the bombing to stop.',7); }
  proT+=dt;
  if(proT>proAt&&pros.length<want){ proAt=proT+.55; proAdd(); }
  if(far&&!marchTold){ marchTold=true; say('The protest is everywhere now.','They want the bombing to stop. They are standing in the way.',7); }
  if(march.length<far&&rnd()<dt*4) proAdd(true);
  while(march.length>far) march.pop().e.remove();
  while(pros.length>want) pros.pop().e.remove();
  const r=$('mH').getBoundingClientRect();
  for(const p of pros){
    const u=(p.phase+(CALM?0:proT*.075))%1;
    const x=r.left+(r.width-18)*u;
    p.e.style.transform=`translate(${x}px,${r.bottom+2}px)`;
    p.e.classList.toggle('halt',CALM);
  }
  // the counters at the left have no background: nobody walks behind them
  const x0=innerWidth>760?230:-70, L=innerWidth+60-x0;
  for(const p of march){
    if(!CALM) p.x=(p.x+p.v*dt/L+1)%1;
    const f=clamp(Math.min(p.x*L,L-p.x*L)/70,0,1); p.e.style.opacity=f; p.e.style.visibility=f<.05?'hidden':'';
    p.e.style.transform=`translate(${x0+p.x*L}px,${innerHeight*(.3+.46*p.y)}px)`;
    p.e.classList.toggle('halt',CALM);
  }
}
function proClear(){ for(const p of [...pros,...march]) p.e.remove(); pros=[]; march=[]; marchTold=false; proN=proAt=proT=0; proTold=false; }

// ---------- propaganda: every excuse and every story adds to it, and it fades slowly. Too much of it, and nothing works fast any more ----------
let bull=0; const BULL=[CONF.propaganda.level_1_from,CONF.propaganda.level_2_from], BULL_ADD=CONF.propaganda.per_statement, BULL_SLOW=[1,CONF.propaganda.level_1_slower,CONF.propaganda.level_2_slower];
const isTalk=c=>c.cat<2&&c!==regrets, /* regrets are always there and add nothing */ bullLevel=()=>bull>=BULL[1]?2:bull>=BULL[0]?1:0, bullSlow=()=>BULL_SLOW[bullLevel()], runTime=c=>EXCUSE_TIME*(isTalk(c)&&bullOf(c)>0?bullSlow():1);
const BULL_MAX=CONF.propaganda.costs_a_life_at; let bullFell=false;
// How much bullshit a statement is: "propaganda" in excuses.json, otherwise per_statement. It is the same however many run at once: the author wants to be able to count it. Below 0 it takes some away
const bullOf=c=>isTalk(c)?c.bs??BULL_ADD:0;
const lastWord=c=>bull+(c?bullOf(c):BULL_ADD)>=BULL_MAX; // this statement would cost a life. Only bots and the API ask: the page never says so, it is meant to be a surprise
function addBull(c){ if(!isTalk(c)) return; const old=bullLevel(); bull=clamp(bull+bullOf(c),0,BULL_MAX); if(bull>=BULL_MAX){ bullFell=true; return; } const n=bullLevel(); if(n>old&&!sim) later(1.2,()=>{ if(bullLevel()>=n) say(`Bullshit level ${n}.`,n>1?'Nobody believes a word of it. It is printed anyway.':'People have started to compare the excuses.',5); }); }
// the bar is full: nobody believes anything any more. One life, everything that was still being said is over, and the bar starts again at 0
function updateBull(){ if(!bullFell) return true; bullFell=false; vetoes--; bull=0; outrage=0; voteAfter=null; for(let i=running.length-1;i>=0;i--) if(isTalk(running[i].card)){ running[i].card.run=null; running.splice(i,1); }
  if(vetoes>0){ if(!sim){ stopCard('bull'); return true; } say('Bullshit level exceeded.','Even you stopped believing it.',8); return true; }
  vetoes=0; state='halt'; doneT=T; endCard('bull'); return false; }
function fadeBull(dt){ bull=Math.max(0,bull-CONF.propaganda.fades_per_second*dt); }
// A bar is close to its end: the button that helps pulses in the colour of that bar. Never one that cannot be used now, and never one that would cost a life
let helpAt=0; function helpers(){
  const H=new Map(), put=(e,c)=>{ if(e&&!H.has(e)) H.set(e,c); }, B=$('moves').children; if(state!=='play') return H;
  const from=(order,by)=>{ let b=null,v=0; for(const i of order){ const C=CATS[i]; if(drawerShut(C)) continue; let q=0; for(const c of C.L) if(c!==netCard&&c!==flyCard&&c!==regrets&&can(C,c)&&!lastWord(c)) q=Math.max(q,by(c)); if(q>v*1.25){ v=q; b=B[i]; } } return b; };
  if(outrage>=mode.lim*CONF.outrage.button_pulses_from/100) put(from(bullLevel()>1?[3,0,1]:[0,3,1],worth)||(can(CATS[0],regrets)?regretButton:null),'#ff5a48');
  if(home<SOFT) put(from([1,3,0],homeOf),'#77e3a6');
  if(bullLevel()>1&&can(CATS[signalCard.cat],signalCard)) put($('signal'),'#ffb45e');
  if(!mode.rich&&ammo.every(n=>n<1)&&money+1e-9<WEAP[0].cost) put(B[2],'#f2b90f');
  return H;
}
function uiHelp(){ const now=performance.now(); if(now-helpAt<250&&now>=helpAt) return; helpAt=now; const H=helpers(); for(const e of document.querySelectorAll('.pulse')) if(!H.has(e)) e.classList.remove('pulse'); for(const [e,c] of H){ e.classList.add('pulse'); e.style.setProperty('--p',c); } }
function signalShortcut(n){
  const b=$('signal');
  b.hidden=!n||state!=='play';
  if(b.hidden) return;
  const c=signalCard, C=CATS[c.cat], st=cardStatus(C,c);
  const hint=st==='reload'?`Ready in ${cardWait(C,c)}s`:
    st==='busy'?'Story slots full':st==='short'?`Need ${usd(c.c)}`:`${usd(c.c)} · Propaganda −${-bullOf(c)}%`;
  if(b._hint===hint) return;
  b._hint=hint;
  b.querySelector('strong').textContent=c.d();
  b.lastElementChild.textContent=hint;
  b.classList.toggle('busy',st!=='ready');
  b.onclick=()=>play(c.cat,C.L.indexOf(c));
}
function uiBull(){ signalShortcut(bullLevel()); const e=$('prop'), n=bullLevel(), add=hoverC&&hoverC.z<=lvl()?bullOf(hoverC):0, k=Math.round(bull*2)+'|'+n+'|'+add; if(!e||e._k===k) return; e._k=k; e.className='m'+(n?' l'+n:''); e.querySelector('span').textContent=n?`Bullshit level ${n}`:'Propaganda'; e.querySelector('b').textContent=Math.round(bull)+'%'; e.querySelector('u').style.width=bull+'%'; const m=e.querySelector('em'); m.style.left=Math.max(0,add<0?bull+add:bull)+'%'; m.style.width=(add<0?Math.min(-add,bull):Math.min(add,100-bull))+'%'; m.className=add>0?'up':add<0?'dn':''; e.title=`Propaganda: ${Math.round(bull)}%. Every excuse and every story adds to it, some more than others: point at a card. From ${BULL[0]}% they take ${BULL_SLOW[1]} times as long to work and to come back, from ${BULL[1]}% ${BULL_SLOW[2]} times. It fades by itself.`; }
