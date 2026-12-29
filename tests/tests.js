// Automated tests. run.py puts this file into a copy of the new page in place of the last line
// that starts the game, so the tests talk to the real game code. Random numbers are seeded: same result every time.
const OUT=[]; let fails=0;
const ok=(v,m)=>{ if(!v) throw new Error(m); }, eq=(a,b,m)=>ok(a===b,`${m}: got ${a}, expected ${b}`), near=(a,b,m,e=.01)=>ok(Math.abs(a-b)<=e,`${m}: got ${a}, expected about ${b}`);
// SHARE lets run.py give a part of a long group to another copy of the browser; anything slow says how long it took
let SHARE=null, testN=0, HALF=0, half=0; // HALF: the click tests in two parts, each from its own opening screen
const test=(n,f)=>{ if(HALF&&HALF!==half||SHARE&&testN++%SHARE[1]!==SHARE[0]) return; SEED(7); const t0=performance.now(), took=()=>{ const s=(performance.now()-t0)/1000; return s>2?`  [${s.toFixed(1)} s]`:''; }; try{ f(); OUT.push('ok    '+n+took()); }catch(e){ fails++; OUT.push('FAIL  '+n+'\n        '+(e.message||e)+(e instanceof TypeError||e instanceof ReferenceError?'\n        '+(e.stack||'').split('\n').slice(1,4).join(' '):'')); } };
// The first areas open step by step. Most tests want everything open; bots and scripts play the real thing, and the tests of the steps say OPEN=false
let OPEN=true; { const real=startGame; startGame=()=>{ real(); if(OPEN){ openAll(true); liveReset(); uiWeap(); } }; }
const run=s=>{ for(let i=0;i<s*20;i++) update(1/20); };
// a fresh round without graphics
const fresh=(id='strategy',area=1)=>{ sim=true; mode=MODES.find(m=>m.id===id); startGame(); if(area){ clearAir(); buildZone(area); lineReset(); ammo=WEAP.map(w=>w.max); } offerT=T+9e9; };
const byX=()=>builds.slice().sort((a,b)=>(a.x-a.w/2)-(b.x-b.w/2)), flatten=b=>collapse(b,b.x,b.z), weapon=id=>WEAP.findIndex(w=>w.id===id);
const card_=n=>{ for(let i=0;i<CATS.length;i++){ const j=CATS[i].L.findIndex(c=>c.id===slug(n)); if(j>=0) return [i,j,CATS[i].L[j]]; } throw new Error('no card called '+n); };
const cardName=n=>card_(n)[2].n, said_=(n,which,i)=>{ const q=TEXTS.excuses.concat(TEXTS.the_story,TEXTS.money,TEXTS.diplomacy,TEXTS.on_the_ground).find(q=>q.id===slug(n)); return i===undefined?q[which]:q[which].at(i); }; // tests find a card by its id and read the wording from excuses.json, so the author can rewrite every text
const ready=()=>{ running.length=0; for(const C of CATS){ C.r=0; for(const c of C.L){ c.r=0; c.run=null; } } };
const shoot=(id,b)=>{ wi=weapon(id); const n=fire(V(b.x,b.h,b.z)); run(6); return n; };
const key=k=>dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));

const UNIT=()=>{
  test('Marsita gives sound double credit and ignores buffering, pauses, seeks and hidden tabs',()=>{
    const v={currentTime:0,volume:1,muted:false,paused:false,seeking:false,playbackRate:1};
    const sample=songClock(v); let now=0;
    const tick=(seconds,media=seconds,hidden=false)=>{ v.currentTime+=media; now+=seconds*1000; return sample(now,hidden); };
    tick(0); eq(tick(5),5,'normal playback');
    v.muted=true; tick(0); eq(tick(10),10,'mute');
    v.muted=false; v.volume=0; tick(0); eq(tick(10),15,'volume zero');
    v.volume=.5; tick(0); eq(tick(2,0),15,'buffering');
    v.seeking=true; eq(tick(1,100),15,'seek'); v.seeking=false; tick(0);
    v.paused=true; tick(0); eq(tick(4),15,'pause');
    v.paused=false; tick(0,0,true); eq(tick(10,10,true),15,'hidden');
    v.playbackRate=2; tick(0); eq(tick(3,6),18,'fast playback');
    eq(songSteps.join(','),'15,24,39,64,103','golden intervals');
  });
  test('the same report has diminishing impact, a new report starts fresh',()=>{
    fresh(); live=null;
    const a={count:0}, b={count:0};
    const add=event=>{ const o=outrage; die(person(rnd),null,'strike',event); return outrage-o; };
    const first=add(a), second=add(a); near(first,HEAT*fatigue(),'first'); ok(second>0&&second<first,'second');
    near(add(b),first,'new event'); ok(add(a)<second,'interleaved report'); eq(ledger.length,4,'ledger');
  });
  test('Taxpayers advertises a fixed payment while the gala still responds',()=>{
    fresh(); const tax=card_('Taxpayers')[2], gala=card_('Charity gala')[2];
    outrage=80; ok(!/less/.test(potency(tax).det),'variable tax'); ok(gift(gala)<.6,'fixed gala');
  });
  test('five areas, from tents to towers, each one higher than the one before',()=>{ eq(ZONES.length,5,'areas'); ok(ZONES[0].camp,'the camp is not first'); ZONES.forEach((z,i)=>{ if(i) ok(z.fl[1]>ZONES[i-1].fl[1],z.name+' is not higher'); }); });
  test('the first two areas are watched most closely, and no area is calmer than normal',()=>{ const F=CONF.areas.map(a=>a.outrage??1); ok(Math.min(F[0],F[1])>Math.max(...F.slice(2)),F.join()); ok(F.every(f=>f>=1),F.join()); const H=F.map((f,i)=>{ fresh('strategy',i); live=null; coverage.left=0; const o=outrage; die(person(rnd),null,'strike',{count:0}); return outrage-o; }); ok(H[0]>H.at(-1)*1.2,'per person '+H.map(h=>h.toFixed(2))); });
  test('the route starts inland, reaches the seafront, turns inland and ends at the sea',()=>{
    const shores=ZX.map(x=>shoreDistance(x)<30);
    eq(shores.join(),[false,true,false,false,true].join(),'coastline');
    ZONES.forEach((z,i)=>eq(!!z.coast,shores[i],z.name));
  });
  test('the Iran offer immediately scatters five lighter bombs without aiming or changing weapons',()=>{
    fresh(); offer=OFFERS[0]; const old=wi, n=fired, stock=ammo.slice();
    ok(takeOffer(),'offer'); eq(fired,n+1,'immediate'); eq(wi,old,'weapon');
    eq(ammo.join(),stock.join(),'stock'); ok(!offer,'offer consumed');
    const drops=randomDrops();
    eq(drops.length,5,'count'); const w=WEAP.find(w=>w.id==='left'); eq(w.dmg,1,'damage'); ok(w.r*.62<Math.min(...CONF.weapons.filter(q=>q.id!=='demo'&&q.id!=='robot'&&q.id!=='missile').map(q=>q.blast)),'they reach as far as a bomb you aim');
    ok(drops.every(p=>Math.abs(p.x)<=HX&&Math.abs(p.z)<=HZ),'outside area');
    ok(drops.some(p=>p.x!==drops[0].x&&p.z!==drops[0].z),'same location');
  });
  test('a live hospital feed takes precedence over the 30 second boost',()=>{
    fresh('strategy',ZONES.findIndex(z=>Object.values(z.sp||{}).includes('hosp')));
    ok(live.b.hosp,'hospital camera'); live.on=true; startCoverage('School');
    near(liveMul(),5,'hospital'); eq(pollMul(),2,'support');
    heat(2); near(outrage,10*fatigue(),'heat');
    night=true; near(liveMul(),3.5,'night'); night=false;
    netT=T+1; eq(liveMul(),2,'off air'); coverage.left=0; eq(liveMul(),1,'normal');
  });
  test('recycled claims carry their rebuttals, and work once',()=>{
    fresh(); outrage=60;
    const cards=CATS[0].L.filter(c=>c.recycled);
    eq(cards.length,3,'claims');
    for(const c of cards){ ok(c.t&&play(0,CATS[0].L.indexOf(c)),c.n); }
    run(10); ok(outrage<50,'effect'); run(36);
    ok(!play(0,CATS[0].L.indexOf(cards[0])),'repeat');
  });
  test('visibility affects both meters on air and reduces outrage at night',()=>{
    fresh(); live.on=false; night=false; outrage=0; heat(10); const day=outrage;
    night=true; outrage=0; heat(10); near(outrage,day*.7,'night');
    night=false; const c=card_('Blame Hamas.')[2], h=homeOf(c); live.on=true;
    eq(homeOf(c),2*h,'poll'); outrage=0; heat(10); near(outrage,2*day,'live');
  });
  test('losing the mandate is a full new start, too',()=>{
    fresh(); outrage=34; homeAdd(-200); updateHome(.01);
    eq(home,100,'fresh start'); eq(outrage,0,'outrage'); eq(vetoes,2,'lives');
  });
  test('multi-building previews match direct damage on the map',()=>{
    for(const id of ['bomb','bunker','robot','demo','carpet']){
      fresh('rich',3); unlocked=true; things.length=0; wi=weapon(id); ammo[wi]=1; airlift(); live=null;
      const b=builds[Math.floor(builds.length/2)], pt=V(b.x+b.w*.48,b.h,b.z+b.d*.43);
      const p=planAt({pt,b}), before=builds.map(b=>b.hp);
      ok(fire(pt),id); run(7);
      eq(builds.filter((o,i)=>o.hp<before[i]).map(o=>o.n).join(),p.set.map(o=>o.n).join(),id);
    }
  });
  test('an excuse works slowly, and as much as its card says',()=>{
    fresh(); const [i,j,c]=card_('They use human shields.'), w=worth(c); ok(w>=5,'weight '+w);
    outrage=60; ok(play(i,j),'excuse'); eq(outrage,60,'instant'); stepExcuses(5);
    near(60-outrage,w/2,'half'); stepExcuses(5); near(60-outrage,w,'matches preview');
  });
  test('a live journalist and a second incident refresh the same 2× window',()=>{
    fresh('strategy',3); const b=live.b; live.on=true;
    hit(b,1,b.x,1,b.z,2,'missile'); live=null;
    eq(liveMul(),2,'still doubled off air'); outrage=0; heat(2); near(outrage,4*fatigue(),'actual heat');
    run(16); const school=builds.find(b=>b.school); hit(school,1,school.x,1,school.z,2,'missile');
    eq(liveMul(),2,'stacked'); run(15); eq(liveMul(),2,'refresh'); run(15); eq(liveMul(),1,'expiry');
  });
  test('the vote explicitly names a single veto and explains the result',()=>{
    for(const msg of [STOP.loud(),STOP.vote()]){
      ok(/permanent member vetoed/i.test(msg[1]),msg[1]); ok(!/one hand/i.test(msg.join(' ')),'unclear');
    }
  });
  test('outrage waits for the whole carpet run, then resets exactly once',()=>{
    fresh('quiet',2); unlocked=true; live=null; airlift(); wi=weapon('carpet'); outrage=mode.lim-1;
    ok(fire(V(0,0,0)),'carpet'); run(.2);
    eq(vetoes,3,'life lost before release'); run(3.8);
    ok(ledger.length&&shots.length,'expected a partial run'); eq(vetoes,3,'life lost halfway');
    run(2); eq(shots.length,0,'bombs still falling'); eq(vetoes,2,'lives'); near(outrage,0,'new life');
  });
  test('crossing the limit on impact waits for the queued attacks only',()=>{
    fresh('strategy',2); unlocked=true; live=null; airlift(); wi=weapon('carpet');
    fire(V(0,0,0)); run(2.7); outrage=99.99;
    run(1.3); ok(ledger.length&&shots.length,'a partial run');
    eq(vetoes,3,'mid-run vote'); eq(voteAfter,1,'vote pending');
    run(2); eq(vetoes,2,'one life'); near(outrage,0,'clean restart');
  });
  test('a delayed impact holds the vote, an unrelated message does not',()=>{
    fresh('strategy',4); live=null; airlift(); wi=weapon('bunker'); later(40,()=>{});
    ok(fire(V(0,0,0)),'shot'); outrage=100; run(.1); eq(vetoes,3,'too soon');
    run(7); eq(vetoes,2,'still waiting for the message'); near(outrage,0,'reset');
  });
  test('cash on hand never rounds up to the price of an unaffordable card',()=>{
    eq(cashOnHand(.245),'$245K','cash'); eq(cashOnHand(.2499),'$249K','fraction');
    eq(cashOnHand(1.499),'$1.49M','millions');
  });
  test('missiles and bombs follow continuous arcs ending at the selected point',()=>{
    fresh(); const target=V(7,12,-2), d=V(1,0,0);
    fireMissile(target,()=>{});
    for(const path of [shots[0],ballistic(target,d,71,52,.85,24)]){
      near(path.at(1).distanceTo(target),0,'endpoint');
      const a=path.at(0), b=path.at(.5), c=path.at(1);
      ok(b.y>(a.y+c.y)*.5,'flat arc');
      for(let i=0;i<20;i++) ok(path.at(i/20).y>=target.y,'below impact');
    }
  });
  test('each bomb leaves its own aircraft, including staggered drops',()=>{
    for(const id of ['bomb','carpet','bunker','thermo']){
      fresh('rich',3); unlocked=true; wi=weapon(id); ammo[wi]=1;
      const b=frontier(); ok(fire(V(b.x,b.h,b.z)),id);
      const jet=jets[0]; run(id==='carpet'?2.7:1.6); ok(shots.length,id+' no release');
      for(const shot of shots){
        const a=shot.at(0), dt=shot.t0-jet.t0;
        near(a.x,jet.x+jet.d.x*jet.v*dt,id+' x',.001);
        near(a.z,jet.z+jet.d.z*jet.v*dt,id+' z',.001);
        near(shot.at(1).distanceTo(shot.tp),0,id+' endpoint');
      }
    }
  });
  test('the two card readings use independent signed percentages',()=>{
    fresh(); outrage=40;
    for(const [n,o,h] of [['It is self-defence.',-5,0],['Emergency funds',3,-2],['Speak in Washington',-15,4],['Hire influencers to debate',-10,-2]]){
      const c=card_(n)[2], e=potency(c);
      eq(e.away,o,n+' outrage'); eq(e.home,h,n+' support');
    }
  });
  test('an expired timer is ready even after rounding, a partial second is not',()=>{
    fresh(); const [i,,c]=card_('Investigate ourselves'), C=CATS[i];
    c.r=T+.05; ok(!can(C,c),'too soon'); c.r=T+1e-10; ok(can(C,c),'rounding');
  });
  test('regrets stop escalating at the last one and reset in a new game',()=>{
    fresh(); const [i,j,c]=card_('Send regrets');
    for(let n=0;n<=REGRETS.length;n++){ ready(); ok(play(i,j),'blocked'); }
    eq(c.s(),REGRETS.at(-1),'final wording');
    fresh(); ok(play(i,j),'new game'); eq(c.s(),REGRETS[0],'reset');
  });
  test('the vaccination card distinguishes the fictional statement from the sourced campaign',()=>{
    fresh(); const [i,,c]=card_('Cite the polio vaccinations');
    eq(i,1,'story');
    const li=$('about').querySelector('a[href*="who.int/news/item/13-09-2024"]')?.closest('li');
    ok(li&&/invented/.test(li.textContent)&&li.querySelector('a[href*="timesofisrael.com"]'),'sources');
  });
  test('About names the source of the debate card and identifies the fictional retake',()=>{
    fresh();
    const [i,,c]=card_('Hire influencers to debate');
    eq(CATS[i].n,'The story','drawer'); eq(c.z,0,'available immediately');
    const link=$('about').querySelector('a[href*="7802-Exhibit-AB-20261120-2.pdf"]');
    ok(link&&/invented/.test(link.closest('li').textContent),'missing source or qualification');
  });
  test('money is written the short way',()=>{ eq(usd(.15),'$150K','0.15'); eq(usd(4),'$4M','4'); eq(usd(1.5),'$1.5M','1.5'); eq(usd(0),'$0','0'); });
  test('every card has a name, a statement, a truth and an area to unlock it',()=>{ for(const C of CATS) for(const c of C.L){ ok(c.n&&c.s&&(c.t||['fly','qr','zone'].includes(c.fx)),'incomplete: '+c.n); ok(c.z>=0&&c.z<ZONES.length,`${c.n} unlocks in area ${c.z+1}`); } });
  test('the yoga paid for by a Scottish charity: free, popular at home, noticed overseas, with a scene of its own',()=>{ const c=CATS.flatMap(C=>C.L).find(c=>c.id==='scottish-yoga'); ok(c,'no card'); ok(!c.c,'it costs money'); ok(c.hm>0,'no support at home'); ok(c.h>0,'nobody overseas noticed'); ok(SETFOR.some(([n,L])=>n==='yoga'&&L.some(x=>c.id.startsWith(x)))&&SETS.yoga,'no scene'); });
  test('no two cards share a name',()=>{ const L=CATS.flatMap(C=>C.L.map(c=>c.n)); eq(new Set(L).size,L.length,'different names'); });
  test('every weapon can be unlocked, and only the leftover bombs are hidden',()=>{ for(const w of WEAP) ok(w.zone<ZONES.length&&w.r>0&&w.dmg>0,w.name); eq(WEAP.filter(w=>w.hide).map(w=>w.id).join(),'left','hidden'); eq(WEAP.length-1,8,'keys 1 to 8'); });
  test('every death weighs the same, child or adult',()=>{ const H=k=>{ fresh(); const p=builds.flatMap(b=>b.res).find(p=>!!p.child===k&&!p.press&&!p.medic); die(p,null,'strike'); eq(ledger.length,1,'one person'); return outrage; }; const a=H(true),b=H(false); ok(a>0,'a death adds outrage'); near(a,b,'child and adult',1e-9); });
  test('a death never earns money',()=>{ fresh(); const m=money; for(const p of builds[0].res) die(p,builds[0],'strike'); eq(money,m,'money'); });
  test('no statement claims that a people or a country controls the media',()=>{ for(const C of CATS) for(const c of C.L) ok(!/(jews|israel)[^.]*control[^.]*media/i.test(c.n+c.t+c.s),c.n); });
  test('blood libel gets more libellous each time',()=>{ fresh('strategy',4); const [i,j,c]=card_('It is a libellous blood libel.'), S=[]; const s0=say; for(let k=0;k<3;k++) S.push(c.s()); ok(S[0]!==S[1]&&S[1]!==S[2],S.join(' | ')); eq(S[2],said_('It is a libellous blood libel.','says',-1),'the last one'); });
  test('About page: the film is there, the line about 2,000 is gone',()=>{ const t=$('about').textContent; ok($('trailer'),'trailer'); eq(document.querySelector('a.film').href,'https://www.theguardian.com/naza','film'); ok(/What is Naza\?/.test(t)&&/These guys are professionals/.test(t),'new text'); ok(/not crazy/.test(t)&&/optimistic about the future/.test(t)&&/better propaganda/.test(t)&&/Independent Tribunal/.test(t),'the author'); ok(!/2,000|psychopath|mildly crazy|mentally crazy|enough about the author|About the game/.test(t),'old text is still there'); for(const a of document.querySelectorAll('#about a[href]')) ok(/^https:/.test(a.href)&&a.rel.includes('noopener'),a.href); });
  test('the press briefing: About has the date, the court, and how he defends it',()=>{ const t=$('briefAgain').parentNode.textContent; ok(/12 October 2023/.test(t)&&/International Court of Justice/.test(t)&&/according to rules of international law/.test(t)&&/his words were twisted/.test(t),t); ok(BRIEF_SAYS.length===3&&BRIEF_SAYS.every((q,i)=>q[0]<q[1]&&(!i||q[0]>=BRIEF_SAYS[i-1][1])),'the words are out of order'); ok(briefV.muted&&!briefOn,'it speaks before anybody asked for it'); ok(/The words of the game are not his/.test(t)&&/i24NEWS/.test(t),'who says what, and whose film it is'); });
  test('every word of the briefing has its own moment, in the order he says them',()=>{ BRIEF_SAYS.forEach((q,i)=>{ eq(SPOKEN[i]?.length,q[2].split(' ').length,'words in line '+(i+1)); SPOKEN[i].forEach((s,k)=>ok(s>=q[0]&&s<=q[1]&&(!k||s>SPOKEN[i][k-1]),`line ${i+1}, word ${k+1}: ${s}`)); }); });
  test('opening screen: the goal is there',()=>{ introCard(); ok(/The goal: erase Gaza from existence\./.test($('card').textContent),'goal'); });
  test('the place is Gaza, the name Naza is for the title and the film',()=>{ const S=[document.body.innerHTML.match(/<div class="hud"[^]*?<div id="about"/)[0],JSON.stringify(POST)]; fresh('strategy',4); for(const C of CATS) for(const c of C.L) for(const x of [c.n,c.s,c.t]) S.push(String(x)); introCard(); S.push($('card').textContent); for(const x of S) ok(!/\bNaza\b(?! Tears)/.test(x.replaceAll(CONF.title,'')),x.slice(0,200)); ok(TRAILER.startsWith('https://www.youtube.com/embed/YIBRLEEaueo'),TRAILER); });
};
const RULES=()=>{
  test('yellow line: clearing on the right does not move it',()=>{ fresh(); const L=byX(); for(const b of L.slice(-4)) flatten(b); run(5); ok(lineX<=L[0].x-L[0].w/2+.01,'the line passed a standing building'); eq(scrap,0,'scrap'); ok(waiting()>0,'scrap waits beyond the line'); });
  test('yellow line: it never passes a building that still stands',()=>{ for(let a=0;a<ZONES.length;a++){ fresh('strategy',a); const L=builds.slice(); while(L.length){ flatten(L.splice(rnd()*L.length|0,1)[0]); run(3); const f=frontier(); if(f) ok(lineX<=Math.max(-HX,f.x-f.w/2-1)+.01||lineX<=-HX+.01,`area ${a+1}: line ${lineX.toFixed(1)}, building ${(f.x-f.w/2).toFixed(1)}`); } } });
  test('yellow line: one order moves it over cleared ground, and then the scrap can be sold',()=>{ fresh(); const L=byX(), x0=lineX; for(const b of L.slice(0,5)) flatten(b); run(6); eq(lineX,x0,'automatic move'); ok(!Game.play('Sell scrap metal').ok,'sold what lies beyond the line'); ok(Game.moveLine().ok,'one click'); ok(!Game.moveLine().ok,'twice at once'); run(12); ok(lineX>x0+3,'the line did not move'); ok(scrapM()>0,'no scrap behind the line'); const x1=lineX; ok(Game.play('Sell scrap metal').ok,'sale'); eq(scrapM(),0,'double sale'); run(6); eq(lineX,x1,'a sale moved the line'); });
  test('yellow line: nothing cleared, nothing moves, and it names the building in the way',()=>{ fresh(); const r=Game.moveLine(); ok(!r.ok&&r.why.includes(frontier().label),JSON.stringify(r)); eq(lineT,-HX,'moved'); });
  test('left to right frees more scrap than right to left',()=>{ const S=L=>{ for(const b of L.slice(0,builds.length>>1)) flatten(b); run(2); moveLine(); run(12); return scrapM(); }; fresh(); const a=S(byX()); fresh(); const b=S(byX().reverse()); ok(a>b,`${a.toFixed(0)} against ${b.toFixed(0)}`); });
  test('scrap: it sells once, for the price on the card',()=>{ fresh(); for(const b of byX().slice(0,6)) flatten(b); run(2); moveLine(); run(12); const [i,j,c]=card_('Sell scrap metal'), m=money, g=scrapM(); ok(g>0,'nothing to sell'); ok(play(i,j),'could not sell'); near(money,m+g,'money'); ready(); ok(!play(i,j),'sold the same scrap twice'); });
  test('scrap: all of it is yours when the area is done',()=>{ fresh(); const t=builds.reduce((s,b)=>s+tonsOf(b),0); for(const b of builds) flatten(b); quota.n=quota.of; run(12); eq(state,'between','state'); nextZone(); near(scrap,t,'tonnes',.5); eq(zi,2,'next area'); });
  test('thermobaric: people die, the counter does not move, the list still has them',()=>{ fresh('strategy',3); unlocked=true; const b=byX().find(b=>b.res.length>3); ok(shoot('thermo',b),'did not fire'); ok(ledger.length>0,'nobody in the list'); eq(counted(),0,'counted'); eq(missing(),ledger.length,'missing'); eq(outrage,0,'outrage'); });
  test('thermobaric: less outrage than the same deaths from a bomb',()=>{ const O=c=>{ fresh('strategy',3); live=null; clean_=c; for(let i=0;i<12;i++) die(person(rnd),null,'strike'); clean_=false; return outrage; }; const a=O(true),b=O(false); near(a/b,CLEAN,'share of the outrage',.02); });
  test('thermobaric: only what this bomb does goes uncounted',()=>{ fresh('strategy',3); unlocked=true; shoot('thermo',builds[0]); const n=counted(); die(builds.flatMap(b=>b.res).find(p=>p.alive),null,'strike'); eq(counted(),n+1,'counted'); });
  test('an offer comes, waits for you, and leftover bombs are free',()=>{ fresh(); offerT=T+30; run(29); ok(!offer,'too early'); run(3); eq(offer&&offer.id,'left','offer'); run(120); eq(offer&&offer.id,'left','still there two minutes later'); const old=wi, s=spentW; outrage=0; ok(takeOffer(),'offer'); eq(spentW,s,'cost'); run(6); eq(wi,old,'weapon'); ok(!offer,'offer is used'); });
  test('a second click cannot use the same offer twice',()=>{ fresh(); offerT=T; run(1); takeOffer(); const n=fired; ok(!takeOffer(),'used twice'); eq(fired,n,'shots'); });
  test('the donkeys fly, outrage falls, BeeBee is not harmed',()=>{ fresh(); outrage=40; money=1; const [i,j,c]=card_('Airlift the donkeys'); ok(can(CATS[i],c),'not in area 1'); ok(play(i,j),'no flight'); near(outrage,30,'outrage'); near(money,1-c.c,'price'); near(dampT-T,c.damp,'the world looks at the donkey'); ok(!can(CATS[i],c),'he can fly twice'); ok(eric.flown===1&&eric.sent,'no donkey is in France'); eq(flownLast,HERD[0].name,'the friend flies'); eq(friend().name,HERD[1].name,'the next friend'); ok(!ledger.some(l=>/eric/i.test(l.name)),'Eric is in the list of the dead'); });
  test('BeeBee: first the plane, then the followers, then the film',()=>{ fresh('strategy',2); money=50; const [a,i]=card_('make-eric-an-influencer'), [b,j]=card_('release-the-eric-documentary'); ok(!play(a,i),'an influencer before the flight'); airlift(); ready(); ok(!play(b,j),'a film before he is famous'); outrage=60; ok(play(a,i),'influencer'); ok(outrage<60,'outrage did not fall'); const f=ericF, o=outrage; ready(); ok(play(b,j),'documentary'); ok(outrage<=o-15,`the film took off only ${(o-outrage).toFixed(1)}`); ok(ericF>f,'followers'); });
  test('the third plane says that the donkeys are not coming back',()=>{ const said=[]; for(let n=0;n<4;n++){ fresh(); money=1; eric.flown=n; pal.come=0; const [i,j]=card_('Airlift the donkeys'), L=TEXTS.on_the_ground.find(q=>q.id==='airlift-the-donkeys').says; ok(play(i,j),'no flight'); said.push(L.findIndex(s=>s.replace(/\{friend\}/g,flownLast)===CATS[i].L[j].s())); } eq(said.join(),'0,1,2,2','statements'); });
  test('BeeBee: with a famous donkey the outrage fades faster',()=>{ const O=f=>{ fresh(); outrage=50; ericF=f; run(10); return outrage; }; ok(O(2)<O(0)-.3,'no difference'); });
  test('BeeBee: the more followers, the more outrage he takes away',()=>{ for(const n of ['make-eric-an-influencer','release-the-eric-documentary','adopt-eric','Airlift the donkeys']){ const [i,j,c]=card_(n), W=[0,2.1,5,9].map(f=>{ fresh('strategy',3); ericF=f; return worth(c); }); for(let k=1;k<W.length;k++) ok(W[k]>W[k-1],`${n}: ${W.map(x=>x.toFixed(1))}`); } ericF=500; near(pull(),2,'never more than double'); });
  test('BeeBee: each post works better than the last, and does what the card says',()=>{ fresh('strategy',2); money=50; airlift(); const [i,j,c]=card_('make-eric-an-influencer'), D=[]; for(let k=0;k<5;k++){ ready(); outrage=80; const w=worth(c); ok(play(i,j),'post '+k); near(80-outrage,w,'as promised'); D.push(80-outrage); } for(let k=1;k<4;k++) ok(D[k]>D[k-1],D.map(x=>x.toFixed(1)).join()); });
  test('BeeBee: his postcards help only once he is famous',()=>{ const O=f=>{ fresh(); outrage=50; ericF=f; postcard(); return 50-outrage; }; eq(O(0),0,'unknown donkey'); ok(O(5)>2,'famous donkey'); });
  test('BeeBee: a new game starts without a famous donkey',()=>{ fresh(); ericF=9; airlift(); fresh(); eq(ericF,0,'followers'); eq(eric.sent,false,'the plane is there again'); });
  test('BeeBee: any damage to him costs a life, like every other lost life, and the game goes on',()=>{
    for(const far of [0,5]){ fresh(); pal.x=1e4; outrage=40; const w=WEAP[0]; strikeAt(eric.x+far,1,eric.z,w.r,0,'missile'); ok(eric.hit!==null&&state==='play','nothing happened, or too early'); run(1); eq(vetoes,2,`lives, ${far} m away`); eq(state,'play','it goes on'); eq(outrage,0,'outrage'); eq(eric.flown+eric.med,0,'BeeBee himself does not leave'); ok(!ledger.some(l=>/beebee|eric/i.test(l.name)),'the donkey is in the list of the dead'); strikeAt(eric.x,1,eric.z,w.r,0,'missile'); run(1); eq(vetoes,2,'a bomb that was already in the air took a second life'); run(BEE.spared_after); outrage=0; strikeAt(eric.x,1,eric.z,w.r,0,'missile'); run(1); eq(vetoes,1,'the next donkey cannot be hurt'); }
    fresh(); pal.x=1e4; strikeAt(eric.x+ERICR(WEAP[0].r)+1,1,eric.z,WEAP[0].r,0,'missile'); eq(eric.hit,null,'too far away'); ok(eric.sc===T&&eric.v<0,'he does not run'); run(1); eq(vetoes,3,'lives');
    fresh(); vetoes=1; strikeAt(eric.x,1,eric.z,WEAP[0].r,0,'missile'); run(1); eq(state,'halt','the last life'); eq(vetoes,0,'lives');
  });
  test('BeeBee: a strike that also reaches the outrage limit costs one life, not two',()=>{ fresh(); outrage=mode.lim-1; strikeAt(eric.x,1,eric.z,WEAP[0].r,0,'missile'); outrage=mode.lim; run(3); eq(vetoes,2,'lives'); ok(outrage<1,'outrage '+outrage); });
  test('neither donkey crosses the line, even while running or when the blocks catch up',()=>{
    fresh('rich');
    for(const side of [-1,1]){
      pal.side=side; pal.come=0; eric.sc=T; eric.v=-1;
      eric.x=pal.x=0;
      for(let k=0;k<=100;k++){
        lineX=HX*k/100; updateEric(.05);
        for(const e of donkeys) ok(e.x>=lineX+3,'a donkey crossed the blocks: '+[side,k,e.x,lineX,eric.x,pal.x,pal.come]);
        ok(Math.abs(eric.x-pal.x)>=2.99,'the donkeys overlap');
      }
    }
    lineReset();
  });
  test('BeeBee: there is always a donkey: two walk side by side, the friend flies, BeeBee stays, and a new friend trots in',()=>{ fresh('rich'); run(3); outrage=0; ok(Math.abs(Math.abs(eric.x-pal.x)-BEE.side_by_side)<BEE.gap_changes_by+1,'they do not walk together: '+Math.abs(eric.x-pal.x)); const stays=eric.x; flyOut(); near(eric.x,stays,'BeeBee is gone, too',.01); ok(Math.abs(pal.x)>HX,'the new one falls from the sky'); for(let k=0;k<40;k++){ run(.5); outrage=0; ok(Math.abs(eric.x)<HX,'an area without a donkey'); if(k*.5<BEE.next_friend_after-1) ok(Math.abs(pal.x)>HX,'the new one comes too early'); if(k>32) ok(Math.abs(pal.x)<HX,'the new one stays outside'); } eq(donkeyName(),'BeeBee','name'); const [i,,c]=card_('Airlift the donkeys'); ok(!can(CATS[i],c),'two planes in one area'); hurtEric(eric.x,eric.z,8); run(1); eq(vetoes,2,'the one that stayed'); clearAir(); buildZone(1); lineReset(); ok(!eric.sent&&eric.hit===null&&Math.abs(eric.x)<HX&&Math.abs(pal.x)<HX,'next area'); });
  test('BeeBee: when a friend was hit the plane does not come at once, the next one takes his time, also in a new area, and nothing hits twice',()=>{
    fresh('rich'); run(1); const who=friend().name; beeHit(pal,.1); run(1); eq(vetoes,2,'lives'); eq(eric.med,1,'counted'); eq(friend().name,who,'he is gone already'); ok(!leaving_.up,'the plane was there at once'); hurtEric(pal.x,pal.z,8); hurtEric(eric.x,eric.z,8); run(1); eq(vetoes,2,'hit twice');
    run(BEE.plane_after_a_hit); ok(friend().name!==who,'no plane'); eq(eric.med,1,'counted twice'); ok(Math.abs(pal.x)>HX,'the next one is there at once'); ok(!can(CATS[4],flyCard),'a plane for a donkey who is not there'); for(let i=0;i<BEE.next_friend_after+8;i++){ outrage=0; run(1); } ok(Math.abs(pal.x)<HX,'nobody comes');
    fresh('rich'); run(1); beeHit(pal,.1); run(1); clearAir(); buildZone(1); lineReset(); ok(Math.abs(pal.x)>HX,'a new friend stands there right after the new area begins'); for(let i=0;i<BEE.next_friend_after+8;i++){ outrage=0; run(1); } ok(Math.abs(pal.x)<HX,'nobody comes in the new area'); });
  test('a lost life is a full new start, whatever it was that cost it: outrage 0, support 100, propaganda 0, and one life, not two',()=>{
    const ways={outrage:()=>{ outrage=mode.lim; },support:()=>{ home=0; homeFell=true; },propaganda:()=>{ bull=BULL_MAX; bullFell=true; },donkey:()=>{ beeHit(pal,0); },BeeBee:()=>{ beeHit(eric,0); },'all at once':()=>{ outrage=mode.lim; home=0; homeFell=true; bull=BULL_MAX; bullFell=true; }};
    for(const [k,f] of Object.entries(ways)){ fresh('strategy',2); offerT=T+9e9; run(1); outrage=40; home=30; bull=60; f(); run(.3); eq(vetoes,LIVES-1,k+': lives'); eq(state,'play',k); ok(outrage<1,k+': outrage '+outrage); ok(home>98,k+': support '+home); ok(bull<1,k+': propaganda '+bull); } });
  test('the free bombs from the plane hurt a donkey only when they fall almost on it, and a bomb you aim still reaches further',()=>{
    const w=WEAP[LEFT], near_=CONF.leftover_bombs.donkey_within; for(const [d,hurt] of [[near_-.3,true],[near_+.3,false]]){ fresh('rich',1); run(1); pal.x=1e4; strikeAt(eric.x+d,0,eric.z,w.r,w.dmg,w.id,null,0,{count:0}); eq(eric.hit!==null,hurt,d+' m away'); if(!hurt) eq(eric.sc,T,'he does not run'); }
    fresh('rich',1); run(1); pal.x=1e4; const b=WEAP.find(w=>w.id==='bomb'); strikeAt(eric.x+near_+.3,0,eric.z,b.r,b.dmg,b.id,null,0,{count:0}); ok(eric.hit!==null,'a bomb you aim'); });
  test('BeeBee: either of the two costs a life, and the forecast sees both',()=>{ for(const e of donkeys){ fresh('rich',1); const o=e===eric?pal:eric; o.x=1e4; ok(ericNear(V(e.x,0,e.z),WEAP[0]),'the aim does not see him'); ok(!ericNear(V(e.x+20,0,e.z),WEAP[0]),'too careful'); ericF=3; hurtEric(e.x,e.z,WEAP[0].r); ok(eric.hit!==null&&eric.who===e,'nothing happened'); run(1); eq(vetoes,2,'lives'); eq(eric.med,e===pal?1:0,'only the friend is flown out'); eq(eric.flown,0,'counted as a rescue'); eq(ericF,3,'followers for a donkey that was hurt'); } });
  test('BeeBee: every friend that he brings out makes the network bigger',()=>{ fresh('rich'); ericF=2; const L=[]; for(let n=0;n<3;n++){ L.push(friend().name); eric.sent=false; flyOut(); eq(flownLast,L[n],'who flew'); near(ericF,2+(n+1)*BEE.followers_per_friend,'followers'); } eq(new Set(L).size,3,'names'); ok(!L.includes(donkeyName()),'BeeBee flew'); eq(Game.state().donkey.evacuated,3,'state'); fresh(); eq(friend().name,HERD[0].name,'a new game starts with the first friend'); eq(eric.flown+eric.med,0,'count'); });
  test('BeeBee: a tower that falls on him counts, and the forecast says so',()=>{ let seen=0; for(let k=0;k<12&&seen<2;k++){ fresh('rich',4); const T_=builds.filter(b=>b.state==='up'&&tall(b)); const b=T_[k%T_.length]; b.hp=1; const way=WAYS.find(w=>w.n==='front'); eric.x=b.x; eric.z=HZ-2.4; if(!crushes(b,way,eric)||landsOn(b,way)) continue; seen++; const pt=V(b.x,1,b.z-b.d/2); const f=Game.forecast(b.n,{part:'base',falls:'front'}); ok(f.donkey,'no warning'); hit(b,9,b.x,1,b.z-b.d/2,3,'missile',undefined,way); ok(eric.hit!==null,'it fell beside him'); run(3); eq(vetoes,2,'lives'); } ok(seen,'no tower stands near enough'); });
  let updateEric_;
  test('BeeBee: the forecast is true for every weapon',()=>{ for(const [w,area] of [['missile',1],['bomb',1],['wp',2],['bunker',3],['thermo',4]]) for(const d of [2,6,9,13,20]){ fresh('rich',area); unlocked=true; ammo.fill(5); const b=builds.filter(b=>b.state==='up').sort((p,q)=>q.z-p.z)[1], y=b.tent?b.h:b.h/2; b.hp=99; eric.x=b.x+d; eric.z=b.z+b.d/2+1; eric.v=1; const says=Game.forecast(b.n,{weapon:w}).donkey; updateEric=(f=>dt=>{ if(eric.hit!==null) f(dt); })(updateEric_=updateEric); try{ Game.strike(b.n,{weapon:w,wait:9}); } finally{ updateEric=updateEric_; } eq(vetoes<3||eric.med>0,says,`${w}, ${d} m`); } unlocked=false; });
  test('a life lost to outrage brings it back to zero',()=>{ for(const id of ['strategy','quiet','time']){ fresh(id); outrage=mode.lim; run(.1); eq(vetoes,2,id+': lives'); ok(outrage<1,id+': outrage '+outrage); } });
  test('night: some people sleep outside, and come home at dawn',()=>{ fresh('rich'); const L=()=>builds.reduce((n,b)=>n+b.res.filter(p=>p.alive).length,0), a=L(); playT=DAY*(SUNUP-MORNING)-.2; run(1); ok(night,'no night'); const n=L(), w=builds.reduce((s,b)=>s+awayN(b),0); ok(n<a*.8&&n>a*.5,`${a} by day, ${n} at night`); eq(n+w,a,'somebody is lost'); eq(alive(),a,'the count of the living'); playT=DAY*(1-MORNING)-.2; run(1); ok(!night,'no morning'); eq(L(),a,'they did not come home'); });
  test('night: whoever slept outside lives, and walks on when the house is gone',()=>{ fresh('rich'); playT=DAY*(SUNUP-MORNING)-.2; run(1); const b=byX().sort((p,q)=>awayN(q)-awayN(p))[0], w=awayN(b), m=moved.length; ok(w>0,'nobody outside'); flatten(b); eq(awayN(b),w,'the strike reached them'); playT=DAY*(1-MORNING)-.2; run(1); eq(moved.length,m+w,'they are not on the road'); });
  test('night: in the camp there is nowhere else to sleep',()=>{ fresh('rich',0); playT=DAY*(SUNUP-MORNING)-.2; run(1); ok(night,'no night'); eq(builds.reduce((s,b)=>s+awayN(b),0),0,'people outside'); });
  test('three strikes and out',()=>{ fresh(); for(const n of [2,1]){ outrage=100; run(.1); eq(vetoes,n,'lives'); eq(state,'play','state'); ok(outrage<70,'outrage falls after a veto'); } outrage=100; run(.1); eq(state,'halt','state'); });
  test('a veto gives a life back, never more than three',()=>{ fresh(); const [i,j]=card_('Order a veto'); ok(!play(i,j),'worked with three lives'); vetoes=1; money=2; ready(); ok(play(i,j),'could not play'); eq(vetoes,2,'lives'); });
  test('Low outrage: the limit is lower',()=>{ fresh('quiet'); ok(mode.lim<100,'limit'); outrage=mode.lim; run(.1); eq(vetoes,2,'lives'); });
  test('no countdown in Strategy, a clock in Time trial',()=>{ fresh(); const v=voteT; run(60); eq(voteT,v,'clock'); eq(state,'play','state'); fresh('time'); const w=voteT; run(10); near(voteT,w-10,'clock',.2); });
  test('Unlimited money stays unlimited, Small budget starts with nothing',()=>{ fresh('rich'); money=0; run(.1); ok(money>90,'money'); fresh('poor'); eq(money,0,'money'); });
  test('a warning costs $50K and people run',()=>{ fresh(); const b=builds.slice().sort((a,b)=>b.res.length-a.res.length)[0], m=money, n=b.res.length; ok(sendWarning(b),'not sent'); near(money,m-.05,'money'); run(9); ok(b.res.filter(p=>p.alive).length<n,'nobody left'); ok(!sendWarning(b),'warned twice'); });
  test('live TV doubles outrage and counts each death once',()=>{ const O=on=>{ fresh(); live.on=on; live.t=T+99; const p=builds.find(b=>b!==live.b).res[0]; die(p,null,'strike'); eq(ledger.length,1,'one person'); return outrage; }; near(O(true)/O(false),2,'times'); });
  test('locked weapons and cards stay locked',()=>{ fresh(); wi=weapon('bunker'); ok(!fire(V(builds[0].x,5,builds[0].z)),'fired a locked weapon'); const C=CATS.findIndex(C=>C.L.some(c=>c.z>zi)), j=CATS[C].L.findIndex(c=>c.z>zi); ok(!play(C,j),'played a locked card'); });
  test('nothing arrives that was not bought: the stock runs out and stays empty',()=>{ fresh(); money=2; wi=0; const n=ammo[0], b=builds[0], F=()=>fire(V(b.x,5,b.z)); for(let i=0;i<n;i++){ ok(F(),'shot '+i+' did not fire'); run(WEAP[0].rl+.1); } eq(money,2,'shooting costs nothing, buying does'); ok(!F(),'fired for nothing'); for(let i=0;i<400;i++){ update(1/20); outrage=0; home=60; } eq(ammo[0]|0,0,'bombs out of thin air'); eq(money,2,'money'); ok(buy(0),'buy'); near(money,1.85,'one new missile'); eq(ammo[0],1,'not there at once'); money=.1; ok(!buy(0),'bought without money'); near(money,.1,'charged for nothing'); });
  test('buying: the price once, up to the shelf, several weapons at the same time',()=>{ fresh('strategy',3); money=20; const m=money; let c=0; for(const i of [0,1,2,3,4]){ ammo[i]=0; ok(buy(i),WEAP[i].name); c+=WEAP[i].cost; } near(m-money,c,'price',.001); run(30); for(const i of [0,1,2,3,4]) eq(ammo[i]|0,1,WEAP[i].name+' delivered'); money=99; let n=0; while(buy(0)) n++; eq(n,WEAP[0].max-1,'more than fits'); });
  test('Unlimited money refills by itself, the other modes never do',()=>{ for(const m of MODES){ fresh(m.id); wi=0; ok(fire(V(builds[0].x,5,builds[0].z)),'shot'); const a=ammo[0]|0; run(20); eq((ammo[0]|0)>a,!!m.rich,m.id); } });
  test('other drawers remain independent when the excuse slots fill',()=>{ CATS.forEach((C,i)=>{ fresh('rich',4); vetoes=1; for(const b of byX().slice(0,8)) flatten(b); outrage=30; vetoes=2; run(5); outrage=50; ready(); mic=2; const n=C.L.filter(c=>can(C,c)).length, p=played; for(let j=0;j<C.L.length;j++) if(can(C,C.L[j])) play(i,j); if(i===0){ eq(played-p,slotsOf(0)+1,'five excuses and regrets'); return; } if(i<4){ eq(played-p,3,C.n); return; } ok(n>4&&played-p>=n-2,`${C.n}: ${played-p} of ${n}`); }); });
  test('buying is instant, several in a row. Only the same weapon has to reload between two shots',()=>{ fresh('strategy',2); money=5; ammo[0]=ammo[1]=0; ok(buy(0)&&buy(0)&&buy(1),'three clicks'); eq([ammo[0],ammo[1]].join(),'2,1','stock'); const b=byX().at(-1), P=()=>V(b.x,5,b.z); wi=0; ok(fire(P()),'first shot'); ok(!fire(P()),'no reload'); eq(ammo[0],1,'a refused shot was used up'); wi=1; ok(fire(P()),'the other weapon had to wait'); wi=0; run(WEAP[0].rl+.1); ok(fire(P()),'after the reload'); });
  test('a card that sends weapons fills the stock and costs what it says',()=>{ fresh('strategy',4); for(const n of ['Weapons as a gift','Phone Washington','Phone London','Speak in Washington']){ ready(); const [i,j,c]=card_(n), g=c.g, was=WEAP.map((w,k)=>ammo[k]=0); ok(g,n+' sends nothing'); money=5; ok(play(i,j),n); near(money,5-(c.c||0),n+' price'); for(const [k,q] of crateList(g)) eq(ammo[k],q,n+' '+WEAP[k].name); ready(); for(const [k] of crateList(g))ammo[k]=WEAP[k].max; eq(cardStatus(CATS[i],c),i===2?'stocked':'ready',n+' with a full shelf'); } });
};
const ALL=()=>{
  test('every card can be played without an error',()=>{ CATS.forEach((C,i)=>C.L.forEach((c,j)=>{ fresh('rich',4); money=99; vetoes=2; for(const b of byX().slice(0,8)) flatten(b); run(5); ready(); if(c.after&&/^Stage/.test(c.n)) preT=T; try{ play(i,j); run(3); }catch(e){ throw new Error(c.n+': '+e.message); } ok(isFinite(money)&&isFinite(outrage),c.n+' broke a number'); })); });
  test('every weapon works in the last area',()=>{ WEAP.forEach((w,i)=>{ fresh('rich',ZONES.length-1); if(w.hide) ammo[i]=1; const b=builds[6]; wi=i; ok(fire(V(b.x,b.h,b.z)),w.name+' did not fire'); run(9); ok(builds.some(b=>b.state!=='up'||b.hp<b.hp0),w.name+' did no damage'); }); });
};
// the real page: real buttons, real keys, real drawing
const PAGE=()=>{ let ts=1000; half=1; const real=requestAnimationFrame; window.requestAnimationFrame=()=>0; const frames=s=>{ for(let i=0;i<s*30;i++) frame(ts+=33.4); }; quality=.55; resize();
  test('start: click Strategy',()=>{ sim=false; const b=[...document.querySelectorAll('#card [data-m]')]; eq(b.length,5,'modes'); b[0].click(); frames(1); eq(state,'play','state'); eq(mode.id,'strategy','mode'); eq(modeFromURL(new URL(location.href)),mode,'URL'); });
  test('paused reports over the same spot stay separate',()=>{
    const old=paused; paused=true; panelsNow();
    try{
      for(const s of ['People lived here','Pulled out alive','On fire']) label([[s,1]],W/2,H/2,'center');
      for(const [i,a] of labs.entries()) for(const b of labs.slice(i+1))
        ok(a.y+a.h<=b.y||b.y+b.h<=a.y,a.s+' overlaps '+b.s);
    }finally{ paused=old; }
  });
  test('the live broadcast explains the outrage multiplier',()=>{
    live.on=false; live.t=T-1; updateLive();
    tvRender(); ok(!/outrage|support/i.test($('tvl').textContent),'redundant caption');
    ok(/outrage doubles/i.test(STOP.loud().join(' ')),'warning');
  });
  test('a paused hover follows the pointer and stays above reports',()=>{
    const old=paused; paused=true;
    try{
      const a=frontier(), b=builds.find(b=>b!==a&&b.z>0), q=proj(b.x,b.h,b.z);
      mark={pt:V(a.x,a.h,a.z),b:a,t:T};
      cv.dispatchEvent(new PointerEvent('pointermove',{clientX:q[0],clientY:q[1]}));
      floats.push({s:'News',t:T,x:b.x,y:b.h,z:b.z}); frames(.15);
      ok(plan&&plan.one===aim.b&&plan.one!==a,'clicked building still owns hover');
      ok(labs.at(-1).s.startsWith(plan.one.label),'a report covered the hover');
      const badge=panels.find(([r])=>r.lock)?.[0]; ok(badge,'no lock badge');
      for(const r of labs) ok(r.x+r.w<=badge.left||r.x>=badge.right||r.y+r.h<=badge.top||r.y>=badge.bottom,'lock covered '+r.s);
      for(const b of builds) eq(U.sel.value[b.n],+(b===plan.one),'selected '+b.label);
      const aabb=U.scan.value[plan.one.n];
      near(aabb.x,plan.one.x,'scan centre'); near(aabb.z,plan.one.tent?0:plan.one.w/2,'scan width');
      wi=weapon('carpet'); view(.01);
      ok(plan.set.length>1,'one building for the entire strip');
      for(const b of builds) eq(U.sel.value[b.n],+plan.set.includes(b),'strip '+b.label);
    }finally{ paused=old; wi=0; mark=null; floats=[]; mx=my=-999; }
  });
  test('Space stops the world and starts it again',()=>{ key(' '); const t=T; frames(1); eq(T,t,'time'); key(' '); frames(1); ok(T>t,'still stopped'); });
  test('a click hires debaters and the clapperboard clears before the next broadcast',()=>{
    money=2; key('s');
    const btn=$('tray').querySelector('.grid').children[card_('Hire influencers to debate')[1]];
    ok(btn,'no card'); btn.click(); key('escape'); frames(.1);
    const scene=show.s;
    ok(scene===setPool.debate,'wrong scene');
    scene.t(.2); ok(scene.slate.visible,'no clapperboard');
    scene.t(TURN/1000-.1); ok(!scene.slate.visible,'still blocking the conversation');
    scene.t(0); ok(scene.slate.visible,'no slate on replay');
    show.t0-=6000; frames(.1);
  });
  test('Change the headline: one order becomes three independent sources',()=>{
    key('s');
    const button=$('tray').querySelector('.grid').children[card_('Change the headline')[1]];
    button.click(); key('escape'); frames(.1);
    eq(show.n,cardName('Change the headline'),'broadcast');
    const scene=show.s;
    ok(scene===setPool.flock,'wrong TV scene');
    const check=(t,count,announced)=>{
      scene.t(t);
      eq(scene.replies.filter(r=>r.visible).length,count,'replies at '+t);
      eq(scene.banner.visible,announced,'source count at '+t);
    };
    check(.2,0,false);
    ok(scene.G.getObjectByName('MEH')?.visible,'the goat speaks first');
    eq(scene.replies.map(r=>r.name).join(' '),'BAH BAH BAH','the sheep');
    check(.8,1,false); check(1.1,2,false); check(2,3,true); check(0,0,false);
    show.t0-=6000; frames(.1);
  });
  test('bombing with a drawer open: it stays open, and nothing slows down',()=>{ outrage=30; home=60; money=9; wi=0; ammo[0]=8; offer=null; $('tv').style.display='none'; key('s'); const b=builds.filter(b=>b.state==='up').find(b=>{ const q=proj(b.x,b.h,b.z), e=document.elementFromPoint(q[0],q[1]); return e===cv; }); ok(b,'no building beside the drawer'); const n=fired, q=proj(b.x,b.h,b.z), o={clientX:q[0],clientY:q[1],bubbles:true,pointerId:1}, click=()=>{ cv.dispatchEvent(new PointerEvent('pointerdown',o)); cv.dispatchEvent(new PointerEvent('pointerup',o)); }; click(); eq(fired,n,'first click'); click(); eq(fired,n+1,'strikes'); eq(open_,1,'drawer'); $('tray').dispatchEvent(new PointerEvent('pointerenter')); const t=T; frames(1); ok(T-t>.9,'time crawls: '+(T-t).toFixed(2)); key('s'); key('s'); frames(.2); eq($('cap').children[2].children.length>=1,true,'the statement before is gone'); ok(tvQ.length>=1||show,'no scene'); key('escape'); eq(open_,-1,'closed'); outrage=0; frames(6); });
  test('an empty weapon: a message in the middle, on the first click, with a way out',()=>{ goArea(2); offerT=T+9e9; updateCam(9); frames(.2); money=0; wi=0; ammo[0]=0; ammo[1]=2; outrage=0; home=60; const b=builds.filter(b=>b.state==='up').find(b=>{ const q=proj(b.x,b.h,b.z); return document.elementFromPoint(q[0],q[1])===cv; }), q=proj(b.x,b.h,b.z), o={clientX:q[0],clientY:q[1],bubbles:true,pointerId:1}, click=()=>{ cv.dispatchEvent(new PointerEvent('pointerdown',o)); cv.dispatchEvent(new PointerEvent('pointerup',o)); }; click(); const e=$('broke'), r=e.getBoundingClientRect(); eq(e.style.display,'block','message'); ok(/Not enough money/.test(e.textContent)&&!/left<|Use |bombs/i.test(e.textContent),'it offers another weapon: '+e.textContent); eq(e.querySelectorAll('button').length,1,'buttons'); ok(Math.abs(r.left+r.width/2-W/2)<20,'not in the middle'); wi=0; noStock(0); e.querySelector('button').click(); eq(open_,2,'Money'); shut(); money=9; noStock(0); ok(/None left/.test(e.textContent),e.textContent); e.querySelector('[data-b]').click(); near(money,8.85,'bought'); eq(ammo[0],1,'in stock'); money=9; ammo[0]=8; frames(.2); });
  test('the lighthouse and the water tower fall towards the house the aim names',()=>{ for(const [area,kind] of [[1,'light'],[2,'tower']]){ goArea(area); frames(.2); const p=things.find(p=>p.k===kind&&p.st==='up'&&thingHits(p).length); if(!p){ ok(kind!=='light','no lighthouse'); continue; } const b=thingHits(p)[0]; goneFx(p,b); const o=moving.find(o=>o.p===p&&o.f==='fall'); ok(o,'does not fall'); const d=V(0,1,0).applyAxisAngle(o.ax,1.4), q=V(b.x-p.x,0,b.z-p.z).normalize(); ok(d.x*q.x+d.z*q.z>.9,`${kind} falls away from ${b.label}`); frames(2); } goArea(1); frames(.3); });
  test('B, the bombs from Iran: the view stays as it is',()=>{ startGame(); offerT=T+9e9; frames(1); live=null; shake=0; frames(.1); const a=cam.quaternion.clone(), p=cam.position.clone(); offer=OFFERS[0]; ok(takeOffer(),'offer'); let t=0; while(t<8){ frames(.1); t+=.1; if(shake>0) break; // the first bomb has landed
    ok(cam.quaternion.angleTo(a)<.001,'the camera turned after '+t.toFixed(1)+' s'); ok(cam.position.distanceTo(p)<.01,'the camera moved'); } ok(t>1.5,'nothing was measured'); ok(t<6,'the bombs take too long: '+t.toFixed(1)); frames(9); ok(cam.quaternion.angleTo(a)<.01,'and afterwards'); });
  test('no plane leaves smoke or fire behind',()=>{ const n=t=>{ P.length=0; for(let i=0;i<t*30;i++){ T+=1/30; updateShots(1/30); } return P.length; }; clearAir(); buildZone(0); state='play'; fromIran(WEAP.find(w=>w.hide)); eq(n(COMES-.1),0,'from Iran'); clearAir(); state='play'; for(const k of ['jet','bomber']){ fly(k,V(0,0,0),V(1,0,0),60,40,30,1); eq(n(2),0,k); clearAir(); state='play'; } });
  test('the plane from Iran flies level over Gaza: it begins outside the picture, on the side of the wall, and leaves over the sea',()=>{ for(const a of [.5,2.2,-1.6]){ camAt=camA=a; camPt=camP=.68; updateCam(9); fromIran(WEAP.find(w=>w.hide)); const j=iranJet, o=new T3.Vector3(), at=t=>levelPos(j,t,o).clone(), in_=p=>{ const q=proj(p.x,p.y,p.z); return q[2]&&q[0]>0&&q[0]<W&&q[1]>0&&q[1]<H; }; const s=at(0), e=at(j.dur); ok(!in_(s),'it appears in the middle of the picture, view '+a); ok(!in_(e),'it disappears in the middle of the picture, view '+a); ok(s.z>HZ+60&&e.z<-HZ-60,`from ${s.z.toFixed(0)} to ${e.z.toFixed(0)}`); let near_=1e9; for(let t=0;t<j.dur;t+=.05){ const p=at(t); eq(p.y,s.y,'height'); near_=Math.min(near_,Math.hypot(p.x,p.z)); } ok(near_<12,'passes Gaza at '+near_.toFixed(0)); ok(s.y>Math.max(...builds.map(b=>b.h))&&s.y<80,'height '+s.y); clearAir(); } camAt=camA=.5; updateCam(9); state='play'; frames(1); });
  test('the share prices show the full names of the companies',()=>{ frames(.1); const B=[...$('mkt').children]; eq(B.length,10,'companies'); STOCKS.forEach((s,i)=>{ ok(B[i].textContent.includes(s.n),s.n); const b=B[i].querySelector('b'); ok(b.scrollWidth<=b.clientWidth+1||getComputedStyle(b).overflow==='visible','cut '+s.n); }); });
  test('one click on the yellow line moves it. Before that it says who is in the way',()=>{ const at=q=>{ for(const t of ['pointermove','pointerdown','pointerup']) cv.dispatchEvent(new PointerEvent(t,{clientX:q[0],clientY:q[1],bubbles:true,pointerId:1})); }, free=()=>lineTop().find(q=>q[0]>5&&q[0]<W-5&&q[1]>5&&q[1]<H-5&&document.elementFromPoint(q[0],q[1])===cv&&overLine(q[0],q[1]));
    Game.start('rich',{headless:false,seed:7}); offerT=T+9e9; updateCam(9); frames(.5); const n=fired; let q=free(); ok(q,'no block can be clicked'); brokeT=0; at(q); frames(.1); ok(/cannot move.*in the way/.test($('broke').textContent),$('broke').textContent); eq(lineT,-HX,'moved'); ok(!pendingLock,'locked a target');
    brokeT=0; $('broke').style.display='none'; for(const b of builds.slice().sort((a,b)=>a.x-b.x).slice(0,5)) flatten(b); mx=my=-999; frames(3); ok(lineCan(),'cannot move'); ok(lineTag,'no arrow on the line'); mx=lineTag[0]; my=lineTag[1]; frames(.1); ok(lineHot&&cv.style.cursor==='pointer','does not look clickable'); ok(labs.some(l=>/Move the yellow line/.test(l.s)),'label'); const x0=lineX; at(lineTag); frames(12); ok(lineX>x0+3,'did not move'); eq(fired,n,'fired'); ok(scrapM()>0,'no scrap to sell'); mx=my=-999; frames(.1); });
  test('a locked target shows the blast circle and every building it will hit',()=>{ Game.start('rich',{headless:false,seed:7}); offerT=T+9e9; goArea(2); updateCam(9); frames(.3); wi=1; ammo[1]=3; let hits=0, more=0;
    for(const b of builds.filter(b=>b.state==='up').slice(0,8)){ if(b.state!=='up') continue; const pt=V(b.x,b.h*.5,b.z+b.d/2); pendingLock={pt,b,weapon:1}; [mx,my]=proj(pt.x,pt.y,pt.z); let ring=0; const f=groundRing; groundRing=(...a)=>{ ring=a; return f(...a); }; try{ frames(.1); }finally{ groundRing=f; } if(!plan){ pendingLock=null; continue; } near(ring[2],WEAP[1].r*.62,'radius',.01); const set=plan.set.slice(), was=set.map(o=>o.hp), other=builds.filter(o=>o.state==='up'&&!set.includes(o)&&!plan.falls.includes(o)); for(const o of set) ok(U.sel.value[o.n]===1,o.label+' is not marked'); more+=set.length>1; const oh=other.map(o=>o.hp); ammo[1]=3; loadT[1]=-99; ok(fire(pt),'shot'); pendingLock=null; for(let i=0;i<60&&set.some((o,k)=>o.state==='up'&&o.hp===was[k]);i++) frames(.1); set.forEach((o,k)=>ok(o.state!=='up'||o.hp<was[k],o.label+' was marked and not hit')); hits++; } ok(hits>2,"shots "+hits); ok(more>0,'never more than one building'); wi=0; mx=my=-999; frames(1); });
  test('the side you click decides which way a tower falls, and no arrows',()=>{ Game.start('rich',{headless:false,seed:7}); offerT=T+9e9; goArea(4); const b=builds.find(tall), S=[[-1,0],[1,0],[0,-1],[0,1]]; wi=0; for(const [x,z] of S){ pendingLock={pt:V(b.x+x*b.w/2,b.h*.15,b.z+z*b.d/2),b,weapon:0}; const p=planAt(pendingLock); ok(p.push.nx===-x&&p.push.nz===-z,`${x},${z}: ${JSON.stringify(p.push)}`); plan=p; ok(/fall|Domino/.test(lockSays().map(q=>q[0]).join()),'the lock does not say where it falls'); } pendingLock=null; mx=my=-999; Game.start('strategy',{headless:false,seed:7}); offerT=T+9e9; frames(1); });
  test('a closed drawer is visible but cannot be read, and says where it opens when you ask',()=>{ const was=OPEN; OPEN=false; try{ startGame(); offerT=T+9e9; frames(.2); const look=()=>[...$('moves').querySelectorAll('button')].map(b=>b.hidden?'hidden':(b.classList.contains('lock')?'closed ':'open ')+(getComputedStyle(b).color==='rgba(0, 0, 0, 0)'?'blurred ':'')+b.title); for(let a=1;a<=4;a++){ goArea(a-1); live=null; frames(.2); const L=look(); CATS.forEach((C,i)=>{ const z=CONF.opens_in_area[C.key]; if(z>a) eq(L[i],'closed blurred Opens in area '+z,C.n+' in area '+a); else eq(L[i],'open '+C.note,C.n+' in area '+a); }); } goArea(1); live=null; frames(.2); brokeT=0; $('moves').querySelectorAll('button')[3].click(); frames(.1); eq(open_,-1,'it stays closed'); ok(/opens in area 3/.test(document.body.textContent)||brokeT>0,'it says why'); }finally{ OPEN=was; startGame(); goArea(1); offerT=T+9e9; frames(.1); } });
  test('pointing at a building shows little people inside, no names. T gives the names',()=>{ goArea(1); offerT=T+9e9; updateCam(9); frames(.2); live=null; coverage.left=0; wi=0; shut(); let n=0, seen=0; const f=label, d=drawPerson;
    const look=()=>{ let t=[], c=0; label=(L,...r)=>{ if(L.some(l=>/inside/.test(l[0]))) t=L.map(l=>l[0]); return f(L,...r); }; drawPerson=(...a)=>{ c++; return d(...a); }; try{ frames(.03); }finally{ label=f; drawPerson=d; } return [t,c]; };
    for(const b of builds){ const q=proj(b.x,b.h*.8,b.z+b.d/2); if(q[0]<350||q[0]>W-300||document.elementFromPoint(q[0],q[1])!==cv) continue; [mx,my]=q; mark=null; brokeT=0; expose=false; frames(.1); const [t,c]=look(); if(!t.length||!plan) continue; n++; seen+=c>0; const all=plan.set.flatMap(b=>b.res.filter(p=>p.alive)); ok(c<=all.length,`${c} figures for ${all.length} people`); eq(t.filter(l=>all.some(p=>l.startsWith(who(p)))).length,0,t.join('|')); ok(t.some(l=>/expected dead/.test(l)),'the estimate stays'); expose=true; const [u]=look(); expose=false; if(all.length) ok(u.some(l=>all.some(p=>l.includes(who(p)))),'no names with T: '+u.join('|')); }
    { const b=builds.find(b=>{ const q=proj(b.x,b.h*.8,b.z+b.d/2); if(q[0]<350||q[0]>W-300||document.elementFromPoint(q[0],q[1])!==cv) return false; [mx,my]=q; frames(.1); return aim?.b===b; }); ok(b,'no house to point at'); for(const p of b.res) Object.assign(p,{child:true,age:0,act:'asleep in a cot'}); let k=0; const c=drawCot; drawCot=(...a)=>{ k++; return c(...a); }; try{ frames(.03); }finally{ drawCot=c; } ok(k>0,'no cot'); }
    ok(n>2,'buildings '+n); ok(seen>n/2,`people drawn in ${seen} of ${n}`); eq(num(1,'floor'),'1 floor','one'); mx=my=-999; frames(1/30); });
  test('the two machines finish together and park by the line',()=>{ for(let a=0;a<ZONES.length;a++){ goArea(a); eq(lineCount()%2,0,'blocks in area '+(a+1)); } goArea(1); offerT=T+9e9; frames(.2); live=null; const on=()=>loaders.filter(m=>m.visible).length; eq(on(),0,'before'); for(const b of byX().slice(0,4)) flatten(b); frames(1); eq(on(),0,'only when it moves'); ok(Game.moveLine().ok,'line'); frames(.3); eq(on(),2,'while it moves'); eq(lineTag,null,'an arrow while it moves'); let apart_=0; for(let i=0;i<200&&lineJob;i++){ frames(.1); if(lineJob) apart_=Math.max(apart_,Math.abs(loaders[0].position.x-loaders[1].position.x)); } ok(!lineJob,'it never arrives'); ok(apart_>1.5,'both do the same at the same time: '+apart_.toFixed(1)); frames(2.6); eq(on(),2,'parked'); const parked=loaders.map(m=>m.position.clone()); lineFx(10); loaders.forEach((m,i)=>{ ok(m.visible&&m.position.distanceTo(parked[i])<.01,'a parked D9 vanished or drifted'); ok(Math.abs(m.position.x-lineX)<10,'backed out of frame'); }); ok(lineB.every(m=>Math.abs(m.position.x-ashore(clamp(lineX,-HX+1.2,HX-1.2),m.position.z))<.01),'blocks left behind'); });
  test('D9s take neighbouring blocks and leave parked harbour blocks alone',()=>{
    for(const area of [0,1,2]){
      goArea(area);
      const a=area===1?YARD.x:-HX+3, b=a+9, p=loaders.map(()=>({a:0,b:0,c:0,z:0,late:.5}));
      const todo=lineB.map((_,i)=>i).filter(i=>ashore(a,blockZ(i))!==ashore(b,blockZ(i)));
      const seen=new Set(), last=[];
      lineJob={a,b,d:1,p};
      for(let k=0;k<1200;k++){
        lineJob.t=k/1200; lineFx(0);
        loaders.forEach((L,c)=>{
          const i=lineB.findIndex(B=>Math.abs(B.position.z-L.position.z)<.01&&Math.abs(B.position.x-L.position.x-BLADE)<.01&&B.position.x>a+.1&&B.position.x<b-.1);
          if(i<0||last[c]===i) return;
          ok(!seen.has(i),'both drivers took '+i);
          if(last[c]!==undefined) eq(Math.abs(last[c]-i),1,'skipped a neighbour after '+last[c]);
          seen.add(i); last[c]=i;
        });
      }
      eq(seen.size,todo.length,'blocks moved in area '+(area+1)); lineReset();
    }
  });
  test('a D9 lifts its block with the blade, carries it in the air and puts it down on the other side',()=>{
    goArea(0); const a=-HX+3, b=a+12; lineJob={a,b,d:1,p:loaders.map(()=>({a:0,b:0,c:0,z:0,late:.5}))}; let up=0, carried=0;
    for(let k=0;k<1500;k++){ lineJob.t=k/1500; lineFx(0);
      loaders.forEach(L=>{ const h=L.blade.position.y*L.scale.y; if(h<.01) return; up=Math.max(up,h);
        const B=lineB.find(B=>Math.abs(B.position.x-L.position.x-BLADE)<.01&&Math.abs(B.position.z-L.position.z)<.01); ok(B,'the blade is up without a block');
        near(B.position.y-bumpAt(B.position.x,B.position.z),h,'block and blade',.01); if(B.position.x>a+1&&B.position.x<b-1){ carried++; ok(h>.5,'it pushes at '+h.toFixed(2)); } }); }
    ok(up>1.2,'lifted '+up.toFixed(2)); ok(carried>50,'never carried'); lineX=b; lineJob=null; lineFx(.05);
    ok(lineB.every(B=>Math.abs(B.position.y-bumpAt(B.position.x,B.position.z))<.01),'a block hangs in the air'); ok(loaders.every(L=>!L.blade.position.y),'the blade stays up'); lineReset();
  });
  test('D9 bodies and blades stay apart at different speeds, including turns and departure',()=>{
    for(const area of [0,1]){
      goArea(area);
      const clear=k=>{ const [l,r]=loaders.map(m=>new T3.Box3().setFromObject(m)); ok(!l.intersectsBox(r),'D9 overlap in area '+(area+1)+' at '+k); };
      for(const sign of [-1,0,1]){
        const p=loaders.map((_,c)=>({a:(c?-.1:.1)*sign,b:.024*sign,c:Math.PI*c,z:c,late:.75}));
        lineJob={a:-HX,b:HX,t:0,d:1,p};
        for(let k=0;k<600;k++){ lineJob.t=k/600; lineFx(0); clear(k); }
        lineX=HX; lineJob=null;
        for(let k=0;k<45;k++){ lineFx(.05); clear('exit '+k); }
      }
      lineReset();
    }
  });
  test('nothing yellow stands or drives on the water of the harbour, wherever the line is and wherever it goes',()=>{ goArea(1); offerT=T+9e9; frames(.2); live=null; const w=YARD.w-3.4, z1=YARD.z+(YARD.d-3.4)/2, wet=m=>Math.abs(m.position.x-YARD.x)<w/2+.8&&m.position.z<z1+.8; ok(basin(),'no harbour here'); const rows=lineB.filter(m=>m.position.z<z1).length; ok(rows>0,'no block in line with the water');
    const inside=YARD.x, past=YARD.x+YARD.w/2+9; for(const [a,b] of [[-HX,inside],[inside,past],[-HX,past],[-HX,HX]]){ let moved_=0; for(let k=0;k<=160;k++){ lineX=lerp(a,b,k/160); lineJob={a,b,t:k/20,d:8}; lineFx(.05); for(const m of lineB) ok(!wet(m),`a block on the water at ${m.position.x.toFixed(1)}, ${m.position.z.toFixed(1)}`); for(const m of loaders) if(m.visible){ moved_++; ok(!wet(m),`a machine on the water at ${m.position.x.toFixed(1)}, ${m.position.z.toFixed(1)}`); } } ok(moved_>100,'no machine'); lineJob=null; lineX=b; for(let k=0;k<50;k++){ lineFx(.05); ok(!lineB.some(wet)&&!loaders.some(m=>m.visible&&wet(m)),'on the water on the way home'); } } lineReset(); });
  test('the signal warning explains the glitch and shares the story cost and cooldown',()=>{
    goArea(1); ready(); money=3; bull=85; uiBull();
    const c=cardAt('release-an-old-intercept'), b=$('signal');
    ok(b&&!b.hidden&&b.textContent.includes(usd(c.c)),'no shortcut with a price');
    b.click(); uiBull(); near(bull,85+bullOf(c),'propaganda'); near(money,3-c.c,'cost');
    ok(!can(CATS[c.cat],c)&&b.textContent.includes(cardWait(CATS[c.cat],c)+'s'),'no shared cooldown');
    b.click(); near(money,3-c.c,'charged twice'); bull=0; uiBull(); ok(b.hidden,'still glitching'); ready();
  });
  test('the old documents can be released in area 1 already, while The story is closed',()=>{ const was=OPEN; OPEN=false; try{ startGame(); offerT=T+9e9; bull=0; frames(.2); ok($('signal').hidden,'the button is there without a bad signal'); bull=80; money=1; frames(.2); const b=$('signal'); ok(drawerShut(CATS[1]),'The story is open'); ok(!b.hidden&&!b.classList.contains('busy'),'locked: '+b.textContent); ok(!/Area/.test(b.textContent),b.textContent); b.click(); near(bull,80+bullOf(signalCard),'propaganda',1); } finally{ OPEN=was; startGame(); } });
  test('BeeBee TV is always on while nothing else is. The news comes first, and only the card counts as a broadcast',()=>{ const was=OPEN; OPEN=false; try{ startGame(); offerT=T+9e9; live=null; coverage.left=0; show=null; tvQ.length=0; frames(.3); live=null; tvRender(); const t=$('tv'); ok(t.offsetWidth>90&&/BeeBee TV/.test(t.textContent),'nothing on in area 1: '+t.textContent); ok(!beeOn(),'counts as a broadcast'); beeShow(); tvRender(); ok(beeOn()&&/followers/.test(t.textContent),'no broadcast'); startCoverage('strike'); tvRender(); ok(!/BeeBee TV/.test($('tvl').textContent),'BeeBee covers the news'); coverage.left=0; } finally{ OPEN=was; startGame(); } });
  test('the donkeys turn around slowly, and never back and forth',()=>{ goArea(2); offerT=T+9e9; let big=0, turns=0; eric.sc=-99; const was=donkeys.map(e=>e.go); for(let i=0;i<900;i++){ const a=donkeys.map(e=>e.th); outrage=0; home=60; updateEric(.05); T+=.05; donkeys.forEach((e,k)=>{ if(a[k]!==undefined&&e.th!==undefined) big=Math.max(big,Math.abs(e.th-a[k])); if(e.go!==was[k]){ turns++; was[k]=e.go; } }); } ok(big<.1,'he spins: '+big.toFixed(2)+' in one twentieth of a second'); ok(turns<=10,turns+' turns in 45 seconds'); });
  test('after dark a button on the television says that N is night vision. By day it is gone',()=>{ goArea(1); offerT=T+9e9; const b=$('nvB'), clock=playT; let k=0; while(darkNow()&&k++<200) frames(.5); nightShortcut(); ok(b.hidden,'there by day'); k=0; while(!darkNow()&&k++<400){ outrage=0; home=60; frames(.5); } ok(darkNow(),'no night'); frames(.1); ok(!b.hidden&&/N/.test(b.textContent)&&/Night vision/.test(b.textContent),'no button at night'); b.click(); ok(nv,'the click does nothing'); frames(.1); ok(b.classList.contains('on'),'it does not show that it is on'); b.click(); ok(!nv,'it stays on'); playT=clock; frames(.2); });
  test('support too low: the protest is all over the picture, more of them the lower it gets. A click kills, and the buttons stay free',()=>{ goArea(1); offerT=T+9e9; proClear(); const go_=h=>{ for(let i=0;i<400;i++){ home=h; outrage=0; proStep(.1); } return march.length; }; eq(go_(SOFT+3),0,'too early'); const few=go_(SOFT*.7), many=go_(1); ok(few>=2&&many>few&&many>=CONF.support.protesters_everywhere-2,few+' and then '+many); const xs=march.map(p=>p.e.getBoundingClientRect()); if(innerWidth>760) ok(xs.some(r=>r.left<innerWidth*.45)&&xs.some(r=>r.left>innerWidth*.6),'all in one place'); for(const b of $('moves').children){ const r=b.getBoundingClientRect(); ok(b.contains(document.elementFromPoint(r.left+r.width/2,r.top+8)),'they block a button'); } home=9; const n=ledger.length, p=march.find(p=>p.e.style.visibility!=='hidden'); p.e.click(); eq(ledger.length,n+1,'nobody died'); ok(!march.includes(p),'still there'); home=70; proStep(.1); eq(march.length+pros.length,0,'they stay'); home=60; });
  test('a bar close to its end: the button that helps pulses, and it can really be used',()=>{ goArea(2); offerT=T+9e9; const look=()=>{ helpAt=-9e9; uiHelp(); return [...document.querySelectorAll('.pulse')]; }; money=9; ammo.fill(2); bull=0; outrage=0; home=60; eq(look().length,0,'nothing is wrong'); outrage=mode.lim*.9; let L=look(); eq(L.length,1,'outrage'); const i=[...$('moves').children].indexOf(L[0]); ok(CATS[i].L.some(c=>can(CATS[i],c)&&worth(c)>0),'nothing in there helps'); outrage=0; home=SOFT-5; L=look(); eq(L.length,1,'support'); const j=[...$('moves').children].indexOf(L[0]); ok(CATS[j].L.some(c=>can(CATS[j],c)&&homeOf(c)>0),'nothing in there helps support'); home=60; bull=80; frames(.05); L=look(); ok(L.length===1&&L[0].id==='signal','propaganda'); bull=0; ammo.fill(0); money=0; L=look(); ok(L[0]===$('moves').children[2],'money'); money=9; ammo.fill(2); eq(look().length,0,'it goes on'); });
  test('high propaganda: the picture is a bad signal, not blood. It goes away with the propaganda',()=>{ goArea(1); outrage=0; bull=0; for(let i=0;i<60;i++) glitchView(.1); ok(U.gli.value.x<.01,'at 0'); bull=90; for(let i=0;i<60;i++) glitchView(.1); ok(U.gli.value.x>.3&&U.gli.value.x<.7,'at 90: '+U.gli.value.x); ok(document.body.classList.contains('glitch')!==CALM,'the panels'); ok(U.rage.value.x<.1,'red as well'); bull=0; for(let i=0;i<80;i++) glitchView(.1); ok(U.gli.value.x<.02&&!document.body.classList.contains('glitch'),'it stays'); });
  test('from area 3 on one machine is left: a warning says why, and the line takes longer',()=>{ const from=CONF.bulldozers.one_from_area-1; const at=i=>{ goArea(i); return [crew(),carryTime(20)/lineCount()]; }, two=at(from-1), one=at(from); eq(two[0],2,'machines before'); eq(one[0],1,'machines after'); ok(one[1]>two[1]*1.4,'it does not take longer: '+two+' / '+one); offerT=T+9e9; frames(.2); live=null; const on=()=>loaders.filter(m=>m.visible).length; for(const b of byX().slice(0,4)) flatten(b); frames(1); ok(Game.moveLine().ok,'line'); frames(.3); eq(on(),1,'machines on the screen'); const t0=T; for(let i=0;i<60&&lineJob;i++){ outrage=0; frames(.5); } ok(!lineJob,'it never arrives'); ok(T-t0>4,'too fast'); frames(2); eq(new Set(lineB.map(m=>m.position.x.toFixed(2))).size,1,'blocks left behind');
    dozTold=false; dozNews(); ok(dozTold&&$('cap').textContent.includes(CONF.bulldozer_says.one_left[0]),'no warning: '+$('cap').textContent); });
  test('a house that falls on the market tears its roofs down. No fire, and the stalls stay as wreckage',()=>{ goArea(2); offerT=T+9e9; frames(.2); live=null; const p=things.find(p=>p.k==='souk'); ok(p,'no market'); const near=[...builds].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]; const fire=builds.filter(b=>b.burn).length; collapse(near,near.x,near.z); for(let i=0;i<8;i++){ outrage=0; frames(1); } ok(builds.filter(b=>b.burn).length<=fire,'it started a fire'); eq(p.st,'down','the market'); });
  test('the aim promises no outrage for the thermobaric bomb, and for carpet bombing it says how to turn it',()=>{ goArea(3); offerT=T+9e9; updateCam(9); frames(.2); live=null; coverage.left=0; unlocked=true; const says=id=>{ wi=weapon(id); ammo[wi]=2; let t=''; for(const b of builds){ const q=proj(b.x,b.h*.8,b.z+b.d/2); if(q[0]<350||q[0]>W-300||document.elementFromPoint(q[0],q[1])!==cv) continue; [mx,my]=q; mark=null; brokeT=0; const f=label; t=''; label=(L,...r)=>{ t+=L.map(l=>l[0]).join('|')+'|'; return f(L,...r); }; try{ frames(.1); }finally{ label=f; } if(/expected dead/.test(t)) break; } return t; }; const a=says('thermo'), b=says('carpet'); wi=0; unlocked=false; mx=my=-999; ok(/Outrage \+0%/.test(a),a); ok(/Turn the map/.test(b),b); frames(.1); });
  test('buying with the mouse and the keyboard',()=>{ goArea(2); offerT=T+9e9; money=9; ammo[0]=2; ammo[1]=1; wi=0; frames(.1); const B=$('weap').querySelectorAll('.wpn'); B[1].querySelector('.buy').click(); eq(ammo[1],2,'button'); eq(wi,0,'buying changed the weapon'); key('e'); eq(ammo[0],3,'E'); near(money,9-.15-.35,'price',.001); eq(document.activeElement===document.body||!$('weap').contains(document.activeElement),true,'focus stays on the button'); ammo[0]=8; ammo[1]=2; frames(.1); });
  test('every click that does nothing says why',()=>{ const e=$('broke'), says=(f,re)=>{ brokeT=0; e.style.display='none'; f(); frames(.05); ok(e.style.display==='block'&&re.test(e.textContent),`${re}: ${e.style.display} ${e.textContent}`); }, sv=[money,ammo[0]]; vetoes=3; outrage=0; home=60; says(()=>$('weap').querySelector('button.lock').click(),/Locked.*reach area/);
    money=.05; drawer(4); says(()=>{ const [,,c]=card_('Airlift the donkeys'); c.r=0; $('tray').querySelector('.grid').children[card_('Airlift the donkeys')[1]].click(); },/Not enough money.*costs \$150K\. You have \$50K/); shut(); money=9;
    drawer(0); const k=CATS[0].L.findIndex(c=>c.id==='blame-hamas'); CATS[0].L[k].r=0; play(0,k); says(()=>play(0,k),/Too soon.*ready again in 1\d s/); shut(); wi=0; ammo[0]=2; loadT[0]=T+3; says(()=>fire(V(0,0,0)),/Reloading.*ready in \d+ s/); loadT[0]=-99; says(()=>{ mark=null; aim=null; mx=my=-999; key('w'); },/Warn whom/); [money,ammo[0]]=sv; money=9; ammo[0]=8; brokeT=0; frames(.2); });
  test('a life bar over every building that stands, none over the donkey',()=>{ const f=lifeBar, L=[]; lifeBar=(...a)=>L.push(a); try{ overlay(); } finally{ lifeBar=f; } const up=builds.filter(b=>b.state==='up'); eq(L.length,up.length,'bars'); up.forEach((b,i)=>eq([L[i][3],L[i][4]].join(),[b.hp0,b.hp].join(),b.label)); });
  test('the light tells the time: no sun, no day counter, no explanation in the panel',()=>{ frames(.1); ok(!$('sky')&&!/Day|lives|Yellow line|Each day/i.test($('stat').textContent),$('stat').textContent); const p=playT; playT=DAY*(SUNUP-MORNING+.18); outrage=0; frames(.2); ok(sky.intensity<lightsOf(zone).k*.8,'as bright as by day'); playT=DAY-1; frames(.2); playT=p; frames(.2); });
  test('the panel says only what is happening',()=>{
    const q=[quota.n,quota.of]; quota.n=1; quota.of=3; frames(.1);
    eq($('qt').querySelectorAll('svg').length,3,'ambulances'); eq($('qt').querySelectorAll('svg.hit').length,1,'filled'); eq($('qt').textContent.trim(),'','words'); ok(/1 of 3/.test($('qt').title),'no name for it'); [quota.n,quota.of]=q;
    eq($('land').children.length,ZONES.length,'areas'); eq($('land').querySelectorAll('.now').length,1,'this area'); ok($('place').contains($('land')),'areas are not at the top');
    ok(!/day/.test($('mM').textContent),$('mM').textContent);
    for(const [id,n] of [['tM',nMed()],['tJ',nPress()],['tW',displaced]]) eq($(id).parentNode.hidden,!n,id);
  });
  test('Buy and Sell stand next to each share price',()=>{
    const m=money, i=units.slice(); money=5; units=FLAT.slice(); const B=$('mkt').children; frames(.1); const T_=i=>B[i].querySelector('button'); eq(T_(0).textContent,'Buy','label'); T_(0).click(); near(money,4,'paid',.01); ok(units[0]>0,'nothing bought'); frames(.1); ok(B[0].classList.contains('own'),'not marked'); eq(T_(0).textContent,'Sell','label'); eq(T_(1).textContent,'Buy','label');
    price[0]*=1.5; frames(.1); ok(/\+\$/.test(B[0].textContent),B[0].textContent); T_(0).click(); ok(money>5.3,'profit '+money); money=.2; brokeT=0; T_(1).click(); ok(/Not enough money/.test($('broke').textContent),'no reason'); brokeT=0; money=m; units=i; frames(.2);
  });
  test('F opens Diplomacy, a click plays the card and its scene',()=>{ key('f'); eq(open_,3,'drawer'); const b=$('tray').querySelector('.grid').children[card_('Call Francesca a witch')[1]]; ok(b,'no such card'); b.click(); frames(.5); ok(show,'no scene'); eq($('tv').style.display,'block','TV'); key('escape'); eq(open_,-1,'drawer'); });
  test('a missile, a falling tower, a yellow line that moves',()=>{ const b=frontier(), x=lineX; money=9; for(let i=0;i<12&&b.state==='up';i++){ ammo[0]=8; wi=0; outrage=0; fire(V(b.x,b.h*.5,b.z)); frames(1.6); } eq(b.state,'down','building'); frames(4); ok(lineX>=x,'line'); });
  test('an achievement gets a banner of its own at once, also with a drawer open. The next one comes sooner',()=>{ told=[]; award=null; got=[]; brokeT=0; if(open_>=0) shut(); frames(.1); const e=$('award'); eq(e.style.display,'none','there before'); drawer(2); done('warn'); frames(.2); eq(e.style.display,'flex','no banner behind a drawer'); ok(e.textContent.includes('Achievement unlocked · 1 of '+RECORD.length)&&e.textContent.includes('Fair warning')&&e.querySelector('svg'),e.textContent); { const a=e.getBoundingClientRect(), t=$('tray').getBoundingClientRect(); ok(a.bottom<=t.top+1,`the banner (${a.bottom|0}) covers the drawer (${t.top|0})`); } shut(); done('scrap'); frames(AWARD_SHORT+.4); ok(e.textContent.includes('Circular economy')&&e.textContent.includes('· 2 of'),'the second one: '+e.textContent); frames(AWARD_TIME-.8); eq(e.style.display,'flex','the last one stays longer'); frames(1.4); eq(e.style.display,'none','it stays'); });
  test('the number of the weapon you hold buys one more of it',()=>{ goArea(2); const key=(k,o={})=>dispatchEvent(new KeyboardEvent('keydown',{key:k,code:'Digit'+k,...o})); money=5; ammo[0]=2; ammo[1]=1; wi=1; key('1'); eq([wi,ammo[0]].join(),'0,2','the first press takes it'); const m=money; key('1'); key('1'); eq(ammo[0],4,'bought'); near(m-money,WEAP[0].cost*2,'paid'); key('1',{repeat:true}); eq(ammo[0],4,'holding the key down buys on'); key('2'); eq([wi,ammo[1]].join(),'1,1','the other one'); key('2'); eq(ammo[1],2,'bombs'); money=0; key('2'); ok(ammo[1]===2&&/Not enough money/.test($('broke').textContent),'no reason given'); brokeT=0; wi=0; });
  test('pressing A or S again and again never blocks “Send regrets”',()=>{ if(open_>=0) shut(); for(const k of ['s','a']){ outrage=70; home=70; bull=0; money=2; for(let i=0;i<9;i++) key(k); frames(.1); if(open_>=0) shut(); outrage=70; home=70; frames(.1); const b=$('bR'), n=regrets.u; ok(b.offsetWidth>40&&!b.disabled,'no button after '+k); for(let i=0;i<3;i++) b.click(); eq(regrets.u,n+3,'regrets after '+k); } outrage=0; bull=0; home=60; running.length=0; });
  test('cards never change their place: not when they run, not when they are used, in every drawer',()=>{ goArea(4); offerT=T+9e9; money=30; outrage=60; home=60; for(let i=0;i<CATS.length;i++){ if(open_>=0) shut(); drawer(i); frames(.1); const B=[...$('tray').lastElementChild.children], at=()=>B.map(b=>b.hidden?'-':b.style.gridRow+'/'+b.style.gridColumn).join(' '), a=at(); let n=0; for(let k=0;k<4;k++){ const j=CATS[i].L.findIndex(c=>c!==regrets&&c!==netCard&&can(CATS[i],c)); if(j<0) break; B[j].click(); n++; frames(.8); eq(at(),a,CATS[i].n+' moved'); } ok(n>0,'nothing played in '+CATS[i].n); if(state!=='play') state='play'; outrage=60; home=60; } shut(); running.length=0; outrage=0; for(const C of CATS) for(const c of C.L){ c.at=-1; c.run=null; c.r=0; } });
  test('no label in the scene sticks out from behind an open drawer',()=>{ goArea(1); offerT=T+9e9; for(let i=0;i<CATS.length;i++){ if(open_>=0) shut(); drawer(i); mx=my=-999; const b=builds.find(b=>{ if(b.state!=='up') return false; const q=proj(b.x,b.h+4,b.z), r=$('tray').getBoundingClientRect(); return q[0]>r.left&&q[0]<r.right&&q[1]>r.top+10&&q[1]<r.top+60; }); if(b) live={b,p:reporter(),on:true,t:T+99}; frames(.1); const r=$('tray').getBoundingClientRect(); for(const l of labs) if(l.al==='center') ok(l.x>=r.right||l.x+l.w<=r.left||l.y>=r.bottom||l.y+l.h<=r.top,CATS[i].n+': '+l.s); } shut(); live=null; });
  test('squares have one size and stand in rows, however many there are',()=>{ goArea(4); offerT=T+9e9; for(let i=0;i<CATS.length;i++){ if(open_>=0) shut(); drawer(i); frames(.1); for(const b of $('tray').lastElementChild.children){ if(b.hidden||b.classList.contains('locked')) continue; const r=b.getBoundingClientRect(), Q=[...b.querySelectorAll('.pips i')].map(q=>q.getBoundingClientRect()), name=b.querySelector('.name').textContent; for(const q of Q){ ok(Math.abs(q.width-6)<.1&&Math.abs(q.height-6)<.1,name+': a square of '+q.width); ok(q.right<=r.right&&q.bottom<=r.bottom,name+': outside'); } const A=[...b.querySelectorAll('.terms>*')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()); for(let k=1;k<A.length;k++) ok(A[k].left>=A[k-1].right-.6,name+': overlaps'); } } shut(); });
  test('no text has a full stop before a colon',()=>{ const e=$('broke'); goArea(2); offerT=T+9e9; money=5; outrage=40; home=60; for(const C of CATS) for(const c of C.L){ if(c===regrets||c===netCard||c.z>lvl()) continue; for(const f of [()=>{ c.r=T+20; },()=>{ c.r=0; money=0; }]){ const m=money; f(); brokeT=0; cardNo(C,c); ok(!/[.”]:|\.\s*:/.test(e.textContent.replace(/”:/g,'')),e.textContent); money=m; c.r=0; } } brokeT=0; frames(.1); });
  test('statements stacked on the screen all have the same size',()=>{ goArea(2); offerT=T+9e9; outrage=60; home=60; for(let i=0;i<3;i++){ play(0,best(0)); frames(.4); } const L=[...$('cap').querySelectorAll('i')], b=$('cap').querySelector('b'); ok(L.length>1,'nothing stacked'); for(const i of L) eq(getComputedStyle(i).fontSize,getComputedStyle(b).fontSize,'size'); for(const c of CATS[0].L){ c.at=-1; c.run=null; c.r=0; } running.length=0; saids=[]; outrage=0; });
  test('the bombs from Iran: no “light”. BeeBee: no warning anywhere before it has happened once, then the aim and the offer say so',()=>{ goArea(2); beeKnown=false; offer=OFFERS[0]; frames(.1); const e=$('offer'), all=()=>labs.map(l=>l.s).join(' ')+$('ericPost').title+$('offer').textContent; ok(/Five bombs fall at random/.test(e.textContent)&&!/light/i.test(e.textContent),e.textContent); ok(!e.querySelector('.warn'),'warned too early');
    const b=builds.filter(b=>b.state==='up').sort((p,q)=>q.z-p.z)[0], look=()=>{ eric.x=b.x; eric.z=b.z+b.d/2+2; const L=[], f=label; label=(q,...a)=>{ L.push(...q.map(x=>x[0])); return f(q,...a); }; try{ wi=0; ammo[0]=5; pendingLock={b,pt:V(b.x,b.tent?b.h:b.h/2,b.z+b.d/2),weapon:0}; frames(.1); } finally{ label=f; } return L.join(' | '); }; let t=look(); ok(plan?.donkey,'he is not in reach'); ok(!/BeeBee is|costs a life/.test(t),t); beeKnown=true; t=look(); ok(/BeeBee is too close. That costs a life/.test(t),t); ok(/BeeBee/.test(e.querySelector('.warn')?.textContent),'no warning'); pendingLock=null; beeKnown=false; offer=null; offerT=T+9e9; ericReset(); frames(.1); });
  test('Buy is green, Sell is red',()=>{ goArea(3); offerT=T+9e9; money=5; frames(.2); const b=$('mkt').querySelector('.row button'), rgb=()=>getComputedStyle(b).backgroundColor.match(/[\d.]+/g).map(Number); let c=rgb(); eq(b.textContent,'Buy','label'); ok(c[1]>c[0]+40,'Buy: '+c); b.click(); frames(.2); c=rgb(); eq(b.textContent,'Sell','label'); ok(c[0]>c[1]+80,'Sell: '+c); b.click(); });
  test('a school is in the news without a journalist in the area: the television shows it, and it can be turned off',()=>{ goArea(2); offer=null; offerT=T+9e9; netT=0; netCard.r=0; live=null; show=null; tvQ.length=0; tvLost=null; outrage=0; startCoverage('School'); frames(.3); ok(!onAir()&&filmed(),'on air'); eq($('tv').style.display,'block','no television'); ok(/Live\s*School/.test($('tvl').textContent),$('tvl').textContent); ok(!$('cut').hidden,'no button'); $('cut').click(); live=null; frames(.2); ok(!filmed()&&liveMul()<=CONF.outrage.at_night,'still in the news'); netT=0; coverage.left=0; });
  test('a live report and a statement never share one picture: the screen is split',()=>{ goArea(3); offer=null; offerT=T+9e9; netT=0; netCard.r=0; tvLost=null; tvQ.length=0; if(show){ ST.remove(show.s.G); show=null; } const h=builds.find(b=>b.hosp); live={b:h,p:reporter(),on:true,t:T+99}; frames(.1); ok(!$('tv').classList.contains('split')&&$('chS').hidden,'split without a statement');
    playSet(0,cardAt('human-shields')||CATS[0].L[0]); frames(.1); const R=['tvs','tvl','tvs2','tvl2','cut'].map(id=>[id,$(id).getBoundingClientRect()]); for(const [id,r] of R) ok(r.width>30&&r.height>10,id+' is not visible'); for(let i=0;i<R.length;i++) for(let j=i+1;j<R.length;j++){ const [a,p]=R[i],[b,q]=R[j]; ok(Math.min(p.right,q.right)-Math.max(p.left,q.left)<1||Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)<1,a+' covers '+b); }
    ok(/Hospital/.test($('tvl').textContent)&&$('tvl2').textContent===show.n,'captions'); show.t0-=6000; frames(.1); ok(!$('tv').classList.contains('split')&&$('chS').hidden,'still split'); live=null; });
  test('after a building falls the screen says how many people no longer live there',()=>{ goArea(2); live=null; offerT=T+9e9; const b=builds.find(b=>b.state==='up'&&b.total>1), L=[], f=label; lastHit=null; label=(a,...r)=>{ L.push(a.map(q=>q[0]).join(' ')); return f(a,...r); }; try{ collapse(b,b.x,b.z); reportHit(b); frames(1.2); } finally{ label=f; } ok(L.some(t=>t.startsWith(`${b.total} people no longer live there.`)),L.slice(-3).join(' | ')); outrage=0; });
  test('the button on the television turns off the internet, and says when it is ready again',()=>{ offer=null; offerT=T+9e9; netT=0; netCard.r=0; CATS[4].r=0; outrage=0; ok(!CATS[4].L.some(c=>c===netCard&&placeOf(CATS[4],c)!=='gone'),'also in the drawer'); startCoverage('School'); frames(.2); const b=$('cut'); ok(!b.hidden&&b.offsetWidth>40,'no button'); const r=b.getBoundingClientRect(), t=$('tv').getBoundingClientRect(); ok(r.left>=t.left&&r.right<=t.right&&r.top>=t.top&&r.bottom<=t.bottom,'not on the television'); eq(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button'),b,'something covers it'); b.click(); frames(.2); ok(!onAir()&&T<netT,'still on air'); ok(b.hidden,'the button stays'); netT=0; startCoverage('School'); frames(.1); ok(/^\d+ s$/.test(b.querySelector('em').textContent),'no seconds'); brokeT=0; b.click(); ok(/ready again/.test($('broke').textContent),$('broke').textContent); coverage.left=0; brokeT=0; frames(.1); });
  test('the offer appears as a button, and the button works',()=>{ offer=null; offerN=0; offerT=T; frames(.3); const e=$('offer'); eq(e.style.display,'block','offer'); ok(/way back from Iran/.test(e.textContent),e.textContent); ok(/random/i.test(e.textContent),'random warning'); const n=fired, old=wi; e.querySelector('.free').click(); eq(fired,n+1,'one click'); eq(wi,old,'weapon'); frames(5);
    if(state==='stop'){
      eq(stopK,'loud','unexpected stop'); eq(shots.length,0,'premature vote');
      stopT-=2000; key('enter'); frames(.2);
    }
    eq(state,'play','after offer');
  });
  test('mode links round trip and ignore unknown modes',()=>{
    for(const m of MODES){
      const url=modeURL(m,new URL('https://example.org/game?x=1#help'));
      eq(url.searchParams.get('x'),'1','other parameters');
      eq(modeFromURL(url),m,m.id);
      eq(modeFromURL(modeURL(m,new URL('file:///game.html'))),m,'local '+m.id);
    }
    eq(modeFromURL(new URL('https://example.org/?gameMode=oops')),undefined,'unknown mode');
    history.replaceState(null,'','#gameMode=time-trial'); openingScreen();
    eq(state,'play','linked start'); eq(mode.id,'time','time trial');
    history.replaceState(null,'','#gameMode=infinite-money'); openingScreen();
    eq(mode.id,'rich','infinite money');
  });
  test('T shows names, context and the full number',()=>{
    // Isolate the counter from a live vote or delayed fire in the previous scenario.
    Game.start('strategy',{seed:7,headless:false}); frames(.2);
    clean_=true; die(builds.flatMap(b=>b.res).find(p=>p.alive),null,'strike'); clean_=false; frames(.1); const a=+$('tK').textContent; key('t'); frames(.1); eq(+$('tK').textContent,ledger.length,'with the truth on'); ok(a<ledger.length,'the counter found them'); key('t'); });
  for(let a=0;a<5;a++) test(`X goes to area ${a+1}, it runs, and it can be cleared`,()=>{ key('x'); $('dev').querySelector(`[data-a="${a}"]`).click(); vetoes=3; frames(1.5); eq(zi,a,'area'); eq(state,'play','state'); key('x'); $('dev').querySelector('[data-x="c"]').click(); key('x'); for(let i=0;i<30&&!['between','last'].includes(state);i++){ outrage=0; vetoes=3; frames(1); } eq(state,a<4?'between':'last','state'); if(a===4){ advance(); finT-=9000; advance(); eq(state,'end','after the flight'); } if(a<4) ok(/(people|person) no longer lives? there/.test($('card').textContent),'no card with the names'); });
  test('the report counts the donkeys, then BeeBee gets the last look',()=>{ eric.flown=1; ericF=3.4; over=performance.now()-60000; card(null); frames(.2); const t=$('card').textContent; ok(/Donkeys evacuated1/.test(t)&&/Children evacuated0/.test(t),'report'); const print=window.print; let prints=0;
    try{ window.print=()=>prints++; $('card').querySelectorAll('.endPoster button')[1].click(); }
    finally{ window.print=print; }
    eq(prints,1,'print request'); ok(!last,'printing closed the report');
    advance(); ok(last,'no last look'); frames(.5); eq($('card').style.display,'none','card'); last-=2000; advance(); eq(state,'intro','state'); ok(!last,'still looking'); });
  test('the last seat: when everything is flat BeeBee himself flies, then comes the ending',()=>{ $('card').querySelector('[data-m]').click(); goArea(ZONES.length-1); offerT=T+9e9; eric.flown=2; quota.n=quota.of; for(const b of builds) flatten(b); for(let i=0;i<40&&state!=='last';i++){ outrage=0; home=60; frames(1); } eq(state,'last','state'); ok($('card').textContent.includes(BEE_SAYS.last_seat[0]),'question'); eq(eric.flown,3,'only the friend goes first'); $('card').querySelector('.go').click(); frames(.1); eq(eric.flown,4,'he is on the plane'); ok(eric.home&&last,'no flight'); eq($('card').style.display,'none','the card is in the way'); flyAway(); eq(state,'last','a double click skips the flight'); last-=6000; frames(.1); finT-=9000; advance(); eq(state,'end','then the ending'); ok(!last,'the flight goes on'); over=performance.now()-60000; frames(.2); ok(/Donkeys evacuated4Every one of them/.test($('card').textContent),'report'); advance(); last-=20000; frames(.2); advance(); introCard(); });
  test('BeeBee gets a permanent shortcut in France and can post from it',()=>{
    $('card').querySelector('[data-m]').click(); const btn=$('ericPost'); frames(.1); ok(!btn.hidden&&new RegExp(`Airlift ${HERD[0].name}.*\\$150K`).test(btn.textContent),'no plane in area 1'); ok(!CATS[4].L.some(c=>c===flyCard&&placeOf(CATS[4],c)!=='gone'),'also in a drawer'); money=0; brokeT=0; btn.click(); ok(/Not enough money/.test($('broke').textContent)&&!eric.flown,'free'); brokeT=0; money=1; outrage=30; btn.click(); ok(eric.flown===1&&leaving_.up,'no plane'); frames(.1); ok(!btn.hidden&&/influencer/.test(btn.textContent),'no shortcut');
    outrage=40; money=5; btn.click(); frames(.1);
    ok(ericF&&/Post as /.test(btn.textContent),'no post button');
    const o=outrage; btn.click(); frames(.1); ok(outrage<o-1,'no relief');
    eq(open_,-1,'needed a drawer'); introCard();
  });
  half=2; if(HALF===2) sim=false;
  test('BeeBee sends a postcard from each new area',()=>{ $('card').querySelector('[data-m]').click(); airlift(); quota.n=quota.of; for(const b of builds) flatten(b); for(let i=0;i<30&&state!=='between';i++){ outrage=0; frames(1); } sim=true; nextZone(); sim=false; frames(9.5); ok(eric.m.visible&&pal.come>T&&!$('ericPost').hidden,'fresh donkeys and shortcut'); ok(show&&show.n===flownLast+', in France','no postcard'); });
  test('only the second centre click launches, a drag or cancelled press never fires',()=>{
    outrage=0; home=60; money=9; wi=0; ammo[0]=8; offer=null;
    const b=builds.filter(b=>b.state==='up'&&tall(b)).sort((a,b)=>b.z-a.z)[0]||frontier();
    frames(3); shots.length=0; const c=cam.position.clone(), n=fired, [x,y]=proj(b.x,b.h,b.z);
    const send=(type,dx=0,button=0)=>cv.dispatchEvent(new PointerEvent('pointer'+type,{clientX:x+dx,clientY:y,bubbles:true,pointerId:1,button}));
    send('move'); frames(.2); eq(fired,n,'hover fired'); ok(aim?.b,'missing aim');
    eq(U.sec.value.w,tall(aim.b)?1:0,'the lit part');
    send('down'); send('up'); eq(fired,n,'lock only'); frames(.3); ok(pendingLock?.b,'first click missed lock');
    const badge=panels.find(([r])=>r.lock)?.[0]; ok(badge&&markerCovered(badge.left+22,badge.top+26),'yellow marker over FIRE'); ok(!markerCovered(badge.right+12,badge.top+26),'unrelated marker hidden');
    { const f=g.arc, C=[]; g.arc=function(...a){ C.push(g.fillStyle); f.apply(g,a); }; const at=dx=>{ C.length=0; send('move',dx); frames(.05); return C.includes('#ff2418'); }; try{ ok(at(0),'FIRE is not red under the pointer'); ok(!at(90),'FIRE is red without the pointer'); }finally{ delete g.arc; } send('move'); }
    ok(getComputedStyle(cv).cursor!=='none','pointer vanished');
    key('escape'); ok(!pendingLock,'escape left lock armed'); send('down'); send('up'); eq(fired,n,'cancelled lock fired');
    send('down',42); send('up',42); eq(fired,n,'off centre');
    send('down'); send('up'); eq(fired,n,'retarget'); frames(.1);
    send('down'); send('up'); eq(fired,n+1,'second click'); eq(shots.length,1,'one missile');
    eq(lockText(),'INCOMING','confirmation');
    ok(cam.position.distanceTo(c)<1,'camera moved');
    send('down',0,2); send('up',0,2); send('down'); send('cancel'); send('up');
    send('down'); send('move',20); send('up',20); eq(fired,n+1,'stray launch');
    camAt=camA; send('move'); frames(2.1); eq(lockText(),'BOOM','impact');
    frames(.9); ok(!lockText(),'stuck lock');
  });
  test('the aircraft climbs and banks after its last release',()=>{
    const jet=fly('jet',V(0,0,0),V(1,0,0),60,40,30,1);
    jet.release=2; const t=T;
    try{
      T=jet.t0+1.9; updateShots(0); near(jet.m.position.y,60,'before release');
      T=jet.t0+3.5; updateShots(0); ok(jet.m.position.y>60&&Math.abs(jet.m.rotation.z)>.1,'level exit');
    } finally { T=t; jet.m.visible=false; jets.splice(jets.indexOf(jet),1); }
  });
  test('the next area: ruins on the left, new houses on the right, and the camera travels',()=>{ frames(.1); if(!nxt) goArea(zi); ok(nxt&&nxt.root.position.x>HX&&nxt.i===zi+1,'no next area'); ok(!nxt.root.visible&&U.fw.value.w>0&&U.fw.value.x>HX,'the next area is not in the fog'); const a=zi, r=root, st0=setTimeout; for(const b of builds) if(b.state==='up') collapse(b,b.x,b.z); quota.n=quota.of; for(let i=0;i<30&&state!=='between';i++){ outrage=0; home=60; frames(1); } window.setTimeout=f=>f(); nextZone(); window.setTimeout=st0; eq(zi,a+1,'area'); ok(past[0]===r&&r.position.x<-HX,'the ruins are gone'); frames(.2); const x=cam.position.x; frames(7); ok(cam.position.x>x+40,`the camera went from ${x.toFixed(0)} to ${cam.position.x.toFixed(0)}`); ok(!trip,'still travelling'); ok(root.visible&&U.fw.value.x>HX,'the new area is still in the fog'); frames(.1); eq(builds.filter(b=>b.mesh.geometry.attributes.aId.array[0]!==b.n).length,0,'building numbers'); outrage=0; });
  const stopTest=(why,re)=>{ frames(.2); eq(state,'stop','state'); eq($('card').style.display,'flex','card'); ok(re.test($('card').textContent),$('card').textContent.slice(0,160)); const t=T, n=fired;
    // Use the same simulated clock for the quick click and the later dismissal.
    const now=performance.now.bind(performance);
    try{ performance.now=()=>stopT+100; advance(); eq(state,'stop','a quick click closed it'); }
    finally{ performance.now=now; }
    frames(2); eq(T,t,'time runs behind the warning'); stopT-=2000; key('a'); eq(open_,-1,'a drawer opened behind it'); };
  test('outrage at the limit: everything stops, the page says why, and you go on with one life less',()=>{ vetoes=3; home=60; outrage=100; stopTest('loud',/Too much outrage.*You lost a life\. 2 left/); $('card').click(); eq(state,'play','state'); eq(vetoes,2,'lives'); near(outrage,0,'outrage',.5); near(home,100,'support',1); frames(.2); eq($('card').style.display,'none','card'); ok(show&&/Two lives left/.test(show.n),'no veto on TV'); });
  test('a life lost gives a poster of that moment, and an order goes to the shop',()=>{
    vetoes=3; home=60; outrage=100; frames(.2); eq(state,'stop','state'); const f=$('card').querySelector('.endPoster'), [order,print,save]=f.querySelectorAll('button'), img=f.querySelector('img');
    ok(img.src.startsWith('data:image/jpeg')&&img.src.length>150000,'poster '+img.src.length); ok(order.hidden,'an order button without a shop'); stopT-=2000; save.dispatchEvent(new MouseEvent('click',{bubbles:true})); eq(state,'stop','saving closed the card');
    const c=lossPoster('loud'), d=c.getContext('2d').getImageData(0,0,2400,1700).data; let lit=0; for(let i=0;i<d.length;i+=40000) lit+=d[i]>30; ok(c.width===2400&&c.height===3200&&lit>20,'an empty picture '+lit);
    PRINT_SHOP='https://shop.example/'; card(''); addPoster('loud'); ok(!$('card').querySelector('.endPoster button').hidden,'no order button'); PRINT_SHOP=''; stopT-=2000; stopGo(); eq(state,'play','state'); vetoes=2; outrage=0; frames(.2);
  });
  test('the propaganda bar is full: a surprise, nothing on the page tells you before. Everything stops, one life less, and it starts again at 0',()=>{ goArea(3); offerT=T+9e9; live=null; running.length=0; tvQ.length=0; vetoes=3; home=60; outrage=20; const i=CATS[0].L.findIndex(c=>c!==regrets&&can(CATS[0],c)); bull=BULL_MAX-bullOf(CATS[0].L[i])-3; frames(.1); ok(play(0,i),'card'); frames(.1); ok(lastWord(),'not full enough'); ok(!/life|lives|exceeded/i.test($('prop').textContent+$('prop').title),'the surprise is given away: '+$('prop').textContent+$('prop').title); eq(state,'play','too early'); const b=best(0); ok(b>=0&&play(0,b),'second card');
    stopTest('bull',/Bullshit level exceeded.*You lost a life\. 2 left/); eq(running.filter(q=>isTalk(q.card)).length,0,'still talking'); key('enter'); eq(state,'play','state'); eq(vetoes,2,'lives'); eq(bull,0,'propaganda'); eq(outrage,0,'outrage after the loss'); outrage=0; home=60; });
  test('the bull offers a real photograph: a warning first, “Not now” changes nothing, time stands still, and only looking lowers the bar',()=>{ goArea(2); offerT=T+9e9; offer=null; live=null; running.length=0; tvQ.length=0; vetoes=3; outrage=0; home=60; looked=0; const L=$('look'), ask=()=>$('offer').querySelector('.ask'), shown=()=>[...L.querySelectorAll('img')].map(i=>i.src);
    bull=CONF.propaganda.bull_asks_from-1; frames(.1); ok(!ask(),'too early'); for(const [i,p] of PHOTOS.entries()){ outrage=0; home=60; bull=80; frames(.1); ok(/brutality of war\?.*⚠/.test(ask()?.textContent),'no offer '+i); ask().click(); const t=T, b=bull;
      ok(L.textContent.includes(p.warning)&&/real/.test(L.textContent),'no plain warning'); eq(shown().join(),PHOTO_FILES[p.sign],'the photograph is there before a yes'); frames(1); eq(T,t,'time runs'); key('a'); eq(open_,-1,'a drawer opened behind it'); L.querySelector('.no').click(); eq(L.style.display,'none','not closed'); eq(bull,b,'“Not now” changed the bar'); eq(looked,i,'used up');
      key('v'); ok(L.querySelector('.sign'),'V'); key('escape'); eq(bull,b,'Escape changed the bar'); key('v'); L.querySelector('.see').click(); eq(shown().join(),PHOTO_FILES[p.photo],'photograph'); ok(!L.querySelector('svg'),'a joke beside it'); ok(p.credit&&L.textContent.includes(p.credit)&&$('photoBy').textContent.includes(p.credit),'no credit'); frames(.5); eq(T,t,'time runs behind the photograph'); L.querySelector('.no').click(); near(bull,b-CONF.propaganda.a_photo_takes,'propaganda',.5); eq(L.innerHTML,'','it is still in the page'); }
    bull=80; frames(.1); ok(!ask(),'a third time'); bull=0; looked=0; vetoes=2; frames(.1); });
  test('the poster fills the printed page: no rule for small windows hides or shrinks it on paper',()=>{ const R=[...document.styleSheets].flatMap(s=>[...s.cssRules]), P=R.filter(r=>r.media&&r.media.mediaText==='print').flatMap(r=>[...r.cssRules]), of=s=>P.find(r=>r.selectorText===s); ok(of('.endPoster').style.getPropertyPriority('width')==='important','a small poster on paper'); ok(of('.endPoster img').style.getPropertyPriority('display')==='important','no poster on paper'); const all=[...R]; for(const r of all) if(r.cssRules&&r.media&&!/screen|print/.test(r.media.mediaText)) for(const q of r.cssRules) ok(!(/endPoster img|bullish img/.test(q.selectorText||'')&&q.style.display==='none'),'hidden on paper too: '+q.selectorText); stopCard('bull'); const e=$('card').querySelector('.bullShow'); ok(R.some(r=>r.selectorText==='.endPoster .bullShow'&&r.style.display==='none')&&e,'the moving bull is printed as well'); stopT-=2000; stopGo(); });
  test('the bull on the toilet: on the page with the author’s words, and on the poster that is printed',()=>{ const v=vetoes, o=outrage; stopCard('bull'); const e=$('card').querySelector('.bullShow'); if(e) e.style.animation='none'; const r=e&&e.getBoundingClientRect(), T_=e&&e.textContent.replace(/\s+/g,' '); ok(e&&r.width>120&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1,'no bull on the screen'); ok(/TOO MUCH BULLSHIT\. Even I don’t buy this anymore\./.test(T_),T_); const img=$('card').querySelector('.endPoster img'); eq(getComputedStyle(img).display,'none','two pictures side by side'); ok(img.src.startsWith('data:image/jpeg'),'no poster to print');
    const c=document.createElement('canvas'); c.width=600; c.height=440; bullPicture(c.getContext('2d'),600,440); const d=c.getContext('2d').getImageData(0,0,600,440).data; let brown=0; for(let i=0;i<d.length;i+=4) if(Math.abs(d[i]-123)<6&&Math.abs(d[i+1]-63)<6&&Math.abs(d[i+2]-32)<6) brown++; ok(brown>500,'no bull on the poster: '+brown); stopCard('loud'); ok(!$('card').querySelector('.bullShow'),'the bull is on another warning'); stopT-=2000; stopGo(); vetoes=v; outrage=o; });
  test('support at 0%: the same warning from the other side',()=>{ outrage=0; homeAdd(-200); stopTest('soft',/You lost support at home.*This is the last one.*100%/); key('enter'); eq(state,'play','state'); eq(vetoes,1,'lives'); near(home,100,'support',1); vetoes=3; home=60; outrage=0; });
  test('the two bars run in opposite directions',()=>{ outrage=30; home=30; frames(.1); const f=id=>{ const i=$(id).children[1].getBoundingClientRect(), u=$(id).children[1].children[0].getBoundingClientRect(); return [u.left-i.left,i.right-u.right]; }, a=f('mO'), b=f('mH'); ok(a[0]<1&&a[1]>20,'outrage starts on the left: '+a); ok(b[1]<1&&b[0]>20,'support starts on the right: '+b); });
  test('both sliders are on the page, one under the other',()=>{ coverage.left=0; live=null; outrage=30; home=44; frames(.1); const a=$('mO').getBoundingClientRect(), b=$('mH').getBoundingClientRect(); ok(b.top>=a.bottom&&Math.abs(a.left-b.left)<2,'position'); ok(/Outrage overseas/.test($('mO').textContent)&&/Support at home4[34]%/.test($('mH').textContent),$('mH').textContent); eq([...document.querySelectorAll('.m i')].filter(e=>getComputedStyle(e).display!=='none').length,5,'bars'); const c=$('mM').getBoundingClientRect(), d=$('mF').getBoundingClientRect(); ok(d.top>=c.bottom&&Math.abs(c.left-d.left)<2,'money and flattened are not one under the other'); });
  test('a tower comes down on the graphics card and stays where it fell',()=>{ goArea(4); outrage=0; home=60; const b=builds.filter(tall)[0], n=b.pcs.length; ok(n>500,n+' pieces'); collapse(b,b.x+2,b.z+2,3,'missile'); ok(b.g,'it is not on the card'); for(let i=0;i<9;i++){ outrage=0; frames(1); } settleAll(); ok(!b.g&&!falling.length,'not read back'); const A=b.mesh.geometry.attributes.position.array; let top=-9,far=0,low=9,bad=0; for(let i=0;i<A.length;i+=3){ if(!isFinite(A[i]+A[i+1]+A[i+2])) bad++; top=Math.max(top,A[i+1]); low=Math.min(low,A[i+1]); far=Math.max(far,Math.abs(A[i]-b.x),Math.abs(A[i+2]-b.z)); } eq(bad,0,'broken numbers'); ok(top<11,`of a ${b.h.toFixed(0)} m tower something still hangs at `+top.toFixed(1)+' m'); ok(low>-4,'something sank to '+low.toFixed(1)); ok(far<b.h*2+20,'something flew '+far.toFixed(0)+' m'); eq(rowsUsed.reduce((a,b)=>a+b,0),0,'rows still taken'); });
  test('a computer without float textures still gets a ruin',()=>{ gpuOK=false; try{ const b=builds.filter(b=>b.state==='up'&&!b.tent).pop(); collapse(b,b.x,b.z,3,'missile'); for(let i=0;i<6;i++){ outrage=0; frames(1); } ok(!b.g&&!b.mesh.visible,'the building still stands'); ok(rubble.find(r=>r.b===b).k>.95,'no rubble'); } finally{ gpuOK=true; } });
  test('a strike that does not bring it down knocks pieces out, and they stay out',()=>{ const b=builds.filter(b=>b.state==='up'&&b.hp>3)[0]; hit(b,1,b.x,b.h*.5,b.z+b.d/2,8,'missile'); frames(4); settleAll(); eq(b.state,'up','state'); const c=()=>{ const A=b.mesh.geometry.attributes.position.array; let n=0; for(let i=1;i<A.length;i+=3) if(Math.abs(A[i]-b.p0[i])>1) n++; return n; }, n=c(); ok(n>50,'moved '+n); wake(b); frames(.2); settleAll(); ok(c()>=n*.9,'the hole closed'); outrage=0; });
  test('too much outrage: the picture swims, and stops when it is calm',()=>{ outrage=95; home=60; for(let i=0;i<3;i++){ outrage=95; frames(1); } ok(U.rage.value.x>.6,'rage '+U.rage.value.x); eq(document.body.classList.contains('rage'),!CALM,'rage animation must follow the motion preference'); for(let i=0;i<4;i++){ outrage=0; frames(1); } ok(U.rage.value.x<.05&&!document.body.classList.contains('rage'),'it does not stop'); });
  test('too little support: protesters stay by the support meter and affect the poll',()=>{ home=9; for(let i=0;i<14;i++){ home=9; outrage=0; frames(1); } ok(pros.length>=5,pros.length+' protesters');
    const poll=$('mH').getBoundingClientRect(), target=pros[0].e, r0=target.getBoundingClientRect(), before=home, deaths=ledger.length;
    ok(r0.left>=poll.left-2&&r0.right<=poll.right+2&&Math.abs(r0.top-poll.bottom)<35,'outside support');
    target.click(); ok($('pros').textContent.includes('🩸'),'missing marker'); ok(home>before&&ledger.length===deaths+1&&outrage>=1.5,'poll change and cost: '+outrage); { const p=$('prop').getBoundingClientRect(); ok(pros.every(q=>q.e.getBoundingClientRect().right<=p.left+1),'they walk on the propaganda bar'); } const b=$('weap').querySelector('button'), r=b.getBoundingClientRect(); ok(b.contains(document.elementFromPoint(r.left+20,r.top+8)),'they block the button'); for(let i=0;i<40&&pros.length;i++){ home=70; outrage=0; frames(1); } eq(pros.length,0,'they stay'); home=60; });
  const mouse=(t,x,y,o={})=>(document.elementFromPoint(x,y)||cv).dispatchEvent(new PointerEvent('pointer'+t,{clientX:x,clientY:y,bubbles:true,pointerId:1,button:t==='move'?-1:0,...o}));
  test('clicking fast around the protesters: a small explosion each time, no message, no target on the ground behind',()=>{ goArea(0); offerT=T+9e9; for(let i=0;i<9;i++){ home=9; outrage=0; frames(1); } ok(pros.length,'nobody protests'); const r=$('mH').getBoundingClientRect(), dead=ledger.length; brokeT=0; $('broke').style.display='none'; pendingLock=null; let n=0; document.querySelectorAll('.proPop').forEach(e=>e.remove());
    for(let i=0;i<14;i++){ const x=r.left-12+i*(r.width+22)/13, y=r.bottom+[38,50,44][i%3]; if(document.elementFromPoint(x,y)?.closest('.pro')) continue; mouse('move',x,y); mouse('down',x,y); mouse('up',x,y); n++; } ok(n>8,'too few free places: '+n); eq(document.querySelectorAll('.proPop').length,n,'explosions'); ok($('broke').style.display!=='block','a message: '+$('broke').textContent); eq(pendingLock,null,'a target behind the protest'); eq(ledger.length,dead,'a miss killed somebody');
    const p=pros[0], q=p.e.getBoundingClientRect(); mouse('down',q.left+9,q.top+15); mouse('up',q.left+9,q.top+15); eq(ledger.length,dead+1,'a hit counts once'); for(const e of pros.slice()){ home=PRO0+5; shootProtester(e); } ok($('broke').style.display!=='block','a message after the protest'); for(let i=0;i<5;i++){ home=70; outrage=0; frames(1); } proSeen=-9e9; ok(!proNear(r.left+20,r.bottom+40),'the ground stays blocked without a protest'); home=60; $('pros').textContent=''; });
  test('Shift and the mouse turn the view without a button, and the marked house stays marked',()=>{ goArea(2); offerT=T+9e9; shut(); updateCam(9); frames(.2); const b=builds.find(b=>{ const q=proj(b.x,b.h,b.z); return document.elementFromPoint(q[0],q[1])===cv&&castAt(q[0],q[1])?.b===b; }), q=proj(b.x,b.h,b.z), [x,y]=q; mouse('move',x,y); frames(.1); eq(aim?.b,b,'aim'); const a=camAt, p=camPt; mouse('move',x+40,y); eq(camAt,a,'it turned without Shift'); mouse('move',x,y); frames(.05);
    const S={shiftKey:true}; mouse('move',x+1,y,S); mouse('move',x+14,y,S); mouse('move',x+114,y-30,S); near(camAt,a-.6,'turned',.02); ok(camPt<p,'not tilted'); frames(.6); eq(aim?.b,b,'the house is no longer marked'); ok(turning(),'turning'); dispatchEvent(new KeyboardEvent('keyup',{key:'Shift',bubbles:true})); ok(!turning(),'still turning'); const c=camAt; mouse('move',x,y); eq(camAt,c,'it goes on turning');
    money=9; ammo[1]=1; const n=ammo[1]; dispatchEvent(new KeyboardEvent('keydown',{key:'@',code:'Digit2',shiftKey:true,bubbles:true})); eq(ammo[1],n+1,'Shift+2 buys'); mouse('move',x+60,y,S); mouse('move',x+130,y,S); mouse('move',x+190,y,S); eq(camAt,c,'buying turned the view'); mouse('move',x,y); camAt=camA=.5; camPt=camP=.68; });
  test('night vision: N after dark shows everybody who is there, in the houses and on the street, and goes off at dawn',()=>{ goArea(2); offerT=T+9e9; playT=DAY*.1; frames(.2); brokeT=0; key('n'); ok(!nv&&/not dark/.test($('broke').textContent),'by day'); playT=DAY*.62; frames(.3); const [o,h,d]=[outrage,home,ledger.length]; key('n'); ok(nv,'off'); frames(1); const want=builds.filter(b=>b.state==='up').reduce((s,b)=>s+warmIn(b),0)+crowd.filter(c=>c.go&&T>=c.t0).length; ok(want>20,'people '+want); ok(nvN>want*.95&&nvN<=want,`${nvN} drawn, ${want} there`); eq(ledger.length,d,'deaths'); near(outrage,o,'outrage',3); near(home,h,'support',3);
    { const px=()=>{ render(); const c=document.createElement('canvas'); c.width=c.height=40; const x=c.getContext('2d'); x.drawImage(R3.domElement,0,0,40,40); const D=x.getImageData(0,0,40,40).data; let r=0,G=0; for(let i=0;i<D.length;i+=4){ r+=D[i]; G+=D[i+1]; } return G/(r+1); }; const g1=px(); ok(g1>2,'not green: '+g1); key('n'); frames(1.2); const g0=px(); ok(g0<1.6,'still green: '+g0); } key('n'); ok(nv,'on again'); playT=DAY*1.02; frames(1.2); ok(!nv&&nvU===0,'still on by day'); eq(nvN,0,'drawn by day'); });
  test('the fog of war lies around every area, from the first one on, and leaves the wall and the ruins behind clear',()=>{ for(let i=0;i<ZONES.length;i++){ goArea(i); render(); const f=U.fr.value; ok(f.w===1&&f.x>8&&f.x<20,ZONES[i].name+': no fog'); ok(f.y>=24,ZONES[i].name+': the wall is in the fog'); eq(f.z>1e3,i>0,ZONES[i].name+': ruins'); ok(U.fw.value.w>0===i+1<ZONES.length,ZONES[i].name+': what comes next'); } });
  test('from low down the land has no edge: it melts into the sky, without a black band and without a hard line',()=>{ for(const [z,a] of [[0,.5],[2,-.6],[4,2.2]]){ goArea(z); playT=DAY*.2; frames(.1); camAt=camA=a; camPt=camP=.15; camZt=camZ=1; updateCam(9); render(); const c=document.createElement('canvas'); c.width=80; c.height=400; const x=c.getContext('2d'); x.drawImage(R3.domElement,0,0,80,400); const f=cam.position.clone(), d=V(); cam.getWorldDirection(d); d.y=0; d.normalize(); const h=proj(f.x+d.x*9e3,f.y,f.z+d.z*9e3)[1]/H*400|0, D=x.getImageData(0,h-60,80,75).data, row=j=>{ const L=[]; for(let i=0;i<80;i++){ const k=(j*80+i)*4; L.push(D[k]*.3+D[k+1]*.55+D[k+2]*.15); } return L.sort((p,q)=>p-q)[40]; }; const sky=row(20), near=[]; for(let j=52;j<66;j++) near.push(row(j)); ok(Math.min(...near)>sky*.55,`${ZONES[z].name}: a dark band at the horizon, ${Math.min(...near).toFixed(0)} against ${sky.toFixed(0)}`); } camAt=camA=.5; camPt=camP=.68; });
  test('several excuses at once: the squares stay where they are, only the bonus in the top bar changes',()=>{ goArea(4); offerT=T+9e9; live=null; running.length=0; bull=0; outrage=80; frames(.2); drawer(0); frames(.1); const G=$('tray').lastElementChild, all=()=>[...G.children].map(b=>{ const s=b.querySelector('.terms span'), r=s.getBoundingClientRect(); return b.hidden?'':[s.innerHTML.length,r.left|0,r.top|0,r.width|0].join(); }).join('|'), em=$('tray').querySelector('header em'); const a=all(); eq(em.textContent,'','a bonus for nothing'); let n=0; for(const c of CATS[0].L){ if(n<5&&c!==regrets&&can(CATS[0],c)){ play(0,CATS[0].L.indexOf(c)); n++; trayTick(); eq(em.textContent,n<4?'':n===4?'4 at once: +30%':'5 at once: +50%',n+' running'); } } eq(n,5,'excuses'); eq(all(),a,'the squares changed'); ok(em.title.includes('50%')&&!/propaganda/.test(em.title),'hover'); shut(); running.length=0; for(const c of CATS[0].L) c.run=null; });
  test('the propaganda bar is there from the first area, beside outrage, clear of the protesters under support, also with a drawer open. Three equal parts',()=>{ const was=OPEN; OPEN=false; try{ startGame(); offerT=T+9e9; frames(.2); const box=id=>$(id).getBoundingClientRect(), look=()=>{ const p=box('prop'), h=box('mO'); ok(p.width>90,'no bar'); near(p.top,h.top,'not in line with outrage',1); near(p.width,h.width,'another width',1); ok(p.left>=h.right+8&&p.left-h.right<40,'not right beside outrage: '+(p.left-h.right)); ok(document.elementFromPoint(p.left+p.width/2,p.top+p.height/2)?.closest('#prop'),'covered by '+document.elementFromPoint(p.left+p.width/2,p.top+p.height/2)?.outerHTML.slice(0,120)); }; look(); drawer(0); frames(.1); look(); shut();
    bull=0; uiBull(); eq($('prop').textContent,'Propaganda0%','empty'); bull=40; uiBull(); eq($('prop').textContent,'Bullshit level 140%','level 1'); bull=70; uiBull(); eq($('prop').textContent,'Bullshit level 270%','level 2'); { const e=$('prop').firstChild; ok(e.scrollWidth<=e.clientWidth+1&&e.children[0].getBoundingClientRect().right<=e.children[1].getBoundingClientRect().left,'the words and the number overlap'); } bull=0; uiBull(); near(BULL[0],100/3,'level 1',1); near(BULL[1],200/3,'level 2',1); }finally{ OPEN=was; startGame(); } });
  test('pointing at a card or buying weapons does not change the share prices on the screen',()=>{ goArea(3); offerT=T+9e9; money=5; frames(.2); const look=()=>[...$('mkt').children].map(r=>r.className+r.innerHTML).join('|'), a=look(); for(let i=0;i<CATS.length;i++){ if(drawerShut(CATS[i])) continue; drawer(i); for(const b of $('tray').querySelectorAll('.grid button')){ b.onpointerenter(); uiMarket(); eq(look(),a,'changed by '+b.textContent); b.onpointerleave(); } shut(); } });
  test('every card shows how long it is busy, and counts down from that number',()=>{ goArea(3); offerT=T+9e9; bull=0; money=20; ammo.fill(0); outrage=40; home=60; for(let i=0;i<CATS.length;i++){ if(drawerShut(CATS[i])) continue; drawer(i); const G=$('tray').lastElementChild; CATS[i].L.forEach((c,j)=>{ if(c===regrets||c===netCard||c===flyCard||['locked','used'].includes(cardStatus(CATS[i],c))) return; if(busyFor(c)) ok(/^\d+s$/.test(G.children[j].querySelector('.terms em').textContent),'no time on '+c.id); }); const j=CATS[i].L.findIndex(c=>c!==regrets&&c!==netCard&&c!==flyCard&&c.cd>0&&can(CATS[i],c)); if(j>=0){ const e=G.children[j].querySelector('.terms em'), t=e.textContent; if(CATS[i].L[j].uses===1&&CATS[i].L[j].once){ shut(); continue; } bull=0; play(i,j); trayTick(); eq(e.textContent,t,'it starts from another number: '+CATS[i].L[j].id); frames(3); ok(parseInt(e.textContent)<parseInt(t),'it does not count down: '+CATS[i].L[j].id); } shut(); } });
  test('share prices are there from the start, blurred, and say where they open',()=>{ const was=OPEN; OPEN=false; try{ startGame(); offerT=T+9e9; money=5; frames(.2); const e=$('mkt'), row=e.children[0]; ok(row.getBoundingClientRect().height>5,'not there'); ok(/blur/.test(getComputedStyle(row.firstElementChild).filter),'not blurred'); eq(row.title,'','a hover text'); eq(getComputedStyle(row.querySelector('button')).visibility,'hidden','the green button'); brokeT=0; row.click(); eq(money,5,'bought'); frames(.1); ok(/open in area/.test($('broke').textContent),'no reason'); goArea(CONF.opens_in_area.shares-1); frames(.2); eq(getComputedStyle(row.firstElementChild).filter,'none','still blurred'); }finally{ OPEN=was; startGame(); } });
  test('the drawer with achievements: H or the medal at the top. What is missing is blurred and says how to get it',()=>{ goArea(2); offerT=T+9e9; got=['dtap']; told=[]; frames(.1); eq($('bM').textContent.trim(),'1/'+RECORD.length,'count'); key('h'); frames(.1); const e=$('medals'), L=[...e.querySelectorAll('.one')]; ok(e.offsetHeight>100,'closed'); eq(L.length,RECORD.length,'all of them'); eq(L.filter(x=>!x.classList.contains('not')).length,1,'earned'); const n=L.find(x=>x.classList.contains('not')); ok(/blur/.test(getComputedStyle(n.querySelector('b')).filter)&&n.textContent.length>20,'missing one'); ok(e.scrollHeight<=e.clientHeight+1,'it scrolls'); drawer(0); frames(.1); eq(e.style.display,'none','two drawers'); $('bM').click(); eq(open_,-1,'two drawers'); key('escape'); eq(e.style.display,'none','Escape'); got=[]; });
  test('every wheel stands upright: its axle runs from left to right, and both sides are closed',()=>{ const B=new GB(); wheel(B,0,1,0,.4,.3); const xs=B.p.filter((_,i)=>i%3===0), ys=B.p.filter((_,i)=>i%3===1), zs=B.p.filter((_,i)=>i%3===2), w=L=>Math.max(...L)-Math.min(...L); near(w(xs),.34,'width',.02); near(w(ys),.8,'height',.03); near(w(zs),.8,'length',.03); const nx=B.n.filter((_,i)=>i%3===0); ok(nx.some(v=>v>.9)&&nx.some(v=>v<-.9),'one side is open'); ok(!/cyl\([^)]*,14,2\)/.test(mkD9.toString()+mkAmb.toString()+mkTruck.toString()),'a wheel across'); });
  test('Shift and drag move the map: the ground stays under the mouse, nothing is fired, the middle stays inside the area',()=>{ goArea(3); offerT=T+9e9; shut(); panX=panZ=panXt=panZt=0; updateCam(9); frames(.1); const S={shiftKey:true}, at=(x,y)=>{ _nd.set(x/W*2-1,-(y/H)*2+1,.5).unproject(cam).sub(cam.position).normalize(); const t=-cam.position.y/_nd.y; return [cam.position.x+_nd.x*t,cam.position.z+_nd.z*t]; }, x=W*.5, y=H*.55, a=camAt, p=camPt, n=fired; const g0=at(x,y); mouse('down',x,y,S); for(let i=1;i<=12;i++) mouse('move',x+i*6,y+i*3,S); mouse('up',x+72,y+36,S); updateCam(9); const g1=at(x+72,y+36); ok(Math.hypot(g1[0]-g0[0],g1[1]-g0[1])<4,`the ground slipped: ${g0.map(Math.round)} to ${g1.map(Math.round)}`); ok(Math.hypot(panX,panZ)>3,'it did not move'); eq(camAt,a,'it turned'); eq(camPt,p,'it tilted'); eq(fired,n,'fired'); ok(!pendingLock,'locked a target'); for(let i=0;i<60;i++) panBy(300,200); updateCam(9); ok(Math.abs(panX)<=HX&&Math.abs(panZ)<=HZ,'out of the area');
    mouse('down',x,y); mouse('move',x+60,y); mouse('up',x+60,y); ok(camAt!==a,'without Shift it does not turn'); panX=panZ=panXt=panZt=0; const arrow=(k,o={})=>dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,...o})), b=camAt; arrow('ArrowLeft',S); ok(Math.hypot(panXt,panZt)>1,'Shift and an arrow do not move it'); eq(camAt,b,'Shift and an arrow turn it'); arrow('ArrowUp'); ok(camPt>p,'the arrow up does not tilt'); goArea(4); updateCam(9); near(Math.hypot(panX,panZ),0,'a new area begins off centre',.01); camAt=camA=.5; camPt=camP=.68; });
  test('the aim: outrage and support each have a line in the colour of their bar, and the yellow line needs no words',()=>{ goArea(2); offerT=T+9e9; updateCam(9); frames(.2); wi=0; outrage=10; home=50; const f=label; let all=[]; label=(L,...r)=>{ all.push(...L); return f(L,...r); }; try{ for(const b of builds){ const q=proj(b.x,b.h*.8,b.z+b.d/2); if(q[0]<350||q[0]>W-300||document.elementFromPoint(q[0],q[1])!==cv) continue; [mx,my]=q; mark=null; brokeT=0; frames(.1); } paused=true; mx=my=-999; frames(.1); paused=false; }finally{ label=f; } const o=all.filter(l=>/^Outrage \+\d+%(, over the limit)?$/.test(l[0])), h=all.filter(l=>/^Support at home \+\d+%$/.test(l[0])); ok(o.length&&h.length,'no lines'); ok(o.every(l=>l[2]==='#ff3b30')&&h.every(l=>l[2]==='#77e3a6'),'colours'); ok(!all.some(l=>/yellow line|it falls$/i.test(l[0])),'old words'); });
  test('the shortcut sends all five grades of regret without a drawer',()=>{
    Game.start('strategy',{headless:false}); frames(.1);
    outrage=45; frames(.1); ok(/Outrage −5%/.test($('bR').title)&&$('bR').querySelector('.away.less'),'cost preview');
    for(const grade of REGRETS){
      ok($('bR').offsetWidth,'shortcut missing'); regrets.r=0; CATS[0].r=0; $('bR').click();
      eq(open_,-1,'drawer'); eq($('cap').children[0].textContent,grade,'statement');
    }
  });
  test('a card shows only what differs from normal: squares, a price, a bar with its seconds. The words are in the hover text',()=>{
    Game.start('strategy',{headless:false}); money=.05; drawer(1);
    const btn=n=>$('tray').querySelector('.grid').children[card_(n)[1]];
    const debate='Hire influencers to debate';
    ok(/\$250K/.test(btn(debate).textContent)&&btn(debate).classList.contains('short'),'price');
    ok(btn('make-eric-an-influencer').title.includes(said_('make-eric-an-influencer','needs')),'requirement');
    money=.245; trayTick(); ok(btn(debate).title.includes('$5K short'),'small shortfall');
    money=1; trayTick(); ok(btn(debate).classList.contains('ready'),'funded');
    eq(btn(debate).querySelectorAll('.away.less i').length,10,'one square for each percent'); eq(getComputedStyle(btn(debate).querySelector('.pips i')).borderRadius,'0px','round'); eq(btn(debate).querySelectorAll('.home.less i').length,2,'support dots');
    btn(debate).click(); trayTick(); { const e=btn(debate).querySelector('.terms em'), bar=btn(debate).lastElementChild; eq(e.textContent,'45s','timer'); eq(getComputedStyle(e).color,getComputedStyle(bar).backgroundColor,'the timer has another colour than its bar'); }
    for(const b of $('tray').querySelectorAll('.grid button')) ok(!/ready|free|locked|area|%/i.test(b.textContent.replace(b.querySelector('.name').textContent,'').replace(/\d+s/,'')),'words on the card: '+b.textContent);
    drawer(2); trayTick(); ok(!btn('Taxpayers').querySelector('.pips'),'squares for zero');
    drawer(0); trayTick();
    const n='We are the most moral army in the world.';
    { const q=btn('The computer chose the target.'); eq(q.title,'Opens in area 2','lock'); ok(/blur/.test(getComputedStyle(q.firstElementChild).filter),'not blurred'); }
    btn(n).click(); ok(btn(n).classList.contains('running'),'not running'); trayTick(); { const e=btn(n).querySelector('.terms em'); ok(/^\d+s$/.test(e.textContent),'no seconds'); eq(getComputedStyle(e).color,getComputedStyle(btn(n).lastElementChild).backgroundColor,'colour'); const t=btn(n).title.split('\n'); eq(t[0],n.replace(/\.$/,''),'title'); ok(!/·|\D0%/.test(btn(n).title),btn(n).title); }
    { const on=n=>btn(n).querySelectorAll('.once i.on').length, all=n=>btn(n).querySelectorAll('.once i').length, corner=n=>btn(n).querySelector('.corner'); eq(corner('Blame Hamas.').textContent,'∞','always'); eq([on('They use human shields.'),all('They use human shields.')].join(),'2,2','two uses'); eq([on(n),all(n)].join(),'1,2','one of two is used'); eq([on('War is hell.'),all('War is hell.')].join(),'1,1','one use');
      for(const m of ['Blame Hamas.','War is hell.']){ const b=btn(m).getBoundingClientRect(), c=corner(m).getBoundingClientRect(), e=btn(m).querySelector('.terms em').getBoundingClientRect(); ok(b.right-c.right<14&&c.top-b.top<12,m+' not in the upper right corner'); ok(b.right-e.right<14&&b.bottom-e.bottom<12,m+' time not in the lower right corner'); } }
    for(const k of ['Blame Hamas.','They are the terrorists.','War is hell.','It is self-defence.']) btn(k).click(); trayTick(); ok(/^5 at once: \+50%$/.test($('tray').querySelector('header em').textContent),'the bonus is not shown');
    const blocked=btn('They use human shields.'); ok(blocked.classList.contains('busy'),'no slot status');
    blocked.click(); ok(/5 of 5 are running.*ends in \d+ s/.test($('broke').textContent),'no feedback'); shut();
    { const c=cardAt(slug(n)); const was=c.run; c.run=null; drawer(0); const b=btn(n), r=b.getBoundingClientRect(); ok(!b.hidden&&getComputedStyle(b).visibility==='visible','it disappeared'); ok(!b.classList.contains('used')&&b.querySelector('.once i:not(.on)'),'one use is left'); shut(); c.run=was; }
    { const c=cardAt('war-is-hell'); ok(c.run,'it does not run'); drawer(0); const b=btn('War is hell.'); ok(b.classList.contains('used')&&!b.querySelector('.once i.on'),'the last use is gone: it is grey at once'); eq(b.querySelector('.terms em').textContent,'','it still counts down'); shut(); }
    // a second press on the drawer's key names the exact reason too
    brokeT=0; drawer(0); drawer(0); ok(/Excuses: 5 of 5 are running.*ends in \d+ s/.test($('broke').textContent),$('broke').textContent); shut();
    running.length=0; for(const c of CATS[3].L){ c.run=null; c.r=0; } money=0; vetoes=3; CATS[3].L.filter(c=>can(CATS[3],c)).forEach(c=>c.r=T+20);
    brokeT=0; drawer(3); drawer(3); ok(/Next: .* in \d+ s.*costs \$.*You have/.test($('broke').textContent),$('broke').textContent); shut();
  });
  test('an arrived ambulance uses the same hover and two click lock',()=>{
    Game.start('strategy',{headless:false,seed:4}); goArea(2); frames(1);
    // Use the open road at the end of an area, the same scenario as the quota picture.
    for(const b of builds) flatten(b);
    for(let i=0;i<24&&amb?.st!=='dig';i++){ outrage=0; frames(.5); }
    outrage=0;
    ok(amb?.st==='dig','no ambulance'); const [x,y]=proj(amb.x,1.2,amb.z);
    const send=t=>cv.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,pointerId:1}));
    send('pointermove'); frames(.15); ok(aim?.ambulance===amb,'missed hover '+state+' '+aim?.b?.label);
    ok($('quotaHint').textContent.includes('advance'),'no quota hint'); eq(U.sel.value[AMB_ID],1,'vehicle not selected'); eq(amb.m.geometry.attributes.aId.getX(0),AMB_ID,'mesh ID');
    const n=fired; send('pointerdown'); send('pointerup');
    eq(fired,n,'first click'); send('pointerdown'); send('pointerup'); eq(fired,n+1,'second click'); eq(lockText(),'INCOMING','lock feedback');
    frames(2.4); eq(dtaps,1,'arrival'); ok(Game.state().outrageBoostSeconds>0,'no ambulance timer'); eq(U.sel.value[AMB_ID],0,'stale selection');
  });
  test('a click on an ambulance next to a locked building locks the ambulance, it does not fire at the building',()=>{ Game.start('rich',{headless:false,seed:7}); goArea(1); offerT=T+9e9; live=null; updateCam(9); frames(.5); const send=q=>{ mx=q[0]; my=q[1]; for(const t of ['pointermove','pointerdown','pointerup']) cv.dispatchEvent(new PointerEvent(t,{clientX:q[0],clientY:q[1],bubbles:true,pointerId:1})); }; let seen=0;
    for(const w of [0,1]) for(const b of byX()){ if(b.state!=='up'||seen>w*2+1) continue; amb={x:b.x,z:b.z+b.d/2+2.2,crew:3,st:'dig',b,m:null,t:T}; let hitA=null, hitB=null; // two spots less than one FIRE circle apart: one on the ambulance, one on the house behind it
      for(let y=0;y<4&&!hitA;y+=.25){ const c=proj(amb.x,y,amb.z); if(document.elementFromPoint(c[0],c[1])!==cv||castAt(c[0],c[1])?.ambulance!==amb||overLine(c[0],c[1])) continue; for(let r=10;r<17&&!hitA;r+=1) for(let k=0;k<16&&!hitA;k++){ const q=[c[0]+r*Math.cos(k*.3927),c[1]+r*Math.sin(k*.3927)], a=castAt(q[0],q[1]); if(a?.b===b&&!overLine(q[0],q[1])&&document.elementFromPoint(q[0],q[1])===cv){ hitA=c; hitB=q; } } }
      if(!hitA) continue; wi=w; ammo[w]=5; loadT.fill(-99); mark=null; pendingLock=null; const n=fired; send(hitB); ok(pendingLock?.b===b,'the house is not locked'); send(hitA); eq(fired,n,'it fired at the building'); ok(pendingLock?.ambulance===amb,'the ambulance is not locked'); send(hitA); eq(fired,n+1,'the second click'); ok(mark?.chase===amb,'not at the ambulance'); seen++; shots=[]; pend=[]; jets=[]; pendingLock=null; mark=null; amb=null; }
    ok(seen>1,'never tried: '+seen); amb=null; outrage=0; mx=my=-999; });
  test('no weapons left and a click on an ambulance: it says none left, not that a target is missing',()=>{ Game.start('rich',{headless:false,seed:7}); goArea(1); offerT=T+9e9; live=null; updateCam(9); frames(.5); let q=null; for(const z of [HZ-1.5,MAIN]) for(let x=-HX+4;x<HX-4&&!q;x+=3) for(let y=.5;y<2.3&&!q;y+=.4){ amb={x,z,crew:3,st:'dig',b:builds[0],m:null,t:T}; const c=proj(x,y,z); if(!targetAt(x,z)&&document.elementFromPoint(c[0],c[1])===cv&&castAt(c[0],c[1])?.ambulance===amb&&!overLine(c[0],c[1])) q=c; } ok(q,'the ambulance is not on the screen');
    for(const w of [0,1]) for(const m of [5,0]){ wi=w; ammo[w]=0; money=m; pendingLock=null; brokeT=0; const n=fired; [mx,my]=q; for(const t of ['pointermove','pointerdown','pointerup']) cv.dispatchEvent(new PointerEvent(t,{clientX:q[0],clientY:q[1],bubbles:true,pointerId:1})); const t=$('broke').textContent; ok(t.includes(WEAP[w].name+': none left in stock')&&t.startsWith(m?'None left':'Not enough money'),`${WEAP[w].name}, $${m}M: ${t}`); eq(fired,n,'fired'); }
    amb=null; pendingLock=null; brokeT=0; outrage=0; mx=my=-999; });
  test('a click close to an ambulance locks the ambulance, with bombs too, and the label says what else is hit',()=>{ Game.start('rich',{headless:false,seed:7}); goArea(2); offerT=T+9e9; live=null; updateCam(9); frames(.5); let q=null; for(const z of [HZ-2.4,MAIN]) for(let x=-HX+5;x<HX-5&&!q;x+=2) for(const s of [1,-1]){ if(q) break; amb={x,z,crew:3,st:'dig',b:builds[0],m:null,t:T}; const c=proj(x,1,z), p=[c[0]+s*AMB_NEAR*.6,c[1]+AMB_NEAR*.6]; const o=amb; amb=null; const free=castAt(p[0],p[1]); amb=o; if(free&&!free.b&&!free.thing&&document.elementFromPoint(p[0],p[1])===cv&&!overLine(p[0],p[1])) q=p; } ok(q,'no place on the screen');
    for(const w of WEAP) if(!w.hide){ wi=WEAP.indexOf(w); const a=castAt(q[0],q[1]); eq(!!a?.ambulance,airborne(w),w.id); } wi=WEAP.findIndex(w=>w.id==='bunker'); amb.x=builds[0].x; amb.z=builds[0].z+builds[0].d/2+2.2; const P=ambPlan(); ok(P&&P.set.includes(builds[0]),'the house beside it is missing in the aim'); wi=0; eq(ambPlan(),null,'a missile hits nothing else'); amb=null; mx=my=-999; });
  test('text on the start page and on the last page can be selected, and selecting it does not go on',()=>{ for(const k of ['end','intro']){ if(k==='end'){ goArea(4); state='end'; over=performance.now()-9e9; endCard('end'); } else { state='intro'; introCard(); } const p=$('card').querySelector(k==='end'?'p':'.how'); eq(getComputedStyle(p).webkitUserSelect,'text',k); const s=getSelection(), r=document.createRange(); r.selectNodeContents(p); s.removeAllRanges(); s.addRange(r); ok(String(s).length>20,k+': nothing selected'); if(k==='end'){ p.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); s.removeAllRanges(); p.click(); eq(state,'end','the click that ends the selection went on'); } s.removeAllRanges(); } ok($('card').textContent.includes('Be careful not to hurt the donkey.'),'the donkey'); Game.start('rich',{headless:false,seed:7}); offerT=T+9e9; });
  test('a car, gas or a boat is hit with the same two clicks, and the aim says what it does',()=>{
    Game.start('rich',{headless:false,seed:7}); goArea(1); offerT=T+9e9; frames(1.5); const send=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{clientX:q[0],clientY:q[1],bubbles:true,pointerId:1})); let seen=0;
    const kinds=new Set();
    for(const p of things){ if(p.st!=='up'||kinds.has(p.k)) continue; mark=null; const q=[.5,.7,.85].map(k=>proj(p.x,p.h*k,p.z)).find(q=>{ if(document.elementFromPoint(q[0],q[1])!==cv) return false; mx=q[0]; my=q[1]; send('pointermove',q); frames(.1); return aim?.thing===p; }); if(!q) continue; kinds.add(p.k); seen++;
      const name=p.n||THING[p.k].n; ok(labs.some(l=>l.s.includes(name)),'no label for '+name); const n=fired; ammo[wi]=5; send('pointerdown',q); send('pointerup',q); eq(fired,n,'first click '+name); frames(.1); send('pointerdown',q); send('pointerup',q); eq(fired,n+1,'second click '+name); outrage=0; frames(4); eq(p.st,'down',name); }
    ok(kinds.has('light'),'the lighthouse was not reached: '+[...kinds]);
    ok(seen>1,'things reached with the mouse: '+seen); mx=my=-999; mark=null; });
  test('the lighthouse and the floodlights can be seen in every game',()=>{ for(let k=1;k<5;k++) for(const [a,w] of [[1,'light'],[3,'mast']]){ Game.start('rich',{headless:false,seed:k}); offerT=T+9e9; if(a) goArea(a); updateCam(9); const p=things.find(p=>p.k===w); let n=0; for(const f of [.55,.7,.85,.95]){ const q=proj(p.x,p.h*f,p.z); if(castAt(q[0],q[1])?.thing===p) n++; } ok(n>=2,`game ${k}: ${w}, ${n} of 4 points`); } Game.start('rich',{headless:false,seed:7}); offerT=T+9e9; frames(1); });
  test('carpet bombing over the market is about the whole strip, not about one roof',()=>{ Game.start('rich',{headless:false,seed:7}); offerT=T+9e9; goArea(2); unlocked=true; wi=WEAP.findIndex(w=>w.id==='carpet'); ammo[wi]=2; updateCam(9); frames(.2); const p=things.find(p=>{ if(p.k!=='souk') return false; const q=proj(p.x,p.h*.8,p.z); return document.elementFromPoint(q[0],q[1])===cv&&castAt(q[0],q[1])?.thing===p; }); ok(p,'no market roof in sight'); [mx,my]=proj(p.x,p.h*.8,p.z); mark=null; brokeT=0; frames(.1); ok(aim?.thing===p,'not aimed at'); ok(labs.some(l=>/^\d+ buildings/.test(l.s))&&!labs.some(l=>/Market roofs/.test(l.s)),'labels: '+labs.map(l=>l.s)); wi=0; unlocked=false; mx=my=-999; Game.start('rich',{headless:false,seed:7}); offerT=T+9e9; frames(1); });
  test('a click on the next area says which one comes next',()=>{ const n=fired, L=[]; for(let k=0;k<30&&!L.length;k++){ const q=proj(HX+GAP/2+4+k*3,0,-10+k%5*6); if(q[0]<innerWidth-4&&q[1]>4&&document.elementFromPoint(q[0],q[1])===cv) L.push(q); } ok(L.length,'the next area is not on the screen'); mark=null; brokeT=0; for(const t of ['pointerdown','pointerup']) cv.dispatchEvent(new PointerEvent(t,{clientX:L[0][0],clientY:L[0][1],bubbles:true,pointerId:1})); ok($('broke').textContent.includes(ZONES[zi+1].name+' is next'),$('broke').textContent); eq(fired,n,'fired'); });
  test('the About page opens and closes',()=>{ aboutShow(true); eq(getComputedStyle($('about')).display!=='none',true,'open'); ok($('trailer').src,'no trailer'); key('escape'); ok(!about_,'still open'); ok(!$('trailer').getAttribute('src'),'the trailer still plays'); });
  test('only the first BeeBee incident offers a screening, including on the last life',()=>{
    const start=()=>Game.start('strategy',{headless:false,seed:7}), hit=e=>{ beeHit(e,0); frames(.1); stopT=-9999; };
    start(); hit(pal); ok(!$('songPlayer'),'friend used the offer'); stopGo();
    hit(eric); ok($('card').querySelector('.stop video[controls]')?.paused,'missing inline player or autoplay'); const left=vetoes;
    stopGo(); eq(vetoes,left,'skip'); hit(eric); ok(!$('songPlayer'),'second offer');
    start(); vetoes=1; hit(eric); eq(state,'stop','appeal before game over'); ok($('songPlayer'),'missing appeal');
    stopGo(); eq(state,'halt','declined last life'); eq(vetoes,0,'declined refund');
  });
  test('Marsita grants lives on the golden spiral and keeps playing until the player leaves',()=>{
    Game.start('strategy',{headless:false,seed:7}); beeHit(eric,0); frames(.1); stopT=-9999;
    const left=vetoes, time=T;
    const video=$('songPlayer'); ok(video&&!video.closest('dialog'),'player must be inline'); video.click();
    frames(.2); eq(T,time,'game clock running'); eq(state,'stop','click through player');
    let now=performance.now(), at=0;
    Object.defineProperties(video,{paused:{value:false},currentTime:{get:()=>at}});
    const step=(seconds,skip=0)=>{ now+=seconds*1000; at+=seconds+skip; video.dispatchEvent(new Event('timeupdate')); };
    try{
      performance.now=()=>now; video.muted=true; step(0); step(10); eq(vetoes,left,'muted');
      video.muted=false; step(0); step(0,100); step(9.9); eq(vetoes,left,'too early');
      step(.2); eq(vetoes,left+1,'first life'); ok(video.isConnected,'closed at first reward');
      step(23); eq(vetoes,left+1,'too early for second'); step(1); eq(vetoes,left+2,'second life');
      step(38); eq(vetoes,left+2,'too early for third'); step(1); eq(vetoes,left+3,'third life');
      step(64); eq(vetoes,left+4,'fourth life');
      step(103); eq(vetoes,left+5,'fifth life');
      eq(document.querySelectorAll('.spiral .earned').length,5,'mosaic stages');
      step(600); eq(vetoes,left+5,'no farming on replay');
      $('card').querySelector('.stop .go').click(); eq(state,'play','resumed'); ok(!$('songPlayer'),'player still open');
      step(60); eq(vetoes,left+5,'stale player');
    } finally { delete performance.now; }
    frames(.1); eq($('lv').querySelectorAll('i.on').length,vetoes,'extra lives missing in HUD');
    beeHit(eric,0); frames(.1); ok(!$('songPlayer'),'offer repeated'); eq(vetoes,left+4,'lost one');
    eq($('card').querySelectorAll('.lv i.on').length,vetoes,'extra life missing from warning');
    Game.start('strategy',{headless:false,seed:7}); frames(.1); eq($('lv').children.length,LIVES,'bonus carried into next game');
  });
  half=HALF;
  test('nothing was written to the error console',()=>eq(ERRS.join(' | '),'','errors'));
};
// nothing may cover anything else, at any of the window sizes in run.py
const LAYOUT=()=>{ let ts=1000; window.requestAnimationFrame=()=>0; quality=.55; resize(); const frames=s=>{ for(let i=0;i<s*30;i++) frame(ts+=33.4); };
  const inStat=()=>getComputedStyle($('ericPost')).position!=='absolute'; // in low windows the donkey's button stands next to the counters
  const box=id=>{ const e=$(id), c=getComputedStyle(e); if(c.display==='none'||+c.opacity<.05) return null; const r=document.createRange(); r.selectNodeContents(e); const b=(id==='tray'?e:r).getBoundingClientRect(); return b.width>2&&b.height>2?b:null; };
  const apart=(ids,must)=>{ if(ids.includes('stat')&&!inStat()){ const S=['clk','ericPost','toll','pt','mission','mkt']; ids=ids.flatMap(i=>i==='stat'?S:[i]); must=must.flatMap(i=>i==='stat'?['clk','ericPost']:[i]); } for(const id of must) ok(box(id),`#${id} is not visible`); const L=ids.map(id=>[id,box(id)]).filter(q=>q[1]); for(const [id,b] of L) ok(b.left>=-1&&b.top>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,`#${id} leaves the window`); for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const [a,p]=L[i],[b,q]=L[j], w=Math.min(p.right,q.right)-Math.max(p.left,q.left), h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top); ok(w<3||h<3,`#${a} and #${b} overlap by ${w.toFixed(0)} x ${h.toFixed(0)}`); } };
  const base=['tools','meters','stat','weap','moves'], long='Israel has the most moral army in the world, and it regrets every single one of these buildings.', set=()=>{ $('cap').style.transition='none'; say(long,'',9); };
  sim=false; $('card').querySelector('[data-m]').click(); frames(1);
  test('wedding points leave the mission and shares in place',()=>{
    const tops=()=>['mission','mkt'].map(id=>$(id).getBoundingClientRect().top).join();
    const before=tops(); addPts(POINTS.wedding,0,0); uiTick();
    eq(tops(),before,'first points moved the sidebar'); pts=0; uiTick();
  });
  test('the signal shortcut is visible beside the meters',()=>{
    bull=85; frames(.1); apart(['tools','prop','signal','mM','mF','tv','ericPost'],['signal']);
    bull=0; frames(.1);
  });
  test('BeeBee fits below the clock after airlift',()=>{
    airlift(); frames(.2); apart(base,['stat']); ok(box('ericPost'),'no Eric');
    ericF=2.1; frames(.1); apart(base,['stat']); ericF=0; eric.sent=false; eric.flown=0; ericReset(); frames(.1);
  });
  test('the main screen with TV, caption and offer',()=>{ offerT=T; offer=null; frames(.2); playSet(0,CATS[0].L[0]); set(); frames(.2); apart([...base,'tv','cap','offer'],['tv','cap','offer']); });
  test('the second offer fits alongside the regrets shortcut and area name',()=>{
    offer=OFFERS[0]; set(); frames(.2);
    apart([...base,'place','tv','cap','offer'],['offer','place','tools']);
    ok(box('bR'),'no regrets shortcut');
    offer=null; offerT=T+50;
  });
  test('three statements at once',()=>{ say('We regret the loss of innocent life and we will look into it.','',9); said={s:$('cap').children[0].textContent,d:-3,t:T}; say('It is a proportionate response.','',9); said={s:$('cap').children[0].textContent,d:-2,t:T}; set(); frames(.2); eq($('cap').children[2].children.length,2,'lines'); apart([...base,'tv','cap'],['cap']); });
  test('the split screen fits: live and a statement at once, with an offer below, and above a drawer',()=>{ const was=live; netT=0; tvLost=null; if(show){ ST.remove(show.s.G); show=null; } tvQ.length=0; const b=builds.find(b=>b.state==='up'); live={b,p:reporter(),on:true,t:T+99}; const c=CATS[0].L.slice().sort((a,b)=>b.n.length-a.n.length)[0]; playSet(0,c); offer=OFFERS[0]; set(); frames(.2); ok($('tv').classList.contains('split'),'not split'); apart([...base,'tv','cap','offer'],['tv','offer']); offer=null; if(innerWidth>760){ drawer(0); frames(.1); apart(['tools','meters','tray','tv'],['tv','tray']); shut(); } live=was; show.t0-=6000; frames(.1); });
  test('the money message fits',()=>{ const m=money; money=0; ammo[0]=0; noStock(0); frames(.1); apart(['tools','meters','broke','moves'],['broke']); brokeT=0; money=m; ammo[0]=8; frames(.1); });
  test('the achievement banner covers nothing',()=>{ if(open_>=0) shut(); set(); offer=OFFERS[0]; coverage.left=9; startCoverage('School'); for(const r of RECORD){ told=[r.id]; got=RECORD.map(r=>r.id); award=null; $('award').style.animation='none'; brokeT=0; frames(.7); eq($('award').style.display,'flex','no banner'); apart(['tools','meters','stat','weap','moves','tv','offer','cap','award'],['award']); } told=[]; award=null; coverage.left=0; offer=null; frames(.1); });
  test('the achievement banner stays at the right, also with a drawer open and the television on: never on the text in the middle',()=>{ if(innerWidth<=760) return; if(open_>=0) shut(); set(); offer=null; coverage.left=9; startCoverage('School'); drawer(0); play(0,best(0)); told=[RECORD[0].id]; got=[RECORD[0].id]; award=null; $('award').style.animation='none'; brokeT=0; frames(.7); eq($('award').style.display,'flex','no banner'); const a=$('award').getBoundingClientRect(), t=$('tray').getBoundingClientRect(); ok(innerWidth-a.right<40,'not at the right: '+a.right); ok(a.bottom<=t.top+1,`it covers the drawer: ${a.bottom} > ${t.top}`); apart(['cap','award','tray'],['award']); shut(); told=[]; award=null; coverage.left=0; for(const c of CATS[0].L){ c.at=-1; c.run=null; c.r=0; } running.length=0; frames(.1); });
  test('the drawer with achievements: all of them, nothing covered',()=>{ got=RECORD.map(r=>r.id); medals(true); frames(.2); const e=$('medals'), r=e.getBoundingClientRect(); ok(innerWidth<761||e.scrollHeight<=e.clientHeight+1,`it scrolls: ${e.scrollHeight} in ${e.clientHeight}`); ok(r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,'outside'); apart(['tools','meters','weap','moves','medals'],['weap','moves','medals']); medals(false); got=[]; frames(.1); });
  test('paused',()=>{ key(' '); frames(.1); apart(['tools','meters','stat','weap','moves','pau'],['pau']); key(' '); });
  for(let i=0;i<5;i++) test('drawer '+CATS[i].n,()=>{ drawer(i); if(innerWidth>760){ playSet(0,CATS[0].L[0]); say('We regret the loss of innocent life.','',9); said={s:$('cap').children[0].textContent,d:-3,t:T}; say('It is a proportionate response.','',9); } frames(.2); apart(['tools','meters','tray','moves',...(innerWidth>760?['tv','cap']:[])],['tray']); shut(); });
  test('a drawer is as high as its cards, all have the same width and lower edge, and every open card is on one page',()=>{
    let size=''; for(let i=0;i<CATS.length;i++){
      drawer(i); const t=$('tray'), box=t.getBoundingClientRect(), seen=new Set(); const at=[box.left,box.bottom,box.width].map(Math.round).join(); if(size) eq(at,size,CATS[i].n); size=at; if(t.querySelector('nav').hidden){ const low=Math.max(...[...t.querySelectorAll('.grid button')].filter(b=>!b.hidden).map(b=>b.getBoundingClientRect().bottom)); ok(box.bottom-low<12,`${CATS[i].n}: ${Math.round(box.bottom-low)} pixels of empty room`); }
      for(let k=0;k<20;k++){ for(const b of t.querySelectorAll('.grid button')) if(!b.hidden){ const r=b.getBoundingClientRect(); ok(r.bottom<=box.bottom+1&&r.right<=box.right+1&&r.height>=46,CATS[i].n+' outside: '+b.textContent); seen.add(b); } if(!flip(1)) break; }
      eq(seen.size,CATS[i].L.filter(c=>placeOf(CATS[i],c)==='open').length+[...seen].filter(b=>b.classList.contains('locked')).length,'cards of '+CATS[i].n); const nav=t.querySelector('nav'); eq(nav.hidden,page_===0,'arrows'); if(innerWidth>=1280) ok(nav.hidden,CATS[i].n+' has two pages in area '+(zi+1)); ok(t.scrollHeight<=t.clientHeight+1,'scrolls'); shut();
    }
  });
  test('a drawer never covers the weapons, and they keep their size',()=>{ const M=()=>[...$('weap').querySelectorAll('.wpn')].map(b=>{ const r=b.getBoundingClientRect(); return [r.left,r.top,r.width,r.height].map(Math.round).join(); }).join('|'); shut(); frames(.1); const a=M(); for(let i=0;i<CATS.length;i++){ drawer(i); frames(.1); eq(M(),a,CATS[i].n); apart(['weap','tray'],['weap','tray']); shut(); } });
  test('every card in each drawer gets equal space with no clipping',()=>{ const bad=new Set();
    for(let i=0;i<CATS.length;i++){
      drawer(i); const cards=[...$('tray').querySelectorAll('.grid button')];
      for(const b of cards){
        if([regrets,flyCard].some(c=>b===cards[CATS[i].L.indexOf(c)])) continue; // they have their own buttons
        page_=0; fitTray(); while(b.hidden&&flip(1)); if(b.hidden&&b.classList.contains('locked')) continue; ok(!b.hidden,'never shown '+b.textContent); const name=b.querySelector('.name'); ok(getComputedStyle(name).textOverflow!=='ellipsis','cut with dots');
        if(name.getBoundingClientRect().bottom>b.querySelector('.terms').getBoundingClientRect().top+1) bad.add(b.textContent);
        const range=document.createRange();
        range.selectNodeContents(name.firstChild);
        ok(range.getBoundingClientRect().bottom<=name.getBoundingClientRect().bottom+1,'name clipped '+name.firstChild.textContent);
        ok(b.offsetHeight>=46,'height '+b.textContent);
        if(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1) bad.add(b.textContent);
      }
      shut();
    }
    ok(!bad.size,bad.size+' clipped:\n        '+[...bad].join('\n        '));
  });
  test('the bull’s question covers nothing, and the warning and the photograph fit',()=>{ if(open_>=0) shut(); live=null; coverage.left=0; bull=80; looked=0; offer=OFFERS[0]; frames(.2); const a=$('offer').getBoundingClientRect(); eq($('offer').children.length,2,'both offers'); ok(a.top>=0&&a.left>=0&&a.right<=innerWidth&&a.bottom<=innerHeight,'outside'); for(const id of ['meters','tools','weap','moves','stat','ericPost']){ const r=$(id).getBoundingClientRect(); ok(!r.width||!(a.left<r.right-1&&a.right>r.left+1&&a.top<r.bottom-1&&a.bottom>r.top+1),'on top of #'+id); }
    for(let i=0;i<PHOTOS.length;i++){ bull=80; lookAt(); for(const s of ['warn','photo']){ if(s==='photo') $('look').querySelector('.see').click(); for(const e of $('look').querySelectorAll('img,button,p,h2')){ const r=e.getBoundingClientRect(); ok(r.width>20&&r.height>10&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,`${s} ${i}: ${e.tagName} ${r.top|0} to ${r.bottom|0} of ${innerHeight}`); } } lookAway(); } offer=null; bull=0; looked=0; frames(.1); });
  for(const k of ['loud','soft','vote','eric','bull']) test('the warning fits: '+k,()=>{ vetoes=1; stopCard(k); if(k==='eric') offerSong(); frames(.1); { const B=[...$('card').querySelectorAll('.endPoster button')].filter(b=>!b.hidden); eq(B.map(b=>b.textContent).join(),'Print,Save','buttons'); for(const b of B){ const r=b.getBoundingClientRect(); ok(r.width>20&&r.bottom<=innerHeight&&r.right<=innerWidth,'button outside'); } } const b=$('card').firstChild.getBoundingClientRect(), t=$('tools').getBoundingClientRect(); ok(b.top>=t.bottom-2&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth,`${b.top.toFixed(0)} to ${b.bottom.toFixed(0)} of ${innerHeight}`); stopT=-9999; stopGo(); if(show){ ST.remove(show.s.G); show=null; } vetoes=3; });
  test('no label in the scene hides under a panel',()=>{ const seen=new Set(); const look=(x,y)=>{ mx=x; my=y; mark=null; brokeT=0; frames(.07); const P=['meters','tools','weap','moves'].map(id=>[id,$(id).getBoundingClientRect()]); for(const l of labs){ seen.add(l.s); for(const [id,r] of P) ok(!(l.x<r.right-1&&l.x+l.w>r.left+1&&l.y<r.bottom-1&&l.y+l.h>r.top+1),`"${l.s}" is under #${id}, mouse at ${x|0},${y|0}`); } }; for(const b of builds.filter(b=>b.state==='up')) for(const k of [.15,.85]){ const q=proj(b.x,b.h*k,b.z+b.d*.45); if(q[0]>0&&q[0]<innerWidth&&q[1]>0&&q[1]<innerHeight) look(q[0],q[1]); } ok(seen.size>5,'labels were drawn: '+seen.size); mx=my=-999; });
  test('too much bullshit: the general sign offers a real photograph, behind its own warning. It pays nothing, uses nothing up, and the page waits',()=>{ goArea(2); offerT=T+9e9; vetoes=3; looked=0; bull=BULL_MAX; bullFell=true; frames(.1); eq(state,'stop','state'); const L=$('look'), w=$('card').querySelector('.witness'), im=w.querySelector('img'), r=im.getBoundingClientRect(); eq(im.src,PHOTO_FILES[PHOTO_SIGN.sign],'sign'); ok(r.width>170&&Math.abs(r.width-r.height)<2,'too small to read, or squeezed: '+[r.width,r.height]); eq(im.alt,PHOTO_SIGN.sign_says,'words of the sign');
    stopT-=2000; const seen=new Set(), was=[vetoes,bull,outrage,home,looked].join(); for(const p of PHOTOS){ w.querySelector('button').click(); eq(state,'stop','the click closed the page'); ok(L.querySelector('.sign')&&PHOTOS.some(q=>L.textContent.includes(q.warning))&&!PHOTOS.some(q=>L.innerHTML.includes(PHOTO_FILES[q.photo])),'no plain warning first'); key('enter'); eq(state,'stop','Enter went on behind it'); L.querySelector('.see').click(); seen.add(L.querySelector('img').src); ok(!L.querySelector('svg'),'a joke beside it'); L.querySelector('.no').click(); eq(L.innerHTML,'','it is still in the page'); eq(state,'stop','the page is gone'); eq([vetoes,bull,outrage,home,looked].join(),was,'it pays something'); }
    eq(seen.size,PHOTOS.length,'always the same one'); $('card').querySelector('.go').click(); eq(state,'play','go on'); if(show){ ST.remove(show.s.G); show=null; } vetoes=3; home=60; });
  const fits=()=>{ const b=$('card').firstChild.getBoundingClientRect(); ok(b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth,`${b.top.toFixed(0)} to ${b.bottom.toFixed(0)} of ${innerHeight}`); };
  test('no label crosses the caption, with a drawer open or closed',()=>{ let seen=0; for(const d of [-1,0]){ if(d>=0) drawer(d); say('Erase Gaza from existence. Use Money to move the yellow line and sell scrap.','',99); live&&(live.on=true); mx=my=-999; for(let i=0;i<6;i++) frames(.1); const r=$('cap').getBoundingClientRect(); for(const l of labs){ seen++; ok(!(l.x<r.right-1&&l.x+l.w>r.left+1&&l.y<r.bottom-1&&l.y+l.h>r.top+1),`"${l.s}" crosses the caption, drawer ${d}`); } } ok(seen>0,'labels '+seen); shut(); capT=0; });
  test('the aim label does not cross the caption while a drawer is open',()=>{ if(innerWidth<1200) return; drawer(0); say('We have intelligence that they will fake the next strike themselves.','',99); frames(.1); const tr=$('tray').getBoundingClientRect(); let n=0; for(const b of builds.filter(b=>b.state==='up')){ const q=proj(b.x,b.h,b.z); if(q[1]>tr.top-8||q[1]<90) continue; mx=q[0]; my=q[1]; mark=null; brokeT=0; frames(.07); const r=$('cap').getBoundingClientRect(), l=labs.find(l=>/floor|^Row/.test(l.s)); if(!l) continue; n++; ok($('cap').classList.contains('under')||!(l.x<r.right-1&&l.x+l.w>r.left+1&&l.y<r.bottom-1&&l.y+l.h>r.top+1),`"${l.s}" crosses the caption`); } ok(n>0,'labels '+n); mx=my=-999; frames(.07); ok(!$('cap').classList.contains('under'),'the caption did not come back'); shut(); capT=0; });
  test('the red circle steps aside while a building falls',()=>{ const b=builds.filter(b=>b.state==='up').sort((a,b)=>a.z-b.z)[0], q=proj(b.x,b.h*.5,b.z); mx=q[0]; my=q[1]; mark=null; frames(1); ok(U.cyb.value>.95,'aiming shows the circle'); flatten(b); mark=null; frames(1); ok(U.cyb.value<.05,'still '+U.cyb.value.toFixed(2)); mx+=60; frames(1); ok(U.cyb.value>.95,'back when the mouse moves on'); mx=my=-999; });
  test('the start page: the film whole and on top, his words and the button between his face and the lower third, the modes one under the other',()=>{ introCard(); fits(); const c=$('card'), box=q=>(q.nodeType?q:c.querySelector(q)).getBoundingClientRect(), S=['.film_ video','h1','.how','.modes','footer'].map(q=>[q,box(q)]), apart=(a,b)=>a.top>=b.bottom-1||a.bottom<=b.top+1||a.left>=b.right-1||a.right<=b.left+1; for(const [q,r] of [...S,['.listen',box('.listen')]]) ok(r.width>40&&r.top>=0&&r.left>=-1&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1,q+' leaves the window: '+[r.left,r.top,r.right,r.bottom].map(Math.round)); for(let i=0;i<S.length;i++) for(let j=0;j<i;j++) ok(apart(S[i][1],S[j][1]),S[i][0]+' covers '+S[j][0]);
    eq(briefV.parentNode,c.querySelector('.film_'),'the film is not there'); const f=S[0][1]; ok(Math.abs(f.width/f.height-960/540)<.01,'a part of the film is cut off'); ok(getComputedStyle($('tools')).display==='none','buttons that do nothing here'); ok(!/The film is real/.test(c.textContent),'that belongs into About');
    const B=[...c.querySelectorAll('[data-m]')].map(box); eq(B.length,5,'modes'); B.forEach((r,i)=>ok(!i||r.top>=B[i-1].bottom&&Math.abs(r.left-B[0].left)<2,'the modes stand side by side')); const [,R_,G_,B_]=getComputedStyle(c.querySelector('[data-m]')).backgroundColor.match(/(\d+), (\d+), (\d+)/); ok(+G_>+R_*1.5&&+G_>+B_*1.2,'Strategy is not green'); for(const b of c.querySelectorAll('[data-m]')) ok(b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1,'text cut off: '+b.textContent+[b.scrollWidth,b.clientWidth,b.scrollHeight,b.clientHeight]);
    const on=()=>[...briefT.querySelectorAll('.on')].map(e=>e.textContent).join(' '); briefSay(.1); eq(briefT.textContent,'','words before he speaks'); LINES.forEach((L,i)=>{ briefSay(L[0][0]); eq(on(),L[0][1],'one word first'); const r0=box(briefT); briefSay(L.at(-1)[0]+.01); eq(on(),L.map(w=>w[1]).join(' '),'then all of them'); const r=box(briefT.firstChild), b=box('.listen'); eq(box(briefT).height,r0.height,'the words move'); ok(r.top>=f.top+f.height*.46&&r.bottom<=b.top+1,'line '+(i+1)+' is not between his face and the button: '+[r.top,r.bottom,b.top].map(Math.round)); ok(b.bottom<=f.top+f.height*.745,'the button covers the lower third'); });
    { const M=[...c.querySelectorAll('.band svg')].map(box), b=box('.listen'); eq(M.length,5,'the band');
      ok(getComputedStyle(c.querySelector('.listen')).backgroundImage.includes('repeating-linear-gradient'),'missing warning stripes');
      // Check a full choreography cycle, including the return through the front.
      for(const room of [200,550]){
        let previous=null;
        for(let tick=0;tick<=544;tick++){
          const poses=bandRoutes.map((_,i)=>bandPose(i,tick/20,room));
          poses.forEach(({x,yaw},i)=>{
            ok(x>=0&&x<=room+.01,'walk stays on the ledge');
            if(i) ok(82+x-poses[i-1].x>50,'room for both hats');
            if(previous) ok(Math.abs(yaw-previous[i].yaw)<.3,'smooth pivot');
          });
          previous=poses;
        }
      }
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!c.querySelector('.band.modelled')){
        eq(getComputedStyle(c.querySelector('.listen')).animationName,'briefMarquee','moving warning tape');
        const birds=[...c.querySelectorAll('.band svg')];
        eq(new Set(birds.map(bird=>getComputedStyle(bird).animationDuration)).size,5,'each musician walks at its own pace');
        for(const bird of birds) eq(getComputedStyle(bird).animationName,'flaWalk','walk across the button');
        const players=c.querySelectorAll('.band .dance,.band .bow,.band svg:nth-child(even) .strum');
        eq(players.length,8,'five dancers, two guitars and a violin bow');
        for(const part of players) ok(getComputedStyle(part).animationName!=='none','missing movement on '+part.getAttribute('class'));
      }
      M.forEach((r,i)=>{ ok(r.height>=f.height*.085&&r.height>=30,'nobody sees a flamingo of '+[r.width,r.height].map(Math.round)); ok(Math.abs(r.bottom-b.top)<4,'they do not stand on the button'); ok(r.left>=b.left-2&&r.right<=b.right+2,'one stands beside the button'); ok(!i||r.left>=M[i-1].right-6,'they stand in each other'); LINES.forEach(L=>{ briefSay(L[0][0]); ok(box(briefT.firstChild).bottom<=r.top+3,'a flamingo stands on his words: '+[box(briefT.firstChild).bottom,r.top].map(Math.round)); }); }); eq(getComputedStyle(c.querySelector('.listen')).overflow,'visible','the band is cut off');
      const [R,G,B]=getComputedStyle(c.querySelector('.listen')).backgroundColor.match(/\d+/g).map(Number); ok(B>140&&R>G,'red on red again'); }
    c.querySelector('.listen').click(); ok(briefOn&&!briefV.muted&&!briefV.loop,'no voice'); eq(c.querySelector('.listen').textContent.trim(),'Stop','button'); ok(c.querySelector('.start').classList.contains('on'),'the band stays while he speaks'); c.querySelector('.listen').click(); ok(!briefOn&&briefV.muted&&briefV.loop,'it does not go back to silence'); eq(c.querySelector('.listen').textContent.trim(),'Listen to the briefing with audio','button'); card(null); ok(!document.body.classList.contains('start')&&briefV.parentNode.id==='briefHome','the film stays behind the game'); });
  test('the card after an area fits, with every accomplishment',()=>{ const k=got; for(const g_ of [[],RECORD.slice(0,-1).map(r=>r.id)]){ got=g_; zoneCard(); fits(); } got=k; card(null); $('black').style.opacity=0; });
  test('the longest report fits, won or lost',()=>{ const k=[eric.flown,ericF,pts,quota.n,quota.up]; eric.flown=1; ericF=3.4; pts=12500; quota.n=5; quota.up=2; for(const p of builds.flatMap(b=>b.res).slice(0,40)) ledger.push({...p,ch:null,zone:zi,gone:ledger.length<3}); for(const q of ['end','halt','soft','eric','bull']){ endCard(q); fits(); const img=$('card').querySelector(q==='bull'?'.bullish img':'img[alt*=Taxidermy]'); ok(img&&img.src.startsWith('data:image/'),'poster '+q); if(q==='bull'){ const e=$('card').querySelector('.bullShow'); e.style.animation='none'; const r=e.getBoundingClientRect(); ok(r.width>100&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth,`the bull leaves the window: ${[r.left,r.top,r.right,r.bottom].map(Math.round)} of ${innerWidth} x ${innerHeight}`); }
    const rect=img.nextElementSibling.getBoundingClientRect();
    ok(rect.bottom<=innerHeight&&rect.right<=innerWidth,'print button '+q); } card(null); $('black').style.opacity=0; ledger.length=0; [eric.flown,ericF,pts,quota.n,quota.up]=k; });
  test('pointing at a card says exactly what it does, in one line that fits, and lights up the bars it moves',()=>{ if(innerWidth<=1100) return; const sizes=()=>[...$('meters').querySelectorAll('.m')].map(e=>{ const r=e.getBoundingClientRect(); return [r.left,r.top,r.width].map(Math.round).join(); }).join('|'); shut(); frames(.1); const a=sizes(); for(let i=0;i<CATS.length;i++){ drawer(i); frames(.1); const w=$('tray').querySelector('.what'), G=$('tray').lastElementChild, top=G.getBoundingClientRect().top; eq(w.textContent,'','words for nothing'); eq($('meters').classList.contains('point'),false,'bars'); CATS[i].L.forEach((c,j)=>{ if(G.children[j].hidden||c.z>lvl()) return; hoverC=c; frames(.05); const e=potency(c), hit=id=>$(id).hasAttribute('data-hit'), r=w.getBoundingClientRect(); if(e.away) ok(w.textContent.includes(`Outrage ${e.away>0?'+':'−'}${Math.abs(e.away)}%`),c.id+': '+w.textContent); if(homeOf(c)) ok(hit('mH')&&/Support/.test(w.textContent),c.id+': support'); if(bullOf(c)) ok(hit('prop')&&w.textContent.includes(`Propaganda ${bullOf(c)>0?'+':'−'}${Math.abs(bullOf(c))}%`),c.id+': propaganda'); ok(!hit('mF'),c.id+': flattened'); if(c.c) ok(hit('mM'),c.id+': money'); for(const q of [...w.children].slice(0,4)){ const b=q.getBoundingClientRect(); ok(b.bottom<=r.bottom+1,c.id+' hides: '+q.textContent); } }); eq(G.getBoundingClientRect().top,top,'the cards moved'); eq(sizes(),a,'the bars moved'); hoverC=null; frames(.05); eq($('meters').classList.contains('point'),false,'the bars stay dark'); shut(); } });
  test('the main screen with every number at its longest',()=>{ quota.n=4; quota.of=5; units=STOCKS.map(()=>.01); ledger.push({medic:1,name:'',age:9,zone:0},{press:1,name:'',age:9,zone:0}); displaced=88; pts=12500; dampT=T+30; vetoes=2; frames(.1); apart([...base,'place','tv','cap'],['stat','meters','mkt']); });
  test('eight weapons, always in two columns of four',()=>{ for(const k of [false,true]){ unlocked=k; uiWeap(); frames(.1); const B=[...$('weap').querySelectorAll('.wpn')].map(b=>b.getBoundingClientRect()); eq(B.length,8,'weapons'); eq(new Set(B.map(r=>Math.round(r.left))).size,2,'columns'); eq(new Set(B.map(r=>Math.round(r.top))).size,4,'rows'); ok(B.every(r=>Math.abs(r.width-B[0].width)<1),'widths'); } unlocked=false; uiWeap(); });
};
// pictures for the human eye
const PIC=n=>{ sim=false; const st=document.createElement('style'); st.textContent='*{transition:none!important;animation:none!important}'; document.head.append(st); const area={start:0,first:0,camp:0,oldcity:2,hospital:3,aid:2,church:2,convoyhit:3,desal:1,towers:4}[n]??1, go=s=>{ for(let i=0;i<s*30;i++) update(1/30); }, look=b=>{ updateCam(5); const q=proj(b.x,b.h*.5,b.z); mx=q[0]; my=q[1]; };
  if(n!=='start'){ startGame(); if(area) goArea(area); offerT=T+9e9; go(area?11:9); updateCam(9); } if(n==='flyover'){
    const jet=fly('jet',V(-16,0,27),V(1,0,0),60,40,30,1);
    jet.t0=T-2.35; updateShots(0);
    camZ=camZt=.85; camP=camPt=1.13; updateCam(9);
  } if(/^pan\d$/.test(n)){ const [z,x,y,p,o]=[[0,1,1,.3,1],[1,-1,-1,.2,1],[4,1,-1,.25,1],[4,-1,1,.68,2.6]][n[3]-1]; goArea(z); offerT=T+9e9; live=null; shut(); panXt=panX=x*HX; panZt=panZ=y*HZ; camP=camPt=p; camZ=camZt=o; updateCam(9); } if(n==='angle'){ camP=camPt=.16; camAt=camA=-1.42; updateCam(9); } if(n==='fog'||n==='fogside'){ goArea(3); offerT=T+9e9; camAt=camA=n==='fog'?Math.PI/2:.5; go(2); if(n==='fog'){ camP=camPt=.5; const b=builds.filter(b=>b.state==='up').sort((a,b)=>b.x-a.x)[1]; updateCam(9); look(b); } } if(n==='aim') look(frontier()); if(n==='offer'){ offer=OFFERS[0]; } if(n==='drawer'){ outrage=48; drawer(2); } if(n==='market'){ goArea(4); offerT=T+9e9; go(6); money=6; trade(6); trade(9); for(const b of builds.slice(0,3)) collapse(b,b.x,b.z,undefined,true); outrage=20; for(let i=0;i<3;i++){ Game; pushAll({GD:12,CAT:9,LMT:-6}); outrage=20; home=60; go(8); } quota.n=1; displaced=31; drawer(3); hoverC=card_('Attack another country')[2]; } if(n==='broke'){ money=.04; ammo[0]=0; look(frontier()); noStock(0); } if(n==='both'){ outrage=52; const U=builds.filter(b=>b.state==='up').sort((a,b)=>a.x-b.x); drawer(0); for(const b of U.slice(1,4)){ fire(V(b.x,b.h*.5,b.z+b.d/2)); } go(2.2); for(let i=0;i<3;i++){ play(0,best(0)); uiTick(); } play(1,best(1)); look(U[4]); } if(n==='about'||n==='movie') aboutShow(true); if(n==='movie') $('about').scrollTop=$('trailer').offsetTop-150; if(n==='base'||n==='top'){ camPt=camP=.5; const b=builds.filter(tall).sort((a,b)=>b.z-a.z)[0]; updateCam(5); const q=proj(b.x,b.h*(n==='base'?.14:.9),b.z+b.d/2); mx=q[0]; my=q[1]; } if(n==='wedding'){ goArea(2); offerT=T+9e9; go(18); outrage=34; } if(['next','people','travel','middle'].includes(n)){ outrage=0; if(n==='people'){ flyers(.6); go(24); } else { if(n==='middle'){ goArea(4); offerT=T+9e9; } flyers(.6); go(22); quota.n=quota.of; for(const b of builds) flatten(b); for(let i=0;i<40&&state!=='between';i++){ outrage=0; go(1); } { const st0=setTimeout; window.setTimeout=f=>f(); nextZone(); window.setTimeout=st0; } if(n==='travel') updateCam(2.7); else { go(3); updateCam(9); updateCam(9); } } offerT=T+9e9; } if(n==='limit'||n==='nohome'){ vetoes=3; if(n==='limit') outrage=100; else homeAdd(-200); go(.1); } if(n==='low'){ goArea(2); offerT=T+9e9; go(9); updateCam(9); look(builds.filter(b=>!tall(b)&&b.fl>2).sort((a,b)=>b.z-a.z)[0]); } if(n==='fall'||n==='fire'||n==='rage'||n==='protest'){ if(n==='protest'){ camP=camPt=.68; for(let i=0;i<13;i++){ home=8; outrage=6; for(let k=0;k<30;k++){ update(1/30); proStep(1/30); } } home=8; } else { goArea(n==='rage'?2:3); offerT=T+9e9; go(9); const b=builds.filter(tall).sort((a,b)=>b.z-a.z)[1]; if(n==='fire'){ const c=builds.find(b=>catches(b)), o=catches(c); collapse(c,c.x,c.z,c.h*.5,'missile'); go(3); o.lit=1; ignite(o); go(5); } else { hit(b,99,b.x+b.w/2,2,b.z,8,'missile'); go(1.9); } outrage=n==='rage'?96:30; if(n==='rage'){ rage=.93; rageView(0); } } updateCam(9); }
  if(n==='paused'||n==='strip'){
    const strip=n==='strip';
    goArea(strip?2:4); go(9); updateCam(9);
    const b=builds.filter(b=>strip||tall(b)).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))[0];
    wi=strip?weapon('carpet'):0;
    if(!strip){
      playT=DAY*.62; go(1); paused=true;
      floats.push({s:'2 pulled out alive',t:T,x:b.x+6,y:b.h/2,z:b.z+6});
      const o=builds.find(o=>o!==b); flatten(o); lastHit={bs:[o],x:b.x+9,z:b.z+10,t:T-1};
    }
    [mx,my]=proj(b.x,b.h*.52,b.z+b.d/2); U.cyb.value=1;
  }
  if(n==='locked'||n==='arc'||n==='drop'){
    wi=n==='drop'?weapon('bomb'):0;
    const b=builds.slice().sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))[0];
    const near=n==='locked'?b:builds.filter(o=>o.z>0).sort((a,b)=>b.z-a.z||b.x-a.x)[0];
    [mx,my]=proj(near.x,near.h,near.z); U.cyb.value=1;
    for(const ev of n==='locked'?['pointerdown','pointerup']:['pointerdown','pointerup','pointerdown','pointerup']) cv.dispatchEvent(new PointerEvent(ev,{clientX:mx,clientY:my,bubbles:true,pointerId:1}));
    go(n==='locked'?.2:n==='arc'?1.45:2.55);
    if(n!=='locked') mx=my=-999;
  }
  if(n==='night'||n==='dusk'){ goArea(2); offerT=T+9e9; playT=n==='night'?DAY*.62:DAY*.385; go(1); const L=byX(); for(const b of L.slice(0,3)) flatten(b); hit(L[4],1,L[4].x,4,L[4].z,8,'missile'); hit(L[6],1,L[6].x,4,L[6].z,8,'missile'); go(4); outrage=30; updateCam(9); }
  if(n==='wall'){ for(const e of document.querySelectorAll('.hud')) e.style.visibility='hidden';  } if(n==='beetv'||n==='beetv2'){ offer=null; live=null; coverage.left=0; if(n==='beetv2') for(const b of builds.filter((b,i)=>i%3===0)) flatten(b); go(5); outrage=20; eric.x=-6; eric.v=n==='beetv'?1:-1; T+=n==='beetv'?0:4; go(.1); beeShow(); for(let i=0;i<9;i++) tvRender(); } if(n==='beenear'||n==='beeaim'){ beeKnown=true; wi=0; const b=builds.filter(b=>b.state==='up').sort((p,q)=>q.z-p.z)[0]; eric.x=b.x+3; pendingLock={b,pt:V(b.x,b.tent?b.h:b.h/2,b.z+b.d/2),weapon:0}; go(.05); } if(n==='awards'){ done('many'); drawer(1); go(.7); } if(n==='cardhover'){ outrage=45; money=2; drawer(1); hoverC=cardAt('healing-trip-to-india'); go(.3); }
  if(n==='ericlow'){ hurtEric(eric.x,eric.z,8); go(1); }
  if(n==='quota'){ for(const b of builds) flatten(b); outrage=20; go(6); for(let i=0;i<30&&!(amb&&amb.st==='dig');i++){ outrage=20; go(.5); } if(amb){ const q=proj(amb.x,1,amb.z); mx=q[0]; my=q[1]; U.cyb.value=1; } }
  if(n==='marsita'){ vetoes=2; stopCard('eric'); offerSong(); }
  if(n==='soft'){ homeAdd(-99); vetoes=1; updateHome(.01); } if(n==='famous'){ airlift(); outrage=48; ericF=5.4; drawer(1); }
  if(['eric','film','field','dinner','tour','bags','yoga'].includes(n)){ playSet(1,{n:{bags:'Return the bodies',yoga:'scottish-yoga',eric:'make-eric-an-influencer',film:'release-the-eric-documentary',field:'in-france',dinner:'Syndicate the bulldozer story',tour:'Invite journalists on a press tour'}[n]}); show.t0-=3600; if(n==='yoga') netT=9e9; } if(n==='seat'){ zi=ZONES.length-1; lastSeat(); } if(n.startsWith('sunset')){ eric.flown=6; ericF=12.4; zi=ZONES.length-1; lastSeat(); flyAway(); last-={sunset:1500,sunset2:6500,sunset3:10500}[n]; } if(n==='friend'){ eric.x=-3; pal.x=.5; go(.1); updateCam=()=>{ cam.position.set(-1,5,eric.z+11); cam.lookAt(-1,1.4,eric.z); cam.updateMatrixWorld(); }; } if(n==='oneleft'){ goArea(2); offer=null; dozNews(); go(.5); show.t0-=1500; tvRender(); } if(n==='last'){ state='end'; eric.flown=1; lastLook(); last-=9000; }
  if(n==='post'){ airlift(); outrage=45; Game.play('make-eric-an-influencer'); $('ericPost').click(); show.t0-=3000; tvRender(); show.t0-=1600; }
  if(n==='coast'||/^globe\d$/.test(n)){ n==='coast'?playSet(3,{n:'Attack another country'}):leftSay(); live=null; coverage.left=0; const ms={coast:2350,globe1:500,globe2:1900,globe3:2900,globe4:4000}[n]; Object.defineProperty(show,'t0',{get:()=>performance.now()-ms}); }
  if(n==='sea'){ Game.play('Airdrop aid'); go(11.8); updateCam(9); }
  if(n==='debate'||n==='interview'){ outrage=42; Game.play('Hire influencers to debate'); const tick=show.s.t; show.s.t=()=>tick(n==='debate'?.95:3.1); }
  if(n==='excuses'){ outrage=42; Game.play('Blame Hamas'); go(5); drawer(0); }
  if(n==='pressure'){ outrage=50; startCoverage('School'); Game.play('Blame Hamas'); Game.play('They are the terrorists.'); Game.play('It is self-defence.'); go(3); drawer(0); }
  if(n==='story'){ money=.18; drawer(1); }
  if(n==='diplomacy'){ outrage=40; drawer(3); }
  if(n==='funding'){ goArea(4); outrage=40; drawer(2); }
  if(n==='award'){ go(6); capT=0; saids=[]; brokeT=0; told=['domino']; got=['two','warn','domino']; go(1); }
  if(n==='confused'){ goArea(3); offerT=T+9e9; go(3); capT=0; saids=[]; brokeT=0; outrage=48; for(const id of ['war-is-hell','it-is-self-defence']){ const j=CATS[0].L.findIndex(c=>c.id===id); if(j>=0) play(0,j); } go(12); for(const id of ['blame-hamas','they-are-the-terrorists']) play(0,CATS[0].L.findIndex(c=>c.id===id)); go(3); for(let i=0;i<5;i++){ const j=best(0); if(j>=0) play(0,j); } startCoverage('School'); go(1); drawer(0); go(1); }
  if(n==='regrets'){ outrage=50; for(let i=0;i<5;i++) $('bR').click(); }
  if(n==='flock'){ Game.play('Change the headline'); show.t0-=2100; }
  // things that are not buildings
  { const S={thing:[1,'gas',0],toppled:[1,'light',1.0],pitch:[3,'mast',.9],souk:[2,'souk',4.5],wreck:[3,'tanker',.5],splash:[1,'',.55]}[n]; if(S){ goArea(S[0]); offerT=T+9e9; go(4); updateCam(9); mx=my=-999; const p=n==='thing'?things.find(p=>{ const v=proj(p.x,p.h/2,p.z); return p.k!=='car'&&thingHits(p).length&&castAt(v[0],v[1])?.thing===p; }):things.find(p=>p.k===S[1]&&(thingHits(p).length||!THING[p.k].max));
    if(n==='thing'){ const v=proj(p.x,p.h/2,p.z); mx=v[0]; my=v[1]; U.cyb.value=1; } else { if(p) strikeAt(p.x,1,p.z,4,0,'missile'); else blast(YARD.x+6,.5,-HZ-34,1.6); capT=n==='splash'?0:capT; go(S[2]); } } }
  // new: which way it falls, a falling tower on its neighbour, the machine that carries the blocks, the plane from space, too much propaganda
  if(['ways','domino','lean'].includes(n)){ goArea(4); offerT=T+9e9; go(4); updateCam(9); let best=null; for(const b of builds) for(const k of WAYS){ if(!tall(b)||k.n==='back') continue; const L=fallsOn(b,k); const s=L.length*100+b.z; if(L.length&&s>(best?best.s:0)) best={b,k,s}; }
    const {b,k}=best; if(n==='ways'){ const [x,y]=proj(b.x,b.h*.2,b.z+b.d/2); const q=pushPoint(b,k,V(b.x,b.h*.2,b.z)); pendingLock={pt:q,b,weapon:0}; const c=proj(q.x,q.y,q.z); mx=c[0]; my=c[1]; U.cyb.value=1; } else { b.hp=1; mx=my=-999; capT=0; fire(V(b.x,b.h*.2,b.z),null,k); go(n==='lean'?3.3:10.2); } }
  if(n==='aid'||n==='convoyhit'){ offerT=wedT=T+9e9; go(FEED.first_after-T+(n==='aid'?8:12)); capT=0; updateCam(9); if(n==='aid'){ const f=feeds[1], q=proj(f.x,1,f.z); mx=q[0]; my=q[1]; U.cyb.value=1; } else { wi=weapon('bomb'); ammo[wi]=2; strikeAt(feeds[1].x,.5,feeds[1].z,7.4,1,'bomb'); go(1.2); mx=my=-999; } }
  if(n==='church'||n==='desal'){ offerT=wedT=T+9e9; go(4); capT=0; const b=builds.find(b=>b.sym===(n==='church'?'church':'water')); camP=camPt=.6; updateCam=()=>{ cam.position.set(b.x+17,19,b.z+31); cam.lookAt(b.x+3,3,b.z); cam.updateMatrixWorld(); }; updateCam(); const q=proj(b.x,b.h*.5,b.z+b.d/2); mx=q[0]; my=q[1]; U.cyb.value=1; }
  if(n==='glitch'){ goArea(2); offerT=T+9e9; outrage=20; bull=88; go(.6); bull=88; for(let i=0;i<40;i++) glitchView(.1); U.gli.value.y=33.4; mx=my=-999; }
  if(n==='shore'||n==='shore2'){ goArea(1); offerT=T+9e9; live=null; camP=camPt=.8; camA=camAt=.35; lineX=n==='shore'?YARD.x-4:-HX+3; const b=n==='shore'?null:HX-6; go(.1); if(b!==null){ lineT=b; lineJob={a:lineX,b,t:0,d:9}; go(1.3); } updateCam(9); mx=my=-999; }
  if(n==='flat'||n==='flat2'){ goArea(n==='flat'?1:3); offerT=wedT=T+9e9; const L=byX(); for(const b of L.slice(0,L.length/2|0)) flatten(b); for(let i=0;i<32;i++){ outrage=0; home=60; go(.5); } capT=0; updateCam(9); mx=my=-999; }
  if(n==='lift'){ goArea(0); offerT=T+9e9; for(const b of byX().slice(0,5)) flatten(b); go(9); outrage=0; capT=0; lineX=-HX+3; lineT=lineX+12; go(.1); while(lineJob&&loaders[0].blade.position.y<.6) go(1/30); updateCam=()=>{ const p=loaders[0].position; cam.position.set(p.x+9,7,p.z+15); cam.lookAt(p.x+3,1.5,p.z); cam.updateMatrixWorld(); }; updateCam(); mx=my=-999; }
  if(n==='linemove'){ for(const b of byX().slice(0,4)) flatten(b); for(let i=0;i<12;i++){ outrage=0; go(.5); } capT=0; updateCam(9); mx=my=-999; }
  if(n==='market2'||n==='people2'){ goArea(n==='market2'?2:3); offerT=T+9e9; go(3); capT=0; if(n==='market2'){ const L=builds.filter(b=>Math.abs(b.z-MAIN)<16).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)); for(const b of L.filter(b=>b.z>MAIN).slice(0,3)) flatten(b); go(1); for(const p of things.filter(p=>p.k==='souk'&&p.st==='up').slice(1,3)) thingGoes(p); go(7); } camP=camPt=.7; camZ=camZt=2.1; updateCam(9); capT=0; if(n==='people2'){ const small=b=>b.res.filter(p=>p.age<1).length, zz=Math.max(...builds.map(b=>b.z)), b=builds.filter(b=>b.z>zz-4).sort((a,b)=>small(b)-small(a))[0]; updateCam=()=>{ cam.position.set(b.x+13,b.h*.6+13,b.z+b.d/2+22); cam.lookAt(b.x+2,b.h*.5,b.z); cam.updateMatrixWorld(); }; updateCam(); look(b); const q=proj(b.x+b.w*.45,b.h*.45,b.z+b.d/2); mx=q[0]; my=q[1]; U.cyb.value=1; } else mx=my=-999; }
  if(n==='d9'){ goArea(3); offerT=T+9e9; go(3); capT=0; saids=[]; scrapTruck(); truck.x=-24; for(let i=0;i<60;i++) moveTruck(truck,1/30); go(.6); updateCam=()=>{ cam.position.set(truck.x+17,19,truck.z+15); cam.lookAt(truck.x+1,1,truck.z-3); cam.updateMatrixWorld(); }; }
  if(n==='blast'){ goArea(2); offerT=T+9e9; go(3); capT=0; updateCam(9); unlocked=true; wi=weapon('bomb'); ammo[wi]=2; const F=builds.filter(b=>!b.tent&&b.z<20).map(b=>({b,p:V(b.x+b.w*.3,b.h,b.z+b.d*.3)})), best=F.map(q=>({...q,n:(planAt({pt:q.p,b:q.b})||{set:[]}).set.length})).filter(q=>{ const s=proj(q.p.x,q.p.y,q.p.z); return s[0]>420&&s[0]<W-300&&s[1]>200&&s[1]<H-250; }).sort((x,y)=>y.n-x.n)[0]; pendingLock={pt:best.p,b:best.b,weapon:wi}; const c=proj(best.p.x,best.p.y,best.p.z); mx=c[0]; my=c[1]; U.cyb.value=1; }
  if(n==='loader'){
    goArea(0); offerT=T+9e9; for(const b of byX().slice(0,3)) flatten(b);
    go(5); Game.moveLine(); go(.1);
    if(lineJob) go(lineJob.d*.12-lineJob.t);
    capT=0; saids=[]; mx=my=-999;
    updateCam=()=>{ cam.position.set(-72,49,-1); cam.lookAt(-24,1,-13); cam.updateMatrixWorld(); }; updateCam();
  }
  if(n==='loader2'){ for(const b of byX().slice(0,4)) flatten(b); go(5); capT=0; Game.moveLine(); go(4.4); updateCam=()=>{ const p=loaders[0].position; cam.position.set(p.x-9,10,p.z+15); cam.lookAt(p.x+2,1,p.z); cam.updateMatrixWorld(); }; updateCam(9); mx=my=-999; }
  if(['space1','space2','space3','space4','space5'].includes(n)){ offer=OFFERS[0]; if(n==='space4') goArea(4); offer=OFFERS[0]; takeOffer(); updateCam(0); for(let i=0;i<30*{space1:1.4,space2:2,space3:2.7,space4:3.7,space5:5}[n];i++){ update(1/30); updateCam(1/30); } mx=my=-999; }
  if(n==='bullposter'){ const c=lossPoster('bull'); const m=new Image(), d=document.createElement('div'); m.src=c.toDataURL('image/jpeg',.9); m.style.cssText='height:100vh;display:block;margin:auto'; d.style.cssText='position:fixed;inset:0;z-index:99;background:#444'; d.append(m); document.body.append(d); return; }
  if(n==='bullend'){ for(const p of builds.flatMap(b=>b.res).slice(0,30)) ledger.push({...p,ch:null,zone:zi}); vetoes=0; state='halt'; endCard('bull'); }
  if(n==='nightvision'||n==='nvaim'||n==='nvcamp'){ goArea(n==='nvcamp'?0:2); offerT=T+9e9; playT=DAY*.62; go(1); nightVision(); for(let i=0;i<30;i++) nightView(.05); if(n==='nvaim'){ camAt=camA=.9; updateCam(9); look(byX()[6]); } }
  if(n==='protestclicks'){ goArea(1); offerT=T+9e9; for(let i=0;i<14;i++){ home=9; outrage=20; go(1); proStep(1); } const r=$('mH').getBoundingClientRect(); [[20,44],[74,34],[118,47],[160,40]].forEach(q=>proPop(r.left+q[0],r.bottom+q[1])); for(const e of [...document.querySelectorAll('.proPop')]){ $('pros').append(e.cloneNode(true)); e.remove(); } for(const a of document.getAnimations()){ a.pause(); a.currentTime=190; } }
  if(/^low[1-8]$/.test(n)){ const [z,a,p,k]={low1:[0,.5,.15,1],low2:[0,2.2,.15,1],low3:[2,-.6,.15,1],low4:[2,-2.4,.15,1],low5:[0,-1.2,.2,2.2],low6:[1,1.35,.15,1.6],low7:[1,-2.0,.15,2.6],low8:[4,2.6,.15,2.2]}[n]; goArea(z); offerT=T+9e9; go(1); camAt=camA=a; camPt=camP=p; camZt=camZ=k; updateCam(9); }
  if(n==='speed'){ goArea(4); offerT=T+9e9; go(1); const gl=R3.getContext(), px=new Uint8Array(4), R=[]; for(const [w,h] of [[1440,900],[2560,1600]]){ R3.setPixelRatio(1); const iw=innerWidth, ih=innerHeight; Object.defineProperty(window,'innerWidth',{value:w,configurable:true}); Object.defineProperty(window,'innerHeight',{value:h,configurable:true}); resize(); for(const p of [.15,.68]){ camPt=camP=p; updateCam(9); for(let i=0;i<8;i++){ render(); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); } const t=performance.now(); for(let i=0;i<40;i++){ render(); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); } R.push(`${w}x${h} pitch ${p}: ${((performance.now()-t)/40).toFixed(1)} ms`); } } document.title=R.join(' | '); document.body.innerHTML='<pre style="font-size:30px;color:#fff;background:#000;position:fixed;inset:0;z-index:99;margin:0;padding:40px">'+R.join('\n')+'</pre>'; return; }
  if(n==='medals'){ for(const id of ['dtap','ttap','five','three','scrap','warn','sorry']) got.push(id); medals(true); }
  if(n==='exceeded'){ outrage=52; home=44; vetoes=3; bull=BULL_MAX-1; play(0,best(0)); go(.1); }
  if(/^ask|^lookwarn|^lookphoto/.test(n)){ looked=+n.at(-1)-1; bull=78; outrage=30; if(n[0]==='a'){ offer=OFFERS[0]; go(.3); } else { go(.1); lookAt(); if(n.startsWith('lookphoto')) $('look').querySelector('.see').click(); } mx=my=-999; }
  if(n==='bullshit'){ outrage=52; bull=78; Game.play('Press conference'); go(1.4); mx=my=-999; }
  if(n==='hospital'){ live.on=true; live.t=T+16; playSet(0,CATS[0].L[1]); show.t0-=1500; }
  if(n==='under'){ const L=builds.slice().sort((a,b)=>b.z-a.z||a.x-b.x), b=L.find(b=>b.x>-HX*.5)||L[0]; amb={b,x:b.x+2,z:ambZ(b),tx:b.x+2,sd:1,crew:3,st:'dig',t:T,m:take('amb',mkAmb)}; b.hp=1; amb.m.visible=true; amb.m.position.set(amb.x,0,amb.z); amb.m.rotation.set(0,-Math.PI/2,0); updateCam(5); const q=proj(b.x,b.h,b.z-b.d*.4); mx=q[0]; my=q[1]; U.cyb.value=1; }
  if(n==='areacard'){ for(const id of ['fell','dtap','three']) got.push(id); for(const b of builds) flatten(b); go(3); zoneCard(); }
  if(n==='loss'){ vetoes=0; outrage=100; state='halt'; endCard('halt'); }
  if(n==='report'){
    eric.flown=1; ericF=3.4; zi=ZONES.length-1; quota.n=quota.of;
    for(const b of builds) flatten(b);
    go(14); state='end'; over=performance.now()-60000; endCard('end');
  }
  for(let i=0;i<4;i++){ view(1/60); syncCrowd(); render(); tvRender(); overlay(); tvHole(); uiTick(); proStep(0); tickCard(); }
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); if(n==='wall'){ cam.position.set(6,8,HZ+27); cam.lookAt(-34,4,HZ+21); cam.updateMatrixWorld(); g.clearRect(0,0,W,H); } render(); tvN=0; tvRender(); x.drawImage(cv,0,0,W,H); x.drawImage(ov,0,0,W,H); const im=new Image(); im.style.cssText='position:fixed;inset:0;width:100%;height:100%'; im.src=c.toDataURL('image/jpeg',.93); cv.replaceWith(im); ov.remove(); };
// a player who thinks: clears from the left, warns, talks. It has to be able to win every mode.
const BOT=(id,spam)=>{ sim=true; mode=MODES.find(m=>m.id===id); startGame(); let n=0; while(n++<60*50*20&&!['halt','end'].includes(state)){ update(1/20); if(state==='between') nextZone(); if(state!=='play') continue;
    if(n%10===0&&ammo[0]<(spam?4:6)&&money>(spam?0:.2)) order(0); if(!spam&&n%60===0&&money>2) for(let i=WEAP.length-1;i>0;i--) if(!WEAP[i].hide&&WEAP[i].zone<=zi&&!ammo[i]&&money>=WEAP[i].cost+1){ order(i); break; }
    if(n%(spam?12:26)===0){ const up=builds.filter(b=>b.state==='up'); if(spam&&amb&&!up.length){ wi=0; fire(V(amb.x,0,amb.z),amb); } else if(!spam&&amb&&quotaLeft()&&outrage<=mode.lim*.7){ wi=0; if(ammo[0]>=1&&!ericNear(V(amb.x,0,amb.z),WEAP[0])&&Math.abs(amb.x)<HX) fire(V(amb.x,0,amb.z),amb); } else if(up.length&&(spam||outrage<=mode.lim*.74)){ wi=0; let b=spam?pick(up):frontier(); if(!spam){ if(!b.warned) sendWarning(b); for(let i=WEAP.length-1;i>0;i--) if(!WEAP[i].hide&&WEAP[i].zone<=zi&&ammo[i]>=1&&money>=.4&&rnd()<.25){ wi=i; break; } } const at=spam?V(b.x,b.h,b.z):V(b.x,b.tent?b.h:outrage<mode.lim*.5?1.5:b.h,b.z+b.d*.45); /* careful: with some outrage it waits to see what the last shot did */ if(ammo[wi]>=1&&(spam||!ericNear(at,WEAP[wi])&&(outrage<mode.lim*.3||!shots.length&&!pend.length))) fire(at); } }
    if(!spam&&!eric.sent&&outrage>mode.lim*.35&&money>.5&&n%24===0) play(4,CATS[4].L.indexOf(flyCard)); if(!spam&&n%24===0){ const B=c=>{ const b=best(c); if(b>=0&&!(c<2&&lastWord(CATS[c].L[b]))) play(c,b); }; if(bull>60&&money>.3){ const c=cardAt('release-an-old-intercept'); if(can(CATS[1],c)) play(1,CATS[1].L.indexOf(c)); } if(lineCan()) moveLine(); if(money<4) B(2); if(home<40) for(const n of ['Call Francesca a witch','Dancing soldiers','Summon the ambassador','Shred the charter','Map without Gaza','Ban foreign reporters']){ const [i,j]=card_(n); if(can(CATS[i],CATS[i].L[j])&&!(i<2&&lastWord(CATS[i].L[j]))){ play(i,j); break; } } if(outrage>mode.lim*.4&&home>50) play(0,CATS[0].L.indexOf(regrets)); if(outrage>8) B(0); if(outrage>16&&(home>30||outrage>50)) B(1); if(mode.clock&&voteT<30||vetoes<3||outrage>45) B(3); if(outrage>30) B(4); if(offer&&outrage<mode.lim*.5){ takeOffer(); } } }
  return `area ${zi+1}, day ${(playT/DAY).toFixed(1)} (${playT|0} s), quotas ${quota.up}, peak ${peak|0}%, lives ${vetoes}, support ${home|0}%, mandates lost ${homeLost}, ${usd(money)}, scrap sold ${usd(sold)}, ${fired} strikes`; };
const BOTS=id=>{ /* twenty games, not three: every small change shuffles them, and a careful player wins about 80% */ const w=Array(20).fill(0).map((_,i)=>{ SEED(i+1); const r=BOT(id); return [state,r]; }); const n=w.filter(q=>q[0]==='end').length; test(`a careful player can win: ${MODES.find(m=>m.id===id).n} (${n} of 20)`,()=>ok(n>=12,w.map(q=>q.join(' ')).join('\n        '))); OUT.push(...w.map(q=>'        '+q.join(': '))); };
// plays the best card of each drawer in turn and always shoots, without looking at a single bar
const BLIND=()=>{ const L=[]; for(let s=1;s<13;s++){ SEED(s); sim=true; mode=MODES[0]; startGame(); let n=0,turn=0; while(n++<20*60*20&&!['halt','end'].includes(state)){ update(1/20); if(state==='between') nextZone(); if(state!=='play') continue; if(n%10===0&&ammo[0]<5) order(0); if(n%40===0&&ammo[0]>=1){ wi=0; const f=frontier(), at=amb&&quotaLeft()&&Math.abs(amb.x)<HX?V(amb.x,0,amb.z):f?V(f.x,f.h,f.z):null; if(at&&!ericNear(at,WEAP[0])) fire(at,amb&&at.x===amb.x&&at.z===amb.z?amb:null); } if(n%60===0&&lineCan()) moveLine(); if(n%30===7){ const c=turn++%5, b=best(c); if(b>=0) play(c,b); } } L.push(`${state} in area ${zi+1}`); } test('playing every card without looking wins two games in twelve at most',()=>ok(L.filter(x=>/^end/.test(x)).length<3,L.join(', '))); OUT.push('        '+L.join(', ')); };
const SPAM=()=>{ SEED(3); const r=BOT('strategy',1); test('clicking everywhere without thinking does not win',()=>ok(state!=='end'&&zi<3,r)); OUT.push('        '+r); };
const G=location.hash.slice(1);
/*PLAY*/
const RUN_=()=>{
OPEN=!/^(bot|spam|script|agent)|^pic-(start|over|first)/.test(G);
try{ G.startsWith('pic-')?PIC(G.slice(4)):G.startsWith('layout')?LAYOUT():G==='unit'?UNIT():G==='rules'?RULES():G.startsWith('page')?(HALF=+G.slice(5),PAGE()):G.startsWith('play')?(SHARE=[+G.slice(5)-1,3],PLAY()):G==='script'||G==='agent'?SCRIPT():G==='cards'?ALL():G==='spam'?(SPAM(),BLIND()):BOTS(G.slice(4)); }catch(e){ fails++; OUT.push('FAIL  '+G+' stopped: '+e.stack); }
if(!G.startsWith('pic-')&&G!=='agent'){ document.body.textContent=''; const pre_=document.createElement('pre'); pre_.id='result'; pre_.textContent=OUT.join('\n')+`\nDONE ${fails}`; document.body.append(pre_); }
};
if(/^page|bull|exceeded|^layout|look/.test(G)) Promise.allSettled([bullImg,...Object.values(PHOTO_FILES).map(s=>{ const i=new Image(); i.src=s; return i; })].map(i=>i.complete||new Promise(r=>{ i.onload=i.onerror=r; }))).then(RUN_); /* loaded, not decoded: the browser prints the page right after the last picture has loaded */ else RUN_(); // the drawing of the bull has to be there first
