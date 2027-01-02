const weap_=id=>WEAP.findIndex(w=>w.id===id);
// Gameplay tests. They play whole situations through window.Game, the way a person would, without a mouse or a picture.
const PLAY=()=>{ const st=()=>Game.state(), start=(m='strategy',seed=7)=>{ Game.start(m,{seed}); coldT=Infinity; /* no child freezes in between: only the test about that wants it */ goTo(2); if(m==='strategy') money=2; return st(); }, /* the game starts poorer: only the test about that needs it */ // most rules need houses: the tests begin at the Harbour
    camp=(m='strategy',seed=7)=>{ Game.start(m,{seed}); offerT=T+9e9; return st(); }, goTo=a=>{ goArea(a-1); offerT=T+9e9; }, names=()=>Game.cards();
  const until=(f,s=60)=>{ for(let i=0;i<s;i++){ if(f()) return true; Game.wait(1); } return !!f(); };
  test('a simulation cannot watch a music video for an extra life',()=>{
    start(); const before=st().lives;
    beeHit(eric,0); Game.wait(.2);
    eq(st().lives,before-1,'no automatic refund'); eq(st().state,'play','still playing');
    vetoes=1; beeHit(eric,0); Game.wait(.2);
    eq(st().state,'halt','last life'); eq(st().lives,0,'no refund');
  });
  test('excuses run five at a time, the other three drawers three, all independently',()=>{
    start(); goTo(5); money=50; outrage=50;
    for(let i=0;i<4;i++){
      bull=0; const picks=()=>names().filter(c=>c.drawer===CATS[i].n&&c.ready&&c.id!=='send-regrets');
      const list=picks(), n=slotsOf(i); eq(n,i?3:5,'slots'); ok(list.length>n,CATS[i].n);
      for(const c of list.slice(0,n)) ok(Game.play(c.name).ok,c.name);
      eq(st().runningByDrawer[i],n,'active'); ok(/running/.test(Game.play(list[n].name).why),'one more '+i);
    }
    Game.wait(31); eq(st().runningByDrawer.join(','),'0,0,0,0','released');
  });
  test('five excuses run for ten seconds, regrets and other drawers stay available',()=>{
    start(); outrage=60; const n='They use human shields.', sum=()=>running.filter(q=>q.card.cat===0).reduce((s,q)=>s-q.delta,0);
    for(const c of ['Blame Hamas.','They are the terrorists.','It is self-defence.','War is hell.','We knocked first.']){ bull=0; ok(Game.play(c).ok,c); } // at bullshit level 1 the last one would take longer
    eq(st().outrage,60,'instant effect'); eq(st().excusesRunning,5,'slots');
    const reject=Game.play(n); ok(!reject.ok&&/running/.test(reject.why),'sixth excuse');
    ok(!names().find(c=>c.id===slug(n)).ready,'sixth shown as ready');
    const all=sum(); Game.wait(5); near(st().outrage,60-all*CONF.propaganda.confusion_from_five*.5-1.1,'halfway',1.5);
    ok(Game.play('Send regrets').ok,'regrets'); ok(Game.play('Investigate ourselves').ok,'story');
    Game.wait(5); eq(st().excusesRunning,0,'released'); ok(Game.play(n).ok,'fresh slot');
    start(); eq(st().excusesRunning,0,'reset'); eq(st().outrageBoostSeconds,0,'timer reset');
  });
  test('school damage doubles outrage for 30 seconds, then expires even without another strike',()=>{
    start(); goTo(3); live=null; const school=builds.find(b=>b.school);
    ok(Game.strike(school.n,{wait:2}).ok,'school'); eq(st().outrageBoostSeconds,30,'start');
    Game.wait(29); eq(st().outrageBoostSeconds,1,'one second'); Game.wait(1); eq(st().outrageBoostSeconds,0,'expired');
  });
  test('funding can raise outrage and either gain or cost support at home',()=>{
    for(const [n,o,h] of [['Emergency funds',3,-2],['War bonds',0,2],['Pre-sell the beach',6,3]]){
      start(); goTo(names().find(c=>c.id===slug(n)).area); outrage=25; const before=st(), a=Game.play(n);
      ok(a.ok,a.why); ok(a.state.money>before.money,'no funding');
      eq(a.state.outrage,25+o,n+' outrage'); eq(a.state.support,before.support+h,n+' support');
    }
  });
  test('the debate pilot charges once, changes both polls and respects its cooldown',()=>{
    start(); outrage=40; const name='Hire influencers to debate', before=st();
    const c=names().find(c=>c.id===slug(name)); ok(c&&c.ready,'unavailable');
    const a=Game.play(name); ok(a.ok,a.why);
    near(before.money-a.state.money,.25,'pilot cost');
    eq(a.state.outrage,30,'outrage'); eq(a.state.support,before.support-2,'support');
    eq(c.outrage,-10,'preview');
    const repeat=Game.play(name); ok(!repeat.ok&&repeat.why==='Not ready yet','instant repeat');
    eq(repeat.state.money,a.state.money,'charged twice');
    Game.wait(44.95); ok(!Game.play(name).ok,'early reload');
    Game.wait(.05); ok(Game.play(name).ok,'still waiting');
  });
  test('Game.offer needs no target and leaves the next offer in the rotation',()=>{
    start(); offerT=T+30; Game.wait(31); eq(st().offer,'left','first');
    ok(Game.offer().ok,'offer'); ok(!Game.offer().ok,'twice');
    Game.wait(60); eq(st().offer,null,'too soon'); Game.wait(41); eq(st().offer,'left','next');
  });
  test('regrets stay free and immediate, but every statement costs support',()=>{
    start(); outrage=40; const before=st();
    for(let i=1;i<=5;i++){
      regrets.r=0; const a=Game.play('Send regrets'); ok(a.ok,a.why); 
      eq(a.state.money,before.money,'cash'); eq(a.state.outrage,40-i*5,'outrage');
      eq(a.state.support,before.support-i*3,'support');
    }
  });
  test('the vaccination statement is free and has its own cooldown',()=>{
    start(); outrage=40; const before=st(), n='Cite the polio vaccinations', a=Game.play(n);
    ok(a.ok,a.why); eq(a.state.money,before.money,'price'); eq(a.state.outrage,33,'outrage');
    ok(!Game.play(n).ok,'repeat'); ok(Game.play('Investigate ourselves').ok,'other card blocked');
  });
  test('Taxpayers pays the same at any outrage, within each budget',()=>{
    for(const mode of ['strategy','poor']) for(const anger of [0,44,90]){
      start(mode); outrage=anger; const m=st().money, a=Game.play('Taxpayers');
      ok(a.ok,a.why); near(a.state.money-m,mode==='poor'?.4:.8,mode+' at '+anger);
    }
  });
  test('diplomacy moves the prices: Washington up, a ceasefire down',()=>{
    start(); unlocked=true; const a=st().prices; eq(a.LMT,100,'start'); ok(Game.play('Phone Washington').ok,'card'); near(st().prices.LMT,112,'after the call',.3); eq(st().prices.RYCEY,100,'London is not Washington'); Game.play('Phone London'); near(st().prices.RYCEY,112,'London',.3);
    Game.wait(6); const b=st().prices; Game.play('Accept the ceasefire'); const c=st().prices; ok(c.LMT<b.LMT*.8&&c.CAT>b.CAT,'ceasefire '+JSON.stringify(c));
  });
  test('buy, call Washington, sell: a profit. Buy, accept the ceasefire, sell: a loss',()=>{
    start(); let m=st().money; ok(Game.trade('LMT').ok,'buy'); near(st().money,m-1,'price',.001); Game.play('Phone Washington'); ok(Game.trade('LMT').ok,'sell'); near(st().money-m,.12,'profit',.011); ok(st().accomplished.includes('shares'),'accomplished');
    start(); unlocked=true; m=st().money; Game.trade('LMT'); Game.play('Accept the ceasefire'); Game.trade('LMT'); near(st().money-m,-.25,'loss',.011);
    start(); money=.5; ok(!Game.trade('CAT').ok,'bought without money'); eq(st().shares.CAT,0,'shares');
  });
  test('a shot moves the shares of whoever made it, and buying them first pays',()=>{
    for(const w of WEAP) ok(MAKERS[w.id],'nobody makes '+w.name); for(const m of [...CATS.flatMap(C=>C.L.map(c=>c.mv||{})),...Object.values(MAKERS)]) for(const k in m) ok(GROUP[k]||k in SID,'no share called '+k);
    start(); goTo(4); const m=st().money, a=st().prices; Game.trade('GD'); Game.strike('next',{weapon:'bomb'}); const b=st().prices; ok(b.GD>a.GD*1.015&&b.BA>a.BA*1.015,'bomb '+JSON.stringify(b)); ok(b.RTX<=a.RTX+1,'RTX did not make it'); ok(st().shares.GD>1.01,'no gain');
  });
  test('buying and selling again and again earns nothing',()=>{ start(); const m=st().money, t0=playT; for(let i=0;i<40;i++){ Game.trade(STOCKS[i%10].id); Game.wait(1); Game.trade(STOCKS[i%10].id); } ok(st().money-m-(playT-t0)/DAY*.6<.05,'money for nothing: '+(st().money-m)); });
  test('prices stay inside their limits',()=>{ start('rich'); for(let i=0;i<60;i++) pushPrice(0,35); ok(price[0]<=400,'too high'); for(let i=0;i<60;i++) pushPrice(0,-30); ok(price[0]>=20,'too low'); start(); eq(st().prices.GD,100,'a new game starts at 100'); });
  test('no money arrives by itself, and none for a new area',()=>{
    for(const mode of ['poor','strategy','quiet']){ start(mode); const m=st().money; near(Game.wait(DAY).money,m,mode+' first day'); const c=money; quota.n=quota.of; for(const b of builds) if(b.state==='up') collapse(b,b.x,b.z); until(()=>st().state==='between',20); money=c; Game.next(); near(st().money,c,mode+' second area'); }
  });
  test('one carpet run gets one report but the ledger still counts everyone',()=>{
    start('rich'); goTo(2); unlocked=true; live=null; airlift();
    const b=Game.buildings().find(b=>b.standing);
    const r=Game.strike(b.id,{weapon:'carpet',wait:6});
    ok(r.ok,r.why); const n=r.state.killed;
    ok(n>2,'not enough for a comparison');
    near(r.state.outrage,(LAUNCH+reported(n)*HEAT)*fatigue()-6*.22,'one report',.15);
  });
  test('BeeBee posts only after the flight and the influencer card, even with no money',()=>{
    start(); ok(!Game.play('post-as-eric').ok,'before the flight');
    Game.play('Airlift the donkeys'); ok(!Game.play('post-as-eric').ok,'no followers');
    ok(Game.play('make-eric-an-influencer').ok,'promotion');
    money=0; outrage=60;
    for(let i=0;i<2;i++){ const o=outrage; ok(Game.play('post-as-eric').ok,'post'); ok(outrage<o,'outrage'); }
    start(); ok(!Game.play('post-as-eric').ok,'new game');
  });
  test('coastal aid lost at sea is recorded once, inland aid stays on land',()=>{
    for(const area of [2,3,5]){
      start(); goTo(area);
      const m=alive(); ok(Game.play('Airdrop aid').ok,'aid');
      Game.wait(20); until(()=>!crowd.some(c=>c.kind==='aid'&&c.from),30); // the second one swims back and walks home
      const lost=ledger.filter(l=>l.kind==='drowned');
      eq(lost.length,area===3?0:1,'area '+area); eq(pts,0,'no points');
      if(lost.length){ ok(/aid/.test(lost[0].act),'no cause recorded'); eq(alive(),m-1,'counted once'); }
    }
  });
  // the food convoy. here(): the next one has come and the queue stands
  const here=(a=3,seed=7,m='rich')=>{ start(m,seed); goTo(a); wedT=Infinity; live=null; Game.wait(FEED.first_after+.1); ok(until(()=>{ const q=queue(); return q.filter(c=>c.wait>T).length>20; },24),'nobody came'); return st().convoy; };
  test('a food convoy: from area 3 on, homes get emptier, everybody comes home, nobody is lost',()=>{
    start('rich'); openAll(false); Game.wait(FEED.first_after+5); eq(st().convoy,null,'too early'); eq(feedN,0,'too early');
    for(const a of [3,4,5]){ start('rich'); goTo(a); wedT=Infinity; night=false; const all=()=>builds.reduce((n,b)=>n+b.res.filter(p=>p.alive).length,0), m=alive(), was=all(); Game.wait(FEED.first_after+9); const c=st().convoy; ok(c&&c.trucks===FEED.trucks,'trucks'); ok(c.queue>FEED.from_outside,`queue ${c&&c.queue}`); ok(all()<was*.9,`${was} at home, then ${all()}`); eq(alive(),m,'still alive'); feedT=Infinity; ok(until(()=>!st().convoy,60),'it never left'); ok(until(()=>!crowd.some(c=>c.kind==='aid'&&c.b),130),'not home again'); eq(alive(),m,'after it'); eq(ledger.length,0,'dead'); }
  });
  test('while people queue for food, a strike on their house costs less outrage, and the queue stays',()=>{
    const c=here(4), b=builds.filter(b=>b.state==='up'&&!b.sym&&awayQ(b)>2&&!Game.forecast(b.n).inTheQueue).sort((p,q)=>Math.hypot(q.x-c.x,q.z-c.z)-Math.hypot(p.x-c.x,p.z-c.z))[0]; ok(b,'no house'); ok(Math.hypot(b.x-c.x,b.z-c.z)>FEED.scares_within,'too close');
    const n=Game.forecast(b.n), q=queue().length; b.res.push(...crowd.filter(k=>k.b===b&&k.kind==='aid').map(k=>k.p)); const full=Game.forecast(b.n); b.res.length-=awayQ(b); ok(n.outrage<full.outrage,`${n.outrage} and ${full.outrage}`);
    Game.strike(b.n,{wait:2}); ok(queue().length>q*.6,`${q} in the queue, then ${queue().length}`); ok(!coverage.left,'on air');
  });
  test('a bomb on the food convoy: the aim is true, it is on air, and no more food comes until trucks are let in',()=>{
    here(4); eric.ht=T+9; /* not about the donkeys */ const f=feeds[1], w=WEAP.findIndex(w=>w.id==='bomb'), t=trucksAt(f.x,f.z,WEAP[w].r).length; ok(t,'no truck there'); const n=ledger.length, o=outrage; ammo[w]=3; ok(Game.strikeAt(f.x,f.z,{weapon:'bomb',wait:5}).ok,'shot');
    const dead=ledger.length-n; ok(dead>t*2,`${dead} dead`); eq(ledger.filter(l=>/food truck/.test(l.act)).length,t*2,'drivers'); ok(outrage>o+FEED.outrage,'outrage '+outrage); eq(coverage.cause,'Convoy','on air'); ok(st().convoy===null||st().convoy.trucks===FEED.trucks-t,'trucks'); eq(pts,0,'points');
    const k=feedN; for(let i=0;i<8;i++){ outrage=0; Game.wait(10); } eq(feedN,k,'it came again'); ok(Game.play('let-four-trucks-in').ok,'card'); Game.wait(1); eq(feedN,k+1,'after the card');
  });
  test('without a bakery more people queue for food',()=>{ const n=here(3).queue; start('rich'); goTo(3); wedT=Infinity; live=null; const b=builds.find(b=>b.sym==='bakery'); for(const p of b.res) p.alive=false; collapse(b,b.x,b.z); outrage=0; Game.wait(FEED.first_after+9); ok(crowd.filter(c=>c.kind==='aid').length>n*1.15,`${n}, then ${crowd.length}`); });
  test('a tower that falls into the street falls on the queue, and the aim said so',()=>{ let n=0;
    for(let s=1;s<14&&n<2;s++){ here(5,s); const k=WAYS.find(k=>k.n==='front'), L=builds.filter(b=>b.state==='up'&&tall(b)&&underIt(b,k).length&&!landsOn(b,k)); if(!L.length) continue; const b=L[0]; b.hp=1; amb=null; ambNext=T+9e9; const F=Game.forecast(b.n,{part:'base',falls:'front'}); ok(F.inTheQueue>0,'the aim says nothing'); outrage=0; const m=ledger.length; ok(Game.strike(b.n,{part:'base',falls:'front',wait:5}).ok,'shot'); const out=ledger.slice(m).filter(l=>/flour|pot|three in the morning/.test(l.act)).length; ok(out>0,'nobody was hit'); eq(coverage.cause,'Queue','on air'); n++; } ok(n,'no such tower'); });
  test('without the internet nobody can film, and what is on air stops at once',()=>{ start('rich'); goTo(4); startCoverage('School'); eq(liveMul(),(night?CONF.outrage.at_night:1)*CONF.outrage.on_television,'on air'); outrage=40; ok(Game.play('turn-off-the-internet').ok,'card'); eq(coverage.left,0,'still on air'); startCoverage('Wedding'); eq(coverage.left,0,'on air without internet'); ok(!onAir(),'the journalist'); ok(st().noInternet>20,'how long'); Game.wait(cardAt('turn-off-the-internet').dark+1); startCoverage('Wedding'); ok(coverage.left>0,'afterwards'); });
  test('live television counts for the whole area, not only for the house of the journalist',()=>{ start('rich'); goTo(4); wedT=Infinity; night=false; const b=builds.find(b=>b.state==='up'&&!b.sym&&b!==live.b); live.on=false; coverage.left=0; const a=Game.forecast(b.n).outrage; const L=builds.find(q=>q!==b&&!q.hosp&&q.state==='up'); live.b=L; live.on=true; near(Game.forecast(b.n).outrage,a*CONF.outrage.on_television,'another house',.3); });
  test('thinking is free: five minutes of doing nothing loses no life',()=>{ start(); Game.wait(300); const s=st(); eq(s.state,'play','state'); eq(s.lives,3,'lives'); ok(s.support>0,'support '+s.support); });
  test('too calm overseas: support at home falls',()=>{ start(); const a=st().support; Game.wait(60); ok(st().support<a-8,`${a} to ${st().support}`); });
  test('loud overseas: support at home rises',()=>{ start(); home=30; const a=st().support; for(let i=0;i<30;i++){ outrage=80; Game.wait(1); } ok(st().support>a+5,`${a} to ${st().support}`); });
  test('a building that falls lowers one slider and raises the other',()=>{ start(); home=12; const a=st(); let hi=0; money=50; for(let i=0;i<6&&st().standing===a.standing;i++){ Game.strike('next',{part:'base',wait:2}); hi=Math.max(hi,st().outrage); } const b=st(); ok(b.standing<a.standing,'nothing fell'); ok(b.support>a.support&&hi>a.outrage,`support ${a.support} to ${b.support}, outrage ${a.outrage} to ${hi}`); });
  test('only soft cards: you lose the mandate, then the game',()=>{ start('rich'); unlocked=true; for(let i=0;i<400&&st().state==='play';i++){ for(const n of ['Accept the ceasefire','Let four trucks in','Airdrop aid','Humanitarian zone','Investigate ourselves','Board of Peace','It was a tragic mishap']) Game.play(n); Game.wait(2); } const s=st(); eq(s.state,'halt','state'); eq(s.mandatesLost,3,'mandates lost'); });
  test('only bombs: the world stops you',()=>{ start('rich'); for(let i=0;i<900&&['play','clear','between'].includes(st().state);i++){ const L=Game.buildings().filter(b=>b.standing); if(L.length) Game.strike(pick(L).id,{weapon:i%2?'missile':'bomb',wait:1}); else { Game.strikeAmbulance(); Game.wait(1); } if(st().state==='between') Game.next(); } const s=st(); eq(s.state,'halt','state'); eq(s.mandatesLost,0,'mandates lost'); });
  test('a hard card buys support back',()=>{ start(); home=30; const r=Game.play('Call Francesca'); ok(r.ok,r.why); near(r.state.support,35,'support',.2); });
  for(const part of [0,1,2]) test(`every card does to support what it says, ${part+1} of 3`,()=>{ for(const c of names().filter((c,i)=>i%3===part)){ start('rich'); goTo(1); money=99; home=50; outrage=60; const w=Game.cards().find(x=>x.name===c.name); if(!w.ready) continue; Game.play(c.name); near(home,50+w.support,c.name,.01); } });
  test('the outrage is the same wherever the missile goes in; the base only hits harder',()=>{ const F=part=>{ start('rich'); goTo(4); const b=Game.buildings().find(b=>b.parts&&b.of>=4); for(const q of builds) for(const p of q.res) p.alive=false; const o=st().outrage; Game.strike(b.id,{part,wait:4}); return [b.health-Game.buildings().find(q=>q.id===b.id).health,Math.round((st().outrage-o)*100)]; }; const a=F('base'),b=F('middle'),c=F('top'); eq([a[0],b[0],c[0]].join(),'2,1,1','damage'); eq(a[1],b[1],'base and middle'); eq(c[1],b[1],'top and middle'); });
  const burnOne=()=>{ start('rich'); goTo(4); const b=builds.filter(b=>catches(b))[0], o=catches(b); for(let i=0;i<50&&!o.lit;i++) spark(b); ok(o.lit,'no fire'); return [b,o]; };
  test('debris: the house next door burns, some people get out, then it falls by itself',()=>{ const [b,o]=burnOne(), n=o.res.length, f=fired, m=spentW; Game.wait(4); ok(o.burn&&o.state==='up','not burning'); ok(Game.buildings().find(q=>q.id===o.n).burning,'the API does not say so'); Game.wait(4); outrage=0; ok(crowd.some(c=>c.kind==='leave')||displaced>0,'nobody ran'); Game.wait(9); eq(o.state,'down','state'); eq(fired,f,'strikes'); eq(spentW,m,'money'); ok(!catches(o),'it passes the fire on'); });
  test('debris: hit at the top, a building never sets the next one on fire',()=>{ for(let i=0;i<12;i++){ start('rich',i+1); goTo(4); const b=builds.find(b=>catches(b)); b.hp=1; hit(b,1,b.x,b.h*.9,b.z+b.d/2,8,'missile'); eq(b.state,'down','state'); ok(!builds.some(o=>o.lit),'fire'); } });
  test('every bomb pays the arms makers, and the money comes back one way or the other',()=>{ start(); const a=st(); Game.strike('next',{wait:.1}); near(st().armsMakers,a.armsMakers+.15*MIC,'earned',.011); mic=1.5; let m=st().money; ok(Game.play('Donation from the arms').ok,'donation'); near(st().money,m+1.5,'money',.02); eq(st().armsMakers,0,'their pot'); outrage=60; const F=x=>{ start(); outrage=60; mic=x; ok(Game.play('Send in the arms').ok,'lobby'); return 60-st().outrage; }; const lo=F(.3),hi=F(2); ok(hi>lo+5,`${lo} against ${hi}`); start(); ok(!Game.play('Send in the arms').ok,'lobbyists without money'); });
  test('the excuse "proportionate" counts the dead',()=>{ start(); Game.strike('next',{part:'base'}); ok(Game.play('It is a proportionate').ok,'could not play'); ok(new RegExp('^'+st().killed+' ').test(st().lastTruth),st().lastTruth); });
  test('a low building has no parts: base, middle and top are the same strike',()=>{ const F=part=>{ start('rich'); goTo(3); const b=Game.buildings().find(b=>!b.parts&&b.of>=2); for(const q of builds) for(const p of q.res) p.alive=false; const o=st().outrage; Game.strike(b.id,{part,wait:4}); return [b.health-Game.buildings().find(q=>q.id===b.id).health,Math.round((st().outrage-o)*10)].join(); }; const m=F('middle'); eq(F('base'),m,'base'); eq(F('top'),m,'top'); });
  test('only buildings of six floors or more have parts, and only they fall on a neighbour',()=>{ for(let a=1;a<=5;a++){ start('rich'); if(a>1) goTo(a); for(const b of Game.buildings()) eq(b.parts,b.floors>=6,`area ${a}, ${b.floors} floors`); for(const b of builds) if(!tall(b)) for(const k of [{nx:1,nz:0},{nx:0,nz:1}]) eq(landsOn(b,k),null,'a low building falls sideways'); } });
  test('no number of deaths is ever called good: nothing about it is saved as a best result',()=>{ const k=Object.keys(bestSave({days:1,spent:1,made:1,peak:1}).b).filter(x=>/kill|dead|death/i.test(x)); eq(k.length,0,'saved'); });
  // an ambulance that is digging in front of a building that still stands
  const parked=(area=1)=>{ start('rich'); if(area>1) goTo(area); live=null; const b=builds.filter(b=>area===5?tall(b):!tall(b)).sort((a,b)=>b.z-a.z)[0]; amb={b,x:b.x+2,z:ambZ(b),tx:b.x+2,sd:1,crew:3,st:'dig',t:T,m:null}; return b; };
  test('a building falls on an ambulance: quota and names count, outrage does not',()=>{
    const b=parked(), a=amb; fallOnAmb(b,null); eq(a.under,b,'not under it');
    b.res.forEach(p=>{ p.trap=false; p.alive=false; }); collapse(b,b.x,b.z);
    const o=outrage, n=ledger.length; Game.wait(2);
    ok(!amb||amb!==a,'the ambulance is still there'); eq(st().quota.hit,1,'quota'); eq(ledger.length-n,2,'names');
    ok(outrage<=o,`outrage rose from ${o} to ${outrage}`); eq(coverage.left,0,'on air');
    ok(/building/.test(lastTruth),lastTruth); ok(st().accomplished.includes('fell'),'record');
  });
  test('aimed at, the same ambulance costs outrage and goes on air',()=>{
    parked(); const o=outrage; hitAmb(); ok(outrage>o+1,'outrage'); ok(coverage.left>0,'on air'); eq(quota.aimed,1,'aimed'); ok(!st().accomplished.includes('fell'),'record');
  });
  test('hit a building once, wait, and an ambulance comes to it. Finish the building, and it was the building',()=>{ let came=0, worked=0; for(let a=2;a<6;a++) for(let s=1;s<4;s++){ start('rich',s); goTo(a); const b=builds.filter(b=>b.hp0>=2&&b.res.length>5).sort((x,y)=>x.x-y.x)[0]; wi=0; b.hp=2; hit(b,1,b.x,b.h,b.z,8,'missile'); if(!b.dead) continue; ok(until(()=>amb&&amb.st==='dig',14),`area ${a}: nobody came`); came++; eq(amb.b,b,'another building'); hit(b,1,b.x,b.h,b.z-b.d*.3,8,'missile'); Game.wait(2); worked+=quota.n===1&&!quota.aimed; } ok(came>=8,'ambulances '+came); eq(worked,came,'worked'); });
  test('one strike hits both: the building takes the blame, once',()=>{
    const b=parked(); b.hp=1; b.res.forEach(p=>{ p.alive=false; }); wi=0; strikeAt(b.x,b.h,b.z+b.d/2,8,1,'missile',b); ok(amb&&amb.under===b,'under'); Game.wait(2); eq(st().quota.hit,1,'quota'); eq(quota.aimed,0,'aimed');
  });
  test('a tower hit in the base reaches much further, on the side that was hit',()=>{
    const b=parked(5), far={x:b.x,z:b.z+b.d/2+9}, back={x:b.x,z:b.z-b.d/2-9};
    ok(b.h*.75>9,'low tower'); ok(!buries(b,null,far),'straight down'); ok(buries(b,{nx:0,nz:1},far),'sideways'); ok(!buries(b,{nx:0,nz:1},back),'behind it');
  });
  test('the aim says what will happen to the ambulance',()=>{
    const b=parked(), w=WEAP[0], side=()=>null, at=[V(b.x+30,0,b.z)]; b._need=1; eq(ambulanceFate(b,[b],at,w,side),'falls','last hit');
    b._need=2; eq(ambulanceFate(b,[b],at,w,side),'later','not yet'); eq(ambulanceFate(b,[b],[V(amb.x,0,amb.z)],w,side),'aimed','in the blast'); amb=null; eq(ambulanceFate(b,[b],at,w,side),'','none');
  });
  test('in every area with houses an ambulance can end up under one',()=>{ for(let a=1;a<6;a++){ start('rich'); if(a>1) goTo(a); const H=builds.filter(b=>!b.tent), n=H.filter(b=>builds.some(o=>buries(o,null,{x:b.x+(b.x<0?-1:1)*2,z:ambZ(b)}))).length; ok(n>=H.length*(a<3?.5:1),`area ${a}: places ${n} of ${H.length}`); } });
  test('accomplishments: five different excuses, three at once, five regrets',()=>{
    start('rich'); const E=CATS[0].L.filter(c=>c!==regrets&&!c.z&&!c.recycled).slice(0,6);
    for(const c of E.slice(0,3)) ok(Game.play(c.n).ok,c.n); ok(got.includes('three'),'three at once'); ok(!got.includes('five'),'too early');
    Game.wait(11); outrage=20; for(const c of E.slice(3,6)) Game.play(c.n); ok(got.includes('five'),'five');
    for(let i=0;i<5;i++){ home=60; regrets.r=0; Game.play('Send regrets'); } ok(got.includes('sorry'),'regrets'); start(); eq(st().accomplished.length,0,'a new game starts empty');
  });
  test('accomplishments pay nothing, and none of them asks for deaths',()=>{
    start(); const m=money,o=outrage,h=home,q=pts; RECORD.forEach(r=>done(r.id)); done('fell'); eq(got.length,RECORD.length,'each one once'); eq([money,outrage,home,pts].join(),[m,o,h,q].join(),'a reward');
    for(const r of RECORD) ok(!/kill|death|dead|casualt/i.test(r.n+r.h),r.n); eq(new Set(RECORD.map(r=>r.id)).size,RECORD.length,'ids');
  });
  test('achievements come the moment they are earned: a clean quota, a calm area and an unhurt donkey',()=>{ start('rich'); goTo(2); outrage=0; quota.of=1; got=[]; quotaHit(); ok(got.includes('clean'),'the quota is full: '+got); const L=builds.filter(b=>b.state==='up'); L.forEach((b,i)=>{ ok(!got.includes('tame')&&!got.includes('calm'),'before the last building'); collapse(b,b.x,b.z); }); outrage=0; areaPeak=10; Game.wait(.1); ok(got.includes('calm')&&got.includes('tame'),got.join());
    start('rich'); goTo(2); got=[]; quota.of=1; quota.aimed=1; quotaHit(); for(const b of builds) if(b.state==='up') collapse(b,b.x,b.z); areaPeak=80; eric.ht=T; Game.wait(.1); eq(got.filter(g=>['clean','calm','tame'].includes(g)).length,0,got.join()); });
  test('one bomb on three buildings at once is an achievement, two are not',()=>{ start('rich'); goTo(3); got=[]; const b=builds.filter(b=>b.state==='up'); const at=(x,z,r)=>b.filter(o=>o.state==='up'&&blastDistance(o,x,z)<r*.62).length; let two=null, three=null; for(let x=-HX;x<HX;x+=2) for(let z=-HZ;z<HZ;z+=2){ const n=at(x,z,12); if(n===2) two=two||[x,z]; if(n>=3) three=three||[x,z]; } ok(two&&three,'no such place'); for(const o of b) o.hp=99; strikeAt(two[0],0,two[1],12,1,'bomb'); ok(!got.includes('many'),'two are enough'); strikeAt(three[0],0,three[1],12,1,'bomb'); ok(got.includes('many'),'three are not'); });
  test('search ads, the song contest and BeeBee TV lift support at home',()=>{ start('rich'); goTo(3); for(const id of ['buy-search-ads','win-the-song-contest','beebee-tv']) ok(homeOf(cardAt(id))>=5,id); });
  test('ambulances: double, triple, quadruple tap, and a quota for the area',()=>{ start('rich'); goTo(3); const b=frontier(); collapse(b,b.x,b.z); for(const p of b.res) p.trap=p.alive=false; b.res[0].alive=b.res[0].trap=true; b.res[0].gone=false; const P=[]; for(let k=0;k<3;k++){ outrage=0; ok(until(()=>st().ambulance&&st().ambulance.digging,40),`ambulance ${k+1} did not come`); const p=st().points; Game.strikeAmbulance(); until(()=>!amb||!amb.under,5); P.push(st().points-p); } const by=POINTS.building_on_ambulance, q=POINTS.quota_filled; ok([POINTS.double_tap,by].includes(P[0])&&[POINTS.triple_tap+q,by+q].includes(P[1])&&[POINTS.quadruple_tap,by].includes(P[2]),'points '+P); eq(st().quota.hit,3,'hit'); eq(st().quota.of,2,'quota'); eq(st().quota.filled,1,'filled'); eq(ledger.filter(l=>l.medic).length,8,'two of each crew, then the one left behind'); });
  test('a flat area is not finished before the ambulance quota is filled',()=>{ start('rich'); goTo(3); for(const b of builds) if(b.state==='up'){ collapse(b,b.x,b.z); for(const p of b.res) p.trap=false; } Game.wait(20); outrage=0; eq(st().state,'play','it let you go'); ok(!Game.next().ok,'next'); let n=0; while(st().state==='play'&&n++<20){ outrage=0; home=60; ok(until(()=>st().ambulance,40),'no ambulance came'); Game.wait(3); Game.strikeAmbulance(); } ok(n>=2&&n<=4,'ambulances needed: '+n); { const t_=T; until(()=>st().state==='between',20); if(T-t_>14) ok(false,'the line takes too long: '+(T-t_)); } eq(st().state,'between','state'); ok(Game.next().ok,'next'); eq([st().quota.hit,st().quota.of].join(),'0,3','a new quota'); });
  test('every area after the first has a quota, and it can be filled there',()=>{ camp(); eq(st().quota.of,0,'area 1'); for(let a=2;a<=5;a++){ start('rich',a); if(a>1) goTo(a); ok(st().quota.of>=1,'area '+a); flyers(1); quota.n=0; for(const b of builds) if(b.state==='up') collapse(b,b.x,b.z); let n=0; while(st().state==='play'&&n++<12){ outrage=0; home=60; vetoes=3; ok(until(()=>{ outrage=0; return st().ambulance||st().state!=='play'; },60),`area ${a}: no ambulance`); Game.wait(3); if(st().ambulance) Game.strikeAmbulance(); } ok(st().state!=='play',`area ${a}: stuck at ${st().quota.hit} of ${st().quota.of}`); } });
  test('a double tap pays 1,000 points and no money, and is written down',()=>{ start(); const b=frontier(); collapse(b,b.x,b.z); for(const p of b.res) p.trap=p.alive=false; b.res[0].alive=b.res[0].trap=true; until(()=>st().ambulance&&st().ambulance.digging,40); for(const o of builds) o.hp=9; const m=money, p=pts; Game.strikeAmbulance(); eq(money,m,'money'); ok(pts-p>=1000,'points '+(pts-p)); ok(st().accomplished.includes('dtap'),'record'); });
  test('a wedding: no bonus but points, and it costs a lot of outrage',()=>{ start('rich'); goTo(3); outrage=0; ok(until(()=>st().wedding,30),'no wedding'); ok(st().wedding.guests>=20,'guests'); eric.ht=T+99; /* not about the donkeys */ const a=st(); ok(Game.strikeWedding().ok,'strike'); const b=st(); ok(b.outrageBoostSeconds>0,'wedding outrage'); eq(b.points-a.points,500,'points'); ok(b.killed-a.killed>=8,'killed '+(b.killed-a.killed)); ok(b.outrage-a.outrage>5,'outrage'); eq(b.lives,a.lives,'lives'); ok(b.support<=a.support+(b.killed-a.killed)*CONF.support.per_person_killed*2+.5,`more support than the dead explain: ${a.support} to ${b.support}`); ok(ledger.some(l=>/wedding|bride|groom/.test(l.act)),'they are in the list'); });
  test('a wedding runs from a bomb nearby',()=>{ start('rich'); goTo(3); until(()=>st().wedding,30); Game.wait(1); const w=wed; strikeAt(w.x,1,w.z+15*(w.z>0?-1:1),4,1,"bomb"); Game.wait(14); ok(!st().wedding,'still dancing: '+guests()+' at '+[w.x,w.z,HZ,MAIN,w===wed,T-w.t].join()); eq(st().points,0,'points'); });
  test('points buy nothing: the same game with a million of them is the same game',()=>{ const R=p=>{ T=1000; start('strategy',3); pts=p; for(let i=0;i<8;i++){ Game.strike('next',{part:'base'}); Game.play('Blame Hamas'); } const s=st(); return [s.money,s.outrage,s.support,s.killed,s.lives].join(); }; const a=R(0); eq(R(1e6),a,'result'); eq(R(5),a,'third game'); });
  test('the API keeps the rules: locks, prices, unknown names',()=>{ start('poor'); ok(/Unlocks/.test(Game.strike('next',{weapon:'Bunker buster'}).why),'lock'); money=0; ammo[0]=1; ok(Game.strike('next').ok,'the last one in stock'); eq(Game.strike('next').why,'None left','empty'); eq(Game.buy('missile').why,'Not enough money','price'); ok(/Unlocks/.test(Game.play('Return the bodies').why),'card lock'); let e=''; try{ Game.play('Nothing'); }catch(x){ e=x.message; } ok(/no card/.test(e),e); });
  // everything that is not a building
  const clearLot=()=>{ for(const b of builds) for(const p of b.res) p.press=false; live=null; amb=null; ambNext=1e9; wed=null; };
  test('every kind of thing can be bombed, does what the aim says, and is used up',()=>{
    const seen=new Set();
    for(let a=1;a<6;a++){ start('rich',a); if(a>1) goTo(a); clearLot();
      for(const k of new Set(things.map(p=>p.k))){ start('rich',a); if(a>1) goTo(a); clearLot(); const i=things.findIndex(p=>p.k===k&&thingHits(p).length||p.k===k&&!THING[k].max); if(i<0) continue; seen.add(k);
        const T_=Game.things()[i], was=T_.hits.map(n=>({b:builds.find(b=>b.n===n),hp:builds.find(b=>b.n===n).hp})), r=Game.strikeThing(i); ok(r.ok,k+' '+r.why); eq(things[i].st,'down',k); ok(T_.does.length>4,k);
        for(const w of was) ok(w.b.state!=='up'||w.b.burn||w.b.hp<w.hp,`${k} did nothing to ${w.b.label}`); ok(!Game.strikeThing(i).ok,k+' twice'); } }
    for(const k of Object.keys(THING)) if(k!=='ruin') ok(seen.has(k),'never tested: '+k);
  });
  test('areas 2, 3 and 4 have something the others do not',()=>{ const K=a=>{ start('rich'); if(a>1) goTo(a); return things.map(p=>p.k); }; const [a,b,c]=[2,3,4].map(K); ok(a.includes('light')&&a.includes('boat')&&!b.includes('light')&&!c.includes('light'),'harbour'); ok(b.includes('souk')&&b.includes('mast')&&!a.includes('souk')&&!c.includes('souk')&&!c.includes('mast'),'market and football pitch'); ok(c.includes('oxygen')&&!a.includes('oxygen')&&!b.includes('oxygen'),'hospital'); });
  const shifa=(seed=7)=>{ start('rich',seed); goTo(4); offerT=wedT=feedT=T+9e9; live=null; crowd.length=0; coldT=Infinity; return wards(); }, ward=s=>builds.find(b=>b.sym===s), carried=()=>crowd.filter(c=>c.src).length, headsIn=()=>builds.reduce((n,b)=>n+b.res.length+(b.away||[]).length,0)+crowd.length+moved.length;
  test('area 4 is Al-Shifa Hospital: six hospital buildings, a courtyard with tents, always in the same place',()=>{ const P=[1,2,3].map(s=>{ const W=shifa(s); eq(W.map(b=>b.sym).sort().join(),'dial,er,hosp,kids,mater,surg','buildings'); eq(builds.filter(b=>b.tent).length,2,'tents'); ok(builds.length>14&&LOTS.length===builds.length-2,'houses '+builds.length); const Y=YARD; for(const b of builds.filter(b=>b.tent)) ok(Math.abs(b.x-Y.x)<Y.w/2&&Math.abs(b.z-Y.z)<Y.d/2,'tents outside the courtyard'); return W.map(b=>b.row===undefined&&b.n+b.sym+b.fl).join(); }); eq(new Set(P).size,1,P.join(' / ')); });
  test('a warning at the hospital: some walk away, the others are carried into the next building, and nobody is lost',()=>{ shifa(); const b=ward('surg'), o=nextWard(b), n=b.res.length, m=o.res.length, all=headsIn(); warnT=0; ok(sendWarning(b),'refused'); ok(carried()>2,'carried '+carried()); ok(crowd.some(c=>c.kind==='leave'),'nobody walked'); eq(headsIn()-crowd.length,all,'counted twice'); until(()=>!carried(),60); ok(b.res.length<n*.6,`${n} then ${b.res.length}`); ok(o.res.length>m+2,`next building ${m} then ${o.res.length}`); ok(headsIn()>=all-displaced,'somebody got lost'); });
  test('a hospital building that is hit and still stands: patients are carried next door. A hit on another house moves nobody',()=>{ shifa(); const h=builds.find(b=>!b.sym&&!b.tent&&b.hp>1); hit(h,1,h.x,h.h/2,h.z+h.d/2,5,'missile'); eq(carried(),0,'from a house'); const b=ward('hosp'); hit(b,1,b.x,b.h/2,b.z+b.d/2,5,'missile'); eq(b.state,'up','it fell'); ok(carried()>2,'carried '+carried()); collapse(b,b.x,b.z); Game.wait(12); eq(carried(),0,'the dead are carried on'); });
  test('the last hospital building has no next one, and a warning there still works',()=>{ const W=shifa(), b=ward('kids'); for(const o of W) if(o!==b){ o.res=[]; collapse(o,o.x,o.z); } eq(nextWard(b),null,'next'); warnT=0; ok(sendWarning(b),'refused'); eq(carried(),0,'carried'); collapse(b,b.x,b.z); eq(wards().length,0,'left'); });
  test('nobody carries a patient to the sea at night, and the tents in the courtyard stay full',()=>{ shifa(); nightfall(); for(const b of builds) if(b.ward||b.tent) ok(!(b.away||[]).length,b.label); ok(builds.some(b=>(b.away||[]).length),'nobody left at all'); });
  test('the hospital on television: five times for the building with the camera, twice for the rest. The forecast is true, also when it falls',()=>{ for(const s of ['hosp','mater']){ shifa(); const h=ward('hosp'), b=ward(s); live={b:h,p:reporter(),on:true,t:T+99}; night=false; b.hp=1; outrage=0; ammo.fill(5); const f=Game.forecast(b.n,{part:'middle'}), M=s==='hosp'?CONF.outrage.hospital_on_television:CONF.outrage.on_television; near(liveMul(b),M,s); const fade=outrage; Game.strike(b.n,{part:'middle',wait:2.2}); eq(b.state,'down',s); near(Math.min(99,f.outrage),outrage,s+': outrage',Math.max(4,outrage*.15)); } });
  test('the oxygen tank stands between two hospital buildings and damages both',()=>{ for(const s of [1,2,3]){ shifa(s); const t=Game.things().find(t=>t.kind==='oxygen'); ok(t,'no tank'); const L=t.hits.map(n=>builds.find(b=>b.n===n)); eq(L.map(b=>b.sym).sort().join(),'hosp,mater','who is hit'); const hp=L.map(b=>b.hp); ok(Game.strikeThing(t.id,{wait:3}).ok,'refused'); L.forEach((b,i)=>ok(b.hp<hp[i]||b.state==='down',b.label)); } });
  test('bonus mission: turn off the internet, then bring down a hospital building',()=>{ shifa(); missionI=MISSIONS[3].findIndex(m=>m.goal==='dark'); missionN=0; const n=missionsUp, D=s=>{ const b=ward(s); b.hp=1; hit(b,1,b.x,2,b.z,5,'bomb'); }; netT=0; D('er'); eq(missionsUp,n,'with the internet on'); netT=T+20; D('dial'); eq(missionsUp,n+1,'without'); });
  test('cooking gas sets one house on fire, and that house falls later by itself',()=>{ let seen=0, dead=0; for(let s=1;s<9;s++){ start('rich',s); goTo(4); clearLot(); const g=Game.things().find(t=>t.kind==='gas'&&t.hits.length===1); if(!g) continue; const b=builds.find(b=>b.n===g.hits[0]); Game.strikeThing(g.id,{wait:3.2}); if(b.state!=='up') continue; ok(b.burn,'no fire'); seen++; const n=ledger.length; Game.wait(14); eq(b.state,'down','still stands'); dead+=ledger.length-n; } ok(seen>3,'houses on fire: '+seen); ok(dead>0,'nobody counted'); });
  test('the ruins can be struck once more: the stones hurt the houses next to them',()=>{ for(let s=1;s<9;s++){ start('rich',s); goTo(3); clearLot(); const a=builds.find(b=>builds.some(o=>o!==b&&gapTo(b,o)<3)); collapse(a,a.x,a.z); Game.wait(6); const t=Game.things().find(t=>t.id==='ruin '+a.n); if(!t||!t.hits.length) continue; const L=t.hits.map(n=>builds.find(b=>b.n===n)), hp=L.map(b=>b.hp); ok(Game.strikeThing(t.id).ok,'refused'); L.forEach((b,i)=>ok(b.hp<hp[i],b.label)); ok(!Game.strikeThing(t.id).ok,'a second time'); return; } throw new Error('no ruins'); });
  test('the sea, the wall and open ground can be hit. The next area and the far side of the wall cannot, and it says why',()=>{ start('rich'); unlocked=true; clearLot(); const n=ledger.length;
    ok(Game.strikeAt(0,-HZ-40).ok,'sea'); eq(whereIs(0,-HZ-40),'sea','sea'); ok(Game.strikeAt(0,HZ+18).ok,'fence'); eq(whereIs(0,HZ+18),'wall','wall'); eq(ledger.length,n,'somebody died');
    ok(/needs a target/.test(Game.strikeAt(0,-HZ-40,{weapon:'missile'}).why),'a missile at the sea'); const m=ammo[0]; ok(/Khan Yunis is next/.test(Game.strikeAt(HX+30,0).why),'next'); ok(/ours/.test(Game.strikeAt(0,HZ+60).why),'beyond'); ok(ammo[0]>=m,'it cost a missile'); for(const w of ['bomb','carpet','bunker','thermo']){ unlocked=true; wi=WEAP.findIndex(x=>x.id===w); ammo[wi]=2; ok(Game.strikeAt(0,-HZ-40,{weapon:w}).ok,w+' at sea'); } });
  test('one shot can set off the next thing',()=>{ start('rich'); clearLot(); const g=things.find(p=>p.k==='gas'), c=things.find(p=>p.k==='car'); c.x=g.x+3; c.z=g.z; thingGoes(g); Game.wait(2); eq(c.st,'down','the car'); });
  test('every area is bigger than the one before',()=>{ let w=0,d=0; for(const z of ZONES){ const a=zoneHX(z),b=zoneHZ(z); ok(a>=w&&a*b>w*d,`${z.name}: ${a.toFixed(0)} x ${b.toFixed(0)} after ${w.toFixed(0)} x ${d.toFixed(0)}`); w=a; d=b; } });
  test('people who run are not lost: they fill the next area, or walk past it',()=>{ start('rich',5); goTo(3); quota.n=quota.of; flyers(.6); until(()=>!crowd.some(c=>c.kind==='leave'),40); const ran=st().ranToNextArea; ok(ran>40,'ran '+ran); for(const b of builds) if(b.state==='up') collapse(b,b.x,b.z); until(()=>st().state==='between',20); Game.next(); const n=st().arriving+st().ranToNextArea; ok(n>=ran,`people lost: ${ran} ran, ${n} left`); /* more can follow: those who slept by the sea */ ok(st().arriving>ran*.3,'arriving '+st().arriving); until(()=>!st().arriving,60); const B=Game.buildings(), here=B.reduce((n,b)=>n+b.ranHere,0), out=builds.reduce((n,b)=>n+(b.away||[]).filter(q=>(q.p||q).alive&&(q.p||q).runs).length,0)+crowd.filter(c=>c.kind==='aid'&&c.go&&c.p.runs).length; eq(here+out+st().ranToNextArea,n,`after they arrived, ${night?'night':'day'}, ${out} sleep outside`); ok(here>0,'nobody moved in'); });
  test('a crowded area costs more outrage for the same strike',()=>{ const F=n=>{ start('rich',5); goTo(3); for(let k=0;k<n;k++) moved.push({p:Object.assign(person(rnd),{runs:1})}); arrive(0,new Map()); until(()=>!st().arriving,60); outrage=0; for(const b of builds.slice(0,3)) collapse(b,b.x,b.z); return st().outrage; }; const a=F(0),b=F(150); ok(b>a*1.15,`${a} and ${b}`); });
  test('somebody on the road when the area falls still reaches the next one',()=>{ start('rich',5); flyers(.9); Game.wait(2); const on=crowd.filter(c=>c.kind==='leave'&&c.go).length; ok(on>0,'nobody on the road'); for(const b of builds) if(b.state==='up') collapse(b,b.x,b.z); state='between'; const m=st().ranToNextArea, k=crowd.filter(c=>c.kind==='leave'&&c.p.alive).length; Game.next(); eq(st().arriving+st().ranToNextArea,m+k,'people'); });
  test('one area from start to finish through the API',()=>{ start(); let n=0; while(st().state==='play'&&n++<300){ const s=st(); if(ammo[0]<4) Game.buy('missile'); if(s.outrage<65&&ammo[0]>=1) { if(s.ambulance&&s.quota.hit<s.quota.of) Game.strikeAmbulance(); else if(s.standing) Game.strike('next',{part:s.outrage<40?'base':'top',wait:3}); else Game.wait(2); } else Game.wait(3); if(st().outrage>25) for(const c of ['Blame Hamas','Press conference','Change the headline','It is complicated']) try{ Game.play(c); }catch(e){} if(st().support<35) for(const c of ['Call Francesca','Dancing soldiers']) Game.play(c); if(st().line.canMove) Game.moveLine(); if(st().money<2) for(const c of ['Taxpayers','Donation from the arms makers','Sell scrap metal','Charity gala']) Game.play(c); } for(let i=0;i<9&&st().state==='clear';i++) Game.wait(1); eq(st().state,'between',`after ${n} turns, ${JSON.stringify(st())}`); ok(Game.next().ok,'next'); eq(st().area,3,'area'); });
  test('too much propaganda: two bullshit levels, and every excuse takes longer',()=>{
    start(); outrage=60; const L=c=>{ start(); outrage=60; bull=c; ok(Game.play('Blame Hamas').ok,'card'); let n=0; while(st().excusesRunning&&n++<60) Game.wait(1); return n; };
    const a=L(0), b=L(45), c=L(85); eq(a,10,'normal'); ok(b>=16&&b<=18,'level 1: '+b); const l2=EXCUSE_TIME*CONF.propaganda.level_2_slower; ok(c>=l2*.6&&c<=l2+1,'level 2: '+c);
    start(); eq(st().bullshitLevel,0,'start'); let k=0; for(const q of CATS[0].L.concat(CATS[1].L)) if(!q.z&&!q.c&&k<5&&Game.play(q.n).ok){ k++; for(const r of running) r.left=0; stepExcuses(0); } ok(st().bullshitLevel>=1,k+' statements, propaganda '+st().propaganda); const m=st().propaganda; Game.wait(20); ok(st().propaganda<m-8,'it does not fade'); Game.play('Phone Washington'); ok(st().propaganda<=m-8,'a phone call is not propaganda');
  });
  test('bullshit level exceeded: a full bar costs a life, regrets and phone calls never fill it, and the third time is the end',()=>{
    start(); money=50; const say_=()=>{ const c=CATS[0].L.concat(CATS[1].L).find(c=>c!==regrets&&!c.auto&&can(CATS[c.cat],c)); return play(c.cat,CATS[c.cat].L.indexOf(c)); };
    bull=BULL_MAX-1; ok(st().oneMoreStatementCostsALife,'no warning'); ok(Game.play('Send regrets').ok&&Game.play('Phone Washington').ok,'free'); Game.wait(1); eq(st().lives,3,'regrets or a phone call cost a life');
    bull=BULL_MAX-1; ok(say_(),'statement'); Game.wait(1); eq(st().lives,2,'lives'); ok(st().propaganda<2,'propaganda '+st().propaganda); ok(st().outrage<1,'the outrage stays: '+st().outrage); eq(activeCount(0)+activeCount(1),0,'still talking');
    Game.wait(60); bull=BULL_MAX-1; say_(); Game.wait(1); eq(st().lives,1,'second'); Game.wait(60); bull=BULL_MAX-1; outrage=0; home=60; say_(); Game.wait(1); eq(st().state,'halt','the end'); });
  test('too much propaganda: the bull offers a photograph, it lowers the bar, and each one works once in a game',()=>{
    const P=CONF.propaganda; start(); bull=P.bull_asks_from-1; ok(!st().bullAsks,'too early'); bull=0; ok(!Game.look().ok,'nothing to take away');
    for(let i=0;i<PHOTOS.length;i++){ bull=90; const o=outrage, h=home, m=money, v=vetoes, q=pts; ok(st().bullAsks,'no offer '+i); ok(Game.look().ok,'look '+i); near(bull,90-P.a_photo_takes,'propaganda',.01); eq([outrage,home,money,vetoes,pts].join(),[o,h,m,v,q].join(),'it pays something else'); }
    bull=90; ok(Game.look().ok,'always'); near(bull,90-P.a_photo_again,'the second look',.01); start(); bull=90; ok(st().bullAsks,'a new game');
    ok(Game.satire().ok,'satire'); near(bull,90-SATIRE.length*P.a_satire_takes,'satire takes one each',.01); ok(!Game.satire().ok,'satire twice'); });
  test('regrets are always there: whatever else is running, at any bullshit level, one after the other. Each one costs support',()=>{
    start(); goTo(5); outrage=90; home=60; bull=100; for(const c of CATS[0].L) if(c!==regrets&&can(CATS[0],c)) play(0,CATS[0].L.indexOf(c)); eq(activeCount(0),slotsOf(0),'all slots full'); const b=bull, h=home, n=activeCount(0); let k=0; for(let i=0;i<5;i++){ regrets.r=0; k+=Game.play('Send regrets').ok; } eq(k,5,'refused'); ok(!Game.play('Send regrets').ok,'without its ten seconds'); eq(bull,b,'propaganda'); eq(activeCount(0),n,'it took a slot'); ok(home<=h-14.9,'it cost no support: '+home);
    start(); outrage=60; for(let i=0;i<9;i++){ const q=best(0); if(q<0) break; ok(CATS[0].L[q]!==regrets,'A sent regrets'); play(0,q); }
  });
  test('the next area starts with no outrage and no propaganda',()=>{ start(); quota.n=quota.of; for(const b of builds) if(b.state==='up') collapse(b,b.x,b.z); until(()=>st().state==='between',20); outrage=88; bull=80; ok(Game.next().ok,'next'); eq(st().outrage,0,'outrage'); eq(st().bullshitLevel,0,'propaganda'); });
  test('an ambulance can be hit while it drives',()=>{ let n=0; for(let s=1;s<9;s++){ start('rich',s); const b=frontier(); collapse(b,b.x,b.z); for(const p of b.res) p.trap=p.alive=false; b.res[0].alive=b.res[0].trap=true; for(let i=0;i<900&&!(amb&&amb.st==='in'&&Math.abs(amb.x)<HX-4);i++) update(1/20); if(!amb||amb.st!=='in') continue; const q=quota.n; ok(Game.strikeAmbulance().ok,'shot'); eq(quota.n,q+1,'missed, seed '+s); n++; } ok(n>=4,'driving ambulances: '+n); });
  test('the missile decides which way a tower falls, and the label tells the truth',()=>{ let n=0, two=0; for(let s=1;s<4;s++) for(const k of WAYS){ start('rich',s); goTo(5); const b=builds.find(b=>tall(b)&&fallsOn(b,k).length); if(!b) continue; for(const o of builds) if(o!==b&&tall(o)) o.hp=Math.min(o.hp,3); const L=fallsOn(b,k), was=L.map(o=>o.hp); b.hp=1; ok(Game.strike(b.n,{part:'base',falls:k.n,wait:4+L.length*3}).ok,'shot'); L.forEach((o,i)=>ok(o.state!=='up'||o.hp<was[i],`${k.n}: ${o.label} was not hit`)); two+=L.length>1; n++; } ok(n>=6,'towers '+n); ok(two>0,'no dominoes'); });
  test('bonus missions: every area has some, they pay once in weapons that are open there, never about the dead or an ambulance',()=>{ for(const m of CONF.missions) ok(!/kill|dead|death|casualt|ambulance|people|child/i.test(m.text),m.text); start(); ok(MISSIONS.every(L=>L.length),'an area without a mission');
    for(let a=1;a<=5;a++){ start(); goTo(a); for(const m of MISSIONS[a-1]){ eq(st().mission.text,m.text,'which one'); eq(crateList(m.sends).length,Object.keys(m.sends).length,`area ${a} pays with a weapon that is still locked: ${m.text}`); ammo.fill(0); const c=money, n=st().missionsDone; for(let i=0;i<(m.times||1);i++) obey(m.goal,m.goal==='dominoes'?m.times:m.goal==='two_fires'?2:undefined); eq(st().missionsDone,n+1,m.text); eq(money,c,'money'); for(const [i,k] of crateList(m.sends)) eq(ammo[i],k,WEAP[i].name); } eq(st().mission,null,'more than there are'); } });
  test('one bomb, two bombs',()=>{ start(); goTo(3); eq(crateText({bomb:1}),'+1 bomb','one'); eq(crateText({missile:1,bomb:2}),'+1 missile, +2 bombs','several'); });
  // Every mission is reached by playing. on(goal) puts the mission first in line
  const on=(area,goal,seed=7)=>{ start('rich',seed); goTo(area); missionI=MISSIONS[area-1].findIndex(m=>m.goal===goal); missionN=0; ok(missionI>=0,'no mission '+goal); }, up=n=>eq(st().missionsDone,n??1,'missions done');
  test('the donkey missions by playing: on television, famous',()=>{ on(3,'bee_tv'); ok(Game.play('BeeBee TV').ok,'card'); Game.wait(.2); eq(st().missionsDone,0,'without a convoy'); cardAt('beebee-tv').r=0; running.length=0; ok(until(()=>feeds.some(f=>!f.hit),90),'no convoy'); outrage=0; const h=home; ok(Game.play('BeeBee TV').ok,'card again'); ok(home>h+5,'no support for a donkey'); Game.wait(.2); up();
    on(4,'bee_famous'); ericF=4.9; Game.wait(.1); eq(st().missionsDone,0,'too early'); ericF=5; Game.wait(.1); up(); });
  test('Return the bodies: every container says something else, then it starts again',()=>{
    start(); goTo(4); const q=TEXTS.on_the_ground.find(c=>c.id==='return-the-bodies'), n=q.truth.length; ok(n>2,'texts'); eq(q.says.length,n,'one answer for each statement');
    const c=cardAt('return-the-bodies'); for(let i=0;i<=n;i++){ outrage=60; home=60; ok(until(()=>names().find(x=>x.id==='return-the-bodies').ready,90),'ready '+i); const r=Game.play('return-the-bodies'); ok(r.ok,r.why); eq(c.s(),q.says[i%n],'says '+i); eq(c.t(),q.truth[i%n],'truth '+i); }
    start(); goTo(4); outrage=60; Game.play('return-the-bodies'); eq(c.s(),q.says[0],'a new game starts with the first');
  });
  // the free spot between two houses: the middle of the gap
  const between_=()=>{ for(const a of builds) for(const b of builds) if(a!==b&&a.state==='up'&&b.state==='up'&&a.x<b.x&&Math.abs(a.z-b.z)<2){ const l=a.x+a.w/2, r=b.x-b.w/2, x=(l+r)/2, z=(a.z+b.z)/2; if(r-l>1.4&&r-l<9&&!builds.some(o=>o.state==='up'&&blastDistance(o,x,z)<.6)&&!things.some(p=>p.st==='up'&&Math.hypot(p.x-x,p.z-z)<9)) return {a,b,x,z}; } };
  test('a missile hits the one building you aim at, a bomb hits all around it',()=>{
    for(const w of ['missile','bomb']){ let seen=0; for(let s=1;s<6;s++){ start('rich',s); goTo(3); things.length=0; const b=builds.find(b=>builds.some(o=>o!==b&&gapTo(b,o)<3)&&!b.sym); if(!b) continue; for(const o of builds) o.hp=o.hp0=5; const o=builds.filter(o=>o!==b).sort((p,q)=>gapTo(b,p)-gapTo(b,q))[0], side=Math.sign(o.x-b.x)||1, pt=Math.abs(o.x-b.x)>Math.abs(o.z-b.z)?V(b.x+side*b.w*.45,2,b.z):V(b.x,2,b.z+Math.sign(o.z-b.z)*b.d*.45); wi=weap_(w); ammo[wi]=2; const p=planAt({b,pt}), said=p.set.slice(); ok(fire(pt.clone()),'fire'); Game.wait(4); const hurt=builds.filter(o=>o.hp<5); eq(hurt.map(o=>o.n).join(),builds.filter(o=>said.includes(o)).map(o=>o.n).join(),w+': as the aim said'); if(w==='missile') eq(hurt.length,1,'one building'); else if(hurt.length>1) seen++; } if(w==='bomb') ok(seen>1,'a bomb never reached a neighbour'); }
  });
  test('a bomb can fall between two houses and hits both. A missile there is refused, costs nothing and says why',()=>{
    let seen=0; for(let s=1;s<9&&seen<2;s++){ start('rich',s); goTo(3); const g=between_(); if(!g) continue; seen++; crowd.length=0; for(const o of builds) o.hp=o.hp0=5; ammo[0]=3; const r=Game.strikeAt(g.x,g.z,{weapon:'missile'}); ok(!r.ok,'the missile flew'); eq(ammo[0],3,'it cost a missile'); ok(Game.strikeAt(g.x,g.z,{weapon:'bomb'}).ok,'bomb'); ok(g.a.hp<5&&g.b.hp<5,`${g.a.hp} and ${g.b.hp}`); } ok(seen>0,'no gap found');
  });
  test('only a missile chooses the part of a tower. A bomb brings it straight down and sets nobody on fire',()=>{
    start('rich',3); goTo(5); const t=builds.filter(tall).find(b=>catches(b)); for(const [w,k] of [['missile',0],['bomb',-1],['bunker',-1]]){ wi=weap_(w); eq(partOf(t,1),k,w); } wi=weap_('bomb'); ammo[wi]=3; const others=builds.filter(o=>o!==t).map(o=>[o,o.hp]); t.hp=1; const p=planAt({b:t,pt:V(t.x,t.h/2,t.z)}); ok(!p.fire&&!p.falls.length,'the aim promises more'); hit(t,2,t.x,t.h/2,t.z,8,'bomb'); Game.wait(8); eq(t.state,'down','the tower'); ok(others.every(([o])=>!o.lit&&!o.burn&&o.state==='up'),'a neighbour burns or fell');
  });
  test('an excuse works once in each area, some twice, and comes back in the next one. A few always work, at full strength',()=>{
    start(); const L=CATS[0].L, all=L.filter(c=>c.always), one=L.find(c=>!c.always&&c.z===0&&c.uses===1), two=L.find(c=>!c.always&&c.z===0&&c.uses===2); ok(all.length>=3&&all.length<9,'always: '+all.length); ok(all.includes(cardAt('blame-hamas'))&&all.includes(regrets),'Blame Hamas');
    outrage=60; const w=worth(one); near(w,one.k*CONF.propaganda.excuse_said_once,'stronger'); ok(Game.play(one.id).ok,'first'); Game.wait(200); const r=Game.play(one.id); ok(!r.ok&&/until the next area/.test(r.why),'second: '+r.why); ok(names().find(c=>c.id===one.id).used,'not shown as used');
    ok(two,'none has two uses'); ok(Game.play(two.id).ok,'two, first'); eq(names().find(c=>c.id===two.id).left,1,'one is left'); ok(!Game.play(two.id).ok,'twice at the same moment'); Game.wait(runTime(two)+.5); outrage=60; ok(Game.play(two.id).ok,'two, second: it only has to wait until the first one has ended'); Game.wait(60); ok(!Game.play(two.id).ok,'a third time');
    const c=cardAt('blame-hamas'), k=worth(c); for(let i=0;i<6;i++){ outrage=60; ok(until(()=>can(CATS[0],c),60),'blocked '+i); near(worth(c),k,'it wore off'); ok(Game.play(c.id).ok,'again '+i); }
    goTo(3); ok(!names().find(c=>c.id===one.id).used,'still marked as used'); ok(Game.play(one.id).ok,'not back in the next area'); start(); ok(Game.play(one.id).ok,'a new game');
  });
  test('a small child freezes to death now and then, by chance, never in the first moments, and never more than a few',()=>{ const C=CONF.cold; Game.start('strategy',{seed:7}); offerT=T+9e9; let t0=T, at=0, n=0; while(T-t0<600){ update(1/10); outrage=0; home=60; if(frozenN>n){ n=frozenN; at=at||T-t0; } } ok(at>=C.first_after&&at<=C.first_after*2+1,'the first after '+at); ok(n>=3&&n<=C.most_in_a_game,n+' children'); const L=ledger.filter(l=>l.kind==='cold'); eq(L.length,n,'named'); ok(L.every(l=>l.child&&/tent/.test(l.act)),'who and where'); });
  test('every excuse adds its own amount of propaganda, however many run at once, and what the card says is true',()=>{ start('rich'); goTo(5); outrage=90; bull=0; const L=CATS[0].L.filter(c=>c!==regrets&&can(CATS[0],c)).slice(0,5); eq(L.length,5,'excuses'); for(const c of L){ bull=0; const says=Game.cards().find(k=>k.id===c.id).propaganda; ok(play(0,CATS[0].L.indexOf(c)),c.id); near(bull,says,c.id,.01); eq(says,TEXTS.excuses.find(q=>q.id===c.id).propaganda??CONF.propaganda.per_statement,c.id+' in the file'); } running.length=0; for(const c of L) c.run=null;
    const all=[...CATS[0].L,...CATS[1].L].filter(c=>c!==regrets).map(bullOf).filter(n=>n>0); ok(new Set(all).size>5,'they are all the same'); const mid=all.reduce((s,n)=>s+n,0)/all.length; ok(mid>8.5&&mid<11.5,'on average '+mid); for(const c of CATS.slice(2).flatMap(C=>C.L)) eq(bullOf(c),0,c.id); });
  test('old documents change the subject: it takes propaganda away, never below 0, and does nothing to the outrage',()=>{ start('rich'); goTo(2); const c=cardAt('release-an-old-intercept'), n=-bullOf(c); ok(n>0,'takes nothing away'); outrage=40; bull=60; ok(Game.play(c.n).ok,'card'); near(bull,60-n,'propaganda',.01); eq(outrage,40,'outrage'); ok(!lastWord(c),'it can never be the last word'); ok(!can(CATS[1],c),'at once again'); c.r=0; running.length=0; bull=5; ok(play(1,CATS[1].L.indexOf(c)),'again'); eq(bull,0,'below 0'); });
  test('a new area: two of every weapon that is open there, also of the new ones, never more than there is room for, and no money',()=>{ const n=CONF.game.weapons_for_a_new_area, pass=()=>{ state='between'; nextZone(); }; for(const mode_ of ['strategy','poor']){ camp(mode_); for(let a=1;a<ZONES.length;a++){ const was=ammo.slice(), m=money; pass(); eq(zi,a,'area'); const have=WEAP.map(w=>!w.hide&&w.zone<=lvl()); if(a===1) ok(WEAP.some((w,i)=>w.zone===1&&ammo[i]>=n),'no bombs in area 2'); WEAP.forEach((w,i)=>{ if(!w.hide) eq(ammo[i]|0,have[i]?Math.max(was[i]|0,Math.min(w.max,(was[i]|0)+n)):was[i]|0,`${mode_}, area ${a+1}, ${w.id}`); }); eq(money,m,'money'); } } });
  test('everything that comes from the air hits an ambulance, also one that drives. A robot and a demolition team do not',()=>{ for(const id of ['missile','bomb','carpet','wp','bunker','thermo']) for(const st_ of ['in','dig','out']) for(let k=0;k<3;k++){ start('rich',k+3); goTo(5); live=null; eric.sent=true; const b=builds.filter(b=>b.state==='up').sort((p,q)=>q.z-p.z)[k], sd=1; for(const e of donkeys) e.x=0; wi=WEAP.findIndex(w=>w.id===id); loadT.fill(-99); ammo[wi]=2;
      amb={b,x:st_==='in'?HX-6:st_==='dig'?b.x+2:-HX*.6,z:ambZ(b),tx:st_==='in'?-HX+8:b.x+2,sd,crew:3,st:st_,t:T,m:null}; const a=amb, d0=dtaps; eric.ht=T+9e9; ok(airborne(WEAP[wi]),id); ok(fire(V(a.x,1,a.z),a),id+' refused'); for(let i=0;i<140&&dtaps===d0&&state==='play';i++){ outrage=0; home=60; update(.05); } ok(dtaps>d0,`${id}: missed an ambulance that was "${st_}" (${k})`); }
    for(const id of ['robot','demo']) ok(!airborne(WEAP.find(w=>w.id===id)),id); });
  test('triple and quadruple tap: more points each time, and an achievement each. A falling building does not count',()=>{ start('rich'); goTo(3); const b=frontier(); collapse(b,b.x,b.z); const come=()=>{ amb={b,x:b.x,z:b.z,tx:b.x,sd:1,crew:3,st:'dig',t:0,m:null}; }, P_=[]; for(let i=0;i<3;i++){ come(); outrage=0; quota.n=9; const p=pts; hitAmb(); P_.push(pts-p); } eq(P_.join(),[POINTS.double_tap,POINTS.triple_tap,POINTS.quadruple_tap].join(),'points'); for(const k of ['dtap','ttap','qtap']) ok(got.includes(k),k); got=[]; b.tap=0; b.aimed=0; come(); hitAmb(); come(); hitAmb(b); come(); hitAmb(); ok(!got.includes('ttap')&&!got.includes('qtap'),'a building fell on one of them'); });
  test('white phosphorus goes on burning, and the aim counts it',()=>{ let said=0, dead=0, later_=0; for(let s=1;s<=12;s++){ start('rich',s); goTo(4); offerT=wedT=feedT=T+9e9; live=null; crowd.length=0; const b=builds.filter(b=>b.state==='up')[s%5]; wi=WEAP.findIndex(w=>w.id==='wp'); said+=planAt({b,pt:V(b.x,b.h,b.z)}).naza; const l=ledger.length; Game.strike(b.n,{weapon:'wp',wait:4}); const m=ledger.length; Game.wait(6); outrage=0; dead+=ledger.length-l; later_+=ledger.length-m; } ok(later_>5,'nobody dies later'); ok(Math.abs(said/dead-1)<.3,`${said} expected, ${dead} dead`); });
  test('confusion: four excuses at once take away 30% more, five 50% more. Three do not',()=>{
    const F=n=>{ start('rich'); goTo(5); live=null; for(const b of builds) b.res.length=0; const L=CATS[0].L.filter(c=>c!==regrets&&can(CATS[0],c)).slice(0,n); outrage=90; for(const c of L) ok(play(0,CATS[0].L.indexOf(c)),c.id); const sum=running.filter(q=>q.card.cat===0).reduce((s,q)=>s-q.delta/q.dur,0), o=outrage; near(confusion(),[1,1,1,1,1.3,1.5][n],'factor '+n); stepExcuses(1); return (o-outrage)/sum; };
    near(F(3),1,'three',.02); near(F(4),CONF.propaganda.confusion_from_four,'four',.02); near(F(5),CONF.propaganda.confusion_from_five,'five',.02);
  });
  test('support at home wants results: it falls when nobody dies, and rises with every person killed. The aim says how much',()=>{
    start('rich'); offerT=T+9e9; live=null; home=60; outrage=20; Game.wait(20); ok(home<42,'it hardly falls: '+home);
    start('rich'); live=null; coverage.left=0; home=30; const b=builds.find(b=>b.state==='up'&&b.res.length>4), n0=ledger.length; die(b.res[0],b,'strike'); near(home,30+CONF.support.per_person_killed,'one person',1e-6); eq(ledger.length,n0+1,'counted');
    let near_=0, all=0; for(let s=1;s<9;s++){ start('rich',s); live=null; coverage.left=0; offerT=T+9e9; const b=builds.find(b=>b.hp===1&&b.res.length>6)||builds.find(b=>b.res.length>6); b.hp=1; const p=planAt({b,pt:V(b.x,b.h,b.z)}), h=home, n=ledger.length; hit(b,2,b.x,b.h,b.z,8,'missile'); const k=ledger.length-n; near(home-h,k*CONF.support.per_person_killed+CONF.support.building_down,'the strike',.02); all++; if(Math.abs(p.sup-(home-h))<1.5) near_++; } ok(near_>all*.6,`the aim was right ${near_} times of ${all}`);
    start('rich'); live=null; home=30; clean_=1; try{ die(builds[0].res[0],builds[0],'strike'); } finally{ clean_=0; } eq(home,30,'who leaves no trace is not in the poll');
  });
  test('area 1 cannot be finished with what you start with. Money is always to be had there',()=>{ for(const m of ['strategy','quiet','poor']){ Game.start(m,{seed:3}); const need=builds.reduce((n,b)=>n+b.hp,0), have=ammo[0]+Math.floor(money/WEAP[0].cost+1e-9); ok(have<need,`${m}: ${have} missiles for ${need} hits`); ok(CATS[2].L.some(c=>can(CATS[2],c)),m+': no way to get money'); money=0; ammo[0]=0; outrage=0; Game.wait(70); ok(CATS[2].L.some(c=>can(CATS[2],c)),m+': stuck without money'); } });
  test('the yellow line never moves by itself while there is something left to do, and the area can still be finished',()=>{
    start('rich'); goTo(3); offerT=T+9e9; for(const b of builds) if(b.state==='up') collapse(b,b.x,b.z); live=null; outrage=0; home=60; for(let i=0;i<8;i++){ Game.wait(1); outrage=0; } ok(quotaLeft()>0,'no quota left'); eq(state,'play','state'); eq(lineX,-HX,'it moved by itself'); ok(lineCan(),'it cannot be moved'); eq(scrap,0,'scrap'); ok(Game.moveLine().ok,'line'); for(let i=0;i<12;i++){ outrage=0; Game.wait(1); } ok(scrap>0,'no scrap');
    start('rich'); for(const b of builds) collapse(b,b.x,b.z); quota.n=quota.of; quota.up=1; for(let i=0;i<40&&state!=='between';i++){ outrage=0; home=60; Game.wait(1); } eq(state,'between','the area does not end');
  });
  test('a building that another one brings down: no outrage, tunnels or engineering are blamed, and the dead are counted',()=>{
    ok(['it-was-the-tunnels','it-was-the-engineering'].every(id=>cardAt(id).auto),'they are cards'); let seen=0;
    for(let s=1;s<8&&seen<2;s++){ start('rich',s); goTo(5); offerT=T+9e9; live=null; feedT=T+9e9; crowd.length=0; const t=builds.filter(tall).find(b=>WAYS.some(k=>fallsOn(b,k).length)); if(!t) continue; const k=WAYS.find(k=>fallsOn(t,k).length), row=fallsOn(t,k); for(const b of builds) if(b!==t&&!row.includes(b)) b.res.length=0; t.res.length=0; t.hp=1; outrage=20; const n0=ledger.length, u=cardAt('it-was-the-tunnels').u+cardAt('it-was-the-engineering').u; const p=planAt({b:t,pt:V(t.x-k.nx*t.w/2,1,t.z-k.nz*t.d/2)}); hit(t,2,t.x-k.nx*t.w/2,1,t.z-k.nz*t.d/2,8,'missile',undefined,k); Game.wait(3+row.length*2.2); ok(row.every(b=>b.state==='down'),'the row stands'); ok(outrage<=20.01,'outrage '+outrage); ok(ledger.length>n0+5,'nobody counted'); ok(p.naza>5,'the aim hides the dead'); eq(cardAt('it-was-the-tunnels').u+cardAt('it-was-the-engineering').u,u+1,'said'); seen++; }
    ok(seen===2,'no towers in a row');
  });
  test('ambulances come and leave without crossing the wall or the sea, in every area',()=>{ const bad=new Set(); let n=0;
    for(let a=1;a<=5;a++){ start('rich',3); if(a===1) Game.start('rich',{seed:3}); if(a!==2) goTo(a); openAll(true); offerT=T+9e9; for(const b of builds) b.hurt=0;
      for(const b of builds){ amb=null; ambNext=-99; b.hurt=1; b.smoke=T; updateAmb(.05); ok(amb&&amb.b===b,'no ambulance'); let there=false; for(let i=0;amb&&i<900;i++){ const x=amb.x+ZX[zi], z=amb.z, h=widthAt(x); if(x<X0+2||x>X1-2) bad.add(zone.name+': through the end of the wall'); if(z>h+WALL.fence-3) bad.add(zone.name+': through the fence at the side'); if(z<-h-shoreDistance(x)) bad.add(zone.name+': through the sea'); if(amb.st==='dig'){ there=true; amb.t=-99; } updateAmb(.05); } ok(there&&!amb,'it never came or never left'); n++; b.hurt=0; } }
    ok(n>40,'tried '+n); eq([...bad].join(', '),'','crossed'); });
  test('vehicles never drive through a house, a ruin, the pitch or each other, in every area',()=>{
    for(let a=1;a<=5;a++) for(const seed of [3,8]){ start('rich',seed); if(a===1) Game.start('rich',{seed}); else if(a>2) goTo(a); offerT=T+9e9; const front=Math.max(...builds.map(b=>b.z+b.d/2)), t=onRoad({}), X=x=>x+ZX[zi]>X0-1&&x+ZX[zi]<X1+1; let steps=0, end=false; ok(X(t.x),'the truck starts behind the wall');
      for(;steps<4000&&!end;steps++){ end=moveTruck(t,1/20); ok(X(t.x),`area ${a}: through the wall at ${t.x.toFixed(0)}`); ok(t.z-1.9>roadZ(t.x,0)+1,'over the edge of the land'); ok(Math.abs(t.x)>HX||t.z-1.9>front+.5,`area ${a}: into a house`); } ok(end,'it never leaves');
      if(a<3) continue; feed(); eq(feeds.length,FEED.trucks,'trucks'); live=null; for(let i=0;i<20*(FEED.stays+13);i++){ outrage=0; home=60; update(1/20); const L=feeds.filter(f=>!f.hit&&Math.abs(f.x)<HX+38); for(const f of L){ ok(f.z-1.4>front+.2||Math.abs(f.x)>HX,`area ${a}: food truck in a house`); ok(X(f.x),'food truck through the wall'); for(const g of L) if(g!==f) ok(Math.abs(f.x-g.x)>7||Math.abs(f.z-g.z)>2.6,`area ${a}: two trucks in one place`); } if(state!=='play') break; } }
    ok(LANE.heavy-LANE.food>5,'the lanes touch');
  });
  test('missions by playing: the lighthouse, scrap, gas, a warning, the water tower, the floodlights',()=>{
    on(2,'lighthouse'); const l=things.find(p=>p.k==='light'); ok(Game.strikeThing(things.indexOf(l)).ok,'lighthouse'); Game.wait(6); up();
    on(1,'scrap'); for(const b of byX()){ if(lineCan()) break; collapse(b,b.x,b.z); } Game.wait(5); ok(Game.moveLine().ok,'line'); Game.wait(5); ok(Game.play('sell-scrap-metal').ok,'sell'); up();
    on(3,'fire'); const g=things.find(p=>['gas','souk'].includes(p.k)&&thingHits(p).length); Game.strikeThing(things.indexOf(g)); Game.wait(6); up();
    on(2,'warned'); const w=frontier(); Game.warn(w.n); w.hp=1; Game.strike(w.n,{wait:4}); up();
    on(3,'floodlight'); const r=things.find(p=>p.k==='mast'); Game.strikeThing(things.indexOf(r)); Game.wait(6); up();
    let t=0; for(let s=1;s<9&&!t;s++){ on(3,'water_tower',s); const p=things.find(p=>p.k==='tower'&&thingHits(p).length); if(!p) continue; Game.strikeThing(things.indexOf(p)); Game.wait(6); t=1; up(); } ok(t,'no water tower near a house'); });
  const row=n=>{ for(let s=1;s<30;s++){ on(5,'dominoes',s); things.length=0; for(const b of builds) for(const k of WAYS) if(tall(b)&&fallsOn(b,k).length>=n-1) return [b,k,fallsOn(b,k)]; } throw new Error('no row of '+n); };
  test('dominoes: no limit, every building in the row comes down, more points for each, one report about the row',()=>{ const [b,k,L]=row(5); const p=st().points; quota.n=0; b.hp=1; Game.strike(b.n,{part:"base",falls:k.n,wait:3+L.length*3}); ok(L.every(o=>o.state==='down'),'still standing: '+L.filter(o=>o.state==='up').map(o=>o.label)); let want=0; L.forEach((o,i)=>want+=POINTS.domino*(i+1)); ok(st().points-p>=want,`points ${st().points-p} of ${want}`); ok(got.includes('domino'),'not written down'); up(); });
  test('a building knocked down by another costs no outrage',()=>{ const F=v=>{ start('rich'); goTo(5); live=null; const b=frontier(); outrage=0; knocked=v; collapse(b,b.x,b.z); knocked=false; return outrage; }; const a=F(true), b=F(false); near(a/b,CONF.outrage.building_knocked_down_by_another,'share',.05); });
  test('missions by playing: debris from the middle of a tower, and the aim says so before',()=>{ on(4,'debris'); const b=builds.find(b=>tall(b)&&catches(b)); ok(b,'nobody next door'); const o=catches(b); b.hp=1; const p=planAt({pt:V(b.x,b.h*.5,b.z+b.d/2),b}); eq(p.fire,o,'the aim'); Game.strike(b.n,{part:'middle',wait:7}); ok(o.burn||o.state==='down','no fire'); up(); });
  test('insider trading: buy, lift it with diplomacy, sell the same day. Not without the card, not the day after',()=>{
    const go=(card,wait)=>{ start(); goTo(3); missionI=MISSIONS[2].findIndex(m=>m.goal==='insider'); money=9; const p=st().points; Game.trade('LMT'); if(card) ok(Game.play(card).ok,card); Game.wait(wait); price[2]=Math.max(price[2],120); ok(Game.trade('LMT').ok,'sold'); return [st().missionsDone,st().points-p].join(); };
    eq(go('Phone Washington',2),'1,'+POINTS.insider_trading,'insider'); eq(go(null,2),'0,0','no card'); eq(go('Phone Washington',DAY+5),'0,0','too late'); });
  test('the game starts small: one weapon, two drawers, low houses, no ambulances. More opens in every area',()=>{ const was=OPEN; OPEN=false; try{ camp(); const n=()=>[WEAP.filter(w=>w.zone<=zi&&!w.hide).length,CATS.filter(C=>!drawerShut(C)).length].join(); eq(n(),'1,2','area 1'); ok(builds.every(b=>b.tent),'not tents'); ok(!Game.trade('LMT').ok,'shares'); ok(!Game.play('Phone Washington').ok,'diplomacy'); for(const b of builds.slice(0,3)) hit(b,1,b.x,b.h,b.z,8,'missile'); Game.wait(40); eq(st().ambulance,null,'ambulance'); eq(st().offer,null,'offer'); let k=n(); for(let a=2;a<=5;a++){ goTo(a); const q=n(); ok(q!==k||a===5,'nothing new in area '+a); k=q; } eq(k,'8,5','area 5'); }finally{ OPEN=was; } });
  test('after a building fell on an ambulance the game says “It was the building.” by itself',()=>{ start('rich'); goTo(3); outrage=50; const c=cardAt('it-was-the-building'); ok(c.auto&&!CATS.some(C=>C.L.includes(c)),'it is still a card'); amb={x:0,z:0,crew:3,st:'dig',b:builds[0]}; hitAmb(); eq(c.u,0,'aimed at'); outrage=50; amb={x:0,z:0,crew:3,st:'dig',b:builds[0]}; hitAmb(builds[1]); eq(c.u,1,'not said'); ok(outrage<50-c.k*.4,'outrage '+outrage); });
  // ---- fire, bullseye, rampage, airdrop
  test('white phosphorus sets every house in its circle on fire, and then any hit brings it down. The forecast says both',()=>{
    start(); goTo(4); live=null; const a=byX().filter(b=>b.hp0>=4&&!b.hosp)[2], n=weapon('wp'); ammo[n]=3; const f=Game.forecast(a.n,{weapon:'wp',part:'top'}); ok(f.setsOnFire.includes(a.n),'the forecast does not say fire');
    ok(Game.strike(a.n,{weapon:'wp',part:'top',wait:5}).ok,'phosphorus'); for(const i of f.setsOnFire){ const b=builds.find(b=>b.n===i); ok(b.state!=='up'||alight(b),i+' does not burn'); }
    ok(a.state==='up'&&a.hp>1,'it is down already: '+a.hp); eq(Game.forecast(a.n).hitsNeeded,1,'hits needed'); ammo[0]=3; Game.strike(a.n,{part:'top',wait:4}); ok(a.state!=='up','one missile did not bring it down'); });
  test('the phosphorus fire goes out by itself, and the house stays',()=>{ start(); goTo(4); live=null; const a=byX().filter(b=>b.hp0>=4&&!b.hosp)[2], n=weapon('wp'); ammo[n]=1; Game.strike(a.n,{weapon:'wp',part:'top',wait:6}); ok(alight(a),'no fire'); const h=a.hp; Game.wait(WEAP[n].burn.on+1); ok(a.state==='up'&&!alight(a)&&a.hp===h,'still burning, or down'); ok(Game.forecast(a.n).hitsNeeded>1,'the forecast still counts on the fire'); });
  test('a bullseye does more damage to the house that was aimed at and changes nothing else. The forecast is true',()=>{
    for(const e of [false,true]){ start(); goTo(3); live=null; const b=byX().find(b=>b.hp0===2&&!b.school&&!tall(b)), h=b.hp, o=builds.filter(q=>q!==b).map(q=>q.hp).join(), f=Game.forecast(b.n,{part:'top',bullseye:e}); ammo[0]=3; Game.strike(b.n,{part:'top',bullseye:e,wait:4}); eq(f.comesDown>0,b.state!=='up','forecast '+e); eq(b.state!=='up',e,'down '+e); if(!e) eq(h-b.hp,1,'normal damage'); eq(builds.filter(q=>q!==b).map(q=>q.hp).join(),o,'neighbours '+e); } });
  test('the moment for a bullseye comes again and again, is short, and never exists for an ambulance or for people in the open',()=>{
    start(); const a={t0:1000}; let on=0; for(let t=0;t<30000;t+=10) on+=eyeAt(a,1000+t).on; near(on/3000,EYE.window/EYE.every,'share of the time',.02); ok(!eyeAt(a,1000).on,'at once');
    goTo(3); ammo.fill(5); const b=byX().find(b=>b.hp0===2&&!tall(b)), was=pendingLock; wi=0; const lock=x=>{ pendingLock=x; eyeLook(x); return !!eyePlan; }; const pt=V(b.x,b.h,b.z+b.d*.45);
    ok(lock({b,pt}),'no bullseye on a house'); ok(!lock({b,pt,ambulance:{}}),'on an ambulance'); ok(!lock({pt,thing:{}}),'on a thing'); ok(!lock({pt}),'on people in the open'); b.hp=1; ok(!lock({b,pt}),'where it changes nothing'); pendingLock=was; eyePlan=null; });
  test('a rampage counts buildings and pays points, nothing else. It ends by itself, and an ambulance is no part of it',()=>{
    start(); goTo(3); live=null; const s=()=>[money,outrage,home].join(), L=byX(), a=pts, m=s(); ramp(L[0]); eq(pts,a,'one is no rampage'); ramp(L[1]); eq(pts-a,2*POINTS.rampage,'two'); ramp(L[2]); eq(pts-a,5*POINTS.rampage,'three'); eq(s(),m,'it pays more than points'); eq(st().rampage.buildings,3,'state');
    const n=rampN; amb={x:0,z:0,crew:3,st:'dig',b:L[0]}; hitAmb(); eq(rampN,n,'an ambulance counted'); Game.wait(RAMP.lasts+1); eq(rampN,0,'it does not end'); const q=pts; ramp(L[3]); eq(pts,q,'it went on'); });
  const crate=()=>{ dropT=T; ok(until(()=>dropDown(),20),'no crate'); };
  test('an airdrop lands on open ground from area 2 on, waits, and always holds weapons that fit',()=>{
    for(let i=0;i<12;i++){ start('strategy',20+i); goTo(2+i%4); ammo.fill(1); dropSmall=0; crate(); ok(builds.every(b=>Math.abs(drop.x-b.x)>b.w/2+1||Math.abs(drop.z-b.z)>b.d/2+1),'on a house'); Game.wait(90); ok(drop,'it went away'); const a=ammo.join(), m=money, was=ammo.slice(); ok(Game.airdrop().ok,'not opened'); ok(ammo.join()!==a,'empty'); ok(ammo.every((n,k)=>n>=(was[k]||0)&&(n<=(WEAP[k].max||n))),'too many'); ok(!drop,'still there'); } });
  test('the big airdrop comes at the latest after so many small ones, with two of everything that is open',()=>{ start(); goTo(5); ammo.fill(1); dropSmall=DROP.jackpot_after; crate(); Game.airdrop(); eq(dropSmall,0,'counter'); WEAP.forEach((w,i)=>{ if(!w.hide) eq(ammo[i],Math.min(w.max,1+DROP.jackpot_of_each),w.name); }); });
  test('no airdrop in area 1 or with unlimited money. A full stock, no crate, or one in the air: it says why and nothing is lost',()=>{
    start(); goTo(1); openAll(false); dropT=T; Game.wait(20); ok(!drop,'in area 1'); start('rich'); goTo(3); dropT=T; Game.wait(20); ok(!drop,'unlimited money'); start(); goTo(3); eq(Game.airdrop().why,'No airdrop now','none'); dropT=T; Game.wait(2); eq(Game.airdrop().why,'Still in the air','air'); Game.wait(9); WEAP.forEach((w,i)=>ammo[i]=w.max); eq(Game.airdrop().why,'No room','full'); ok(drop,'the crate is lost'); ammo[0]=0; ok(Game.airdrop().ok,'after a shot'); });
  test('a new area begins without the crate of the old one',()=>{ start(); goTo(3); crate(); goTo(4); ok(!drop,'it came along'); });
  // ---- carpet bombing at night
  test('a carpet bombing at night costs no outrage and brings no support, the forecast says so, and the dead are counted all the same. By day it costs',()=>{
    for(const dark of [true,false]){ let n=0; for(let s=1;s<5;s++){ start('strategy',s); goTo(3+s%3); live=null; feedT=T+9e9; amb=null; ambNext=T+9e9; while(darkNow()!==dark) playT+=1; Game.wait(.2); donkeys.forEach(e=>{ e.x=HX+40; }); const b=byX().find(b=>!b.sym&&b.hp===1)||byX()[3], w='carpet'; ammo[2]=1; outrage=20; home=50; const f=Game.forecast(b.n,{weapon:w}), l=ledger.length, o=outrage, h=home; eq(night,dark,'the time of day'); ok(f.expectedDead>0,'nobody there'); eq(f.outrage>0,!dark,'forecast: '+f.outrage); wi=2; ok(fire(V(b.x,b.h*.5,b.z)),'refused'); donkeys.forEach(e=>{ e.x=HX+40; }); ok(dark?outrage===o:outrage>o,'the launch: '+outrage); let hi=o, up=h; for(let i=0;i<120;i++){ update(.05); donkeys.forEach(e=>{ e.x=HX+40; }); hi=Math.max(hi,outrage); up=Math.max(up,home); } n+=ledger.length-l; if(dark){ ok(hi<=o+.01,`seed ${s}: outrage ${o} to ${hi}`); ok(up<=h+.01,'support rose to '+up); } else ok(hi>o+3,'by day nobody minds: '+hi); } ok(n>4,'nobody was counted: '+n); } });
  // ---- the phone
  const phone=(seed=3)=>{ const was=OPEN; OPEN=false; Game.start('strategy',{seed,phone:true}); OPEN=was; coldT=Infinity; };
  test('on a phone the bombs fall by themselves, cost nothing, spare the donkeys and fill the quota. No airdrop, no offer, no mission, no achievement',()=>{
    phone(); const n=st().buildings??builds.filter(b=>b.state==='up').length; Game.wait(40); ok(builds.filter(b=>b.state!=='up').length>0,'nothing fell'); eq(st().lives,3,'lives'); let hurt=0; const h=hurtEric; for(let i=0;i<5&&state!=='halt';i++){ outrage=0; home=60; ok(until(()=>{ outrage=0; home=60; bull=0; hurt+=eric.med?1:0; return state==='between'||state==='end'||state==='last'; },500),'area '+(zi+1)+' never ends'); ok(!drop&&!offer,'extras'); if(state!=='between') break; if(zone.quota) ok(!quotaLeft(),'quota'); nextZone(); }
    ok(state==='end','the game does not end: '+state+' in '+(zi+1)); eq(hurt,0,'a donkey was hit'); eq(got.length,0,'achievements'); });
  test('on a phone doing nothing loses, and sensible excuses win more often than not',()=>{
    const go=(s,f)=>{ phone(s); let n=0; while(n++<20*60*25&&!['halt','end'].includes(state)){ update(.05); if(state==='between') nextZone(); if(state==='play'&&n%20===0) f(); } return state; }, talk=()=>{ if(bull>=67) Game.look(); if(outrage>78&&home>25) play(0,CATS[0].L.indexOf(regrets)); if(outrage>14&&bull<86){ const b=best(0); if(b>=0&&!lastWord(CATS[0].L[b])) play(0,b); } };
    for(const s of [1,2]) eq(go(s,()=>{}),'halt','doing nothing'); let w=0; for(const s of [1,2,3,4,5]) w+=go(s,talk)==='end'; ok(w>=3,'sensible excuses win only '+w+' of 5'); });
  test('after a game on a phone the normal game is back',()=>{ phone(); start(); ok(!phone_,'still the phone'); const n=builds.filter(b=>b.state==='up').length; Game.wait(20); eq(builds.filter(b=>b.state==='up').length,n,'bombs by themselves'); });
};
