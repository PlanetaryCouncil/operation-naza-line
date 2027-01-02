// ---------- the roads: how an ambulance gets to a house, and the people who clear the way for it ----------
// An ambulance never goes through the yellow blocks. It comes from the side of the line on which the house stands. Where the land ends there is
// no way in on that side: then it drives on the road in front of the houses, through the gate in the line, and up a street that is free.
// The way is a list of points (a.path). Moving it and guessing where it will be (ambAt) use the same step, so the aim stays true.
const ROADS=CONF.roads, CAR=7.8, lineEnd=()=>Math.max(lineX,lineT), landEnds=()=>zi===0||zi===ZONES.length-1, onTheRoad=z=>z>HZ+2;
const roadTo=(x0,x1)=>{ const P=[], n=Math.max(1,Math.ceil(Math.abs(x1-x0)/6)); for(let i=0;i<=n;i++){ const x=lerp(x0,x1,i/n); P.push([x,roadZ(x,CAR)]); } return P; };
// the nearest way between the houses, from z down to the road, on one side of the yellow line (1: in front of it)
function crossStreet(x,z,side){ const L=lineEnd(), shut=(c,o,w)=>o.z+(o.d||0)/2>z+.5&&Math.abs(c-o.x)<w+1.7, free=c=>!builds.some(b=>shut(c,b,b.w/2))&&!things.some(p=>p.st==='up'&&shut(c,p,p.r||1))&&!(YARD&&shut(c,YARD,YARD.w/2));
  for(let d=0;d<2*HX;d+=.5) for(const s of [1,-1]){ const c=x+d*s; if(Math.abs(c)<HX-1&&(side>0?c>L+4:c<L-4)&&free(c)) return c; } return side*(HX+3.5); }
function ambRoute(b){ const z=ambZ(b), here=b.x>lineEnd()?1:-1, from=landEnds()?sideOut():here;
  if(from===here){ const tx=b.x+from*2; return {tx,sd:from,path:[[from*(HX+40),z],[tx,z]]}; }
  const c=crossStreet(b.x,z,here), sd=c>=b.x?1:-1, tx=b.x+sd*2; return {tx,sd,cross:c,path:[...roadTo(from*(HX+40),c),[c,z],[tx,z]]}; }
// the way out, from wherever it is. While the line moves, what counts is the side on which it is now
function ambLeave(a){ const here=a.x>lineX?1:-1, out=landEnds()?sideOut():here, end=out*(HX+44); a.st='out'; a.i=1; a.cross=undefined;
  if(out===here){ a.path=onTheRoad(a.z)?roadTo(a.x,end):[[a.x,a.z],[end,a.z]]; return; }
  if(onTheRoad(a.z)){ a.path=roadTo(a.x,end); return; } const c=a.cross=crossStreet(a.x,a.z,here); a.path=[[a.x,a.z],[c,a.z],...roadTo(c,end)]; }
const ambStart=a=>{ if(a.path) return; a.i=0; if(a.st==='out') ambLeave(a); else a.path=[[a.tx??a.x,a.z]]; };
// what is left of a house lies on the road until somebody has cleared it
const inTheWay=(x,z)=>builds.some(b=>b.state==='down'&&!b.tent&&(b.swept||0)<1&&Math.abs(x-b.x)<b.w/2+3&&Math.abs(z-b.lane)<2.5);
const ambV=a=>Math.abs(a.x)>HX+2?60:(onTheRoad(a.z)?40:Math.abs(a.x-a.tx)>24?28:15)*(inTheWay(a.x,a.z)?ROADS.slows:1);
function ambStep(a,dt){ let s=ambV(a)*dt; while(s>1e-9){ const q=a.path[a.i]; if(!q) return true; const dx=q[0]-a.x,dz=q[1]-a.z,l=Math.hypot(dx,dz); if(l>1e-6) a.dir=Math.atan2(dx,dz); if(l<=s){ a.x=q[0]; a.z=q[1]; a.i++; s-=l; } else { a.x+=dx/l*s; a.z+=dz/l*s; s=0; } } return a.i>=a.path.length; }
function ambAt(t){ const a={...amb}; ambStart(a); for(let s=0;s<t;s+=.05){ if(a.st==='dig'){ if(T+s-a.t>7) ambLeave(a); } else if(ambStep(a,.05)&&a.st==='in'){ a.st='dig'; a.t=T+s; } } return {x:clamp(a.x,-HX,HX),z:a.z}; }
// the yellow line starts to move over the place where it stands, or over the street it wanted to take: it gets away first
function lineComes(a){ if(!lineJob||a.job===lineJob||a.x<lineX) { a.job=lineJob; return; } a.job=lineJob; const L=lineEnd()+3;
  if(a.st!=='out'){ if(a.tx<L) ambLeave(a); else if(a.cross<lineEnd()+4){ const c=a.cross=crossStreet(a.b.x,ambZ(a.b),1), z=ambZ(a.b); a.path=onTheRoad(a.z)?[...roadTo(a.x,c),[c,z],[a.tx,z]]:[[a.x,a.z],[a.tx,z]]; a.i=1; } } else ambLeave(a); }

// ---------- some neighbours clear the road with their hands. They come out of the houses nearby, and they can be hit like everybody else ----------
// Numbers and texts: "roads" and "roads_say" in rules.json. In the picture the stones go back onto the heap one by one (sweep).
let roadSaid=false; const clearers=b=>crowd.filter(c=>c.kind==='clear'&&c.job===b);
const behind=b=>b.x<lineEnd()+2;
function callOut(b){ const near=builds.filter(o=>o.state==='up'&&!o.ward&&!behind(o)).map(o=>[Math.abs(o.x-b.x)+(Math.abs(o.lane-b.lane)>3?30+Math.abs(o.lane-b.lane):0),o]).filter(q=>q[0]<ROADS.from_within).sort((p,q)=>p[0]-q[0]); let n=0;
  for(const [,o] of near) for(const p of o.res.slice()){ if(n>=ROADS.people) return n; if(!p.alive||p.trap||p.press||p.child||p.age>65||rnd()<.5) continue;
    const x=clamp(b.x+rr(-.45,.45)*b.w,lineEnd()+2,HX-1), z=b.lane+rr(-1.3,1.3), side=(o.x+b.x>0?1:-1)*(HX-1.4), out=[[o.x+rr(-.3,.3)*o.w,o.lane],...(Math.abs(o.lane-b.lane)>3?[[side,o.lane],[side,z]]:[])];
    p.act='clearing the road with their hands'; outer(p,{kind:'clear',job:b,b:o,from:1,t0:T+n*.5,path:[doorOf(o),...out,[x,z],...out.slice().reverse(),doorOf(o)],stop:out.length+1}); n++; } return n; }
function roadsReset(){ for(const b of builds) b.swept=b.calls=b.stones=b.clean=undefined; }
function updateRoads(dt){ for(const b of builds){ if(b.state!=='down'||b.tent||b.swept>=1&&(sim||b.clean)) continue; if(!(b.swept>=1)){ b.calls??=T+ROADS.first_after; const L=clearers(b), at=L.filter(c=>c.wait>T).length;
      if(at){ b.swept=Math.min(1,(b.swept||0)+dt*at/ROADS.people/ROADS.takes); if(b.swept>=1) for(const c of L) c.wait=Math.min(c.wait,T); if(!roadSaid&&!sim&&T>capT){ roadSaid=true; say(...CONF.roads_say.first,7); } }
      else if(!L.length&&T>b.calls&&!behind(b)){ b.calls=T+ROADS.again_after; callOut(b); } }
    if(!sim&&b.swept>0) sweep(b); } }
// the picture: whatever lies on a road is lifted back onto the heap. Only after the ruin has come to rest
function sweep(b){ if(b.g||!b.mesh||!b.mesh.visible||T-(b.sweptT||-9)<.25) return; b.sweptT=T;
  if(!b.stones){ b.stones=[]; const lanes=[...new Set(builds.map(o=>o.lane))], on=(x,z)=>(z>HZ-2.5||lanes.some(l=>Math.abs(z-l)<2.5))&&Math.abs(x)<HX+6&&!builds.some(o=>Math.abs(x-o.x)<o.w/2+.4&&Math.abs(z-o.z)<o.d/2+.4);
    const take_=(m,L)=>{ const A=m.geometry.attributes.position; for(const [s,e] of L){ let x=0,z=0,y=0; for(let j=s;j<e;j++){ x+=A.array[j*3]; y+=A.array[j*3+1]; z+=A.array[j*3+2]; } const n=e-s||1; if(y/n<2.4&&on(x/n,z/n)) b.stones.push([A,s,e,x/n,y/n,z/n]); } };
    const C=b.pcs, n=b.mesh.geometry.attributes.position.count; take_(b.mesh,C.map((c,i)=>[c.s,i+1<C.length?C[i+1].s:n])); const r=rubble.find(r=>r.b===b); if(r&&r.loose) take_(r.m,r.loose); b.stones.sort((p,q)=>p[3]-q[3]); b.stoneN=b.stones.length; for(let i=DB.length-1;i>=0;i--) if(on(DB[i].x,DB[i].z)&&Math.hypot(DB[i].x-b.x,DB[i].z-b.z)<b.w+6) DB.splice(i,1); }
  const left=Math.floor(b.stoneN*(1-b.swept)), top=heapTop(b), dirty=new Set(); while(b.stones.length>left){ const [A,s,e,x,y,z]=b.stones.pop(), dx=b.x+rr(-.36,.36)*b.w-x, dz=b.z+rr(-.36,.36)*b.d-z, dy=top*rr(.5,.85)-y; for(let j=s;j<e;j++){ A.array[j*3]+=dx; A.array[j*3+1]+=dy; A.array[j*3+2]+=dz; } dirty.add(A); if(rnd()<.2) puffs(x,.3,z,rr(-1,1),rr(.3,1),rr(-1,1),rr(.6,1.2),.5,1.4,DUST,.3,{k:1}); } for(const A of dirty) A.needsUpdate=true; if(b.swept>=1) b.clean=1; }
