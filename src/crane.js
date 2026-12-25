// ---------- the yellow blocks do not walk. A loader picks them up and carries them, one after the other ----------
// The rules only know lineX: it goes from the old place to the new one in the time the machines need.
// Which block is where follows from that time alone, so the picture can never disagree with the rules.
let lineJob=null, lineB=[], loaders=[], driveOff=null;
const LSTEP=5.6, CREW=2, lineCount=()=>CREW*Math.ceil((2*HZ-3.4)/LSTEP/CREW), blockZ=i=>-HZ+2.4+i*(2*HZ-4.8)/(lineCount()-1); // always an even number: both machines finish together
const carryTime=d=>Math.min(9,Math.ceil(lineCount()/CREW)*(.75+d/60));
function stepLine(dt){
  if(!lineJob&&lineX<lineT-1e-6) lineJob={a:lineX,b:lineT,t:0,d:carryTime(lineT-lineX)};
  const J=lineJob; if(!J) return; J.t+=dt; const u=Math.min(1,J.t/J.d); lineX=lerp(J.a,J.b,u); if(u>=1){ lineX=J.b; lineJob=null; }
}
const mkLoader=()=>body(B=>{ const c=[1.05,.62,.05], k=[.07,.07,.08], s=[.42,.41,.38];
  B.box(2,0,1.55,-1.9,2,1.3,2.7,c); B.box(2,0,1.25,.8,1.7,.8,2.4,c); B.box(2,0,2.75,-.2,1.6,1.5,1.5,[.1,.14,.17]); B.box(2,0,3.58,-.2,1.8,.16,1.7,c);
  for(const x of [-1,1]) for(const z of [-2.1,1.5]){ B.cyl(2,x*1.05-.32,1,z,1,1,.64,k,14,2); B.cyl(2,x*1.05-.34,1,z,.45,.45,.68,s,10,2); }
  for(const x of [-.62,.62]) B.box(2,x,2.55,2.6,.26,.34,3.9,c,-.42); B.box(2,0,3.35,4.25,1.6,.3,.3,s); B.cyl(2,0,2.35,4.25,.05,.05,1,k,5); B.box(2,0,2.35,4.25,1.9,.14,.2,s); B.cyl(2,.7,3.66,-.7,.16,.16,.26,[2.6,1.1,.1],8); });
// the machine climbs over what is left of the houses
const bumpAt=(x,z)=>{ let h=0; for(const b of builds) if(b.state!=='up'&&!b.tent){ const e=Math.max(Math.abs(x-b.x)/(b.w/2+3),Math.abs(z-b.z)/(b.d/2+3)); if(e<1) h=Math.max(h,heapTop(b)*.85*(b.pr||0)*(1-ss(.55,1,e))); } return h; };
function lineOff(){ for(const m of lineB){ root.remove(m); } if(lineB[0]) lineB[0].geometry.dispose(); lineB=[]; for(const m of loaders) m.visible=false; loaders=[]; lineJob=driveOff=null; }
function lineOn(){ lineOff(); const B=new GB(), y=[1.25,.86,.02]; B.box(1,0,.8,0,2,1.6,3.4,y); const g=B.mesh([FAC[0],CON,PLAIN],0);
  for(let i=0;i<lineCount();i++){ const m=i?new T3.Mesh(g.geometry,g.material):g; m.castShadow=m.receiveShadow=true; m.position.set(lineX+1.2,0,blockZ(i)); m.rotation.y=rr(-.06,.06); root.add(m); lineB.push(m); }
  for(let c=0;c<CREW;c++) loaders.push(take('loader',mkLoader)); lineFx(0); }
// They drive in when the line moves, and drive away when it is done. In between there are only the blocks.
// one round: drive to the block, lift it, carry it over, put it down
function lineFx(dt){
  if(!lineB.length) return; const J=lineJob, n=lineB.length, m=Math.ceil(n/CREW);
  const X=x=>clamp(x,-HX+1.2,HX-1.2), AWAY=26;
  if(J) driveOff={t:0}; else if(driveOff&&(driveOff.t+=dt)>1.5) driveOff=null;
  for(let c=0;c<CREW;c++){
    const L=loaders[c], p=J?Math.min(m-.001,J.t/J.d*m):0, j=p|0, q=p-j, z=i=>blockZ(Math.min(n-1,Math.max(0,i)*CREW+c)), a=J?X(J.a):X(lineX), b=J?X(J.b):a;
    let x=a, zz=z(0), up=0;
    if(J){ for(let i=c,k=0;i<n;i+=CREW,k++){ { const x=k<j?b:a; lineB[i].position.set(x,bumpAt(x,blockZ(i)),blockZ(i)); } }
      const go=ss(0,.3,q), over=ss(.42,.84,q); x=q<.36?lerp(j?b:a-AWAY,a,go):lerp(a,b,over); zz=q<.36?lerp(z(j-1),z(j),j?go:1):z(j); up=ss(.32,.42,q)*(1-ss(.84,.95,q));
      const B=lineB[c+j*CREW]; if(B&&q>=.36) B.position.set(x,bumpAt(x,zz)+up*1.1,zz);
      if(rnd()<dt*26) puffs(x-6.4,3.2,zz+.7,rr(-1.5,0),rr(2,4),rr(-.5,.5),rr(1,2),.4,rr(1,1.8),[.1,.1,.1],.4,{k:.5}); if(rnd()<dt*18) puffs(x-5.6,.3,zz+rr(-1.5,1.5),rr(-3,0),rr(.2,1),rr(-1,1),rr(1,2),.6,rr(1.5,2.6),DUST,.3,{k:1}); }
    else if(!c) lineB.forEach((B,i)=>B.position.set(a,bumpAt(a,blockZ(i)),blockZ(i)));
    if(!J&&driveOff){ x=a-AWAY*ss(0,1.5,driveOff.t); zz=z(m-1); }
    L.visible=!!(J||driveOff); if(L.visible){ const y0=bumpAt(x-6.4,zz), y1=bumpAt(x-2.6,zz); L.position.set(x-4.3,(y0+y1)/2+(J?Math.abs(Math.sin(T*17+c))*.05:0),zz); L.rotation.set(-Math.atan2(y1-y0,3.8),Math.PI/2,0,'YXZ'); } L.traverse(o=>{ o.frustumCulled=false; }); }
}

// ---------- one click on the yellow line moves it as far as it can go. What it passes is yours to sell ----------
const lineCan=()=>state==='play'&&!lineJob&&availableRubble().length>0&&clearEdge()>lineX+.5;
function moveLine(){
  if(state!=='play') return false;
  if(lineJob||lineX<lineT-1e-6){ nope('The yellow line is moving','The machines carry one block after the other.'); return false; }
  if(!lineCan()){ const f=frontier(); nope('The yellow line cannot move',f?`${f.label} is in the way. Bring it down first.`:'It has reached the end of this area.'); return false; }
  lineT=clearEdge(); lineMoves++; pushAll({CAT:3}); say('The yellow line moved. For security.','Nobody moved except the line. People woke up on the wrong side of it.'); sfx.ok(); return true;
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
