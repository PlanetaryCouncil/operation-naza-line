// ---------- one country, five areas ----------
// The area you play is always at the centre of the world (x 0, z 0). When you move on, the whole world shifts left by one area:
// the ruins you made stay where they were, the next area is already standing on the right, and the camera travels from one to the other.
// The world is only scenery. In sim there is none, and no rule may depend on it.
const GAP=16; let cur=null, past=[], nxt=null, land=null, trip=null, camX=0, camS=0, expo=1;
const zoneMain=z=>{ if(z.camp) return 0; const g=z.gap+.8; let y=-zoneHZ(z)+3.5; for(let j=0;j<=z.main;j++) y+=z.rows[j]*3.5+(j===z.main?(z.st||8.5)/2:g); return y; };
const ZX=[0]; for(let i=1;i<ZONES.length;i++) ZX[i]=ZX[i-1]+zoneHX(ZONES[i-1])+GAP+zoneHX(ZONES[i]);
const X0=-zoneHX(ZONES[0])-19, X1=ZX.at(-1)+zoneHX(ZONES.at(-1))+19;
const widthAt=x=>{ let a=zoneHZ(ZONES[0]); for(let i=1;i<ZONES.length;i++){ const e=ZX[i]-zoneHX(ZONES[i])-GAP/2; a=lerp(a,zoneHZ(ZONES[i]),ss(e-9,e+9,x)); } return a; };
const trash=R=>{ scene.remove(R); R.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material.own){ o.material.map.dispose(); o.material.dispose(); } }); };
const setIds=(o,on)=>{ for(const b of o.builds){ const a=b.mesh.geometry.attributes.aId; a.array.fill(on?b.n:0); a.needsUpdate=true; } };
const lightsOf=z=>({c:new T3.Color(z.sun[0]),i:z.sun[1],p:V(...z.sun[2]).multiplyScalar(1.6),s:new T3.Color(z.sky[0]),g:new T3.Color(z.sky[1]),k:z.sky[2],e:z.ex});
function setLights(a,b,u){ sun.color.copy(a.c).lerp(b.c,u); sun.intensity=lerp(a.i,b.i,u); sun.position.copy(a.p).lerp(b.p,u); sun.position.x+=camX; sun.target.position.x=camX; sky.color.copy(a.s).lerp(b.s,u); sky.groundColor.copy(a.g).lerp(b.g,u); sky.intensity=lerp(a.k,b.k,u); expo=lerp(a.e,b.e,u); skyLight(); }

function activate(o){ cur=o; ({root,builds,things,LOTS,MAIN,YARD,HX,HZ}=o); moving=[]; zi=o.i; zone=ZONES[zi]; root.position.x=0; root.visible=true; scene.add(root); setIds(o,true); decalReset(); rubbleReset(); camX=0; panXt=panZt=0; camS=HX+HZ; const L=lightsOf(zone); setLights(L,L,1);
  const c=sun.shadow.camera, r=Math.hypot(HX,HZ)+26; c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=10;c.far=520;c.updateProjectionMatrix(); }
function emptyWorld(){ dropAll(); if(cur) trash(cur.root); if(nxt) trash(nxt.root); for(const R of past) trash(R); cur=nxt=null; past=[]; trip=null; if(land) land.visible=false; }
function buildZone(i){ emptyWorld(); activate(makeZone(i)); if(sim) return; for(let k=i-1,x=0;k>=Math.max(0,i-2);k--){ const R=ruinsOf(k); x-=zoneHX(ZONES[k+1])+GAP+zoneHX(ZONES[k]); R.position.x=x; past.push(R); } neighbours(); }
function neighbours(){ if(!land) land=mkLand(); land.visible=true; land.position.x=-ZX[zi]; if(zi+1<ZONES.length){ nxt=makeZone(zi+1); nxt.off=ZX[zi+1]-ZX[zi]; nxt.root.position.x=nxt.off; setIds(nxt,false); nxt.root.visible=false; scene.add(nxt.root); } }
// Fog of war: what comes next is not shown, so nothing tall stands in the way when you look from that side.
// The next area is already built, but hidden under a low bank of fog (drawn in the last shader, `fw`). The fog draws back while the camera travels.
// It lies all around the area, from the first one on (`fr`). Only the ruins behind you stay clear. It begins behind the wall, so the wall can be seen.
const FOG_BACK=16, FOG_FRONT=29, FOGH=7, fogEdge=()=>{ const u=trip?1-camX/trip.x:1; return lerp(-HX-GAP/2,HX+GAP/2,u); };
function fogSet(){ const on=zi+1<ZONES.length||!!trip; U.fw.value.set(on?fogEdge():HX+FOG_FRONT,X1-ZX[zi]+30,Math.max(...ZONES.slice(zi).map(zoneHZ))+16,on?FOGH:0); const past_=zi>0||!!trip; U.fr.value.set(FOG_BACK,FOG_FRONT,past_?9e3:FOG_FRONT,1); }
// leave this area behind and make the next one the centre. Returns how far the world moved
function moveOn(){ const D=ZX[zi+1]-ZX[zi]; if(sim){ buildZone(zi+1); return D; }
  settleAll(); const o=cur, was={x:-D,s:HX+HZ,l:lightsOf(zone),t:0}; for(const r of rubble){ r.m.scale.y=1; } lineOff(); setIds(o,false); root.traverse(m=>{ if(m.isMesh){ m.geometry.computeBoundingSphere(); m.frustumCulled=true; } });
  past.unshift(o.root); o.root.gone=o.builds.map(b=>b.mesh); for(const R of past) R.position.x-=D; if(past[1]&&past[1].gone){ for(const m of past[1].gone){ past[1].remove(m); m.geometry.dispose(); } past[1].gone=null; } if(past.length>2) trash(past.pop());
  const n=nxt||makeZone(zi+1); nxt=null; activate(n); neighbours(); trip=was; camX=-D; camS=was.s; return D; }
function travel(dt){ if(!trip){ camX=0; camS=HX+HZ; const L=LIT[zi]||(LIT[zi]=lightsOf(zone)); setLights(L,L,1); return; } trip.t+=dt; const u=ss(.5,5.2,trip.t); camX=trip.x*(1-u); camS=lerp(trip.s,HX+HZ,u); setLights(trip.l,lightsOf(zone),u); if(u>=1) trip=null; }

// ruins of an area nobody saw fall (developer mode)
const borrow=(i,f)=>{ const k=[LOTS,MAIN,YARD,HX,HZ]; layout(ZONES[i]); const R=f(ZONES[i]); [LOTS,MAIN,YARD,HX,HZ]=k; scene.add(R); return R; };
const ruinsOf=i=>borrow(i,z=>{ const R=new T3.Group(); R.add(groundOf(z));
  if(z.camp){ const B=new GB(); for(const l of LOTS) for(let q=0;q<9;q++){ const k=rr(.1,.45); B.box(2,l.x+rr(-6,6),rr(.1,.3),l.z+rr(-6,6),rr(1.4,3.6),.12,rr(1.2,3.4),pick([[.8,.8,.78],[.2,.34,.6],[.6,.55,.46]]).map(v=>v*k),rr(-.12,.12),rnd()*3,rr(-.12,.12)); } R.add(B.mesh([FAC[0],CON,PLAIN],0)); return R; } // burnt canvas
  LOTS.forEach((l,n)=>makeRubble({x:l.x,z:l.z,w:l.bx*3.5,d:l.bz*3.5,fl:lerp(...z.fl,.5),n,seed:n*7.3},R)); return R; });

// The street turns inland twice. Blend the distance to the shore across the area boundaries.
function shoreDistance(x){
  let coast=0;
  ZONES.forEach((z,i)=>{
    if(z.coast) coast=Math.max(coast,1-ss(zoneHX(z)*.65,zoneHX(z)+GAP+24,Math.abs(x-ZX[i])));
  });
  return lerp(146,17,coast);
}
// in front of the harbour the beach is flat, so that the water of the basin covers it
const inPort=x=>ZONES.some((z,i)=>z.open==='harbour'&&Math.abs(x-ZX[i])<zoneHX(z));
let seaT=null; function mkLand(){ const L=new T3.Group(), S=4.5, xa=X0-280, xb=X1+280, za=-230, zb=230, nx=Math.ceil((xb-xa)/S), nzz=Math.ceil((zb-za)/S), P=[],C=[],UV=[],I=[];
  const field=(x,z)=>nz((x/13|0)*37+900,(z/9|0)*53+900);
  for(let j=0;j<=nzz;j++) for(let i=0;i<=nx;i++){ const x=xa+i*S,z=za+j*S,h=widthAt(x),s=z+h+shoreDistance(x)+5*(nz(x*.9+600,30)-.5),q=z-h,n=nz(x*2.1+500,z*2.1+500),inn=x>X0&&x<X1; let c,y=-.14; const f=field(x+500,z+500);
    if(s<0){ c=[.42,.37,.28]; y=Math.max(-7,-.14+s*.16); } else if(s<8) c=[.80,.70,.52]; else if(q>28||!inn){ c=f<.3?[.52,.45,.28]:f<.62?[.72,.56,.37]:[.80,.64,.44]; if(q>40||!inn) y+=2.6*Math.max(0,nz(x*1.3+300,z*1.7+300)-.45); } else if(q>9) c=[.74,.58,.40]; else c=f<.3?[.43,.38,.25]:f<.6?[.58,.47,.33]:[.68,.56,.40];
    if(Math.abs(z)>h+5&&s>8&&q<9&&!(z<0&&inPort(x))) y+=n*.8; const k=.72+.5*n; P.push(x,y,z); C.push(c[0]*k,c[1]*k,c[2]*k); UV.push(x/21,z/21); }
  for(let j=0;j<nzz;j++) for(let i=0;i<nx;i++){ const a=j*(nx+1)+i; I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2); }
  const G=new T3.BufferGeometry(); G.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3)); G.setAttribute('color',new T3.BufferAttribute(new Float32Array(C),3)); G.setAttribute('uv',new T3.BufferAttribute(new Float32Array(UV),2)); G.setAttribute('aId',new T3.BufferAttribute(new Float32Array(P.length/3),1)); G.setIndex(new T3.BufferAttribute(new Uint32Array(I),1)); G.computeVertexNormals();
  const gt=mk(512), gx=gt.getContext('2d'); gx.fillStyle='#eee'; gx.fillRect(0,0,512,512); grain(gt,(a,b)=>.7+.4*nz(a,b)+.18*(rnd()-.5)); const gm=new T3.Mesh(G,new T3.MeshStandardMaterial({map:tex(gt,1,1),vertexColors:true,roughness:1,envMapIntensity:.5})); gm.receiveShadow=true; gm.frustumCulled=false; L.add(gm);
  const wt=GN.clone(); wt.wrapS=wt.wrapT=T3.RepeatWrapping; wt.repeat.set((xb-xa)/40,9); seaT=wt; const sg=new T3.PlaneGeometry(xb-xa,330); sg.rotateX(-Math.PI/2); sg.setAttribute('aId',new T3.BufferAttribute(new Float32Array(sg.attributes.position.count),1)); const sea=new T3.Mesh(sg,new T3.MeshStandardMaterial({color:0x1d5a68,roughness:.28,normalMap:wt,normalScale:new T3.Vector2(.7,.7),envMapIntensity:1.5})); sea.position.set((xa+xb)/2,-.5,-widthAt(0)-17-165+30); sea.frustumCulled=false; L.add(sea);
  const B=new GB(), Q=new GB(), con=[.66,.65,.62], y=.03;
  // the road, from wall to wall
  const road=(x0,z0,x1,z1)=>{ const w=3.5; Q.quad(1,[x0,y,z0+w,x1,y,z1+w,x1,y,z1-w,x0,y,z0-w],[0,1,0],[0,0,(x1-x0)/8,0,(x1-x0)/8,1,0,1],[.42,.40,.37]); }; road(X0,zoneMain(ZONES[0]),-zoneHX(ZONES[0])+.5,zoneMain(ZONES[0])); for(let i=0;i<ZONES.length-1;i++) road(ZX[i]+zoneHX(ZONES[i])-.5,zoneMain(ZONES[i]),ZX[i+1]-zoneHX(ZONES[i+1])+.5,zoneMain(ZONES[i+1])); road(ZX.at(-1)+zoneHX(ZONES.at(-1))-.5,0,X1,0);
  mkWall(L,B);
  // Rows of olive trees break up the dry fields behind the inland neighbourhoods.
  for(let x=X0+6;x<X1;x+=9){
    for(let d=15;d<30&&d<shoreDistance(x)-28;d+=10){ // further back they would only be shapes in the fog
      if(nz(800+x*.8,520+d*1.9)<.46) continue;
      if([-24,-12,12,24].some(dx=>widthAt(x+dx)+shoreDistance(x+dx)<widthAt(x)+d+20)) continue;
      const z=-widthAt(x)-d, h=2.1+.9*nz(620+x,d), r=h*.8;
      B.cyl(2,x,0,z,.34,.18,h,[.24,.15,.09],6);
      B.ball(2,x,h,z,r,[.2,.24,.1],.79);
      B.ball(2,x+r*.6,h+.3,z+.45,r*.72,[.32,.35,.16],.84);
    }
  }
  // between the houses and the sea, and between the houses and the fence. Never in the water of the harbour: a palm and two tanks stood there, and their shadows looked like sharks
  const wet=(x,z)=>z<0&&[-4,0,7].some(d=>inPort(x+d));
  const free=()=>{ const x=rr(X0+4,X1-4), h=widthAt(x), sd=rnd()<.6?-1:1; return [x,sd<0?-(h+rr(3.5,8)):h+rr(15.6,16)]; }; // the strip in front of the houses stays free: it is the road (LANE in g3.js)
  for(let i=0;i<13;i++){ const [x,z]=free(), h=rr(4,6.5), b=rr(-.12,.12); if(i>3||z<0&&shoreDistance(x)<32) continue; B.cyl(2,x,0,z,.24,.15,h,[.34,.26,.18],6); for(let k=0;k<7;k++){ const a=k*.9+b*9; B.box(2,x+Math.cos(a)*1.15,h+.05,z+Math.sin(a)*1.15,2.6,.07,.5,[.17,.27,.1],0,-a,-.32); } }
  for(let i=0;i<9;i++){ const [x,z]=free(), n=1+(rnd()*3|0); if(!wet(x,z)) for(let k=0;k<n;k++) B.cyl(2,x+k*3.1,.1,z-3,1.5,1.5,6,[.8,.83,.82],10,1); }
  for(let i=0;i<300;i++){ const far_=i%3===0, x=rr(X0+4,X1-4), h=widthAt(x), z=far_?h+rr(29,75):rnd()<.55?-(h+rr(3,9)):h+rr(14.2,17), r=rr(.3,.95), c=pick([[.66,.6,.36],[.78,.66,.42],[.56,.55,.32]]); if(!wet(x,z)) B.ball(2,x,r*.3,z,r,c,.55); }
  for(let i=0;i<90;i++){ const x=rr(X0+4,X1-4), h=widthAt(x), z=i%3?h+rr(30,80):h+rr(4,9.5), r=rr(.8,i%3?4.5:1.7); B.ball(1,x,-r*.12,z,r,[.92,.74,.52],.38); }
  for(let i=0;i<20;i++){ const [x,z]=free(), q=[rr(2.6,4.4),rr(2.4,3.6),rr(-.3,.3),rr(-.08,.08),rr(-.3,.3)]; if(wet(x,z)||i%5||z<0) continue; /* only a few, and none on the beach: the author found the shacks too many */ B.box(1,x,1.3,z,q[0],2.6,q[1],[.7,.66,.58],0,q[2]); B.box(2,x,2.7,z,4.6,.1,3.8,[.4,.42,.43],q[3],q[4]); }
  for(let i=0;i<46;i++){ const x=rr(X0+4,X1-4); if(shoreDistance(x)>26||inPort(x)) continue; const z=-widthAt(x)-shoreDistance(x)+rr(2,6), a=rr(-.5,.5), c=pick([[.2,.42,.62],[.75,.73,.66],[.62,.2,.14],[.2,.45,.36]]); B.box(2,x,.45,z,1.3,.6,4.2,c,0,a); B.box(2,x,.8,z,.9,.12,3.6,[.35,.27,.18],0,a); }
  for(const q of [B,Q]){ const m=q.mesh([FAC[0],CON,PLAIN],0); if(q===Q) m.castShadow=false; L.add(m); } scene.add(L); return L; }

// ---------- the people who ran: they walk to the next area, and it fills up ----------
// moved: everyone who left an area and has no home yet. {p: the person, h: the building that will take them in, on: they walk past it}
let moved=[]; const ONWARD=.35, room=b=>b.tent?12:Math.ceil((b.total-(b.guests||0))*.6)-(b.due||0), toLast=()=>zi+2>=ZONES.length;
const NEWACT=['sleeping in a stranger\'s kitchen','sharing one room with eleven people','holding the only bag','asking if this street is safe','looking for water','still wearing the shoes from the first street','keeping the door key of a house that is gone'];
const whereTo=()=>toLast()?`They will be sent to ${ZONES.at(-1).name}. It is the last area.`:`They will be sent to ${ZONES[zi+1].name}. ${ZONES[zi+1].name} is next.`;
function leftArea(p,x,z){ displaced++; p.runs=(p.runs||0)+1; walkOn({p},x,z); }
function walkOn(m,x,z){ m.h=null; m.on=!toLast()&&rnd()<ONWARD; moved.push(m); if(sim||!nxt||x===undefined) return; if(!m.on){ const L=nxt.builds.filter(b=>room(b)>0); if(L.length){ m.h=pick(L); m.h.due=(m.h.due||0)+1; } }
  const gx=HX+GAP/2+rr(-5,5), o=nxt.off, b=m.h, zt=b?b.lane:nxt.MAIN; outer(m.p,{kind:'walk',path:[[x,z],[Math.max(x,gx),z],[Math.max(x,gx),zt+rr(-1,1)],[b?o+b.x+rr(-.5,.5)*b.w:m.on?o+nxt.HX+rr(2,10):gx+rr(-3,3),zt+rr(-1.4,1.4)]]}); }
// call before the area is cleared away: nobody who is outside may be lost
function gather(){ const pos=new Map(); for(const c of crowd){ if(!c.p.alive) continue; pos.set(c.p,[c.x,c.z]); if(c.kind==='leave'||c.kind==='come'||(c.kind==='aid'||c.kind==='clear')&&c.b){ if(c.kind==='leave') displaced++; c.p.runs=(c.p.runs||0)+1; moved.push({p:c.p}); } } return pos; }
function arrive(D,pos){ const L=moved.filter(m=>m.p.alive); moved=[]; let n=0; for(const b of builds) b.due=0; for(const m of L){ const p=m.p, at=pos.get(p); let b=m.h&&m.h.state==='up'&&builds.includes(m.h)&&room(m.h)>0?m.h:null; if(!b&&!m.on||zi===ZONES.length-1&&!b){ const F=builds.filter(b=>room(b)>0); if(F.length) b=pick(F); }
    if(!b){ if(zi===ZONES.length-1) moved.push(m); else walkOn(m,at?at[0]-D:-HX,at?at[1]:MAIN); continue; } b.due++; n++; p.act=p.age<4?p.act:pick(NEWACT); const x=at?at[0]-D:-HX-rr(2,10), z=at?at[1]:b.lane+rr(-1,1), path=[[x,z]]; if(x<-HX) path.push([-HX-rr(1,4),z],[-HX-rr(1,4),b.lane+rr(-1,1)]); path.push([b.x+rr(-.3,.3)*b.w,b.lane+rr(-.5,.5)],doorOf(b)); outer(p,{kind:'come',b,t0:T+rr(0,2.5),path}); } return n; }
const doorOf=b=>[b.x+rr(-.3,.3)*b.w,b.z+(b.lane-b.z)*.5];
function settle(c){ let b=c.b; if(b.state!=='up'){ const L=builds.filter(b=>b.state==='up'); if(!L.length){ moved.push({p:c.p}); return true; } b=c.b=L.sort((p,q)=>Math.hypot(p.x-c.x,p.z-c.z)-Math.hypot(q.x-c.x,q.z-c.z))[0]; c.path.push([b.x+rr(-.3,.3)*b.w,b.lane],doorOf(b)); return false; }
  const p=c.p, k=pick(b.chunks); p.ch=k; p.x=k.x+rr(-1.4,1.4); p.y=b.tent?.9:k.f*3.2+1.2; p.z=k.z+rr(-1.4,1.4); b.res.push(p); b.guests=(b.guests||0)+1; b.total++; if(p.child) b.kids++; return true; }
const onTheWay=()=>crowd.reduce((n,c)=>n+(c.kind==='come'&&c.p.alive),0);
