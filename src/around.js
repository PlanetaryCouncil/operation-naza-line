// ---------- everything that is not a building can be bombed too ----------
// things: what stands in the area besides houses. Hitting one can damage a house, set one on fire or fall on one.
// k: kind, st: 'up' or 'down', r: how big it is, h: how high. The rules work without graphics; m is only the picture.
// Nobody is inside. Whoever dies because of it dies in the house it hits, and is counted there.
let things=[], moving=[], struck={}, toldT=-99;
// what each kind does is in rules.json. Here is only how big it is (r, h), how long it takes to fall, and whether it stays in its row
const SIZE={car:{r:2.2,h:1.7},tanker:{r:3.8,h:3.2},gas:{r:1.5,h:1.8},souk:{r:4.4,h:5.4},tower:{r:2,h:15,delay:1.25},light:{r:2,h:16,delay:1.25},mast:{r:1.6,h:19,delay:1.25},oxygen:{r:1.7,h:6.6},boat:{r:2.4,h:1.6},tree:{r:1.4,h:4},ruin:{}};
const THING=Object.fromEntries(CONF.things.map(t=>[t.id,{...SIZE[t.id],n:t.name,does:t.does,reach:t.reach,max:t.hits,dmg:t.damage,fire:t.fire,s:t.says,t:t.truth}]));
const GOAL={light:'lighthouse',tower:'water_tower',mast:'floodlight'}; // the bonus mission it belongs to
// Everything a strike at these points sets off, one after the other: the same circle as in around(), and what goes off next to it. It turns red, like the buildings
const THING_ID=38; function thingsIn(drops,w,first){
  const L=new Set(things.filter(p=>p===first||p.st==='up'&&drops.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<w.r*.62+p.r*.5)));
  for(const p of L) if(THING[p.k].fire||p.k==='car') for(const q of things) if(q.st==='up'&&Math.hypot(q.x-p.x,q.z-p.z)<THING[p.k].reach*.75+q.r) L.add(q);
  return [...L]; }
function showThings(L){ let any=0; for(const p of things){ if(!p.m) continue; const id=L.includes(p)?THING_ID:0; any|=id; if((p.id_||0)===id) continue; p.id_=id; p.m.traverse(o=>{ const a=o.geometry?.attributes.aId; if(a){ a.array.fill(id); a.needsUpdate=true; } }); } if(any) U.sel.value[THING_ID]=1; }
// who is hit by it: the nearest houses that still stand
function thingHits(p){
  const K=THING[p.k]; if(!K.max) return [];
  const near=b=>p.k==='ruin'?gapTo(p.b,b):blastDistance(b,p.x,p.z);
  return builds.filter(b=>b.state==='up'&&!(K.fire&&(b.lit||b.burn))&&near(b)<=K.reach&&(!K.row||Math.abs(b.z-p.z)<b.d/2+3)).sort((a,b)=>near(a)-near(b)).slice(0,K.max);
}
// civilians it is expected to kill, the same way the aim counts them for a strike
function thingNaza(p){ const K=THING[p.k]; return thingHits(p).reduce((n,b)=>n+b.res.filter(q=>q.alive).length*(K.fire?.42:b.hp<=K.dmg||alight(b)?.93:.35),0); }
const lower1=s=>/^(The|Block|Row)/.test(s)?low1(s):s, listOf=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L.at(-1);
const thingSays=p=>{ const K=THING[p.k], L=thingHits(p).map(b=>lower1(b.label)); return !K.max?K.does:L.length?`${K.does} ${listOf(L)}`:p.k==='ruin'?'Nothing next to it still stands':'No house in reach'; };
function thingGoes(p){
  if(p.st!=='up') return; p.st='down';
  const K=THING[p.k], L=thingHits(p), kind=p.k==='ruin'?'ruin':p.k;
  const told=tellOnce(kind,K.s,K.t); goneFx(p,L[0]); if(L.length){ if(GOAL[kind]) obey(GOAL[kind]); if(K.fire){ obey('fire'); obey('two_fires',L.length); } }
  impactLater(K.delay||.12,()=>{ for(const b of L){ if(b.state!=='up') continue; if(K.fire){ if(!b.lit){ b.lit=1; ignite(b,told); } } else { const dx=p.x-b.x, dz=p.z-b.z; hit(b,K.dmg,b.x+clamp(dx,-b.w/2,b.w/2),Math.min(b.h,p.k==='ruin'||p.k==='car'?2:K.dmg*3),b.z+clamp(dz,-b.d/2,b.d/2),K.dmg>1?8:4,'debris'); } } });
  if(K.fire||p.k==='car') for(const q of things) if(q!==p&&q.st==='up'&&Math.hypot(q.x-p.x,q.z-p.z)<K.reach*.75+q.r) impactLater(.35+rnd()*.4,()=>thingGoes(q)); // one sets off the next
}
// said once in a game for each kind: after that the picture says it. When several go off together, the first one speaks
function tellOnce(k,s,t){ if(struck[k]||T-toldT<6&&T>=toldT) return false; struck[k]=1; toldT=T; if(!sim) say(s,t,6); return true; }
// called where every explosion lands
function around(x,z,r,kind){
  for(const p of things.filter(p=>p.st==='up'&&Math.hypot(p.x-x,p.z-z)<r*.62+p.r*.5).sort((a,b)=>(THING[b.k].max||0)-(THING[a.k].max||0)||Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))) thingGoes(p);
  if(kind!=='robot'&&kind!=='debris') for(const b of builds) if(b.state!=='up'&&!b.stirred&&T-b.t>4&&blastDistance(b,x,z)<.6){ b.stirred=1; thingGoes(ruinOf(b)); }
  const at=whereIs(x,z); if(at!=='area'&&queueHit!==T){ const o=OUTSIDE[at]; if(o){ if(at==='wall') pushAll({CAT:1}); tellOnce(at,o[0],o[1]); } }
}
const ruinOf=b=>b.ruin||(b.ruin={k:'ruin',b,x:b.x,z:b.z,r:Math.max(b.w,b.d)/2,h:2,st:b.stirred?'down':'up'});

// ---------- the land around the area ----------
const OUTSIDE={sea:['We struck the sea.','The sea has no comment.'],wall:['We hit our own fence.','The company that built it will be paid to build it again.'],past:['We flattened it again.','It was flat already.'],olives:['The olive trees were a security problem.','They were older than everybody who gave the order.'],sand:['Open ground was struck successfully.','The report counts it as a target.']};
function whereIs(x,z){
  if(Math.abs(x)<=HX&&Math.abs(z)<=HZ) return 'area';
  const X=x+ZX[zi], h=widthAt(X), sh=shoreDistance(X);
  if(z>h+WALL.wall+1.5||X<X0-1.5||X>X1+1.5) return 'beyond';
  if(z<-h-sh) return z<-h-sh-150?'beyond':'sea';
  if(z>h+WALL.fence-2||X<X0+2||X>X1-2) return 'wall';
  if(x>HX+GAP/2&&zi+1<ZONES.length) return 'next';
  if(x<-HX-GAP/2&&zi>0) return 'past';
  return z<-h-14&&sh>40?'olives':'sand';
}
// why a shot there is refused, or null if it can go ahead
const refuse=(x,z)=>{ const at=whereIs(x,z); return at==='next'?[`${ZONES[zi+1].name} is next`,'Finish this area first.']:at==='beyond'?['Not over there','That side of the wall is ours.']:null; };

// ---------- the picture of it ----------
const softly=(p,f,k)=>{ if(p.m) p.m.traverse(o=>{ if(!o.isMesh) return; const c=o.geometry.attributes.color, a=c.array; for(let i=0;i<a.length;i++) a[i]*=f; c.needsUpdate=true; }); if(k) smolder.push({x:p.x,y:1,z:p.z,r:k,t1:T+16}); };
function splash(x,z,k){ sfx.boom(k*.6); shake=Math.max(shake,k*.3); for(let i=0;i<60*k;i++){ const a=rnd()*6.283, s=rr(0,5)*k; puffs(x+Math.cos(a),0,z+Math.sin(a),Math.cos(a)*s,rr(8,30)*Math.sqrt(k),Math.sin(a)*s,rr(1.2,2.6),.7,rr(1.6,3.6)*k,[.86,.95,.98],rr(.5,.85),{k:.7,g:15}); } for(let i=0;i<34;i++){ const a=i/34*6.283; puffs(x+Math.cos(a)*2,-.2,z+Math.sin(a)*2,Math.cos(a)*13*k,.3,Math.sin(a)*13*k,rr(1.5,2.4),1.2,3.4,[.8,.92,.95],.45,{k:1.7}); } }
function goneFx(p,b,crushed){
  if(sim) return; const m=p.m, burst=(k,o)=>blast(p.x,1,p.z,k,o);
  if(p.k==='ruin'){ for(let i=0;i<46;i++){ const a=rnd()*6.283,s=rr(7,21); lump(p.x+rr(-3,3),1.5,p.z+rr(-3,3),Math.cos(a)*s,rr(8,22),Math.sin(a)*s,rr(.3,1.3),i%3===0); } return; }
  if(!m) return;
  if(p.k==='car'){ burst(1.1,{crater:2.4,lumps:12}); softly(p,.16,1.3); moving.push({p,f:'flip',t:0,vy:rr(11,15),y:0,vx:rr(-3,3),vz:rr(-3,3),w:[rr(-5,5),rr(-2,2),rr(5,8)*(rnd()<.5?-1:1)]}); }
  if(p.k==='tanker'){ burst(2.7,{crater:4.4,lumps:30}); m.visible=false; for(let i=0;i<44;i++){ const a=rnd()*6.283,q=Math.sqrt(rnd()); embers.push({x:p.x,y:3,z:p.z,vx:Math.cos(a)*q*15,vy:rr(6,17),vz:Math.sin(a)*q*15,life:4.5,t:0}); } smolder.push({x:p.x,y:1,z:p.z,r:3.4,t1:T+18}); }
  if(p.k==='oxygen'){ burst(2.2,{crater:3.6,lumps:22}); m.visible=false; for(let i=0;i<26;i++){ const a=rnd()*6.283; puffs(p.x,2,p.z,Math.cos(a)*rr(6,16),rr(1,7),Math.sin(a)*rr(6,16),rr(1.5,3),1.4,rr(3,5),[.92,.97,1],.6,{k:1.4}); } smolder.push({x:p.x,y:.8,z:p.z,r:1.6,t1:T+12}); }
  if(p.k==='gas'){ burst(1.35,{crater:2.6,lumps:8}); m.visible=false; for(let i=0;i<9;i++){ const a=rnd()*6.283; lump(p.x,1.4,p.z,Math.cos(a)*rr(5,16),rr(14,30),Math.sin(a)*rr(5,16),.55,true); } smolder.push({x:p.x,y:.8,z:p.z,r:1.3,t1:T+12}); }
  if(p.k==='boat'){ softly(p,.2,1.6); moving.push({p,f:'sink',t:0}); if(p.wet) splash(p.x,p.z,.7); }
  if(p.k==='tree') softly(p,.14,1.2);
  if(p.k==='souk') tearRoofs(p,!crushed);
  if(p.k==='tower'||p.k==='light'||p.k==='mast'){ const tx=b?b.x:p.x+(p.x<0?-9:9), tz=b?b.z:p.z; burst(1,{crater:2.2,lumps:10}); moving.push({p,f:'fall',t:0,ax:V(tz-p.z,0,p.x-tx).normalize(),a:0,w:.25,b}); }
}
// The market roofs: every cloth, stall and pole flies off by itself, turns, falls, slides and stays where it lands.
function tearRoofs(p,fire){
  const Y=p.w||8, put=(mk,x,y,z,flat,k)=>{ const m=body(mk); m.visible=true; m.position.set(p.x+x,y,p.z+z); m.traverse(o=>{ o.frustumCulled=false; o.castShadow=o.receiveShadow=true; }); p.m.parent.add(m); const a=Math.atan2(z,x)+rr(-.7,.7), s=rr(2,7)*k; return {m,flat,v:[Math.cos(a)*s,rr(4,11)*k,Math.sin(a)*s],w:[rr(-5,5),rr(-4,4),rr(-5,5)],to:[rr(-.12,.12),rnd()*6.283,rr(-.12,.12)],y:flat?rr(.12,.5):rr(.2,.45),drag:flat?1.5:.25}; };
  const parts=[], burnt=()=>fire?rr(.12,.5):rr(.55,.8);
  for(let i=0;i<4;i++) for(const s of [-1,1]){ const c=PAINTS[(p.i*4+i)%PAINTS.length], q=[0,1,2,3].map(()=>burnt()), L=Y/2*rr(.6,.95); // half a cloth, creased and holed, with a scorched edge
    parts.push(put(B=>{ for(let j=0;j<4;j++) for(const u of [-1,1]){ if(rnd()<.14) continue; const z0=(j/4-.5)*L,z1=((j+1)/4-.5)*L, f=(a,b)=>.42*Math.sin(a*2.7+i)+.34*Math.sin(b*2.1+j); B.quad(2,[Math.min(0,u*1.15),f(0,z0),z0,Math.min(0,u*1.15),f(1,z1),z1,Math.max(0,u*1.15),f(2,z1),z1,Math.max(0,u*1.15),f(3,z0),z0],[0,1,0],[0,0,0,1,1,1,1,0],c.map(v=>v*q[j])); } },(i-1.5)*2.5,4.3,s*Y/4,true,1)); }
  for(let i=0;i<6;i++){ const k=burnt(), s=i%2?1:-1; parts.push(put(B=>{ B.box(2,-.35,0,0,.75,.13,1.1,[.5*k,.36*k,.22*k],0,0,.35); B.box(2,.4,.06,.1,.7,.13,1,[.44*k,.32*k,.2*k],.2,0,-.5); B.box(2,0,-.1,.2,1.1,.5,.12,[.4*k,.3*k,.2*k],0,.4); },(i-2.5)*1.65,.9,s*(Y/2-1.1),false,.8)); }
  for(let i=0;i<5;i++) parts.push(put(B=>B.box(2,0,0,0,.11,.11,rr(1.6,3.6),[.2,.14,.1]),rr(-5,5),3.6,rr(-Y/2,Y/2),false,1.1));
  parts.push(...[0,1,2].map(()=>put(B=>{ for(let k=0;k<9;k++) B.ball(2,rr(-1.6,1.6),0,rr(-1.2,1.2),.17,[[.9,.5,.1],[.75,.15,.1],[.85,.75,.2],[.3,.5,.15]][k%4]); },rr(-3,3),1,rr(-Y/2+1,Y/2-1),true,.6)));
  p.m.visible=false; moving.push({p,f:'torn',t:0,parts,fire}); if(fire) for(let i=-1;i<2;i++) smolder.push({x:p.x+i*3.4,y:.6,z:p.z,r:1.9,t1:T+16}); puffs(p.x,1,p.z,0,2,0,3,1.6,6,DUST,.5);
}
function tornFall(o,dt){ const p=o.p; let left=0;
  for(const q of o.parts){ if(q.done) continue; const m=q.m; left++; q.v[1]-=(q.flat?9:22)*dt; const d=Math.exp(-q.drag*dt); q.v[0]*=d; q.v[2]*=d; if(q.flat) q.v[1]=Math.max(q.v[1],-4.5); // cloth sails, wood drops
    m.position.x+=q.v[0]*dt; m.position.y+=q.v[1]*dt; m.position.z+=q.v[2]*dt; m.rotation.x+=q.w[0]*dt; m.rotation.y+=q.w[1]*dt; m.rotation.z+=q.w[2]*dt;
    if(m.position.y<=q.y){ m.position.y=q.y; if(!q.flat&&q.v[1]<-6&&!q.hop){ q.hop=1; q.v[1]*=-.28; q.v[0]*=.5; q.v[2]*=.5; } else { q.down=(q.down||0)+dt; q.v[1]=0; q.v[0]*=.86; q.v[2]*=.86; q.w=[0,0,0]; const k=1-Math.exp(-14*dt), near=(a,b)=>a+(b-a-Math.round((b-a)/6.2832)*6.2832)*k; m.rotation.x=near(m.rotation.x,q.to[0]); m.rotation.z=near(m.rotation.z,q.to[2]); if(q.down>.6) q.done=1; } } }
  if(o.fire&&o.t<6&&rnd()<dt*45*(1-o.t/6)){ const q=pick(o.parts).m.position; puffs(q.x,q.y+.4,q.z,0,rr(1,3.4),0,rr(.5,1.1),1.1,.4,WHITE,.8,{add:1,fire:1,k:.6}); }
  return !left&&o.t>6; }
// a building that comes down takes the market roofs next to it along. They set nothing on fire
function tearDown(b){ for(const p of things) if(p.k==='souk'&&p.st==='up'&&blastDistance(b,p.x,p.z)<5){ p.st='down'; if(!sim&&p.m) goneFx(p,null,true); } }
function aroundFx(dt){
  if(WATER&&WATER.normalMap){ WATER.normalMap.offset.set(T*.012%1,T*.02%1); }
  for(let i=moving.length-1;i>=0;i--){
    const o=moving[i], p=o.p, m=p.m; o.t+=dt; let end=false;
    if(o.f==='flip'){ o.vy-=24*dt; o.y+=o.vy*dt; m.position.x+=o.vx*dt; m.position.z+=o.vz*dt; m.rotation.x+=o.w[0]*dt; m.rotation.y+=o.w[1]*dt; m.rotation.z+=o.w[2]*dt; if(o.y<=0&&o.vy<0){ o.y=.25; m.rotation.x=0; m.rotation.z=Math.PI*(rnd()<.5?1:.94); m.position.y=1.7; puffs(m.position.x,.6,m.position.z,0,2,0,2,1.5,5,DUST,.5); end=true; } else m.position.y=o.y; if(rnd()<dt*40) puffs(m.position.x,m.position.y+1,m.position.z,0,1,0,1.6,.6,2.4,[.12,.11,.1],.5); }
    if(o.f==='sink'){ m.position.y-=dt*.14; m.rotation.z+=dt*.07; if(o.t>9){ m.visible=false; end=true; } }
    if(o.f==='torn') end=tornFall(o,dt);
    if(o.f==='fall'){ o.w+=2.1*Math.sin(Math.max(.12,o.a))*dt*3; o.a+=o.w*dt; m.quaternion.setFromAxisAngle(o.ax,Math.min(o.a,1.5)); if(o.a>=1.35||o.t>1.35){ const d=V(0,1,0).applyQuaternion(m.quaternion); for(let k=0;k<26;k++){ const q=rr(2,p.h||15); puffs(p.x+d.x*q,1+d.y*q,p.z+d.z*q,rr(-5,5),rr(1,5),rr(-5,5),rr(2,4),1.4,rr(3.5,6),DUST,.5,{k:1.5}); lump(p.x+d.x*q,2+d.y*q,p.z+d.z*q,rr(-7,7),rr(3,10),rr(-7,7),rr(.3,.9)); } shake=Math.max(shake,1); sfx.boom(.8); m.visible=false; end=true; } }
    if(end) moving.splice(i,1);
  }
}

// ---------- building them ----------
const WHITE_=[.92,.9,.85], PAINTS=[[.12,.42,.66],[.86,.26,.18],[.95,.72,.16],[.16,.56,.46],[.92,.9,.84],[.86,.44,.16]];
let WATER=null;
const DRAW={
  car(B,p){ const c=p.c; B.box(2,0,.72,0,4.1,.72,1.75,c); B.box(2,-.15,1.28,0,2.2,.55,1.5,[.05,.06,.08]); B.box(2,-.15,1.58,0,2,.06,1.4,c); for(const a of [-1,1]) for(const o of [-1,1]) B.box(2,a*1.3,.34,o*.8,.68,.68,.22,[.03,.03,.03]); },
  tanker(B){ B.box(2,2.9,1.45,0,1.7,2.3,2.2,[.8,.16,.12]); B.box(2,3.5,1.9,0,.6,.9,1.9,[.05,.07,.09]); B.box(2,-.8,.85,0,6,.35,1.5,[.1,.1,.1]); B.box(2,-.9,2.05,0,5.4,1.9,2,[.86,.85,.8]); B.box(2,-.9,2.05,0,5.2,2.2,1.3,[.86,.85,.8]); B.box(2,-.9,2.05,0,5.45,.5,2.06,[.9,.42,.08]); B.box(2,-.9,3.25,0,.9,.25,.9,[.3,.3,.3]); for(const x of [2.8,-1.6,-2.8]) for(const o of [-1,1]) B.box(2,x,.48,o*.95,.95,.95,.3,[.03,.03,.03]); },
  gas(B){ B.box(2,0,.08,0,2.6,.16,1.5,[.35,.33,.3]); for(let i=0;i<8;i++){ const x=(i%4-1.5)*.6,z=(i>>2)*.6-.3,c=i%3?[.95,.42,.06]:[.2,.45,.75]; B.cyl(2,x,.15,z,.25,.25,1,c,8); B.cyl(2,x,1.15,z,.25,.09,.2,c,8); B.cyl(2,x,1.35,z,.08,.08,.15,[.7,.68,.6],5); } for(const x of [-1.3,1.3]) for(const z of [-.75,.75]) B.box(2,x,.8,z,.07,1.6,.07,[.5,.5,.5]); B.box(2,0,1.6,.75,2.6,.06,.06,[.5,.5,.5]); B.box(2,0,1.6,-.75,2.6,.06,.06,[.5,.5,.5]); },
  souk(B,p){ for(let i=0;i<4;i++){ const x=(i-1.5)*2.5, c=PAINTS[(p.i*4+i)%PAINTS.length], y=4.5+.35*((p.i+i)%2); for(let j=0;j<6;j++){ const z0=(j/6-.5)*p.w,z1=((j+1)/6-.5)*p.w, sg=t=>y-1.1*Math.sin(Math.PI*(t/p.w+.5)), a=sg(z0),b=sg(z1), k=.82+.3*((j+i)%2); B.quad(2,[x-1.15,a,z0,x-1.15,b,z1,x+1.15,b,z1,x+1.15,a,z0],[0,1,0],[0,0,0,1,1,1,1,0],c.map(v=>v*k)); } }
    for(let i=0;i<6;i++){ const s=i%2?1:-1, x=(i-2.5)*1.65, z=s*(p.w/2-1.1); B.box(2,x,.85,z,1.4,.15,1.1,[.5,.36,.22]); B.box(2,x,.4,z,1.3,.8,1,[.4,.3,.2]); for(let k=0;k<4;k++) B.ball(2,x-.45+k*.3,1.05,z,.2,[[.9,.5,.1],[.75,.15,.1],[.85,.75,.2],[.3,.5,.15]][(k+i)%4]); } },
  tower(B){ for(const a of [-1,1]) for(const b of [-1,1]) B.box(2,a*1.25,5,b*1.25,.2,10.2,.2,[.42,.3,.24],b*.05,0,-a*.05); for(let k=0;k<4;k++){ const y=1.6+k*2.6,w=2.9-k*.2; for(const s of [-1,1]){ B.box(2,0,y,s*w/2,w,.11,.11,[.42,.3,.24]); B.box(2,s*w/2,y,0,.11,.11,w,[.42,.3,.24]); B.box(2,0,y+1.3,s*w/2,.09,3.4,.09,[.42,.3,.24],0,0,s*.75); } } B.cyl(2,0,10,0,2.3,2.3,3.4,[.28,.55,.68],14); B.cyl(2,0,13.4,0,2.4,.2,1.3,[.75,.32,.2],14); B.box(2,0,9.9,0,5,.2,5,[.35,.3,.27]); },
  mast(B){ const C=[.62,.64,.66]; B.box(1,0,.35,0,1.6,.7,1.6,[.68,.65,.6]); B.cyl(2,0,.7,0,.34,.17,16.2,C,8); for(let i=0;i<20;i++) B.box(2,.36-i*.007,1.6+i*.7,0,.3,.05,.05,C); B.box(2,0,16.6,0,3.8,.14,.9,C); for(const y of [17.4,18.4]){ B.box(2,0,y-.45,.1,3.8,.1,.1,C); for(let i=0;i<4;i++){ B.box(2,-1.4+i*.93,y,.15,.78,.72,.4,[.2,.21,.22],.35); B.box(2,-1.4+i*.93,y-.07,.38,.62,.56,.06,[2.6,2.45,2],.35); } } for(const x of [-1.8,1.8]) B.box(2,x,17.7,.05,.1,2.3,.1,C); },
  oxygen(B){ const W=[.9,.93,.95]; B.box(1,0,.15,0,3.4,.3,3.4,[.66,.65,.62]); for(const a of [-1,1]) for(const c of [-1,1]) B.box(2,a*.85,.8,c*.85,.2,1.2,.2,[.4,.42,.44]); B.cyl(2,0,1.3,0,1.25,1.25,4.4,W,16); B.cyl(2,0,5.7,0,1.25,.35,.7,W,16); B.cyl(2,0,3.1,0,1.27,1.27,.7,[.1,.42,.7],16); for(const a of [-.4,.4]) B.box(2,a,.8,1.35,.12,1.3,.12,[.7,.72,.74]); B.box(2,0,1.5,1.35,1.2,.12,.12,[.7,.72,.74]); },
  light(B){ B.cyl(1,0,0,0,2.3,2.1,.9,[.8,.78,.74],16); for(let k=0;k<5;k++) B.cyl(2,0,.9+k*2.2,0,1.75-k*.14,1.61-k*.14,2.2,k%2?[.8,.12,.1]:WHITE_,16); B.cyl(2,0,11.9,0,1.75,1.75,.25,[.2,.2,.2],16); B.cyl(2,0,12.15,0,.8,.8,1.5,[2.4,2.1,1.2],12); for(let i=0;i<8;i++) B.box(2,Math.cos(i*.785)*1.55,12.6,Math.sin(i*.785)*1.55,.07,.9,.07,[.2,.2,.2]); B.cyl(2,0,13.65,0,1.25,.1,1.2,[.8,.12,.1],12); },
  boat(B,p){ const c=p.c; B.box(2,0,.4,0,4.4,.75,1.7,c); B.box(2,2.35,.5,0,1.1,.7,1.15,c,0,.785,0); B.box(2,0,.8,0,4.6,.1,1.85,WHITE_); B.box(2,0,.82,0,3.9,.12,1.3,[.42,.3,.18]); B.box(2,-1.2,1.35,0,1.2,1.1,1.1,WHITE_); B.box(2,-1.2,1.95,0,1.5,.1,1.4,c); B.cyl(2,.5,.8,0,.06,.04,3.4,[.4,.28,.18],5); B.box(2,1.3,1.02,0,.9,.3,.9,[.16,.5,.52]); },
  tree(B){ const h=rr(2.2,3.8); B.cyl(2,0,0,0,.2,.13,h,[.3,.21,.14],7); for(let k=0;k<6;k++) B.ball(2,rr(-1.1,1.1),h+rr(-.2,1.3),rr(-1.1,1.1),rr(.8,1.5),[.17,.23,.1],.8); },
};
const partMesh=f=>{ const B=new GB(); f(B); return B.mesh([FAC[0],CON,PLAIN],0); };
// places everything for the area that is being laid out. LOTS, MAIN, YARD, HX and HZ are those of the new area
function placeThings(z,builds,root){
  const L=[], add=(k,x,zz,o={})=>{ const K=THING[k], p={k,x,z:zz,st:'up',r:K.r,h:K.h,...o}; p.box=new T3.Box3(V(x-(p.hx||p.r),0,zz-(p.hz||Math.min(p.r,1.7))),V(x+(p.hx||p.r),p.h,zz+(p.hz||Math.min(p.r,1.7))));
    p.m=partMesh(B=>DRAW[k](B,p)); p.m.position.set(x,p.y||0,zz); if(p.ry) p.m.rotation.y=p.ry; root.add(p.m); L.push(p); return p; };
  if(z.camp) return L;
  const SD=(z.st||8.5)/2, side=q=>q%2?1:-1, carC=[[.72,.71,.68],[.3,.32,.34],[.42,.16,.13],[.24,.31,.4],[.6,.54,.42]];
  if(!z.souk) for(let q=0;q<4;q++){ const x=-HX+10+q*(2*HX-20)/3+rr(-5,5); if(q===2&&z.fuel) add('tanker',x,MAIN+side(q)*(SD-1.5),{hx:3.9}); else add('car',x,MAIN+side(q)*(SD-1.55),{c:pick(carC)}); }
  for(let q=0;q<3;q++) add('tree',rr(-HX+4,HX-4),MAIN+(rnd()<.5?-1:1)*(SD-.15));
  if(YARD&&!YARD.full) for(const s of [-1,1]) add('tree',YARD.x+s*(YARD.w/2-1),YARD.z-YARD.d/2+1.2);
  // gas cylinders stand where a house meets the lane, each at another house
  const G=builds.filter(b=>!b.sym&&b.lane>b.z); for(let q=0;q<(z.gas??2)&&G.length;q++){ const b=G.splice(rnd()*G.length|0,1)[0]; add('gas',b.x+rr(-.25,.25)*b.w,Math.min(b.z+b.d/2+1,b.lane+.6),{hz:.9}); }
  if(z.tank) add('tower',HX-1.9,rr(-.1,.55)*HZ);
  if(z.souk){ const w=SD*2-.4, n=Math.floor((2*HX-8)/11); for(let i=0;i<n;i++) add('souk',(i-(n-1)/2)*(2*HX-6)/n,MAIN,{i,w,hx:5,hz:w/2}); }
  const Y=YARD;
  if(z.open==='harbour'){ add('light',Y.x-Y.w/2+2.6,Y.z-Y.d/2+2.4); // on the left: a house on the right would hide it from the camera
   const P=[[-9,-2,.2],[-5,2.6,-.1],[-1,-3,.35],[3,1.8,.1],[7,-1.2,-.3],[8,-7,.5],[1.5,-9,.1]]; P.forEach(([x,q,ry],i)=>add('boat',Y.x+x,Y.z+q,{c:PAINTS[i%PAINTS.length],ry,y:-.12,wet:1,hz:1.6})); add('gas',Y.x-Y.w/2+3.4,Y.z+Y.d/2-1.6,{n:'Fuel for the boats',hz:.9}); }
  if(z.open==='court'){ const R=LOTS.filter(l=>l.row===2), a=R[1], b=R[2]; add('oxygen',(a.x+a.bx*1.75+b.x-b.bx*1.75)/2,a.z+a.bz*1.75-1.9); }
  if(z.open==='pitch') add('mast',Y.x-Y.w/2+1.2,Y.z-Y.d/2+1.2);
  return L;
}
// what stands around them and cannot be hit by itself: quay, water, goals, benches
function openGround(E,z,root){
  const Y=YARD; if(!Y||!Y.full) return;
  if(z.open==='harbour'){
    if(!WATER){ const n=GN.clone(); n.wrapS=n.wrapT=T3.RepeatWrapping; n.repeat.set(3,3); WATER=new T3.MeshStandardMaterial({color:0x2b5f63,roughness:.3,normalMap:n,normalScale:new T3.Vector2(.55,.55),envMapIntensity:1}); }
    const w=Y.w-3.4, d=Y.d-3.4, sheet=(W_,D,x,q)=>{ const G=new T3.PlaneGeometry(W_,D); G.rotateX(-Math.PI/2); G.setAttribute('aId',new T3.BufferAttribute(new Float32Array(4),1)); const m=new T3.Mesh(G,WATER); m.position.set(x,.07,q); m.receiveShadow=true; root.add(m); };
    const back=-HZ-21, z1=Y.z+d/2; sheet(w,z1-back,Y.x,(z1+back)/2);
    const C=[.78,.74,.66], W1=[.62,.59,.53]; E.box(1,Y.x,.3,z1+.8,w+3.2,.75,1.6,C); for(const s of [-1,1]){ const x=Y.x+s*(w/2+.8), q=-HZ-3; E.box(1,x,.3,(z1+q)/2,1.6,.75,z1-q,C); for(let i=0;i<9;i++) E.cyl(2,x-s*.4,.65,z1-1-i*2.2,.16,.2,.4,[.1,.1,.1],7); for(let i=0;i<15;i++) E.box(1,x+s*rr(-.6,1.6),rr(.1,.8),q-i*1.15,rr(1.2,2.4),rr(1,1.8),rr(1.2,2.2),W1.map(v=>v*rr(.75,1.15)),rnd(),rnd()*3,rnd()); }
    for(const x of [-6.5,1.5]){ E.box(2,Y.x+x,.5,z1-3,1.5,.16,6,[.5,.37,.24]); for(const q of [0,2.6,5.2]) for(const s of [-.65,.65]) E.cyl(2,Y.x+x+s,-.2,z1-.8-q,.12,.12,1.3,[.34,.24,.16],6); }
    /* a place of work, not a beach: crates, oil drums, heaps of net, broken concrete. No umbrellas */ for(let i=0;i<6;i++){ const x=Y.x-w/2+3+i*(w-4)/5, q=z1+2.1; if(i%3===0) for(let k=0;k<4;k++) E.box(2,x+(k%2)*1.15-.6,.35+(k>1)*.6,q+rr(-.12,.12),1.05,.55,.75,[[.36,.3,.22],[.3,.33,.34],[.42,.36,.27]][k%3],0,rr(-.15,.15)); else if(i%3===1) for(let k=0;k<3;k++) E.cyl(2,x-.8+k*.8,0,q+(k%2)*.5,.33,.33,.95,[[.2,.27,.32],[.4,.2,.13],[.22,.22,.21]][k],10); else { for(let k=0;k<3;k++) E.ball(2,x+(k-1)*.7,.1,q+(k%2)*.4,.75,[.22,.27,.25],.5); E.box(1,x+1.6,.3,q-.3,1.3,.7,.8,[.55,.53,.49],.3,.5,.2); } }
    for(let i=0;i<5;i++) E.ball(2,Y.x-w/2-.6,1,z1-2-i*2.4,.8,[[.2,.26,.26],[.4,.3,.2]][i%2],.55); }
  if(z.open==='court') hospitalGround(E,Y,root);
  if(z.open==='pitch'){ // two goals with nets, a step of concrete to sit on, chairs, the ball
    const N=[.86,.86,.83], L=Math.min(5,Y.d-3);
    for(const s of [-1,1]){ const x=Y.x+s*(Y.w/2-1.6); for(const k of [-1,1]){ E.cyl(2,x,0,Y.z+k*L/2,.09,.09,2.3,WHITE_,6); E.box(2,x+s*.55,1.15,Y.z+k*L/2,.05,2.5,.05,N,0,0,s*.45); } E.box(2,x,2.3,Y.z,.17,.17,L+.17,WHITE_); E.box(2,x+s*1.1,.05,Y.z,.06,.06,L,N); for(let k=0;k<=8;k++) E.box(2,x+s*.55,1.15,Y.z-L/2+k*L/8,.03,2.5,.03,N,0,0,s*.45); for(let k=1;k<5;k++) E.box(2,x+s*k*.22,2.3-k*.46,Y.z,.03,.03,L,N); }
    const q=Y.z+Y.d/2-.2; for(let k=0;k<2;k++) E.box(1,Y.x,.25+k*.4,q+k*.8,Y.w*.5,.5+k*.4,.8,[.66,.63,.57]); for(let i=0;i<7;i++){ const x=Y.x-Y.w*.22+i*Y.w*.073, c=PAINTS[i*2%PAINTS.length]; if(i===4) continue; E.box(2,x,1.2,q+.8,.55,.08,.5,c); E.box(2,x,1.5,q+1.05,.55,.6,.07,c); }
    E.ball(2,Y.x+3.2,.32,Y.z+1.4,.32,[.95,.95,.92],1); }
}
