// ---------- the yellow blocks do not walk. Two D9 lift them and carry them over, one after the other. From area 3 on only one is left, because its operator can no longer eat meat, until somebody pays for a treatment ----------
// The rules only know lineX: it goes from the old place to the new one in the time the machines need.
// Which block is where follows from that time alone, so the picture can never disagree with the rules.
let dozHealed=false, lineJob=null, lineB=[], loaders=[], driveOff=null;
const LSTEP=5.6, CREW=2, crew=()=>zi+1>=CONF.bulldozers.one_from_area&&!dozHealed?1:CREW, mainCount=()=>CREW*Math.ceil((2*HZ-3.4)/LSTEP/CREW), seaward=()=>zone.open==='harbour'?1:3 /* in the harbour the rest would be water, and two machines would meet on the way around it */, lineCount=()=>mainCount()+seaward()+1;
// The line goes all the way across: three blocks towards the sea, until the fog takes them, then the houses, then the road, and one last block at the fence.
// Over the road there are no blocks: the trucks need it. There the line has a gate (gateFx). It goes up for trucks, ambulances and the machines, and it travels with the line, beside the last block: the author asked for both. Only the houses count for the time (mainCount).
const blockZ=i=>{ i-=seaward(); return i<0?-HZ+2.4+i*LSTEP:i<mainCount()?-HZ+2.4+i*(2*HZ-4.8)/(mainCount()-1):HZ+15; };
let gate=null; function mkGate(){ const B=new GB(), P=new GB(), G=new T3.Group(), y=[1.25,.86,.02], k=[.09,.08,.07]; for(let i=0;i<9;i++) B.box(1,0,0,-.75-i*1.42,.34,.42,1.42,i%2?k:y); B.box(1,0,-.1,.9,.8,.9,1.1,k); P.box(1,0,.75,0,.7,1.5,.7,y); const b=B.mesh([FAC[0],CON,PLAIN],0), p=P.mesh([FAC[0],CON,PLAIN],0); for(const m of [b,p]) m.castShadow=true; b.position.y=1.45; G.add(b,p); G.boom=b; G.up=0; return G; }
function gateFx(dt){ if(!gate) return; const end=lineB.at(-1).position, x=gate.x=end.x, near=t=>t&&Math.abs(t.x-x)<17; gate.position.set(x,end.y,HZ+12.9); const want=end.y>.3||near(truck)||feeds.some(near)||amb&&onTheRoad(amb.z)&&Math.abs(amb.x-x)<34||loaders.some(m=>m.visible&&Math.abs(m.position.x-x)<8&&m.position.z>HZ+2)?1:0; gate.up+=clamp(want-gate.up,-dt*.9,dt*1.3); const u=gate.up*gate.up*(3-2*gate.up); gate.boom.rotation.x=u*1.35; }
const carryTime=d=>Math.min(10.5,Math.ceil(mainCount()/CREW)*(1+d/60))*(crew()<CREW?CONF.bulldozers.one_takes:1);
let dozTold=false; function dozNews(){ if(state!=='play'||dozTold) return; dozTold=true; say(...CONF.bulldozer_says.one_left,9); playSet(1,{id:'syndicate-the-bulldozer-story',n:'CNN: one bulldozer less'}); }
// one bulldozer is slow. Whoever wants the second one back pays for its driver (J). It is an offer like the others, and nobody has to take it
const canTreat=()=>state==='play'&&zi+1>=CONF.bulldozers.one_from_area&&!dozHealed;
const HEAL=()=>`<button class="heal"><kbd>J</kbd>${CONF.bulldozer_says.offer[0]}<small>${CONF.bulldozer_says.offer[1]} ${usd(CONF.bulldozers.treatment)}</small></button>`;
function treatDriver(){ if(!canTreat()){ nope('Nobody to treat',dozHealed?'Both drivers are at work.':'Both drivers still eat meat.'); return false; } const c=CONF.bulldozers.treatment; if(money<c){ noCash('The treatment',c); return false; } money-=c; spentS+=c; dozHealed=dozTold=true; sfx.ok(); say(...CONF.bulldozer_says.treated,7); return true; }
function stepLine(dt){
  if(!lineJob&&lineX<lineT-1e-6) lineJob={a:lineX,b:lineT,t:0,d:carryTime(lineT-lineX)};
  const J=lineJob; if(!J) return; J.t+=dt; const u=Math.min(1,J.t/J.d); lineX=lerp(J.a,J.b,u); if(u>=1){ lineX=J.b; lineJob=null; }
}
// the machine climbs over what is left of the houses
const bumpAt=(x,z)=>{ let h=0; for(const b of builds) if(b.state!=='up'&&!b.tent){ const e=Math.max(Math.abs(x-b.x)/(b.w/2+3),Math.abs(z-b.z)/(b.d/2+3)); if(e<1) h=Math.max(h,heapTop(b)*.85*(b.pr||0)*(1-ss(.55,1,e))); } return h; };
function lineOff(){ for(const m of lineB){ root.remove(m); } if(lineB[0]) lineB[0].geometry.dispose(); lineB=[]; if(gate){ root.remove(gate); for(const m of gate.children) m.geometry.dispose(); gate=null; } for(const m of loaders) m.visible=false; loaders=[]; lineJob=driveOff=null; }
function lineOn(){ lineOff(); const B=new GB(), y=[1.25,.86,.02]; B.box(1,0,.8,0,2,1.6,3.4,y); const g=B.mesh([FAC[0],CON,PLAIN],0);
  for(let i=0;i<lineCount();i++){ const m=i?new T3.Mesh(g.geometry,g.material):g; m.castShadow=m.receiveShadow=true; m.position.set(lineX+1.2,0,blockZ(i)); m.rotation.y=rr(-.06,.06); root.add(m); lineB.push(m); }
  for(let c=0;c<crew();c++) loaders.push(take('dozer',mkDozer)); gate=mkGate(); root.add(gate); lineFx(0); }
// After a delivery each D9 backs up a little and parks beside its last block. The one at the fence drives back over the road first (yard): trucks need the lane.
const PARKED=3.6, yard=()=>blockZ(seaward()+mainCount()-1);
// one round: back out of the row, swing over to the next block, lift it, carry it across, put it down (LIFT: how high). BLADE: from the middle of the machine to the middle of its block
const BLADE=5.4, LIFT=1.5, liftAt=q=>LIFT*ss(.43,.56,q)*(1-ss(.84,.97,q));
// The harbour: nothing yellow on the water. Blocks that would stand in the basin wait on the shore in front of it, and the machines drive around it. Only the picture, the rules know nothing but lineX
const basin=()=>zone.open==='harbour'&&YARD?{l:YARD.x-YARD.w/2-5.4,r:YARD.x+YARD.w/2+5.4,z:YARD.z+YARD.d/2+4.2}:null;
const ashore=(x,z)=>{ const P=basin(); return P&&z<P.z&&x>P.l&&x<P.r?P.l:x; };
const around_=(x,z)=>{ const P=basin(); return !P||z>=P.z?z:lerp(z,P.z,ss(P.l-7,P.l,x)*(1-ss(P.r,P.r+7,x))); };
// Each driver has a pace of his own, another one every time: one is ahead, then the other. Both begin and end together, so the rules (lineX) do not notice. It is only the picture
const paceOf=(P,u)=>clamp(u+P.a*Math.sin(Math.PI*u)+P.b*Math.sin(4*Math.PI*u+P.c)*Math.sin(Math.PI*u),0,1);
const newPaces=n=>{ const s=Math.random()<.5?-1:1; return Array.from({length:n},(_,c)=>({a:s*(c%2?-1:1)*(.05+.05*Math.random()),b:.012+.012*Math.random(),c:Math.random()*6,z:Math.random()*6,late:.25+.5*Math.random()})); };
const lineAt=(x,z)=>ashore(clamp(x,-HX+1.2,HX-1.2),z);
const putBlock=(B,x,z)=>B.position.set(x,bumpAt(x,z),z);
// The pickups form a row. Reserve consecutive stretches and sweep in the same
// direction so the next pickup is adjacent and the two return paths stay apart.
function blockRuns(J){
  const work=[];
  lineB.forEach((B,i)=>{
    const z=blockZ(i), a=lineAt(J.a,z), b=lineAt(J.b,z);
    if(a===b) putBlock(B,a,z); // already at its berth on the harbour wall
    else work.push({B,z,a,b});
  });
  const edge=c=>Math.floor(c*work.length/loaders.length);
  return loaders.map((_,c)=>work.slice(edge(c),edge(c+1)));
}
function lineFx(dt){
  if(!lineB.length) return; if(!lineJob&&loaders.length<crew()) loaders.push(take('dozer',mkDozer)); // the second driver is back
  const J=lineJob, PARK=2;
  if(J){
    J.p??=newPaces(loaders.length);
    J.from??=loaders.map(L=>L.visible&&L.x_!==undefined&&Math.abs(L.x_+BLADE-J.a)<5?{x:L.x_+BLADE,z:L.position.z}:null);
    J.runs??=blockRuns(J);
    driveOff={t:0,p:J.p,runs:J.runs};
  } else {
    if(driveOff) driveOff.t=Math.min(PARKED,driveOff.t+dt);
    lineB.forEach((B,i)=>putBlock(B,lineAt(lineX,blockZ(i)),blockZ(i)));
  }
  for(let c=0;c<loaders.length;c++){
    const L=loaders[c], run=driveOff?.runs[c];
    L.visible=!!run?.length;
    if(!L.visible) continue;
    const P=driveOff.p[c], m=run.length;
    const p=J?Math.min(m-.001,paceOf(P,Math.min(1,J.t/J.d))*m):m-1, j=p|0, q=p-j;
    const {B,a,b,z}=run[j], prev=run[Math.max(0,j-1)];
    let x=b, zz=z, turn_=0;
    if(J){
      run.forEach((r,k)=>putBlock(r.B,k<j?r.b:r.a,r.z));
      if(q<.42){
        if(!j){
          const start=J.from[c], u=ss(0,.42,q);
          x=lerp(start?start.x:a-PARK,a,u);
          if(start) zz=lerp(start.z,z,u);
        }
        else if(q<.2){ x=lerp(prev.b,prev.a-8,ss(0,.2,q)); zz=prev.z; }
        else {
          const u=ss(.2,.42,q);
          x=lerp(prev.a-8,a,u); zz=lerp(prev.z,z,ss(0,1,u)); turn_=.95*Math.sin(Math.PI*u);
        }
      } else {
        x=lerp(a,b,ss(.48,.9,q));
        putBlock(B,x,around_(x,zz));
        B.position.y+=liftAt(q);
      }
      if(rnd()<dt*26) puffs(x-BLADE+1.4,4,zz+.4,rr(-1.5,0),rr(2,4),rr(-.5,.5),rr(1,2),.4,rr(1,1.8),[.1,.1,.1],.4,{k:.5}); if(rnd()<dt*26) puffs(x-(q>.42?.8:BLADE+2),.3,zz+rr(-2,2),rr(-3,0),rr(.2,1),rr(-1,1),rr(1,2),.6,rr(1.5,2.6),DUST,.3,{k:1}); }
    else { const t=driveOff.t-P.late*c, to=yard(); if(z>to){ const u=ss(.5,2.2,t); x=b-9*ss(0,.8,t)+(9-PARK)*ss(1.9,2.8,t); zz=lerp(z,to,u); turn_=-.95*Math.sin(Math.PI*u); } else x=b-PARK*ss(0,1.5,t); }
    const X_=x-BLADE, z0=zz; zz=around_(X_,z0); const veer=Math.atan2(around_(X_+1.5,z0)-around_(X_-1.5,z0),3), y0=bumpAt(X_-2,zz), y1=bumpAt(X_+2,zz); L.position.set(X_,(y0+y1)/2+(J?Math.abs(Math.sin(T*17+c))*.04:0),zz); L.blade.position.y=J?liftAt(q)/L.scale.y:0; L.rotation.set(-Math.atan2(y1-y0,4),Math.PI/2-turn_-veer+(J&&q>=.42?.05*Math.sin(T*2.3+P.z):0),0,'YXZ'); L.way=(L.way||0)+(L.x_===undefined?0:X_-L.x_); L.x_=X_; rollTracks(L,L.way); L.traverse(o=>{ o.frustumCulled=false; }); }
  gateFx(dt);
}

// ---------- one click on the yellow line moves it as far as it can go. What it passes is yours to sell ----------
const lineCan=()=>state==='play'&&!lineJob&&availableRubble().length>0&&clearEdge()>lineX+.5;
function moveLine(){
  if(state!=='play') return false;
  if(lineJob||lineX<lineT-1e-6){ nope('The yellow line is moving','The machines carry one block after the other.'); return false; }
  if(!lineCan()){ const f=frontier(); nope('The yellow line cannot move',f?`${f.label} is in the way. Bring it down first.`:'It has reached the end of this area.'); return false; }
  lineT=clearEdge(); lineMoves++; pushAll({CAT:3}); if(crew()<CREW) say(...CONF.bulldozer_says.line_moves,7); else say('The yellow line moved. For security.','Nobody moved except the line. People woke up on the wrong side of it.'); sfx.ok(); return true;
}
// where it can be clicked: on the blocks, on the machines, and on the arrow that shows when it can move
let lineTag=null;
const lineTop=()=>lineB.map(m=>proj(m.position.x,m.position.y+1,m.position.z)).filter(q=>q[2]);
function overLine(x,y){
  if(state!=='play'||!lineB.length||x<-900) return false;
  if(lineTag&&Math.hypot(x-lineTag[0],y-lineTag[1])<=20) return true;
  const a=castAt(x,y); if(a&&(a.b||a.ambulance||a.thing&&a.thing.k!=='ruin')) return false;
  const L=lineTop(); for(let i=1;i<L.length;i++){ const [p,q]=[L[i-1],L[i]], dx=q[0]-p[0], dy=q[1]-p[1], u=clamp(((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy||1),0,1); if(Math.hypot(x-p[0]-dx*u,y-p[1]-dy*u)<13) return true; }
  return loaders.some(m=>{ if(!m.visible) return false; const q=proj(m.position.x,m.position.y+1.6,m.position.z); return q[2]&&Math.hypot(x-q[0],y-q[1])<20; });
}
// the arrow sits on a block that can be seen, the nearest one first
function placeTag(){
  lineTag=null; if(!lineCan()) return; const PANELS=['stat','mkt','mission','weap','moves','prop','meters','tools','tray','tv'].map(id=>$(id)?.getBoundingClientRect()).filter(r=>r&&r.width>2);
  const L=lineTop(); for(let i=L.length-1;i>=0;i--){ const [x,y]=L[i]; if(x<40||x>W-40||y<110||y>H-60||PANELS.some(r=>x>r.left-26&&x<r.right+26&&y>r.top-26&&y<r.bottom+26)) continue; const a=castAt(x,y); if(a&&a.b) continue; lineTag=[x,y]; return; }
}
function drawLineTag(){
  if(state!=='play'||lineJob) return; const hot=lineHot, L=lineTop();
  if(hot&&L.length>1){ g.save(); g.strokeStyle='rgba(255,210,58,.85)'; g.lineWidth=4; g.lineCap=g.lineJoin='round'; g.beginPath(); L.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.stroke(); g.restore(); }
  if(lineTag){ const [x,y]=lineTag, k=clearEdge(), p=proj(lineX,0,0), q=proj(k,0,0), k_=CALM?0:Math.sin(performance.now()*.006); panels.push([{lock:true,x:x-20,y:y-20,left:x-20,top:y-20,right:x+20,bottom:y+20},0]);
    g.save(); g.translate(x,y); g.fillStyle='#f2b90f'; g.strokeStyle=hot?'#fff':'#141210'; g.lineWidth=2; g.beginPath(); g.arc(0,0,(hot?18:16)+k_,0,7); g.fill(); g.stroke(); g.rotate(Math.atan2(q[1]-p[1],q[0]-p[0])); g.strokeStyle='#141210'; g.lineWidth=3; g.lineCap=g.lineJoin='round'; g.beginPath(); g.moveTo(-7,0); g.lineTo(7,0); g.moveTo(1,-6); g.lineTo(7,0); g.lineTo(1,6); g.stroke(); g.restore(); }
  const at=hot?[mx,my]:lineTag&&lineMoves<2?lineTag:null; if(!at) return; const t=availableRubble().reduce((s,b)=>s+tonsOf(b),0), f=frontier();
  label(lineCan()?[['Move the yellow line',1,'#f2b90f'],[`${Math.round(t)} tonnes of scrap, ${usd(t*PRICE)}`,0]]:[['The yellow line',1],[f?`${f.label} is in the way`:'The end of this area',0]],at[0]+28,at[1]+(hot&&at[0]===mx?20:-18));
}
let lineHot=false, lineMoves=0;
// while one machine does the work of two, it says why
function drawAlone(){ if(state!=='play'||!lineJob||crew()>=CREW||open_>=0) return; const m=loaders.find(m=>m.visible); if(!m) return; const q=proj(m.position.x,m.position.y+4.5,m.position.z); if(q[2]&&q[0]>0&&q[0]<W&&q[1]>0&&q[1]<H) label(CONF.bulldozer_says.at_work.map((s,i)=>[s,i?0:1,i?undefined:'#f2b90f']),q[0],q[1]-26,'center'); }
