
// ---------- modes ----------
const MODES=CONF.modes.map(m=>({id:m.id,n:m.name,d:m.text,money:m.money,inc:m.income,lim:m.outrage_limit,stock:m.start_weapons,rich:m.unlimited,clock:m.clock,open:m.everything_open}));
let mode=MODES[0], paused=false, peak=0, devUsed=false, unlocked=false, thirst=false; const lvl=()=>unlocked?9:zi, DAY=CONF.game.seconds_per_day;

// ---------- the buildings that are not homes ----------
const SYM=Object.fromEntries(CONF.special_buildings.map(s=>[SPECIAL[s.id],{label:s.name,heat:s.outrage,s:s.says,t:s.truth}]));
function addSpecial(B,b,add){ const w=b.w,d=b.d,x=b.x,z=b.z,top=b.h,t=b.sym,F=b.fl, W1=[1.15,1.13,1.08];
  if(t==='parl'){ add({x,y:2.4,z:z+d/2+1,f:0},()=>{ B.box(1,x,.2,z+d/2+1.4,w*.86,.4,3,W1); }); const n=6; for(let i=0;i<n;i++){ const px=x-w*.36+i*w*.72/(n-1); add({x:px,y:4.4,z:z+d/2+2.2,f:1},()=>B.cyl(1,px,.4,z+d/2+2.2,.38,.32,top-1.6,W1,10)); }
    add({x,y:top,z:z+d/2+1.2,f:F-1},()=>{ B.box(1,x,top-.8,z+d/2+1.2,w*.86,.9,3,W1); B.box(1,x,top+.1,z+d/2+1.2,w*.6,.9,2.6,W1); B.box(1,x,top+.8,z+d/2+1.2,w*.3,.6,2.2,W1); });
    add({x,y:top+2,z,f:F-1},()=>{ B.cyl(1,x,top,z,3.4,3.3,2,W1,14); for(let k=0;k<5;k++){ const a=k/5*1.45,c=(k+1)/5*1.45; B.cyl(2,x,top+2+3.2*Math.sin(a),z,3.3*Math.cos(a),3.3*Math.cos(c),3.2*(Math.sin(c)-Math.sin(a)),[.42,.6,.52],14); } B.cyl(2,x,top+5,z,.08,.06,3.4,[.8,.8,.8],6); B.box(2,x+.85,top+7.7,z,1.6,1,.05,[.85,.85,.85]); }); }
  if(t==='water'){ // a works, not a house: steel vessels for the filters, a tank with rust and a ladder, a steaming chimney pipe, racks of membrane tubes on the wall, thick pipes to the sea
    const ST=[.5,.53,.54], RUST=[.42,.24,.15], DK=[.17,.19,.2], WARN=[.78,.58,.12];
    { const X=x-w*.24,Z=z-d*.16; add({x:X,y:top+2,z:Z,f:F-1},()=>{ B.cyl(2,X,top,Z,2.5,2.5,4.1,ST,18); B.cyl(2,X,top+4.1,Z,2.5,.25,.6,[.42,.45,.46],18); for(const y of [.7,2,3.3]) B.cyl(2,X,top+y,Z,2.56,2.56,.14,RUST,18); for(const s of [-.28,.28]) B.box(2,X+s,top+2.2,Z+2.62,.07,4.6,.07,DK); for(let k=0;k<8;k++) B.box(2,X,top+.4+k*.52,Z+2.62,.56,.06,.06,DK); }); }
    for(let k=0;k<3;k++){ const X=x+w*.12+k*1.75,Z=z-d*.24; add({x:X,y:top+1.4,z:Z,f:F-1},()=>{ B.cyl(2,X,top+.5,Z,.7,.7,2.4,[.58,.6,.58],12); B.cyl(2,X,top+2.9,Z,.7,.15,.45,[.5,.52,.5],12); for(const s of [-.45,.45]) B.box(2,X+s,top+.25,Z,.12,.55,.12,DK); B.cyl(2,X,top+3.3,Z,.13,.13,.6,RUST,7); B.box(2,X,top+3.85,Z,k<2?1.9:.3,.22,.22,RUST); }); }
    { const X=x+w*.34,Z=z+d*.2; add({x:X,y:top+3,z:Z,f:F-1},()=>{ B.cyl(2,X,top,Z,.42,.34,6.4,[.36,.35,.33],10); for(const y of [4.4,5.4]) B.cyl(2,X,top+y,Z,.44,.44,.5,y<5?[.75,.73,.68]:[.6,.16,.1],10); }); }
    add({x:x+w*.02,y:top+.7,z:z+d*.26,f:F-1},()=>{ B.box(2,x+w*.02,top+.65,z+d*.26,3.2,1.3,1.7,[.33,.38,.33]); for(let k=0;k<6;k++) B.box(2,x+w*.02-1.2+k*.48,top+.7,z+d*.26+.88,.2,.8,.06,DK); B.box(2,x+w*.02,top+1.36,z+d*.26,3.3,.1,1.8,DK); });
    add({x,y:2,z:z+d/2+.7,f:0},()=>{ for(let k=0;k<4;k++){ B.cyl(2,x-w*.18,.55+k*.62,z+d/2+.65,.25,.25,w*.64,k%2?[.72,.74,.72]:[.6,.64,.64],9,3); } for(const s of [-.26,-.02,.22,.45]) B.box(2,x+w*.05+s*w*.9,1.5,z+d/2+.68,.14,3,.7,DK);
      for(let k=0;k<2;k++){ const X=x-w*.36+k*1.05; B.cyl(2,X,0,z+d/2+.6,.36,.36,top+.5,k?RUST:ST,10); for(let q=1;q<top;q+=2.4) B.cyl(2,X,q,z+d/2+.6,.46,.46,.16,DK,10); } B.box(2,x-w*.36+.5,.18,z+d/2+1.15,2.6,.36,.5,WARN); }); }
  if(t==='bakery'){ add({x:x+w*.3,y:top+1.6,z:z-d*.2,f:F-1},()=>{ B.box(1,x+w*.3,top+1.7,z-d*.2,1.3,3.6,1.3,[.72,.42,.3]); }); add({x,y:3,z:z+d/2+1,f:0},()=>{ for(let k=0;k<6;k++) B.piece(0), B.box(2,x-w*.4+k*w*.16,2.9,z+d/2+1.2,w*.155,.1,2.5,k%2?[.95,.92,.85]:[.85,.42,.12],.28); B.box(2,x,1.1,z+d/2+1.4,w*.6,.16,.9,[.5,.34,.2]); for(let k=0;k<7;k++) B.ball(2,x-w*.25+k*w*.083,1.32,z+d/2+1.4,.3,[.86,.62,.3],.55); }); }
  if(t==='mosque'){ const dome=(X,Z,Y,q,c)=>{ B.cyl(1,X,Y,Z,q*1.04,q*1.04,q*.35,W1,16); for(let k=0;k<6;k++){ const a=k/6*1.5,e=(k+1)/6*1.5; B.cyl(2,X,Y+q*.35+q*.95*Math.sin(a),Z,q*Math.cos(a),q*Math.cos(e),q*.95*(Math.sin(e)-Math.sin(a)),c,16); } B.cyl(2,X,Y+q*1.28,Z,.07,.03,1.1,[.9,.7,.25],5); }, C=[.36,.58,.52];
    add({x,y:top+2,z,f:F-1},()=>dome(x,z,top,Math.min(w,d)*.36,C)); for(const s of [-1,1]) add({x:x+s*w*.36,y:top+1,z:z+d*.3,f:F-1},()=>dome(x+s*w*.36,z+d*.3,top,1.5,C));
    const mx=x+w/2-1.2, mz=z-d/2+1.2; for(let k=0;k<4;k++) add({x:mx,y:top+1.5+k*3,z:mz,f:F-1},()=>B.cyl(1,mx,top+k*3,mz,1.05-k*.06,.99-k*.06,3,W1,8)); add({x:mx,y:top+13,z:mz,f:F-1},()=>{ B.cyl(1,mx,top+11.4,mz,1.5,1.5,.3,W1,8); B.cyl(1,mx,top+12,mz,.7,.65,1.7,W1,8); B.cyl(2,mx,top+13.7,mz,.85,.05,1.9,C,8); });
    add({x,y:2,z:z+d/2+.9,f:0},()=>{ for(let k=0;k<5;k++) B.cyl(1,x-w*.4+k*w*.2,0,z+d/2+1.5,.2,.2,3.1,W1,8); B.box(1,x,3.3,z+d/2+.9,w*.9,.35,1.7,W1); }); }
  if(t==='church'){ const C=[1.12,1.01,.82], a=.95, R=w/2/Math.sin(a), yc=top-R*Math.cos(a), n=9; // like the old churches of Gaza City: low, thick stone, a vault for a roof, a small open belfry
    for(let k=0;k<n;k++){ const u=-a+(k+.5)/n*2*a, X=x+R*Math.sin(u), Y=yc+R*Math.cos(u); add({x:X,y:Y,z,f:F-1},()=>B.box(1,X,Y,z,2*R*Math.sin(a/n)+.12,.36,d+.3,k%2?C:[1.05,.95,.78],0,0,-u)); }
    for(const s of [-1,1]) add({x,y:top+1,z:z+s*(d/2-.4),f:F-1},()=>B.cyl(1,x,yc,z+s*(d/2-.35)-.2,R-.15,R-.15,.4,C,28,2));
    const zf=z+d/2-.1, yr=yc+R; for(const s of [-1,1]) add({x:x+s*.95,y:yr+1,z:zf,f:F-1},()=>B.box(1,x+s*.95,yr+.9,zf,.5,2.3,.7,C));
    add({x,y:yr+2,z:zf,f:F-1},()=>{ for(const s of [-1,1]) B.box(1,x+s*.55,yr+2.35,zf,1.5,.34,.8,C,0,0,-s*.55); B.ball(2,x,yr+1.25,zf,.42,[.62,.44,.16],1.1); B.box(2,x,yr+3.45,zf,.13,1.5,.13,[.42,.38,.32]); B.box(2,x,yr+3.7,zf,.8,.13,.13,[.42,.38,.32]); });
    add({x,y:top+.6,z:z+d/2,f:F-1},()=>{ B.cyl(2,x,top+.3,z+d/2-.05,.62,.62,.12,[.05,.06,.08],18,2); });
    add({x,y:2,z:z+d/2+.5,f:0},()=>{ for(let k=0;k<3;k++){ const q=.42*k; for(const s of [-1,1]) B.box(1,x+s*(1.95-q),1.6,z+d/2+.75-q*.5,.5,3.2,.5,C); for(let i=0;i<8;i++){ const u=i/7*Math.PI, r=1.95-q; B.box(1,x+r*Math.cos(u),3.2+r*.85*Math.sin(u),z+d/2+.75-q*.5,.5,.86,.5,C,0,0,u); } } B.box(2,x,1.6,z+d/2+.3,2.2,3.2,.16,[.24,.14,.08]); B.cyl(2,x,3.1,z+d/2+.24,1.1,1.1,.14,[.24,.14,.08],18,2); }); }
  if(t==='school'){ add({x,y:top+.9,z:z+d/2,f:F-1},()=>{ B.box(2,x,top+1,z+d/2+.1,w*.7,1.5,.2,[.12,.36,.62]); for(let k=0;k<7;k++) B.box(2,x-w*.27+k*w*.09,top+1,z+d/2+.24,w*.05,.8,.06,[.95,.94,.88]); }); add({x,y:1.4,z:z+d/2+.3,f:0},()=>{ const C=[[.85,.3,.2],[.95,.75,.2],[.25,.6,.4],[.2,.45,.75]]; for(let k=0;k<8;k++) B.box(2,x-w*.44+(k+.5)*w*.11,1,z+d/2+.3,w*.1,1.6,.08,C[k%4]); }); }
  if(t==='uni'){ add({x,y:top+2.4,z,f:F-1},()=>{ B.box(1,x,top+2.6,z,3.4,5.2,3.4,W1); B.cyl(2,x,top+5.2,z,2.7,.1,2.4,[.55,.25,.18],4); B.cyl(2,x,top+3.8,z+1.72,.95,.95,.06,[.95,.95,.92],14,1); B.box(2,x,top+4.1,z+1.84,.1,.65,.04,[.05,.05,.05]); }); } }
function symLoss(b){ const S=SYM[b.sym]; if(!unseen_) outrage=Math.min(99.5,outrage+S.heat*(clean_?CLEAN:1)*fellShare(b)*fatigue()*liveMul(b)); if(b.sym==='water') thirst=true; if(b.sym==='parl') pushAll({CAT:6}); say(S.s,S.t,6); if(b.ward) wardLost(); }

// ---------- people outside: running away, running for flour ----------
const CN=900, crowd=[]; const CM=[0,1].map(k=>{ const A=new GB(), S=new GB(), l=k?.26:-.26, sk=[.62,.45,.34];
  A.box(2,0,1.12,0,.5,.72,.3,[1,1,1]); A.box(2,.33,1.16,l*.7,.14,.6,.17,[.9,.9,.9],-l*2.4); A.box(2,-.33,1.16,-l*.7,.14,.6,.17,[.9,.9,.9],l*2.4);
  S.ball(2,0,1.72,.02,.21,sk,1.1); S.box(2,.13,.42,l*.8,.19,.82,.2,[.2,.21,.26],-l*2.2); S.box(2,-.13,.42,-l*.8,.19,.82,.2,[.2,.21,.26],l*2.2);
  return [A,S].map(B=>{ const m=B.mesh([FAC[0],CON,PLAIN],0), I=new T3.InstancedMesh(m.geometry,[FAC[0],CON,PLAIN],CN); I.frustumCulled=false; I.castShadow=true; I.count=0; scene.add(I); return I; }); });
const CLOTH=[[.75,.2,.16],[.2,.34,.6],[.85,.78,.62],[.25,.45,.36],[.55,.5,.46],[.9,.62,.2],[.4,.26,.45],[.8,.8,.8],[.15,.16,.2]], _col=new T3.Color(), _pq=new T3.Quaternion();
const outer=(p,o)=>{ crowd.push({p,x:o.path[0][0],z:o.path[0][1],i:1,v:p.age<6?5:p.age>62?4.4:rr(6,8.5),ph:rnd()*6,c:pick(CLOTH),t0:T,dir:0,s:p.child?.62+p.age*.03:1,...o}); };
function updateCrowd(dt){ for(let k=crowd.length-1;k>=0;k--){ const c=crowd[k]; if(T<c.t0) continue; if(!c.go){ c.go=1; if(c.src){ const j=c.src.res.indexOf(c.p); if(c.src.state!=='up'||!c.p.alive||c.p.trap||j<0){ crowd.splice(k,1); continue; } c.src.res.splice(j,1); } if(c.b&&c.from){ if(c.b.state!=='up'||!c.p.alive||c.p.trap){ crowd.splice(k,1); continue; } const j=c.b.res.indexOf(c.p); if(j>=0) c.b.res.splice(j,1); if(c.kind==='leave') c.b.out=(c.b.out||0)+1; } }
    if(c.wait&&T<c.wait){ if(c.kind==='clear'){ const z=c.z; c.z+=Math.cos(T*1.3+c.ph)*1.5*dt; c.dir=c.z>z?0:Math.PI; continue; } c.x+=Math.sin(T*3+c.ph)*.5*dt; c.z+=Math.cos(T*2.6+c.ph)*.5*dt; c.dir+=Math.sin(T+c.ph)*dt; continue; } if(c.wait){ c.wait=0; }
    const q=c.path[c.i]; if(!q){ if(c.atSea){ seaLoss(c); crowd.splice(k,1); continue; } if(c.kind==='walk'){ c.wait=1e9; continue; } if(c.kind==='come'&&!settle(c)) continue; if(c.kind==='leave') leftArea(c.p,c.x,c.z); else if(c.kind!=='come'&&c.b){ if(c.b.state==='up') c.b.res.push(c.p); else leftArea(c.p,c.x,c.z); } crowd.splice(k,1); continue; }
    const dx=q[0]-c.x,dz=q[1]-c.z,l=Math.hypot(dx,dz), s=c.v*dt; if(l<=s){ c.x=q[0]; c.z=q[1]; if(c.i===c.stop&&c.kind==='clear') c.wait=T+2.5*ROADS.takes; else if(c.i===c.stop){ c.wait=T+rr(8,12); c.sack=1; c.p.act='carrying a sack of flour home'; c.v*=.7; } c.i++; } else { c.x+=dx/l*s; c.z+=dz/l*s; c.dir=Math.atan2(dx,dz); } } }
function syncCrowd(){ const n=[0,0]; const put=(x,y,z,dir,s,pose,col,lean=0)=>{ const i=n[pose]; if(i>=CN) return; n[pose]++; _pq.setFromEuler(_e.set(lean,dir,0,'YXZ')); _m.compose(_v.set(x,y,z),_pq,_s.set(s*1.25,s*1.25,s*1.25)); for(const I of CM[pose]) I.setMatrixAt(i,_m); CM[pose][0].setColorAt(i,_col.setRGB(...col)); };
  for(const c of crowd){ if(T<c.t0||!c.go) continue; const w=c.wait&&T<c.wait, f=T*c.v*1.15+c.ph; put(c.x,w?0:Math.abs(Math.sin(f))*.13,c.z,c.dir,c.b||c.kind==='walk'?c.s:c.s*clamp((HX+14-Math.abs(c.x))/6,.01,1),Math.sin(f)>0&&!w?1:0,c.sack?[.95,.93,.86]:c.c,w?0:.18); }
  if(amb&&amb.st==='dig') for(let k=0;k<3;k++) put(amb.tx-amb.sd*(3+k*1.1),.2,amb.z-1.4-k*.7,-amb.sd*1.57+k,1,T*3+k&1,[.95,.35,.1],.6);
  if(live&&live.b.state==='up') put(live.b.x,live.b.h+.1,live.b.z,live.dir||0,1.15,0,[.12,.4,.85]);
  for(const p of [0,1]) for(const I of CM[p]){ I.count=n[p]; I.instanceMatrix.needsUpdate=true; if(I.instanceColor) I.instanceColor.needsUpdate=true; } }
const inBlast=(c,x,z,w)=>c.go&&(w.len?(()=>{ const d=stripDir(),a=c.x-x,b=c.z-z; return Math.abs(a*d.x+b*d.z)<w.len&&Math.abs(-a*d.z+b*d.x)<w.wid*.8; })():Math.hypot(c.x-x,c.z-z)<w.r*.6);
function crowdHit(x,z,r,report){ let n=0,aid=0,wd=0,cl=0; for(let k=crowd.length-1;k>=0;k--){ const c=crowd[k]; if(!c.go||Math.hypot(c.x-x,c.z-z)>r*.6) continue; if(c.kind==='aid'){ aid++; } if(c.kind==='wed') wd++; if(c.kind==='clear') cl++; c.p.act=c.p.act||'running'; die(c.p,null,'outside',report); crowd.splice(k,1); n++; }
  for(const c of crowd) if(c.go&&Math.hypot(c.x-x,c.z-z)<(c.stop?FEED.scares_within:46)){ c.wait=0; // whoever queues for bread stays, unless it is very close
    c.v=Math.max(c.v,8.5); if((c.kind==='aid'||c.kind==='clear')&&c.i<=c.stop){ c.i=c.stop+1; } }
  if(n&&!sim) floatT(wd?`${wd} ${wd===1?'person was':'people were'} dancing`:aid?`${n} ${n===1?'person was':'people were'} waiting for flour`:cl?`${n} ${n===1?'person was':'people were'} clearing the road`:`${n} ${n===1?'person was':'people were'} running away`,x,5,z); if(aid) say('They were warning shots.','The UN counted at least 1,373 people killed while trying to get food, from May to July 2025.'); if(aid){ queueHit=T; startCoverage('Queue'); } if(wd) wedHit(wd); }
// a warning: most people believe it and run
function runAway(p,b,t){ p.act='running away, as told'; outer(p,{kind:'leave',b,from:1,t0:T+t,path:[[b.x+rr(-.4,.4)*b.w,b.z+(b.lane-b.z)*.94],[b.x+rr(-.3,.3)*b.w,b.lane+rr(-.5,.5)],[HX+3,b.lane+rr(-.7,.7)]]}); }
function sendWarning(b0){ const b=b0||aim?.b; if(state!=='play') return false; if(!b){ nope('Warn whom?','Point at a building first.'); return false; } if(b.warned||b.state!=='up'){ nope('Already warned','One call for each building.'); return false; } if(T<warnT){ nope('The line is busy',`One recorded voice, one call at a time. ${Math.ceil(warnT-T)} seconds.`); return false; } if(money<WARN){ noCash('A warning',WARN); return false; } money-=WARN; spentS+=WARN; warnT=T+6; b.warned=1; done('warn'); if(mode.clock) voteT-=5; sfx.ok(); homeAdd(-1); if(zi===ZONES.length-1){ say('We have warned them.','There is nowhere left to go.'); return true; } if(b.ward){ wardWarned(b); return true; }
  b.res.filter(p=>p.alive&&!p.trap&&!p.press&&rnd()<.7).forEach((p,i)=>runAway(p,b,.4+i*.16+rnd()*.3));
  say('We have sent a warning. People are running.',`A recorded voice said five minutes. ${whereTo()}`,6); return true; }

// ---------- a food convoy: it stops on the open strip in front of the houses. Homes get emptier, the street gets full ----------
// Numbers and texts: "convoy" and "convoy_says" in rules.json. A strike close to the queue hits everybody in it, and they all have phones.
// Somewhere else the houses are half empty as long as it stays. Whoever queues does not run from a bomb three streets away.
const FEED=CONF.convoy, SAYS=CONF.convoy_says, feedZ=()=>HZ+LANE.food, bakeryGone=()=>builds.some(b=>b.sym==='bakery'&&b.state!=='up');
const queue=()=>crowd.filter(c=>c.kind==='aid'&&c.go&&c.stop&&(c.i<=c.stop||c.wait>T)), awayQ=b=>crowd.reduce((n,c)=>n+((c.kind==='aid'||c.kind==='clear')&&c.go&&c.b===b&&c.p.alive?1:0),0);
let feeds=[], feedN=0, feedT=0, feedX=0, feedOff=false, queueHit=-1; const mkAid=()=>body(B=>{ const c=[.93,.93,.9]; B.box(2,0,1.3,3,2.3,2.1,1.7,c); B.box(2,0,1.7,3.75,2,.9,.3,[.06,.08,.1]); B.box(2,0,1,-1,2.4,.3,6.2,[.25,.25,.26]); for(const [x,z] of [[-.6,-3],[.6,-3],[-.6,-1.7],[.6,-1.7],[-.6,-.4],[.6,-.4],[-.6,.9],[.6,.9]]) for(let k=0;k<2;k++) B.box(2,x,1.5+k*.62,z,1.08,.56,1.15,k?[.93,.9,.8]:[.86,.82,.7]); for(const a of [-1,1]) for(const b of [-3.2,-1.9,2.9]) B.box(2,a*1,.45,b,.3,.9,.9,[.03,.03,.03]); });
function aidReset(){ for(const f of feeds) if(f.m) f.m.visible=false; feeds=[]; crowd.length=0; feedT=T+FEED.first_after; feedN=0; feedOff=false; queueHit=-1; }
function feed(){ feedN++; feedT=T+FEED.every; for(const f of feeds) if(f.m) f.m.visible=false; feeds=[]; const z=feedZ(), n=FEED.trucks, more=bakeryGone()?FEED.without_bakery:1;
  feedX=rr(-.45,-.05)*HX; if(wed&&!wed.over&&!wed.hit&&wed.z>0&&Math.abs(feedX-wed.x)<HX*.4) feedX=wed.x>-.2*HX?-.5*HX:.2*HX; // to the left: the buttons cover the right end of the strip
  const s=sideIn(); for(let i=0;i<n;i++){ const m=sim?null:take('aid',mkAid), x=s*(HX+26+i*TRUCK); if(m) m.scale.set(1,1,1); feeds.push({x,tx:feedX-s*((n-1)/2-i)*TRUCK,z:roadZ(x,LANE.food),d:-s,a:-s*Math.PI/2,out:T+FEED.stays,m}); }
  const go=(p,b)=>{ const f=pick(feeds), tx=f.tx+rr(-5,5), tz=z+pick([-1,1])*rr(2,4.3), /* beside the truck, never inside it */ sd=(b?b.x<feedX:rnd()<.5)?-1:1, side=sd*(HX-1.4);
    const home=!b?[[sd*(HX+13),z+rr(-3,3)]]:HZ-b.z-b.d/2<5?[[b.x+rr(-.3,.3)*b.w,b.z+b.d/2+.7]]:[[b.x+rr(-.3,.3)*b.w,b.lane],[side,b.lane],[side,z+rr(-2,2)]];
    p.act=pick(['waiting for flour','running for flour','waiting since three in the morning','holding a pot']); outer(p,{kind:'aid',b,from:!!b,t0:T+rr(1.5,4.5),path:[...home,[tx,tz],...home.slice().reverse()],stop:home.length}); };
  for(const b of builds) if(b.state==='up') for(const p of b.res.slice()) if(p.alive&&!p.trap&&!p.press&&p.age&&rnd()<Math.min(.9,FEED.share_of_homes*more)) go(p,b); for(let i=0;i<FEED.from_outside*more;i++) go(person(rnd),null);
  say(...SAYS[more>1?'hungry':'comes'],6); }
function updateAid(dt){ if(!isOpen('convoy')) return; if(T>feedT&&!feedOff&&!allDown()) feed();
  for(const f of feeds) if(!f.hit) driveFood(f,dt);
  if(feeds.length&&T>feeds[0].out+14){ for(const f of feeds) if(f.m) f.m.visible=false; feeds=[]; } }
// They drive one behind the other and never into each other. Round a truck that was hit they drive in a curve
const TRUCK=9.6; function driveFood(f,dt){ const go=T>f.out, out=sideOut(), end=go?out*(HX+40):f.tx, d=Math.sign(end-f.x)||f.d, far=Math.abs(f.x)>HX; if(Math.abs(end-f.x)>.01) f.d=d;
  const wreck=feeds.reduce((q,o)=>o.hit?Math.max(q,1-ss(5.5,11,Math.abs(o.x-f.x))):q,0), want=heading(f.x,f.d,LANE.food); f.a=turnTo(f.a,want,dt); const straight=Math.abs(Math.sin((f.a-want)/2))<.16;
  if(straight){ let s=Math.min(Math.abs(end-f.x),dt*(go?far?40:9:far?44:22)); for(const o of feeds) if(o!==f&&!o.hit&&(o.x-f.x)*d>0) s=Math.min(s,Math.max(0,Math.abs(o.x-f.x)-TRUCK+.4)); f.x+=d*s; }
  f.z=roadZ(f.x,LANE.food)+wreck*3.2; if(f.m){ f.m.visible=Math.abs(f.x)<HX+39; drive(f.m,f.x,f.z,f.d,f.a); } }
const trucksAt=(x,z,r)=>feeds.filter(f=>!f.hit&&Math.abs(f.x)<=HX&&Math.hypot(f.x-x,f.z-z)<r*.62);
// a truck was hit: two drivers in each, the others drive off, and no more food comes to this area
function convoyHit(x,z,r,report){ const L=trucksAt(x,z,r); if(!L.length) return; queueHit=T; for(const f of L){ f.hit=1; for(let i=0;i<2;i++){ const age=24+(rnd()*30|0); die({name:pick(MEN),age,ageStr:String(age),child:false,act:'driving a food truck',alive:true},null,'outside',report); } smolder.push({x:f.x,y:1.4,z:f.z,r:1.6,t1:T+16}); if(f.m){ f.m.scale.set(1,.5,1); f.m.rotation.set(0,f.a+rr(-.18,.18),.16); blast(f.x,1,f.z,.8); } }
  for(const f of feeds) if(!f.hit) f.out=Math.min(f.out,T); for(const c of queue()){ c.wait=0; c.v=Math.max(c.v,8.5); if(c.i<=c.stop) c.i=c.stop+1; }
  if(!feedOff){ feedOff=true; if(!unseen_) outrage=Math.min(99.5,outrage+FEED.outrage*(clean_?CLEAN:1)*fatigue()*liveMul()); } startCoverage('Convoy'); say(...SAYS.struck,7); }
// a tower that falls into the street falls on the queue
const underIt=(b,k)=>k&&tall(b)?crowd.filter(c=>(c.kind==='aid'||c.kind==='clear')&&c.go&&buries(b,k,c)):[];
function fallOnQueue(b,k){ const L=new Set(underIt(b,k)); if(!L.size) return; const flour=[...L].some(c=>c.kind==='aid'); for(let i=crowd.length-1;i>=0;i--) if(L.has(crowd[i])){ knocked=true; die(crowd[i].p,null,'outside'); knocked=false; crowd.splice(i,1); } if(!sim) floatT(`${num(L.size,'person').replace('persons','people')} ${L.size===1?'was':'were'} ${flour?'waiting for flour':'clearing the road'}`,b.x,5,flour?feedZ():b.lane); if(!flour) return; startCoverage('Queue'); say(...SAYS.fell_on_the_queue,6); }

// ---------- two more ways to take a building down ----------
const mkRobot=()=>body(B=>{ const c=[.36,.37,.27]; B.box(2,0,1.15,0,2.3,1.3,4.6,c); B.box(2,0,1.95,-.3,2,.4,3.4,[.32,.33,.24]); B.box(2,0,1.25,2.35,2.1,.8,.3,[.28,.29,.21],-.5); for(const s of [-1,1]){ B.box(2,s*1.15,.5,0,.42,.95,4.5,[.08,.08,.08]); for(let k=0;k<5;k++) B.cyl(2,s*1.38,.42,-1.7+k*.8,.3,.3,.06,[.25,.25,.22],8); } B.cyl(2,.7,2.1,-1.4,.03,.03,1.8,[.1,.1,.1],5); for(let k=0;k<4;k++) B.box(2,-.5+k*.34,2.35,-.2,.3,.4,1.6,[.5,.42,.25]); });
function fireRobot(b,w){ const sd=b.x<0?-1:1, z=b.lane, p0=V(sd*(HX+4),0,z), p1=V(b.x,0,z), L=Math.abs(p0.x-p1.x); shots.push({id:fired,at:(u,o=V())=>o.set(lerp(p0.x,p1.x,u),0,z),dur:Math.max(2.4,L/13),ease:u=>u,t0:T,m:sim?null:take('robot',mkRobot),last:p0.clone(),tp:p1,done:()=>{ blast(b.x,1,z,3,{crater:3.4}); strikeAt(b.x,1,impactPoint(w,null,b).z,w.r,w.dmg,'robot'); }}); if(!sim) say('An old armoured vehicle, full of explosives. Nobody is inside it.','People are inside everything around it.'); }
function fireDemo(b){ b.wired=1; if(!sim) say('Engineers are wiring the building.','They filmed it, and somebody chose the music.'); for(let i=0;i<7;i++) later(2.6+i*.13,()=>{ if(b.state!=='up') return; blast(b.x+(i%2?1:-1)*b.w*.42,1.4,b.z+rr(-.4,.4)*b.d,.62,{lumps:6,air:1}); }); impactLater(3.7,()=>hit(b,99,b.x,1,b.z,5,'demo')); }

// ---------- live on television ----------
const coverage={left:0,cause:''};
function startCoverage(cause){ if(clean_&&!CLEAN||unseen_||T<netT) return; /* nobody films what is not there, and without the internet nobody sees it */ coverage.left=CONF.outrage.television_seconds; coverage.cause=cause; }
let live=null, netT=-99;
const onAir=()=>!!(live&&live.on&&T>netT&&live.b.state==='up');
// a school, a wedding or an ambulance is in the news even when no journalist lives here: then the picture comes from above
const filmed=()=>onAir()||coverage.left>0&&T>netT;
const pollMul=()=>onAir()?2:1;
const hospitalLive=()=>onAir()&&live.b.hosp;
// Everything in the area counts double while somebody films. Only the part of the hospital with the camera on its roof (b) counts five times.
// onAirHit: that building is being hit right now. It may fall with this hit, and then its camera is gone before the last death is counted
let onAirHit=null; const liveMul=b=>(night?CONF.outrage.at_night:1)*(b&&b.hosp&&(onAirHit===b||hospitalLive()&&live.b===b)?CONF.outrage.hospital_on_television:onAir()||coverage.left>0?CONF.outrage.on_television:1);
function pickLive(on){ const L=builds.filter(b=>b.state==='up'&&!(live&&b===live.b)); if(!L.length){ live=null; return; } let b=L.find(b=>b.hosp)||L.find(b=>b.res.some(p=>p.press&&p.alive&&!p.trap))||pick(L), p=b.res.find(p=>p.press&&p.alive&&!p.trap); if(!p){ p=reporter(); p.ch=b.chunks[0]; p.x=b.x; p.y=1.2; p.z=b.z; b.res.push(p); b.total++; } p.act='journalist, live on air'; live={b,p,on,t:T+(on?16:9)}; }
function liveReset(){ live=null; netT=-99; tvLost=null; if(isOpen('journalists')) pickLive(false); }
let tvLost=null; function updateLive(){ if(!live){ return; } if(live.b.state!=='up'){ if(!live.gone){ live.gone=T; } else if(T-live.gone>4){ pickLive(true); if(live&&!sim) say('Somebody else has picked up the camera.','They knew what happened to the last one.'); } return; } if(T>live.t){ live.on=!live.on; live.t=T+(live.on?15:17); if(live.on&&!sim&&hinted<4) say(live.b.hosp?'The hospital is broadcasting live. All of the area is on air.':'Someone is filming live. All of the area is on air.',`${live.p.name}, ${live.p.ageStr}. On the roof of ${live.b.label.replace(/^The /,'the ')}.`); } }
function liveDown(b){ if(!live||b!==live.b) return; if(live.on&&T>netT) startCoverage('Live TV'); tvLost={n:live.p.name,a:live.p.ageStr,t:performance.now()}; }

// ---------- a very small studio: one low-poly scene for every statement ----------
const ST=new T3.Scene(), sCam=new T3.PerspectiveCamera(34,16/9,.1,60), SM=new T3.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T3.DoubleSide,roughness:.85}); ST.background=new T3.Color(.02,.02,.025);
{ const h=new T3.HemisphereLight(0xdfe8ff,0x40342a,1.5), l=new T3.DirectionalLight(0xfff0da,2.4); l.position.set(3,6,5); ST.add(h,l); }
const part=(f,x=0,y=0,z=0)=>{ const B=new GB(); f(B); const m=B.mesh([SM,SM,SM],0); m.castShadow=m.receiveShadow=false; m.position.set(x,y,z); return m; };
function fig(suit,o={}){ const G=new T3.Group(), sk=o.skin||[.78,.58,.45], bodyM=part(B=>{ B.cyl(2,0,.95,0,.3,.42,.85,suit,6); if(o.tie){ B.box(2,0,1.5,.37,.26,.5,.06,[.95,.95,.95]); B.box(2,0,1.45,.41,.08,.46,.04,o.tie); } for(const s of [-1,1]) B.box(2,s*.17,.48,0,.22,.96,.26,o.legs||suit.map(v=>v*.75)); }), head=part(B=>{ B.ball(2,0,.24,0,.27,sk,1.12); if(o.helmet) B.ball(2,0,.34,-.02,.32,o.helmet,.8); else B.ball(2,0,.4,-.05,.26,o.hair||[.12,.1,.09],.7); for(const s of [-1,1]) B.box(2,s*.1,.26,.25,.05,.05,.04,[.05,.05,.05]); if(o.shades) B.box(2,0,.27,.27,.4,.1,.05,[.03,.03,.03]); },0,1.85,0), mouth=part(B=>B.box(2,0,0,0,.13,.05,.04,[.35,.08,.08]),0,1.98,.27);
  const arm=s=>{ const p=new T3.Group(); p.position.set(s*.44,1.7,0); p.add(part(B=>{ B.box(2,0,-.36,0,.17,.74,.19,suit); B.ball(2,0,-.78,0,.12,sk); })); G.add(p); return p; }; const L=arm(-1),R=arm(1); G.add(bodyM,head,mouth); return {G,head,mouth,L,R,talk(t){ mouth.scale.y=1+2.6*Math.abs(Math.sin(t*13)*Math.sin(t*3.1)); head.rotation.y=Math.sin(t*1.7)*.35; mouth.position.x=Math.sin(head.rotation.y)*.27; mouth.position.z=Math.cos(head.rotation.y)*.27; head.rotation.x=Math.sin(t*5)*.05; }}; }
const NAVY=[.13,.17,.28], GR_=[.3,.31,.33], OLV=[.32,.36,.22], RED_=[.7,.12,.1];
const wall=(c,c2)=>part(B=>{ B.box(2,0,2.4,-2.6,12,5.4,.1,c); if(c2) for(let i=0;i<6;i++) B.box(2,-4.2+i*1.7,2.4,-2.52,.06,5.4,.05,c2); B.box(2,0,-.05,1,12,.1,9,c.map(v=>v*.55)); });
// The signs are part of the broadcast, including its scan lines and camera move.
function tvSign(G,text,bg,fg,w,h,x,y,z,tail=false){
  const c=document.createElement('canvas'), a=c.getContext('2d');
  c.width=Math.round(128*w/h); c.height=128;
  const base=tail?100:128;
  a.fillStyle=bg; a.fillRect(0,0,c.width,base);
  if(tail){ a.beginPath(); a.moveTo(c.width*.4,98); a.lineTo(c.width*.5,128); a.lineTo(c.width*.6,98); a.fill(); }
  a.fillStyle=fg; a.font='900 '+(tail?84:88)+'px monospace'; a.textAlign='center'; a.textBaseline='middle';
  a.fillText(text,c.width/2,base*.53,c.width*.93);
  const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(c),alphaTest:.5}));
  m.name=text; m.position.set(x,y,z); G.add(m); return m;
}
const SETS={
  debate(){
    const G=new T3.Group(), slate=new T3.Group(), ink=[.015,.017,.021], white=[1,1,.94];
    const host=fig(NAVY,{hair:[.22,.12,.06]}), guest=fig([.64,.21,.08],{skin:[.5,.31,.21],hair:ink});
    G.add(field(),host.G,guest.G,slate);
    // A college quad, two people, one microphone and a phone recording vertically.
    G.add(part(B=>{
      B.box(2,0,1.75,-4.5,8,3.5,1,[.47,.19,.1]);
      B.box(2,0,3.55,-4.5,8.4,.2,1.4,white);
      for(let i=-3;i<=3;i++){
        B.box(2,i,1.8,-3.94,.58,2.5,.1,[.09,.17,.21]);
        B.box(2,i,1.8,-3.85,.6,.1,.1,white);
      }
      for(const x of [-1.5,-.5,.5,1.5]) B.cyl(2,x,0,-3.4,.2,.16,3.5,[.87,.8,.7],8);
      B.box(2,0,.01,0,6,.04,7,[.53,.5,.43]);
      B.box(2,-2.42,.86,1.5,.06,1.72,.06,ink);
      B.box(2,-2.42,2,1.5,.5,.88,.12,ink);
      B.box(2,-2.42,2,1.57,.41,.76,.02,[.14,.27,.32]);
      B.ball(2,-2.42,2.27,1.61,.068,[3,.01,.01]);
    }));
    host.G.position.set(-.98,.05,.1); guest.G.position.set(1.02,.05,.1);
    host.G.rotation.y=1.06; guest.G.rotation.y=-1.06;
    host.G.scale.setScalar(1.22); guest.G.scale.setScalar(1.2);
    const mic=part(B=>{
      B.box(2,0,0,0,.1,.53,.1,ink);
      B.box(2,0,.17,0,.25,.19,.23,RED_);
      B.ball(2,0,.39,0,.16,ink);
    });
    G.add(mic);
    const hinge=new T3.Group(); hinge.position.set(-1.53,.59,0);
    const bar=part(B=>{
      B.box(2,1.53,.14,0,3.06,.28,.1,ink);
      for(let i=0;i<7;i++) B.box(2,.18+i*.45,.14,.06,.21,.28,.02,white,0,0,-.38);
    });
    hinge.add(bar); slate.add(hinge,part(B=>B.box(2,0,-.025,0,3.06,1.23,.12,ink)));
    tvSign(slate,'UNSCRIPTED','#101116','#ffffff',2.88,.51,0,.28,.072);
    tvSign(slate,'TAKE 07','#101116','#ffbd34',2.72,.62,0,-.30,.072);
    return {G,slate,t(t){
      slate.visible=t<1.65;
      slate.position.set(0,1.56-2.65*ss(1.18,1.65,t),2.05);
      hinge.rotation.z=.29*(1-ss(.48,.64,t));
      const reply=ss(1.65,2.12,t)-ss(3.6,4.1,t);
      host.talk(t); guest.talk(t+.8);
      host.mouth.scale.y*=1-reply; guest.mouth.scale.y*=reply;
      guest.R.rotation.x=-reply*(.8+.38*Math.sin(6*t));
      host.R.rotation.x=-2.02+.29*reply;
      host.R.localToWorld(mic.position.set(0,-.78,0));
      mic.rotation.z=1.23-2.37*reply;
    }};
  },
  // One briefing, three "independent" sources. Finish before even a queued cut (TURN).
  flock(){
    const G=new T3.Group(), ink=[.016,.022,.036], wool=[.94,.91,.8], gold=[1,.58,.08], mint=[.02,1.4,.84];
    const faces=[], replies=[];
    G.add(wall([.012,.028,.055],[.025,.1,.15]));
    const banner=tvSign(G,'3 INDEPENDENT SOURCES','#12ffd0','#010813',5.55,.56,0,.93,1.65);
    for(let i=0;i<4;i++){
      const goat=i===0, x=[-2.85,-.78,1.04,2.86][i], fur=goat?[.63,.36,.16]:[.06,.047,.055];
      const head=new T3.Group(), accent=goat?gold:mint;
      head.position.set(x,1.94,0); G.add(head);
      G.add(part(B=>{
        B.cyl(2,0,.55,0,.69,.49,1.03,goat?[.15,.22,.12]:NAVY,8);
        B.box(2,0,1.24,.5,.16,.59,.08,goat?ink:RED_);
        if(goat) for(let k=0;k<3;k++) B.box(2,.22+.11*k,1.3,.46,.09,.16,.08,gold);
        B.box(2,0,.56,.85,1.75,.92,.44,ink);
        B.box(2,0,1.03,.88,1.72,.06,.45,accent);
        B.box(2,-.46,1.27,.86,.05,.54,.05,ink,0,0,-.28);
        B.ball(2,-.38,1.56,.86,.14,ink);
        B.box(2,-.38,1.56,.99,.13,.045,.035,accent);
      },x));
      head.add(part(B=>{
        if(!goat) for(let j=0;j<10;j++){
          const angle=j*Math.PI/5;
          B.ball(2,.46*Math.cos(angle),.15+.39*Math.sin(angle),0,.37,wool);
        }
        B.ball(2,0,.05,.28,.47,fur,1.12);
        for(const s of [-1,1]){
          B.box(2,s*.57,.14,.22,.49,.2,.17,fur,0,0,s*.32);
          B.ball(2,s*.2,.14,.7,.119,wool);
          B.box(2,s*.2,.14,.812,.104,goat?.04:.11,.04,ink);
          if(goat){
            B.cyl(2,s*.34,.34,-.06,.15,.025,.62,wool,6);
            B.box(2,s*.21,.3,.7,.34,.08,.08,ink,0,0,s*.26);
          }else{
            B.box(2,s*.66,.04,.36,.19,.48,.27,ink);
            B.box(2,s*.66,.04,.51,.09,.32,.03,mint);
          }
        }
        if(goat){
          B.box(2,0,.52,.28,.83,.24,.72,[.57,.025,.02],0,0,.13);
          B.box(2,.13,.53,.66,.14,.14,.04,gold);
        }
        B.ball(2,0,-.14,.69,.265,goat?[.91,.68,.4]:[.34,.27,.26],.57);
        for(const s of [-1,1]) B.box(2,s*.09,-.13,.937,.06,.046,.04,ink);
      }));
      const jaw=part(B=>{
        B.box(2,0,0,.68,.38,.11,.35,fur);
        if(goat) B.cyl(2,0,-.35,.68,.02,.15,.33,ink,5);
      },0,-.32);
      head.add(jaw);
      const bubble=tvSign(G,goat?'MEH':'BAH',goat?'#ffb817':'#12ffd0','#010813',1.42,.78,x,3.29,.5,true);
      if(!goat) replies.push(bubble);
      faces.push({head,jaw,bubble});
    }
    return {G,replies,banner,t(t){
      faces.forEach(({head,jaw,bubble},i)=>{
        const start=[.06,.62,.94,1.26][i], age=t-start;
        const nod=Math.sin(Math.PI*clamp(age/.42,0,1));
        head.rotation.y=i?-.61*(1-ss(-.26,0,age)):.5;
        head.rotation.x=.21*nod;
        jaw.position.y=-.32-.19*nod;
        bubble.visible=age>=0;
      });
      banner.visible=t>=1.65;
    }};
  },
  podium(){ const G=new T3.Group(), a=fig(NAVY,{tie:[.2,.4,.8]}); G.add(wall([.16,.26,.44],[.22,.34,.55]),a.G); a.G.position.z=-.6; G.add(part(B=>{ B.box(2,0,.62,.2,1.25,1.25,.6,[.42,.28,.17]); B.box(2,0,1.27,.2,1.45,.08,.75,[.55,.38,.24]); B.cyl(2,0,.72,.52,.24,.24,.04,[.9,.74,.3],8,1); for(let i=0;i<5;i++){ B.box(2,-.42+i*.21,1.46,.3,.04,.36,.04,[.08,.08,.08],-.25); B.ball(2,-.42+i*.21,1.66,.25,.075,[[.7,.1,.1],[.1,.3,.7],[.1,.1,.1],[.9,.6,.1],[.2,.5,.3]][i]); } for(const s of [-1,1]){ B.cyl(2,s*2.5,0,-1.6,.04,.04,3.4,[.8,.7,.4],5); B.box(2,s*2.5+.5,2.7,-1.6,1,1.2,.05,[.88,.88,.9]); B.box(2,s*2.5+.5,2.7,-1.56,1,.2,.05,[.2,.35,.75]); } }));
    const H=[]; for(let i=0;i<7;i++){ const p=part(B=>{ B.ball(2,0,.3,0,.27,[[.14,.1,.08],[.3,.2,.12],[.5,.36,.2]][i%3]); B.cyl(2,0,-.7,0,.4,.3,.75,[.2+.05*(i%4),.2,.22],6); },-3+i,.62,2.6); G.add(p); H.push(p); } const F=[0,1,2,3].map(i=>{ const f=new T3.Mesh(new T3.SphereGeometry(.3,4,2),new T3.MeshBasicMaterial({color:0xffffff})); f.material.color.setScalar(4); f.position.set(-2.4+i*1.6,1.25,2.5); G.add(f); return f; });
    return {G,t(t){ a.talk(t); a.R.rotation.x=-1.2-.7*Math.sin(t*3.2); a.R.rotation.z=.25; a.L.rotation.x=-.7-.4*Math.sin(t*2.1+1); H.forEach((h,i)=>h.position.y=.62+.06*Math.sin(t*4+i)); F.forEach((f,i)=>{ const q=(t*1.9+i*.37)%1; f.scale.setScalar(q<.1?1:.001); }); }}; },
  bots(){ const G=new T3.Group(), A=[], U=[]; G.add(wall([.08,.14,.12],[.1,.3,.22])); for(let r=0;r<3;r++) for(let i=0;i<5;i++){ const g1=new T3.Group(); g1.position.set(-3.2+i*1.6,r*.62,1.4-r*1.5); g1.add(part(B=>{ B.box(2,0,1.25,0,.62,.5,.5,[.72,.76,.8]); B.box(2,0,.72,0,.72,.55,.42,[.5,.55,.6]); B.box(2,0,1.62,0,.04,.28,.04,[.3,.3,.3]); B.box(2,0,.42,.62,1.35,.07,.7,[.35,.25,.16]); B.box(2,0,.66,.5,.62,.4,.04,[.1,.1,.12],-.2); })); const e=new T3.Mesh(new T3.BoxGeometry(.36,.09,.04),new T3.MeshBasicMaterial()); e.material.color.setRGB(.3,2.4,1.2); e.position.set(0,1.28,.27); g1.add(e); const L=part(B=>B.box(2,-.36,.6,.32,.12,.12,.5,[.6,.64,.68])),R=part(B=>B.box(2,.36,.6,.32,.12,.12,.5,[.6,.64,.68])); g1.add(L,R); G.add(g1); A.push({g1,L,R,e,o:rnd()*6}); }
    for(let i=0;i<12;i++){ const u=part(B=>{ const c=i%3?[.25,.5,.95]:[.95,.25,.3]; B.box(2,0,0,0,.34,.24,.08,c); B.box(2,-.06,.17,0,.13,.24,.08,c); }); G.add(u); U.push(u); } return {G,t(t){ A.forEach(a=>{ a.L.position.y=Math.max(0,Math.sin(t*22+a.o))*.09; a.R.position.y=Math.max(0,-Math.sin(t*22+a.o))*.09; a.e.scale.y=(t*1.3+a.o)%2<.08?.1:1; }); U.forEach((u,i)=>{ const q=(t*.5+i*.083)%1; u.position.set(-3.2+(i*2.3)%6.6,1.2+q*3.4,.6); u.scale.setScalar(Math.sin(q*3.14)*1.1+.001); }); }}; },
  selfie(){ const G=new T3.Group(), a=fig([.9,.45,.55],{shades:1,hair:[.75,.55,.25],legs:[.85,.82,.75]}), m=part(B=>{ B.box(2,0,1.4,0,3.4,2.8,.06,[.85,.72,.5]); for(let i=0;i<6;i++) B.box(2,-1.45+i*.58,2.75,.3,.56,.08,.8,i%2?[.95,.95,.9]:[.8,.2,.15],.35); B.box(2,0,.9,.3,3,.1,.6,[.5,.34,.2]); for(let i=0;i<14;i++) B.ball(2,-1.3+(i%7)*.43,1.08+(i>6?.2:0),.3,.17,[[.9,.5,.1],[.8,.15,.1],[.3,.6,.2],[.95,.8,.2]][i%4]); },1.3,0,-1.5), ring=part(B=>{ for(let i=0;i<14;i++){ const an=i/14*6.283; B.box(2,Math.cos(an)*.55,Math.sin(an)*.55,0,.24,.12,.08,[2.4,2.3,2],0,0,an+1.57); } B.box(2,0,-1.3,0,.06,1.6,.06,[.1,.1,.1]); },-2.3,2.1,1.2), back=part(B=>{ B.box(2,0,2.2,-4,14,6,.1,[.45,.42,.38]); for(let i=0;i<16;i++) B.box(2,-6+i*.8,.5+(i*7%5)*.22,-3.4,.9,1+(i*5%4)*.4,.8,[.4,.38,.35],0,i,i*.3); B.box(2,0,-.05,1,14,.1,11,[.4,.36,.3]); }); G.add(back,m,ring,a.G); ring.rotation.y=.7; a.G.position.set(-.9,0,.2); a.R.add(part(B=>{ B.box(2,0,-1.2,0,.05,.9,.05,[.1,.1,.1]); B.box(2,0,-1.7,0,.3,.5,.05,[.05,.05,.08]); })); return {G,t(t){ a.talk(t); a.R.rotation.set(-2.1+.1*Math.sin(t*2),0,-.5); a.L.rotation.set(0,0,-2.4+.4*Math.sin(t*6)); a.G.position.y=Math.abs(Math.sin(t*4))*.06; m.rotation.x=t>2.6?Math.min(1.45,(t-2.6)**2*1.6)*-1:Math.sin(t*3)*.015; }}; },
  // A container is sent back. Nothing is shown but blue parcels. Some are much too small, and he stops counting
  bags(){ const G=new T3.Group(), a=fig(OLV,{helmet:[.25,.29,.18]}), S=[], C=[.62,.3,.16], bag=(l,r)=>{ const m=part(B=>{ const c=[.07,.27,.72]; B.cyl(2,0,-l/2,0,r*.72,r,l*.3,c,7); B.cyl(2,0,-l*.2,0,r,r*.94,l*.45,c,7); B.cyl(2,0,l*.25,0,r*.94,r*.6,l*.25,c,7); for(const y of [-.3,0,.3]) B.cyl(2,0,y*l,0,r*1.06,r*1.06,.035,[.9,.9,.88],7); }); m.rotation.z=1.57; return m; };
    G.add(wall([.3,.33,.36]),part(B=>{ B.box(2,.9,1.35,-2.3,5.2,2.7,.1,C.map(v=>v*.35)); B.box(2,.9,2.72,-1.4,5.3,.12,1.9,C); B.box(2,.9,.08,-1.4,5.3,.16,1.9,C.map(v=>v*.6)); for(const s of [-1,1]){ B.box(2,.9+s*2.6,1.4,-1.4,.12,2.7,1.9,C); for(let i=0;i<5;i++) B.box(2,.9+s*(2.8+i*.22),1.4,-.42+(i%2)*.07,.2,2.6,.07,C); } }),a.G);
    for(let y=0;y<4;y++) for(let x=0;x<2;x++){ const b=bag(2.05-.12*((x+y*2)%3),.24); b.position.set(-.25+x*2.3+(y%2)*.1,.42+y*.47,-1.15); G.add(b); }
    [[1.1,.2],[.62,.15],[.42,.12],[.62,.11],[.3,.12],[.24,.09]].forEach(([l,r],i)=>{ const b=bag(l,r); b.position.set([-1,.15,.95,1.75,2.5,3.05][i],r,1.05+(i%2)*.2); b.rotation.y=(i%3-1)*.25; G.add(b); S.push(b); });
    G.position.y=.78; G.scale.setScalar(.9); a.G.position.set(-2.7,0,.5); a.G.rotation.y=.65; a.L.add(part(B=>{ B.box(2,.12,-.86,.1,.5,.05,.66,[.45,.3,.17]); B.box(2,.12,-.82,.1,.42,.02,.56,[.95,.94,.9]); }));
    return {G,t(t){ S.forEach((b,i)=>b.visible=t>.5+i*.42); const u=ss(3.1,3.5,t); a.L.rotation.x=-1.25; a.R.rotation.x=lerp(-1.2+.12*Math.sin(t*15),-.7,u); a.R.rotation.z=.95*u; a.head.rotation.x=lerp(.3,0,u); a.head.rotation.y=u*Math.sin((t-3.1)*5)*.4; }}; },
  stamp(){ const G=new T3.Group(), a=fig(GR_,{tie:RED_}), P=[]; G.add(wall([.3,.27,.22],[.36,.32,.26]),a.G,part(B=>{ B.box(2,0,.95,.9,3.6,.1,1.2,[.4,.26,.15]); for(const s of [-1,1]) B.box(2,s*1.6,.45,.9,.12,.95,1,[.33,.2,.12]); })); a.G.position.set(0,.1,-.1); const s=part(B=>{ B.box(2,0,-.95,0,.3,.14,.3,RED_); B.cyl(2,0,-.9,0,.07,.07,.25,[.2,.12,.08],6); }); a.R.add(s); for(let i=0;i<14;i++){ const p=part(B=>{ B.box(2,0,0,0,.62,.025,.8,[.95,.94,.9]); B.box(2,0,.02,.12,.32,.012,.2,[.8,.1,.08],0,.3); for(let k=0;k<3;k++) B.box(2,0,.018,-.28+k*.1,.44,.01,.03,[.4,.4,.4]); }); G.add(p); P.push(p); }
    return {G,t(t){ const h=t*2.6, k=h%1; a.R.rotation.x=-1.25-.9*(k<.7?Math.sin(k/.7*3.14):0); a.L.rotation.x=-1; a.head.rotation.x=.25; P.forEach((p,i)=>{ const q=h-i; if(q<0) p.position.set(-.2-i*.0,1.0,.95),p.visible=i<h+1; else { p.visible=true; const u=clamp(q*2,0,1); p.position.set(lerp(.35,1.25,u),1.02+Math.sin(u*3.14)*.4+i*.03*u,.95); p.rotation.y=u*i*.4; } }); }}; },
  expo(){ const G=new T3.Group(), a=fig(NAVY,{tie:RED_}), b=fig(GR_,{tie:[.8,.6,.1],hair:[.7,.7,.7]}); a.G.position.set(-2,0,.3); b.G.position.set(2.1,0,.3); a.G.rotation.y=.6; b.G.rotation.y=-.6; const m=part(B=>{ B.cyl(2,0,0,0,1.3,1.2,.35,[.8,.8,.82],12); B.cyl(2,0,.8,0,.3,.3,1.8,[.85,.86,.84],8); B.cyl(2,0,2.6,0,.3,.02,.7,RED_,8); for(let i=0;i<4;i++) B.box(2,Math.cos(i*1.57)*.42,.95,Math.sin(i*1.57)*.42,i%2?.06:.5,.6,i%2?.5:.06,GR_); },0,0,-.2); G.add(wall([.12,.12,.14]),m,a.G,b.G,part(B=>{ B.box(2,0,4.05,-2.2,6,.8,.1,RED_); for(let i=0;i<9;i++) B.box(2,-2.4+i*.6,4.05,-2.12,.34,.36,.04,[.95,.93,.9]); for(const s of [-1,1]) B.box(2,s*3.6,1.4,-1.6,1.1,2.6,.08,[.9,.88,.84]); })); return {G,t(t){ m.rotation.y=t*1.3; for(const f of [a,b]){ const q=.35*Math.abs(Math.sin(t*9)); f.R.rotation.set(-1.3,0,-q-.1); f.L.rotation.set(-1.3,0,q+.1); f.head.rotation.x=.08*Math.sin(t*4); } }}; },
  money(){ const G=new T3.Group(), a=fig(NAVY,{tie:[.8,.65,.2]}), N=[]; G.add(wall([.24,.1,.12],[.36,.16,.18]),a.G); for(let i=0;i<34;i++){ const n=part(B=>{ B.box(2,0,0,0,.5,.02,.24,[.3,.58,.34]); B.cyl(2,0,.01,0,.08,.08,.012,[.75,.85,.7],7); }); G.add(n); N.push(n); } return {G,t(t){ a.talk(t); a.L.rotation.set(-.4,0,-2.3+.2*Math.sin(t*5)); a.R.rotation.set(-.4,0,2.3-.2*Math.sin(t*5)); N.forEach((n,i)=>{ const q=(t*.45+i*.0294*3)%1; n.position.set(-3.6+(i*1.37)%7.2+Math.sin(t*3+i)*.25,4.6-q*4.7,-1.2+(i*.71)%3); n.rotation.set(t*3+i,i,t*2+i); }); }}; },
  hall(){ const G=new T3.Group(), A=[]; G.add(wall([.2,.3,.36],[.26,.38,.44]),part(B=>{ B.cyl(2,0,3.4,-2.5,.9,.9,.06,[.85,.72,.35],14,1); for(let r=0;r<2;r++) B.box(2,0,.6+r*.55,-.3-r*1.2,7.4,.5,.4,[.45,.31,.2]); B.box(2,0,.55,1.7,2,.6,.4,[.35,.23,.14]); })); for(let i=0;i<14;i++){ const f=fig([.2+.05*(i%4),.22,.3-.03*(i%5)],{tie:pick([[.7,.2,.2],[.2,.4,.7],[.2,.5,.3]]),skin:[[.78,.58,.45],[.45,.3,.22],[.9,.72,.6],[.6,.42,.3]][i%4]}); f.G.position.set(-3.1+(i%7)*1.03,.05+(i/7|0)*.55,-.8-(i/7|0)*1.2); f.G.scale.setScalar(.72); G.add(f.G); A.push(f); } const v=fig([.12,.14,.2],{tie:RED_}); v.G.position.set(0,-.25,1.2); v.G.rotation.y=Math.PI; G.add(v.G); return {G,t(t){ A.forEach((f,i)=>{ const u=ss(.3+i*.05,.7+i*.05,t); f.R.rotation.x=-3.05*u; f.head.rotation.y=Math.sin(t+i)*.2; }); const u=ss(2,2.4,t); v.R.rotation.x=-3.05*u; }}; },
  phone(){ const G=new T3.Group(), a=fig(NAVY,{tie:[.2,.4,.8]}), b=fig([.36,.3,.24],{tie:[.1,.35,.2],hair:[.75,.72,.68]}); a.G.position.set(-1.8,0,.3); b.G.position.set(1.8,0,.3); a.G.rotation.y=.35; b.G.rotation.y=-.35; const ph=()=>part(B=>B.box(2,.02,-.8,.08,.1,.34,.1,[.05,.05,.05])); a.R.add(ph()); b.L.add(ph()); G.add(wall([.2,.24,.32]),part(B=>{ B.box(2,3,2.4,-2.5,6,5.4,.08,[.34,.22,.2]); B.box(2,0,2.4,-2.3,.08,5.4,.3,[.9,.9,.9]); }),a.G,b.G); return {G,t(t){ const w=t%2.4<1.4; w?a.talk(t):b.talk(t); a.R.rotation.set(-2.5,0,.5); b.L.rotation.set(-2.5,0,-.5); a.L.rotation.x=w?-.9-.5*Math.sin(t*7):0; b.R.rotation.z=w?0:.8+.3*Math.sin(t*5); b.R.rotation.x=w?0:-.6; }}; },
  dance(){ const G=new T3.Group(), A=[-1.7,0,1.7].map(x=>{ const f=fig(OLV,{helmet:[.25,.29,.18]}); f.G.position.set(x,0,.2); G.add(f.G); return f; }); G.add(wall([.7,.62,.52]),part(B=>{ B.box(2,-3,2.4,-2.4,.9,2.6,.1,[.55,.16,.14]); B.box(2,-1.4,2.4,-2.4,.9,2.6,.1,[.55,.16,.14]); B.box(2,-2.2,2.4,-2.45,1,2.4,.08,[.5,.62,.72]); B.box(2,2.4,2.9,-2.45,1.3,.9,.08,[.4,.28,.16]); B.box(2,2.4,2.9,-2.4,1.1,.7,.08,[.85,.8,.7]); B.box(2,1.9,.6,-1.7,2.8,.9,.9,[.35,.24,.3]); })); return {G,t(t){ A.forEach((f,i)=>{ const b=t*7.4; f.G.position.y=Math.abs(Math.sin(b))*.2; f.G.rotation.y=Math.sin(b/2+i*.2)*.6; f.L.rotation.set(-1.2-1.4*Math.max(0,Math.sin(b)),0,-.5); f.R.rotation.set(-1.2-1.4*Math.max(0,-Math.sin(b)),0,.5); f.head.rotation.z=Math.sin(b)*.2; }); }}; },
  // yoga for the soldiers: helmets on, tartan mats, a gong, and a horse at the window (the report names yoga, sound healing and horse riding)
  yoga(){
    const G=new T3.Group(), hd=new T3.Group(), fur=[.4,.25,.15], dark=[.13,.09,.07], A=[-2.1,0,2.1].map((x,i)=>{ const f=fig(OLV,{helmet:[.25,.29,.18]}); f.G.position.set(x,-.12,i===1?.3:-.3); G.add(f.G); return f; });
    G.add(wall([.62,.68,.6]),part(B=>{
      B.box(2,0,.3,-.2,7.4,.6,2.9,[.5,.36,.22]);
      for(const [x,z] of [[-2.1,-.3],[0,.3],[2.1,-.3]]){
        B.box(2,x,.63,z+.15,1.75,.06,1.5,[.45,.07,.08]);
        for(const k of [-.55,0,.55]){ B.box(2,x+k,.665,z+.15,.13,.012,1.5,[.06,.2,.12]); B.box(2,x,.667,z+.15+k*.9,1.75,.012,.1,[.06,.2,.12]); B.box(2,x+k+.12,.669,z+.15,.03,.012,1.5,[.85,.75,.3]); }
        for(const s of [-1,1]) B.box(2,x+s*.3,.8,z+.4,.75,.24,.3,OLV.map(v=>v*.75),0,s*.45,0);
      }
      B.box(2,2.3,3.3,-2.5,2.3,1.9,.06,[.95,.93,.86]); B.box(2,2.3,3.3,-2.46,2,1.6,.06,[.55,.78,1]); B.box(2,2.3,2.68,-2.42,2,.36,.04,[.3,.5,.25]); B.box(2,2.3,2.36,-2.05,2.5,.16,.9,[.95,.93,.86]);
      B.cyl(2,-2.3,3,-2.3,.82,.82,.08,[.85,.6,.2],18,1); B.cyl(2,-2.3,3,-2.24,.22,.22,.08,[1.1,.85,.35],12,1);
      for(const s of [-1,1]) B.box(2,-2.3+s*1.05,2.05,-2.3,.1,4.1,.1,[.35,.2,.12]); B.box(2,-2.3,4.1,-2.3,2.4,.12,.12,[.35,.2,.12]);
    }),hd);
    hd.add(part(B=>{ B.box(2,0,-.28,-.1,.42,.7,.4,fur,.25); B.box(2,0,.1,.2,.4,.42,.75,fur,.3); B.box(2,0,-.02,.55,.34,.32,.2,dark,.3); B.box(2,0,.2,-.2,.12,.75,.18,dark,.2); for(const s of [-1,1]){ B.box(2,s*.13,.42,-.05,.1,.22,.07,fur); B.box(2,s*.205,.2,.2,.02,.09,.09,[.02,.02,.02]); } }));
    hd.position.set(2.3,3.2,-2.05); hd.scale.setScalar(1.2);
    return {G,t(t){ const u=.5-.5*Math.cos(t*1.7); A.forEach(f=>{ f.L.rotation.set(-.55*(1-u),0,-.5-2.35*u); f.R.rotation.set(-.55*(1-u),0,.5+2.35*u); f.head.rotation.x=.12-.2*u; f.G.position.y=-.12+.05*u; }); hd.rotation.set(.1*Math.sin(t*1.7),-.5+.25*Math.sin(t*.9),0); }};
  },
  // the Earth in space, for the leftovers from Iran: silly on purpose, the author likes it. But the way is right: over Iran, over Gaza, out over the sea, and the bombs fall on Gaza.
  globe(){
    const G=new T3.Group(), map=mk(1024,512), x=map.getContext('2d'), RAD=1.95, D=Math.PI/180;
    x.fillStyle='#0d3f6e'; x.fillRect(0,0,1024,512); x.beginPath(); for(const r of LAND_RINGS){ x.moveTo(r[0],r[1]); for(let i=2;i<r.length;i+=2) x.lineTo(r[i],r[i+1]); x.closePath(); }
    x.strokeStyle='#3899a9'; x.lineWidth=2.5; x.stroke(); x.save(); x.clip('evenodd'); const land=x.createLinearGradient(0,0,0,512); for(const [lat,c] of [[90,'#eefaff'],[63,'#91a58a'],[46,'#657f48'],[36,'#a59f63'],[24,'#dec48d'],[13,'#b9a368'],[3,'#477952'],[-18,'#769255'],[-30,'#bc995e'],[-55,'#607a64'],[-70,'#edf6fa']]) land.addColorStop((90-lat)/180,c); x.fillStyle=land; x.fillRect(0,0,1024,512); x.restore();
    { const p=x.getImageData(0,0,1024,512), q=p.data; for(let b=0;b<512;b++) for(let a=0;a<1024;a++){ const i=(b*1024+a)*4, n=nz(a*4,b*4), v=.74+.46*n, near=ss(24,6,Math.hypot((a-617)/1.6,b-165)), cl=.8*ss(.6,.86,nz(a*.85,2*b+10*Math.sin(a*.043)+n*4))*(1-near); for(let k=0;k<3;k++) q[i+k]=lerp(q[i+k]*v,248,cl); } x.putImageData(p,0,0); x.fillStyle='rgba(182,236,255,.22)'; for(let i=0;i<24;i++){ x.fillRect(i*1024/24,0,1,512); x.fillRect(0,i*1024/24,1024,1); } }
    // where a place is on the ball. The picture is wound around it from longitude -180
    const at=(lon,lat,r=RAD)=>{ const f=(lon+180)*D, c=Math.cos(lat*D); return V(-Math.cos(f)*c*r,Math.sin(lat*D)*r,Math.sin(f)*c*r); };
    const ball=new T3.Group(), tilt=new T3.Group(), zoom=new T3.Group(), earth=new T3.Mesh(new T3.SphereGeometry(RAD,80,48),new T3.MeshStandardMaterial({map:tex(map,1),roughness:.8})); ball.add(earth); tilt.add(ball); zoom.add(tilt); zoom.position.set(0,1.86,0); zoom.scale.setScalar(.9);
    const glow=new T3.Mesh(new T3.SphereGeometry(RAD*1.035,64,32),new T3.MeshBasicMaterial({color:new T3.Color(.16,.42,.85),transparent:true,opacity:.28,side:T3.BackSide})); zoom.add(glow);
    const sky=part(B=>{ B.box(2,0,1,-9,40,26,.1,[.002,.005,.014]); for(let i=0;i<260;i++){ const s=.02+(i%7)*.008; B.box(2,Math.sin(i*88)*11,1.7+6.4*Math.cos(i*97),-8.8,s,s,.01,i%5?[.62,.8,1]:[1.6,1.4,1]); } });
    // The author's picture: the whole Earth, and one plane that is far too big and far too high. It comes in from the right, over Iran, over Gaza, out over the sea.
    const jet=part(B=>{ B.box(2,0,0,0,.57,.08,.1,[1.3,1.3,1.4]); for(const k of [-1,1]){ B.box(2,.02,k*.115,0,.12,.36,.055,[.98,1.1,1.2],0,0,-k*.55); B.box(2,.23,k*.056,0,.07,.18,.06,[.9,.19,.03],0,0,-k*.4); } });
    const TILT=22*D, FACE=at(31,0), seen=(lon,lat)=>at(lon,lat).applyAxisAngle(V(0,1,0),-Math.atan2(FACE.x,FACE.z)).applyAxisAngle(V(1,0,0),TILT), IRAN=seen(53,33), GAZA=seen(34.4,31.45), HIGH=.42, FAR=4.1;
    const way=u=>{ const x=FAR-2*FAR*u, k=(IRAN.y-GAZA.y)/(IRAN.x-GAZA.x); return V(x,GAZA.y+HIGH+k*(x-GAZA.x)-.09*(x-GAZA.x)*(x-IRAN.x),2.13); }, drop=(FAR-GAZA.x)/(2*FAR);
    ball.rotation.y=-Math.atan2(FACE.x,FACE.z); tilt.rotation.x=TILT; zoom.add(jet);
    const dots=Array.from({length:34},(_,i)=>{ const m=new T3.Mesh(new T3.SphereGeometry(.03,6,4),new T3.MeshBasicMaterial({color:0xff9d32})); m.position.copy(way(i/34)); zoom.add(m); return m; });
    const bombs=Array.from({length:5},(_,i)=>{ const m=new T3.Mesh(new T3.SphereGeometry(.035,8,6),new T3.MeshBasicMaterial({color:0x14161a})), f=new T3.Mesh(new T3.SphereGeometry(.085,12,8),new T3.MeshBasicMaterial({transparent:true})), g=GAZA.clone().add(V((i%2-.5)*.07,(i-2)*.045,.03)); f.position.copy(g); zoom.add(m,f); return {m,f,g}; });
    G.add(sky,zoom);
    return {G,t(t){
      const u=(t-.15)/4.6; zoom.rotation.z=.02*Math.sin(t); jet.visible=u>0&&u<1; if(jet.visible){ const p=way(u), n=way(u+.01); jet.position.copy(p); jet.rotation.z=Math.atan2(p.y-n.y,p.x-n.x); }
      dots.forEach((m,i)=>m.visible=i/34<u-.03);
      bombs.forEach(({m,f,g},i)=>{ const q=(u-drop)*4.6-.6-i*.13, k=clamp((q+.6)/.6,0,1); m.visible=q>-.6&&q<0; m.position.lerpVectors(way(drop),g,k*k); const h=clamp(1-q*.8,0,1); f.visible=q>0; f.scale.setScalar(.35+.75*Math.min(1,Math.max(0,q)*1.8)); f.material.color.setRGB(lerp(.12,3.4,h),lerp(.06,1.2,h),lerp(.05,.15,h)); f.material.opacity=clamp(1.5-Math.max(0,q)*.45,.55,1); });
    }};
  },
  // the coast from above: the plane comes from the east, crosses Gaza and flies out over the sea. It begins and ends outside the picture.
  coast(){
    const G=new T3.Group(), WI=1280, HE=720, map=mk(WI,HE), x=map.getContext('2d'), P=(lon,lat)=>[(lon-33.31)/2.18*WI,(31.945-lat)/1.05*HE], path=L=>{ x.beginPath(); L.forEach((p,i)=>x[i?'lineTo':'moveTo'](...P(...p))); };
    const coast=[[33,31.1],[33.6,31.12],[33.8,31.14],[34,31.2],[34.22,31.32],[34.36,31.46],[34.49,31.6],[34.56,31.69],[34.65,31.83],[34.74,32],[34.8,32.2]], strip=[[34.22,31.32],[34.36,31.46],[34.49,31.6],[34.56,31.54],[34.37,31.37],[34.37,31.3],[34.27,31.22]];
    const sea=x.createLinearGradient(0,0,WI*.5,HE*.7); sea.addColorStop(0,'#0d3f63'); sea.addColorStop(1,'#2a7f98'); x.fillStyle=sea; x.fillRect(0,0,WI,HE);
    path([...coast,[36,32.2],[36,30.8],[33,30.8]]); x.closePath(); const land=x.createLinearGradient(WI*.35,HE,WI*.8,0); land.addColorStop(0,'#cdb382'); land.addColorStop(.5,'#b3a06c'); land.addColorStop(1,'#7f8a52'); x.fillStyle=land; x.fill();
    x.save(); x.clip(); for(let i=0;i<260;i++){ x.fillStyle=pick(['rgba(96,112,52,.30)','rgba(214,190,140,.28)','rgba(140,120,74,.28)']); x.fillRect(rnd()*WI,rnd()*HE,rr(12,52),rr(8,30)); } x.restore();
    path(coast); x.strokeStyle='#f0e2b6'; x.lineWidth=5; x.stroke();
    path(strip); x.closePath(); x.save(); x.clip(); x.fillStyle='#8d867c'; x.fillRect(0,0,WI,HE); for(let i=0;i<5200;i++){ const [a,b]=P(rr(34.2,34.58),rr(31.2,31.62)); x.fillStyle=pick(['#c9c1b3','#6d675f','#a79e90','#544f49']); x.fillRect(a,b,rr(2,5),rr(2,5)); } x.restore();
    path([strip[2],...strip.slice(3),strip[0]]); x.strokeStyle='#fff'; x.lineWidth=5; x.stroke();
    x.textAlign='center'; x.fillStyle='#fff'; x.strokeStyle='rgba(0,0,0,.65)'; x.lineWidth=9; x.lineJoin='round'; const say_=(s,lon,lat,z)=>{ x.font=`700 ${z}px ${MONO}`; const p=P(lon,lat); x.strokeText(s,...p); x.fillText(s,...p); }; say_('GAZA',34.6,31.33,60);
    const pic=new T3.Mesh(new T3.PlaneGeometry(17,17*HE/WI),new T3.MeshBasicMaterial({map:tex(map,1),color:new T3.Color(.85,.85,.85)})); pic.position.set(0,1.75,-1);
    const shape=B=>{ const c=[1.5,1.55,1.65], k=[.8,.84,.92]; B.box(2,0,0,0,1.3,.13,.12,c); B.box(2,-.72,0,0,.26,.08,.08,k); for(const s of [-1,1]){ B.box(2,.12,s*.3,0,.34,.62,.04,c,0,0,-s*.42); B.box(2,.6,s*.17,0,.2,.32,.04,c,0,0,-s*.42); B.box(2,.4,s*.09,.02,.6,.09,.13,k); } B.box(2,-.36,0,.07,.24,.08,.04,[.1,.13,.17]); };
    const jet=part(shape), dark=part(shape); dark.material=new T3.MeshBasicMaterial({color:0,transparent:true,opacity:.32}); jet.scale.setScalar(1.55); dark.scale.setScalar(1.3);
    const hits=[[-.35,-.5],[-.1,-.12],[.12,.2],[.3,.42],[.42,.72]].map(([a,b],i)=>{ const m=new T3.Mesh(new T3.SphereGeometry(.2,16,8),new T3.MeshBasicMaterial({transparent:true})); m.position.set(a,1.75+b,-.96+i*.004); G.add(m); return m; });
    G.add(pic,dark,jet);
    return {G,t(t){ const u=(t-.1)/3.4, X=lerp(7.4,-7.4,u), Y=1.75-X*.045; jet.visible=dark.visible=u<1; jet.position.set(X,Y,.5); jet.rotation.z=-.045; dark.position.set(X+.25,Y-.32,-.93); dark.rotation.z=-.045;
      hits.forEach((m,i)=>{ const q=t-1.85-i*.12, f=clamp(1-q*.9,0,1); m.visible=q>0; { const z=.6+1.1*Math.min(1,Math.max(0,q)*1.6); m.scale.set(z,z,.02); } m.material.color.setRGB(lerp(.05,3,f),lerp(.05,1.1,f),lerp(.05,.12,f)); m.material.opacity=Math.max(.5,1-Math.max(0,q)*.3); });
    }};
  },
  witch(){ const G=new T3.Group(), a=fig(NAVY,{tie:[.2,.4,.8]}); G.add(wall([.2,.3,.36],[.26,.38,.44]),a.G,part(B=>{ B.box(2,-1.6,.65,.6,1.3,1.3,.5,[.42,.28,.17]); B.box(2,-1.6,1.55,.75,.04,.5,.04,[.08,.08,.08],-.3); B.box(2,1.7,.75,.2,1.7,.1,.9,[.4,.26,.15]); for(const s of [-1,1]) B.box(2,1.7+s*.75,.37,.2,.1,.75,.7,[.33,.2,.12]); B.box(2,1.7,1.1,-.75,.9,1.5,.12,[.25,.3,.42]); B.box(2,1.7,.95,.25,.72,.22,.55,[.92,.9,.84]); B.box(2,1.7,1.07,.25,.72,.03,.55,[.15,.3,.55]); })); a.G.position.set(-1.6,0,-.1); a.G.rotation.y=.7; const h=part(B=>{ B.cyl(2,0,0,0,.75,.75,.05,[.28,.12,.38],10); B.cyl(2,0,.05,0,.42,.03,1,[.28,.12,.38],10); B.cyl(2,0,.08,0,.44,.42,.12,[.9,.7,.2],10); }); G.add(h); return {G,t(t){ a.talk(t); a.R.rotation.set(-1.5-.12*Math.sin(t*9),0,.1); const u=clamp((t-1)/.8,0,1), s=clamp((t-2.3)/.9,0,1); h.position.set(1.7+s*1.6,lerp(5.5,1.12,u*u)-s*s*3,.25+s*.5); h.rotation.z=.15*Math.sin(t*6)*(u<1)-s*1.7; }}; },
  dinner(){ const G=new T3.Group(), a=fig(OLV,{hair:[.2,.16,.12]}); a.G.position.set(0,.1,-.5); const st=part(B=>{ B.cyl(2,0,0,0,.52,.46,.05,[.93,.93,.9],14); B.ball(2,-.04,.09,0,.3,[.45,.16,.1],.32); B.box(2,.02,.17,0,.36,.02,.04,[.2,.07,.05],.5); B.box(2,.02,.17,.1,.3,.02,.04,[.2,.07,.05],.5); }), sal=part(B=>{ B.cyl(2,0,0,0,.42,.36,.05,[.93,.93,.9],14); for(let i=0;i<9;i++) B.ball(2,Math.cos(i*2.4)*.2,.1+(i%3)*.05,Math.sin(i*2.4)*.2,.13,[[.3,.6,.2],[.4,.7,.25],[.85,.25,.15]][i%3],.7); }), dz=part(B=>{ const y=[.85,.62,.1]; B.box(2,0,.9,0,2.2,.9,1.2,y); B.box(2,-.3,1.6,0,.9,.8,1,y); B.box(2,-.3,1.65,.52,.7,.5,.04,[.1,.14,.18]); B.box(2,1.6,.7,0,.18,1.5,1.9,[.55,.55,.52]); B.box(2,1.2,.6,0,.8,.16,.16,[.3,.3,.3]); B.box(2,0,.3,.6,2.3,.5,.3,[.1,.1,.1]); }); G.add(wall([.42,.36,.3]),a.G,st,sal,dz,part(B=>{ B.box(2,1.9,2.6,-2.5,2.9,2,.06,[.6,.72,.85]); B.box(2,1.9,1.55,-2.4,3.1,.12,.2,[.9,.88,.84]); B.box(2,1.9,2.6,-2.42,.07,2,.08,[.9,.88,.84]); B.box(2,0,.95,.7,3.4,.1,1.3,[.45,.3,.18]); for(const s of [-1,1]) B.box(2,s*1.5,.45,.7,.12,.95,1.1,[.38,.25,.15]); })); dz.scale.setScalar(.42); return {G,t(t){ const u=ss(1.6,2.6,t), v=ss(2.8,3.6,t); st.position.set(lerp(0,-1.25,u),1.02,.8); sal.position.set(lerp(2.6,.05,v),1.02,.8); a.L.rotation.x=-1.25-.3*u; a.R.rotation.x=-1.2; a.head.rotation.x=.3-.25*v; a.head.rotation.y=u<1?Math.sin(t*9)*.35*ss(.6,1,t):0; dz.position.set(lerp(.7,3.1,(t*.13)%1),1.72,-2.32); }}; },
  tour(){ const G=new T3.Group(), a=fig(OLV,{helmet:[.25,.29,.18],shades:1}), A=[]; a.G.position.set(-2.5,0,0); a.G.rotation.y=.7; G.add(part(B=>{ B.box(2,0,2.4,-3.4,14,5.4,.1,[.55,.62,.7]); for(let i=0;i<18;i++) B.box(2,-6+i*.7,.5+(i*7%5)*.25,-3,.9,1+(i*5%4)*.45,.7,[.45,.42,.38],0,i,i*.3); B.box(2,0,-.05,1,14,.1,11,[.46,.4,.32]); B.cyl(2,-.6,0,.3,.85,.85,.03,[.03,.03,.03],14); for(let i=0;i<9;i++) B.box(2,-.6+Math.cos(i*.7)*1,.12,.3+Math.sin(i*.7)*1,.5,.28,.34,[.55,.5,.42],0,i); }),a.G); const cu=part(B=>{ for(let i=0;i<14;i++) B.box(2,-3+i*.46,1.7,-.02*(i%2),.44,3.4,.06+.06*(i%2),i%2?[.55,.1,.1]:[.66,.14,.13]); B.box(2,0,3.45,0,6.6,.08,.1,[.8,.7,.4]); }); cu.position.set(2.4,0,-2.2); G.add(cu); for(let i=0;i<4;i++){ const f=fig([.12,.35,.75],{hair:[[.14,.1,.08],[.6,.42,.2],[.7,.7,.7],[.3,.18,.1]][i],helmet:i%2?[.12,.35,.75]:0}); f.R.add(part(B=>{ B.box(2,0,-.85,.12,.3,.26,.42,[.06,.06,.07]); B.cyl(2,0,-.98,.36,.1,.1,.12,[.2,.3,.4],8,1); })); f.G.position.set(.9+i*.75,0,.9-(i%2)*.7); f.G.rotation.y=-1.35; G.add(f.G); A.push(f); } return {G,t(t){ a.talk(t); a.R.rotation.set(-1,0,.5+.12*Math.sin(t*4)); const k=ss(2.6,2.9,t)*(1-ss(4,4.3,t)); a.L.rotation.set(-2.4*k,0,-.6*k); A.forEach((f,i)=>{ const look=i===1?k:0; f.G.rotation.y=lerp(-1.35,-2.9,look); f.R.rotation.set(-1.35,0,0); f.head.rotation.x=.25*(1-look); }); cu.scale.x=1+.02*Math.sin(t*2); }}; },
  map(){ const G=new T3.Group(), a=fig(OLV,{hair:[.2,.18,.15]}); a.G.position.set(-2.4,0,.4); a.G.rotation.y=.8; const y=part(B=>B.box(2,0,0,0,.09,2.3,.06,[2,1.5,.1])), z=part(B=>B.box(2,0,0,0,1,2.3,.02,[.85,.65,.1])); G.add(wall([.18,.2,.18]),a.G,y,z,part(B=>{ B.box(2,.9,2.3,-1,4.4,2.7,.08,[.82,.77,.66]); for(let i=0;i<22;i++) B.box(2,-.95+(i*1.31)%3.8,1.25+(i*.77)%2.1,-.94,.26,.2,.03,[.5,.46,.4]); })); a.R.add(part(B=>B.box(2,0,-1.3,0,.04,1.1,.04,[.8,.7,.5]))); return {G,t(t){ a.talk(t); a.R.rotation.set(-1.7+.12*Math.sin(t*3),.2,.4); const u=ss(.6,3.6,t), x=lerp(-1.25,2.7,u); y.position.set(x,2.3,-.9); z.scale.x=x+1.3; z.position.set((x-1.3)/2,2.3,-.92); }}; },
  // BeeBee's life in France
  eric(){ const G=new T3.Group(), e=donkey({shades:1}), H=[]; G.add(field(),e.G,part(B=>{ for(let i=0;i<16;i++){ const a=i/16*6.283; B.box(2,Math.cos(a)*.6,Math.sin(a)*.6,0,.26,.13,.08,[2.4,2.3,2],0,0,a+1.57); } B.box(2,0,-1.5,0,.07,1.8,.07,[.1,.1,.1]); B.box(2,0,0,.03,.3,.56,.05,[.05,.05,.08]); },-2.6,2.3,1.3)); e.G.position.set(.7,0,0); e.G.rotation.y=-.5; for(let i=0;i<11;i++){ const m=part(B=>{ const c=[1.5,.12,.2]; B.box(2,0,0,0,.2,.2,.07,c,0,0,.785); B.box(2,-.075,.075,0,.2,.2,.07,c,0,0,.785); B.box(2,.075,.075,0,.2,.2,.07,c,0,0,.785); }); G.add(m); H.push(m); } return {G,t(t){ e.look(-.25+.3*Math.sin(t*1.6),.12*Math.sin(t*3.2)); e.G.position.y=Math.abs(Math.sin(t*4))*.05; H.forEach((m,i)=>{ const q=(t*.42+i*.091)%1; m.position.set(-3+(i*2.7)%6.2+Math.sin(t*2+i)*.15,.9+q*3.6,1.4); m.scale.setScalar(Math.sin(q*3.14)*1.2+.001); }); }}; },
  field(){ const G=new T3.Group(), e=donkey(); G.add(field(),e.G); e.G.rotation.y=.75; return {G,e,t(t){ const u=ss(2.2,3.2,t); e.look(-.7*u,lerp(.85+.06*Math.sin(t*9),0,u)); }}; },
  // the last look: all of them together in France, BeeBee in the middle
  herd(){ const G=new T3.Group(), e=donkey({collar:1}), A=HERD.slice(0,4).map((f,i)=>{ const d=donkey(coatOf(f)); d.G.scale.setScalar(.8); d.G.position.set([-2.9,2.5,-1.7,4.1][i],0,[-1,-.9,-2.7,-2.6][i]); d.G.rotation.y=[.9,-.5,.3,-.9][i]; G.add(d.G); return d; }); G.add(field(),e.G); e.G.rotation.y=.75; return {G,e,t(t){ const u=ss(2.2,3.2,t); e.look(-.7*u,lerp(.85+.06*Math.sin(t*9),0,u)); A.forEach((d,i)=>d.look(.2*Math.sin(t*.7+i*2),i%2?.8+.06*Math.sin(t*8+i):.3*Math.sin(t*.9+i)**2)); }}; },
  // BeeBee stands on the open ramp and looks back while the plane flies into the sunset
  sunset(){ const G=new T3.Group(), P=new T3.Group(), e=donkey({collar:1}), grey=[.34,.36,.37], dark=[.13,.14,.15], S=[[.09,.06,.16],[.2,.08,.2],[.45,.13,.17],[.85,.27,.12],[1.25,.5,.14]];
    G.add(part(B=>{ S.forEach((c,i)=>{ for(let k=0;k<5;k++){ const n=S[Math.min(4,i+1)], u=k/5; B.box(2,0,17-i*4-k*.8,-46,90,.82,.1,c.map((v,q)=>lerp(v,n[q],u))); } }); B.box(2,0,-5.1,-46.02,90,5.6,.1,S[4]); B.ball(2,0,-6.4,-45,4.6,[4,1.9,.5]); B.box(2,0,-7.4,-24,120,.1,46,[.05,.05,.1]); for(let i=0;i<46;i++){ const z=-44+i*.85; B.box(2,Math.sin(i*7.3)*(1+i*.05),-7.3,z,2.6+Math.sin(i*3.1)*1.7,.04,.2,[2.2,.85,.2]); } for(let i=0;i<7;i++) B.box(2,-17+i*5.7,2.6+Math.sin(i*2.7)*1.6,-42,6+i%3*2,.22,.1,[1.5,.55,.3]); }));
    P.add(part(B=>{ for(let i=0;i<12;i++){ const a=i/12*6.2832; B.box(2,Math.cos(a)*2.1,2.1+Math.sin(a)*2.1,-6,1.16,.1,11,grey,0,0,a+1.5708); } B.box(2,0,2.1,-11,3.6,3.6,.1,[.03,.03,.04]); B.box(2,0,.62,-5.6,2.9,.1,10.6,dark); B.box(2,0,.42,.6,2.5,.1,2.6,dark,.16); B.box(2,0,4.2,-6.4,25,.24,3,grey); B.box(2,0,6,-1.8,.24,4.4,2.6,grey,-.2); B.box(2,0,8,-1.4,8.4,.18,1.9,grey); for(const s of [-1,1]) for(const x of [4.6,8.2]){ B.cyl(2,s*x,3.7,-8.6,.46,.4,3,dark,10,3); } for(const y of [-1.15,1.15]) B.box(2,y,3.7,-.8,.09,.09,.5,[3,2.4,1.4]); }),e.G); e.G.position.set(0,.68,-.3); e.G.scale.setScalar(.92); G.add(P);
    return {G,e,cam(){ sCam.position.set(0,2.6,9.4); sCam.lookAt(0,2.3,0); },t(t){ const u=Math.max(0,t-3), k=u*u; e.G.rotation.y=.35*(1-ss(0,2,t)); e.look(-.25*Math.sin(t*.8),.12*Math.sin(t*1.7)); P.position.set(Math.sin(t*.5)*.12,Math.sin(t*1.3)*.08+k*.02,-k*.36); P.rotation.z=.03*Math.sin(t*.7); }}; },
  film(){ const G=new T3.Group(), e=donkey(), A=[]; G.add(part(B=>{ B.box(2,0,2.4,-3,14,6,.1,[.1,.03,.04]); B.box(2,0,2.75,-2.8,5,2.8,.08,[1.1,1.25,1.5]); B.box(2,0,1.75,-2.74,5,.8,.06,[.35,.75,.25]); for(const s of [-1,1]) for(let i=0;i<5;i++) B.cyl(2,s*(2.9+i*.45),0,-2.4+(i%2)*.18,.27,.24,5.4,[.5,.06,.08],6); B.box(2,0,-.05,1,14,.1,9,[.12,.05,.06]); }),e.G); e.G.scale.setScalar(.62); e.G.position.set(0,1.55,-2.3); e.G.rotation.y=.75; for(let i=0;i<14;i++){ const f=fig([.12+.05*(i%4),.12,.2-.02*(i%5)],{hair:[[.14,.1,.08],[.5,.36,.2],[.7,.7,.7]][i%3]}); f.G.rotation.y=Math.PI; f.G.scale.setScalar(.62); f.G.position.set(-3.3+(i%7)*1.1+(i>6?.5:0),0,i>6?2.7:1.4); G.add(f.G); A.push(f); } return {G,t(t){ e.look(-.5*ss(.4,1.4,t),0); A.forEach((f,i)=>{ const u=ss(1.2+i*.07,1.6+i*.07,t), q=.3*Math.abs(Math.sin(t*10+i)); f.G.position.y=-.75+.75*u; f.L.rotation.set(-2.2*u,0,.35*u-q); f.R.rotation.set(-2.2*u,0,-.35*u+q); }); }}; },
};
function donkey(o={}){ const G=new T3.Group(), hd=new T3.Group(), c=o.coat||[.47,.42,.38], red=o.saddle||[.6,.13,.1],d=[.3,.26,.24],w=[.85,.82,.77], lid=part(B=>{ for(const s of [-1,1]) B.box(2,s*.14,.74,1.05,.15,.17,.05,c); }); hd.position.set(0,1.5,.8);
  G.add(part(B=>{ B.box(2,0,1.35,0,.8,.85,1.8,c); B.box(2,0,1.8,-.05,.86,.1,.95,red); for(const s of [-1,1]){ B.box(2,s*.44,1.55,-.05,.05,.5,.95,red); for(const z of [-.68,.65]){ B.box(2,s*.26,.5,z,.21,1,.23,c); B.box(2,s*.26,.08,z,.24,.17,.28,d); } } B.box(2,0,1.35,-1,.1,.8,.1,d); }),hd); hd.add(part(B=>{ if(o.collar) B.box(2,0,.1,.1,.5,.17,.66,[1.6,1.1,.16],.5); B.box(2,0,.2,.14,.4,.8,.55,c,.5); B.box(2,0,.3,-.12,.1,.8,.16,d,.5); B.box(2,0,.6,.6,.5,.6,.86,c); B.box(2,0,.42,1.14,.44,.4,.34,w); B.box(2,0,.95,.5,.16,.14,.5,d); for(const s of [-1,1]){ B.box(2,s*.1,.5,1.32,.06,.08,.03,d); B.box(2,s*.22,1.22,.32,.17,.8,.12,c,-.12,0,-s*.24); B.box(2,s*.22,1.22,.39,.09,.62,.03,[.75,.55,.5],-.12,0,-s*.24); B.box(2,s*.14,.74,1.035,.11,.13,.03,[.03,.03,.03]); B.box(2,s*.14+.025,.77,1.055,.035,.035,.02,[1.6,1.6,1.6]); } if(o.shades){ B.box(2,0,.79,1.06,.56,.05,.06,[.02,.02,.02]); for(const s of [-1,1]){ B.box(2,s*.15,.71,1.07,.22,.19,.06,[.02,.02,.03]); B.box(2,s*.27,.79,.8,.03,.05,.5,[.02,.02,.02]); } } }),lid); G.scale.setScalar(1.15); return {G,hd,look(y,x){ hd.rotation.set(x,y,0); lid.visible=performance.now()%3400<130; }}; }
const field=()=>part(B=>{ B.box(2,0,3,-7,30,12,.1,[.5,.72,.95]); B.ball(2,3.4,4.6,-6.6,.6,[2.2,2,1.1]); for(const [x,r] of [[-5,3.4],[0,3],[5,3.8]]) B.ball(2,x,-1,-5.6,r,[.3,.52,.25],.75); B.box(2,0,-.05,0,30,.1,15,[.36,.62,.25]); for(const x of [-4.4,-3.2,3.6]){ B.cyl(2,x,0,-2.8,.13,.1,1.3,[.36,.25,.16],6); B.ball(2,x,2,-2.8,.85,[.2,.46,.2]); } for(let i=0;i<34;i++) B.box(2,-5+(i*1.93)%10,.1,-2+(i*.83)%4.6,.09,.16,.09,[[1,.9,.2],[.95,.95,.95],[.95,.4,.5]][i%3]); for(let i=0;i<9;i++) B.box(2,-6+i*1.5,.5,-1.9,.12,1,.12,[.6,.48,.33]); for(const y of [.45,.85]) B.box(2,0,y,-1.9,13,.09,.07,[.66,.53,.37]); });
// ---------- postcards from France, and the last look ----------
function postcard(){ if(state!=='play') return; const p=POST[postN++%POST.length]; if(ericF){ ericF+=.4; cool(2*pull()); } playSet(1,{id:'in-france',n:`${flownLast}, in France`}); say(`${flownLast} writes: "${p[0]}"${ericF?` Outrage −${Math.round(2*pull())}%.`:''}`,p[1],7); }
let last=0, lastS=null; const bigRT=new T3.WebGLRenderTarget(1280,720,{type:T3.HalfFloatType,samples:4});
function lastLook(){ last=performance.now(); card(null); document.body.classList.add('done'); $('black').style.transition='opacity 1s'; $('black').style.opacity=0; if(show){ ST.remove(show.s.G); show=null; } const id='herd'; lastS=setPool[id]||(setPool[id]=SETS[id]()); }
function drawLast(){ const t=(performance.now()-last)/1000; if(t>(state==='last'?14:16)){ advance(); return; } ST.add(lastS.G); lastS.t(t); if(lastS.cam) lastS.cam(t); else { sCam.position.set(0,2.2,lerp(9,6.3,ss(0,9,t))); sCam.lookAt(.3,1.6,0); } R3.setRenderTarget(bigRT); R3.clear(); R3.render(ST,sCam); ST.remove(lastS.G); const u=TVM.uniforms, w=Math.max(W,H*16/9), h=w*9/16; u.t.value=bigRT.texture; u.n.value=0; u.lv.value=0; fsq.material=TVM; R3.setRenderTarget(null); R3.setViewport((W-w)/2,(H-h)/2,w,h); R3.render(fsS,fsC); R3.setViewport(0,0,W,H); u.t.value=tvRT.texture; }
const SETFOR=[['debate',['Hire influencers to debate']],['flock',['Change the headline']],['eric',['Make BeeBee','Post as BeeBee','make-eric','post-as-eric','beebee-tv']],['film',['Release the BeeBee','release-the-eric']],['field',['in-france']],['bots',['Buy search ads','Feed the chatbots','Deplatform','Win the song','Sell the target','The computer chose']],['selfie',['Pay influencers','Show the beach','Airdrop aid','Adopt BeeBee','adopt-eric','Airlift the','Pre-sell the beach']],['bags',['Return the bodies']],['stamp',['Investigate','Publish a report','Hold a document','Appoint a panel','Rename the famine','Count the calories','Ban ','Defund','Sanction','Shred','Gas field','War bonds','We will look into']],['dance',['Dancing']],['yoga',['scottish-yoga']],['expo',['Weapons trade','Weapons as a gift']],['dinner',['Syndicate the bulldozer']],['tour',['Invite journalists']],['hall',['A new coalition','Order a veto','Speak in Washington','Accept the ceasefire','Board of Peace','Summon']],['globe',['On the way back']],['coast',['Attack another country']],['witch',['Call Francesca']],['phone',['release-an-old']],['podium',['Loudspeakers','Drop flyers']]];
const TURN=2400; // several actions at once: their scenes take turns on the screen, each a little shorter
let show=null; const tvQ=[], setPool={};  const TVW=480, TVH=270, mkTV=()=>new T3.WebGLRenderTarget(TVW,TVH,{type:T3.HalfFloatType,samples:4}), tvRT=mkTV(), liveRT=mkTV(), tvCam=new T3.PerspectiveCamera(46,16/9,.5,400);
function playSet(ci,c){ if(sim) return; if(show&&performance.now()-show.t0<TURN){ tvQ.push([ci,c]); if(tvQ.length>4) tvQ.shift(); return; } const id=(SETFOR.find(([,L])=>L.some(n=>(c.id||slug(c.n)).startsWith(slug(n))))||[['podium','podium','money','phone','map'][ci]])[0]; const s=setPool[id]||(setPool[id]=SETS[id]()); if(show) ST.remove(show.s.G); ST.add(s.G); show={s,t0:performance.now(),n:c.n}; }
const TVM=new T3.ShaderMaterial({depthTest:false,uniforms:{t:{value:tvRT.texture},n:{value:0},tm:{value:0},lv:{value:0}},vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',fragmentShader:`varying vec2 vUv; uniform sampler2D t; uniform float n,tm,lv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec3 c=texture2D(t,vUv).rgb; c*=mix(1.,.62,lv); c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); c=pow(c,vec3(1./2.2)); c=mix(c,vec3(h(floor(vUv*vec2(160.,90.))+floor(tm*24.))*.55),n); c*=.93+.07*sin(vUv.y*540.); vec2 v=vUv-.5; gl_FragColor=vec4(c*(1.-dot(v,v)*.7),1.); }`});
let tvAt=[0,0], tvN=0, tvK='', tvBox=null;
// One television. A live report and the scene of a statement never share a picture: when both run there are two screens, the news above, the statement below it. The author could not see anything on two half ones.
function tvRender(){
  if(last&&(state==='end'||state==='last')){ $('tv').style.display='none'; tvK=''; drawLast(); return; }
  const e=$('tv'), now=performance.now();
  if(show&&tvQ.length&&now-show.t0>TURN&&state==='play') playSet(...tvQ.shift());
  if(show&&(now-show.t0>5200||state!=='play'&&state!=='clear')){ ST.remove(show.s.G); show=null; }
  const lost=tvLost&&now-tvLost.t<4600, air=filmed()&&state==='play', bee=!lost&&!air&&(beeOn()||!show&&state==='play'), on=(show||lost||air||bee)&&$('card').style.display!=='flex', news=lost||air||bee;
  const k=!on?'':(show?'s'+show.n:'')+(lost?'x'+tvLost.n:bee?'b'+(beeOn()?fol():''):!air?'':onAir()?'l'+live.b.n+live.p.name:'c'+coverage.cause);
  if(k!==tvK){
    tvK=k; e.style.display=on?'block':'none'; e.className='hud '+(lost?'lost':air?'live':bee?'bee':'')+(show&&news?' split':'');
    $('chL').hidden=!news; $('chS').hidden=!show;
    if(on&&news) $('tvl').innerHTML=lost?`<b>Signal lost.</b> ${esc(tvLost.n)}, ${esc(tvLost.a)}`:bee?`<b>BeeBee TV</b>${beeOn()?` ${fol()} followers`:''}`:!onAir()?`<b>Live</b> ${esc(coverage.cause==='Live TV'?'Journalist':coverage.cause)}`:`<b>Live${live.b.hosp?' · Hospital':''}</b> ${esc(live.p.name)}, ${esc(live.p.ageStr)}`;
    if(on&&show) $('tvl2').innerHTML=`<b>${esc(show.n)}</b>`;
  }
  if(!on){ tvBox=null; return; }
  tvFit(e,show&&news); tvBox=e.getBoundingClientRect(); TVM.uniforms.tm.value=now/1000%100;
  if(show){ const t=(now-show.t0)/1000; show.s.t(t); const z=ss(0,1.2,t); sCam.position.set(Math.sin(t*.35)*.7,2.5,lerp(9.4,7.9,z)); sCam.lookAt(0,1.75,0); R3.setRenderTarget(tvRT); R3.clear(); R3.render(ST,sCam); tvBlit('tvs2',tvRT,0,0); }
  if(!news) return;
  if(!lost&&tvN++%(bee&&!beeOn()?4:3)===0){
    if(bee) beeCam(); else if(!onAir()){ const x=lastHit?lastHit.x:tvAt[0], z=lastHit?lastHit.z:tvAt[1], a=T*.09; tvAt=[x,z]; tvCam.position.set(x+17*Math.sin(a),21,z+17*Math.cos(a)); tvCam.lookAt(x,2,z); }
    else{ const b=live.b, tx=lastHit?lastHit.x:0, tz=lastHit?lastHit.z:0, dx=tx-b.x,dz=tz-b.z,l=Math.hypot(dx,dz)||1; live.dir=Math.atan2(l<6?-Math.sign(b.x||1):dx,l<6?-Math.sign(b.z||1):dz); const ax=l<6?-Math.sign(b.x||1):dx/l, az=l<6?-Math.sign(b.z||1):dz/l; tvCam.position.set(b.x-ax*4.6+az*1.6+Math.sin(T*1.7)*.12,b.h+4.4+Math.sin(T*2.3)*.1,b.z-az*4.6-ax*1.6); tvCam.lookAt(b.x+ax*13+Math.sin(T*.4)*3,b.h*.72,b.z+az*13); }
    const au=R3.shadowMap.autoUpdate; R3.shadowMap.autoUpdate=false; tvCam.layers.set(0); R3.setRenderTarget(liveRT); if(bee) R3.setClearColor(beeSky.copy(BEESKY[0]).lerp(BEESKY[1],dayLight),1); R3.clear(); R3.render(scene,tvCam); if(bee) R3.setClearColor(0,0); /* he looks up at a sky, the others look down */ R3.shadowMap.autoUpdate=au;
  }
  tvBlit('tvs',liveRT,lost?1:0,bee?0:1);
}
// Two screens under each other, each as big as one. The offers move down below them. Above an open drawer there is no room for that: there they stand side by side, still full size
function tvFit(e,two){ const o=$('offer'), C=document.body.style; if(!two){ if(e._two){ e._two=false; e.style.width=o.style.top=''; e.classList.remove('row'); } return; } e._two=true; e.style.width=''; e.classList.remove('row');
  const t=e.offsetTop, full=e.offsetWidth, wide=innerWidth>760, off=o.offsetHeight, low=(open_>=0?$('tray').getBoundingClientRect().top:wide?$('moves').getBoundingClientRect().top-(off?off+14:0):off?o.getBoundingClientRect().top:innerHeight*.6)-8, pic=()=>$('tvs').offsetHeight;
  if(open_>=0&&wide&&e.offsetHeight>low-t&&innerWidth-24-2*full>$('meters').getBoundingClientRect().right+8){ e.classList.add('row'); e.style.width=2*full+'px'; const w=clamp((low-t-(e.offsetHeight-pic()))*16/9,130,full); e.style.width=2*w+'px'; C.setProperty('--tvw',w+'px'); }
  else e.style.width=clamp(((low-t-(e.offsetHeight-2*pic()))/2)*16/9,Math.min(full,130),full)+'px';
  if(wide) o.style.top=t+e.offsetHeight+12+'px'; }
function tvBlit(id,rt,noise,lv){ const r=$(id).getBoundingClientRect(), y=H-r.bottom; TVM.uniforms.t.value=rt.texture; TVM.uniforms.n.value=noise; TVM.uniforms.lv.value=lv; fsq.material=TVM; R3.setRenderTarget(null); R3.setViewport(r.left,y,r.width,r.height); R3.setScissor(r.left,y,r.width,r.height); R3.setScissorTest(true); R3.render(fsS,fsC); R3.setScissorTest(false); R3.setViewport(0,0,W,H); }

function tvHole(){ if(!tvK) return; const r=$('tv').getBoundingClientRect(); g.setTransform(DPR,0,0,DPR,0,0); g.clearRect(r.left,r.top,r.width,r.height); }
// ---------- free offers: one at a time, and they wait until you want them ----------
const LEFT=WEAP.findIndex(w=>w.hide), OFFERS=[
  {id:'left',n:'Drop excess bombs on the way back from Iran',d:'Free. Five bombs fall at random.',get warn(){ return beeKnown?`${donkeyName()} is out there.`:''; }}];
let offer=null, offerN=0, offerT=30;
function updateOffer(){ if(!offer&&!phone_&&T>offerT&&isOpen('offers')){ offer=OFFERS[offerN++%OFFERS.length]; sfx.ok(); } }
function takeOffer(){ if(state!=='play') return false; if(!offer){ nope('No offer now','The next one comes by itself.'); return false; } if(offer.id==='left'){
    const old=wi; ammo[LEFT]=1; wi=LEFT;
    try{ return fire(V(0,0,0)); }
    finally{ wi=old; ammo[LEFT]=0; }
   }
   return false; }
function noTrace(n){ if(n&&!sim) later(.5,()=>kapoof(n)); }
function leftSay(){ offer=null; offerT=T+100; playSet(3,{n:'On the way back from Iran'}); say('It would be a shame to waste them.','The Israeli newspaper Maariv reported this in July 2025: pilots coming back from Iran offered their leftover bombs for Gaza.',7); }
let ofK=''; function uiOffer(){ if(sim) return; const on=offer&&state==='play'&&open_<0, ask=open_<0&&!phone_&&bullAsks(), sat=open_<0&&satireAsks(), foot=!ask&&open_<0&&canLook(), heal=open_<0&&!phone_&&canTreat(), w=on&&offer.warn||'', k=(on?offer.id+offer.d+w:'')+(ask?'|ask':foot?'|foot':'')+photoTakes()+(sat?'|sat':'')+(heal?'|heal':''); if(k===ofK) return; ofK=k; const e=$('offer'); e.style.display=on||ask||sat||foot||heal?'block':'none'; e.innerHTML=(heal?HEAL():'')+(ask?ASK():foot?FOOTAGE():'')+(sat?ASK_SATIRE():'')+(on?`<button class="free"><kbd>B</kbd>${offer.n}<small>${offer.d}</small>${w?`<small class="warn">${w}</small>`:''}</button>`:''); if(ask||foot) e.querySelector(ask?'.ask':'.foot').onclick=lookAt; if(heal) e.querySelector('.heal').onclick=treatDriver; if(sat) e.querySelector('.sat:not(.foot)').onclick=satire; if(on) e.lastChild.onclick=takeOffer; }

// ---------- the trailer: in the page while About is open, gone (and silent) when it closes ----------
// A plain YouTube embed. It needs a web address: from a double-clicked file YouTube shows "error 153". The Guardian blocks the full film on other pages: that one is a link.
const TRAILER='https://www.youtube.com/embed/YIBRLEEaueo?rel=0'; function trailer(on){ const f=$('trailer'); if(on) f.src=TRAILER; else f.removeAttribute('src'); }

// ---------- developer mode ----------
function devToggle(){ const d=$('dev'); if(d.style.display==='block'){ d.style.display='none'; return; } d.style.display='block'; d.innerHTML=`<b>Developer mode</b><p>Go to any area. Results are not saved after this.</p><div>${ZONES.map((z,i)=>`<button data-a="${i}">${i+1}. ${z.name}</button>`).join('')}</div><div><button data-x="m">+$10M</button><button data-x="h">Support 60%</button><button data-x="o">Outrage 0%</button><button data-x="l">All lives</button><button data-x="u">Unlock everything</button><button data-x="c">Flatten this area</button><button data-x="e">See the ending</button></div>`;
  for(const b of d.querySelectorAll('button')) b.onclick=()=>{ devUsed=true; const a=b.dataset.a,x=b.dataset.x; if(a!==undefined){ devToggle(); goArea(+a); } if(x==='m') money+=10; if(x==='o') outrage=0; if(x==='h') home=60; if(x==='l') vetoes=LIVES; if(x==='u'){ unlocked=true; openAll(true); liveReset(); uiWeap(); uiTray(); } if(x==='c'&&state==='play') for(const q of builds) { if(q.state==='up') collapse(q,q.x+rr(-4,4),q.z+rr(-4,4)); quota.n=Math.max(quota.n,quota.of); } if(x==='e'){ devToggle(); clearAir(); state='end'; over=performance.now(); document.body.classList.add('done'); card(null); } }; }
function goArea(i){ if(state==='intro'||state==='halt'||state==='end'||state==='last'){ document.body.classList.remove('done'); $('black').style.opacity=0; startGame(); } moved=[]; clearAir(); buildZone(i); lineReset(); if(!sim&&i){ for(let k=0;k<i*22;k++) moved.push({p:Object.assign(person(rnd),{runs:1})}); arrive(0,new Map()); } state='play'; ammo=WEAP.map(w=>w.max); voteT=Math.max(voteT,50); outrage=Math.min(outrage,30); card(null); uiWeap(); $('black').style.opacity=0; devUsed=true; say(`${zone.name}.`,`${alive()} people live here.`,6); }

// ---------- best results ----------
const bestKey=()=>'naza-best2-'+mode.id; function bestGet(){ try{ return JSON.parse(localStorage.getItem(bestKey())||'{}'); }catch(e){ return {}; } }
function bestSave(r){ const b=bestGet(), nw={}; if(devUsed) return {b,nw}; for(const [k,lo] of [['days',1],['spent',1],['made',0],['peak',1]]) if(b[k]===undefined||(lo?r[k]<b[k]:r[k]>b[k])){ b[k]=r[k]; nw[k]=1; } try{ localStorage.setItem(bestKey(),JSON.stringify(b)); }catch(e){} return {b,nw}; }

// ---------- the last product ----------
function drawTears(t){ const SER='Georgia,"Times New Roman",serif', S=(s,x,y,z,c,w='')=>{ g.font=`${w} ${z}px ${SER}`; g.fillStyle=c; g.textAlign='center'; g.fillText(s,x,y); }, a=clamp(t/900,0,1); g.fillStyle='#070809'; g.fillRect(0,0,W,H); g.globalAlpha=a; const cx=W/2, h=Math.min(H*.46,430), w=h*.5, y0=H*.13;
  const sp=g.createRadialGradient(cx,y0+h*.5,10,cx,y0+h*.5,h*1.15); sp.addColorStop(0,'rgba(150,190,215,.34)'); sp.addColorStop(1,'rgba(20,30,40,0)'); g.fillStyle=sp; g.fillRect(0,0,W,H); g.fillStyle='#15181b'; g.beginPath(); g.ellipse(cx,y0+h*1.01,w*1.15,h*.06,0,0,7); g.fill(); g.fillStyle='#22272b'; g.beginPath(); g.ellipse(cx,y0+h*.995,w*1.05,h*.05,0,0,7); g.fill();
  const bx=cx-w/2, by=y0+h*.26, bh=h*.74, r=w*.13, P=()=>{ g.beginPath(); g.roundRect(bx,by,w,bh,r); }; P(); const gl=g.createLinearGradient(bx,0,bx+w,0); gl.addColorStop(0,'rgba(190,225,240,.5)'); gl.addColorStop(.12,'rgba(120,165,190,.2)'); gl.addColorStop(.5,'rgba(190,225,240,.1)'); gl.addColorStop(.88,'rgba(120,165,190,.24)'); gl.addColorStop(1,'rgba(220,240,250,.55)'); g.fillStyle=gl; g.fill(); g.save(); P(); g.clip(); const lv=by+bh*lerp(.98,.2,ss(300,3600,t)), wa=g.createLinearGradient(0,lv,0,by+bh); wa.addColorStop(0,'rgba(170,215,235,.55)'); wa.addColorStop(1,'rgba(70,125,160,.65)'); g.fillStyle=wa; g.beginPath(); g.moveTo(bx,lv); for(let i=0;i<=20;i++) g.lineTo(bx+w*i/20,lv+Math.sin(i*.7+t/500)*2.2); g.lineTo(bx+w,by+bh); g.lineTo(bx,by+bh); g.fill(); g.fillStyle='rgba(255,255,255,.22)'; g.fillRect(bx+w*.07,by,w*.045,bh); g.restore(); g.strokeStyle='rgba(225,242,250,.75)'; g.lineWidth=1.5; P(); g.stroke();
  const go=g.createLinearGradient(cx-w*.17,0,cx+w*.17,0); go.addColorStop(0,'#7c5a1c'); go.addColorStop(.35,'#f3d98c'); go.addColorStop(1,'#8a6521'); g.fillStyle='rgba(200,225,235,.4)'; g.fillRect(cx-w*.1,y0+h*.19,w*.2,h*.075); g.fillStyle=go; g.fillRect(cx-w*.17,y0,w*.34,h*.2);
  if(t<4200){ const d=(t%1050)/1050; g.fillStyle='rgba(190,228,245,.95)'; const dy=lerp(y0-46,y0-4,d*d); g.beginPath(); g.arc(cx,dy,4.5,0,7); g.moveTo(cx-4,dy-2); g.lineTo(cx,dy-13); g.lineTo(cx+4,dy-2); g.fill(); }
  const lw=w*.78, ly=by+bh*.3, lh=bh*.44; g.fillStyle='#f4efe4'; g.fillRect(cx-lw/2,ly,lw,lh); g.strokeStyle='#b28b3a'; g.lineWidth=1; g.strokeRect(cx-lw/2+5,ly+5,lw-10,lh-10); S('NAZA',cx,ly+lh*.36,lh*.21,'#16130e','700'); S('TEARS',cx,ly+lh*.58,lh*.21,'#16130e','700'); S('eau de faim',cx,ly+lh*.75,lh*.1,'#6b5320','italic'); S('30 ml',cx,ly+lh*.89,lh*.075,'#6b5320');
  const T1=(s,y,z,c,at,w2)=>{ g.globalAlpha=clamp((t-at)/800,0,1); S(s,cx,y,z,c,w2); }; const b=y0+h*1.13, z=clamp(W*.022,16,30); T1('We cry from the intensity of hunger.',b+z,z,'#f4efe4',1500,'italic'); T1('Ethically harvested, through war crimes.',b+z*2.4,z*.68,'#d9bf7d',3000); T1('Source: children who starved to death.',b+z*3.6,z*.68,'#d9bf7d',4300); T1('This product is invented. The hunger is not: Gaza\'s Health Ministry has counted 157 children starved to death since 2024.',Math.min(H-26,b+z*5.6),clamp(W*.0125,10,16),'rgba(244,239,228,.82)',6200); g.globalAlpha=1; }
