
// ---------- smoke, fire, dust ----------
let T=0, sim=false; // T is game time in seconds
const PMAX=7600, P=[]; // particles
const PG=new T3.InstancedBufferGeometry(); PG.setAttribute('position',new T3.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); PG.setIndex([0,1,2,0,2,3]);
const pA=new T3.InstancedBufferAttribute(new Float32Array(PMAX*4),4), pB=new T3.InstancedBufferAttribute(new Float32Array(PMAX*4),4), pC=new T3.InstancedBufferAttribute(new Float32Array(PMAX*3),3); for(const a of [pA,pB,pC]) a.setUsage(T3.DynamicDrawUsage); PG.setAttribute('iA',pA); PG.setAttribute('iB',pB); PG.setAttribute('iC',pC);
const puff=(()=>{ const c=mk(512),x=c.getContext('2d'),d=x.createImageData(512,512),p=d.data; for(let j=0,i=0;j<512;j++) for(let k=0;k<512;k++,i+=4){ const tx=k>>8,ty=j>>8, u=(k&255)/127.5-1,v=(j&255)/127.5-1, o=(tx+ty*2)*131, n=nz(k*.8+o,j*.8+o*3)*.62+nz(k*2.1+o*2,j*2.1)*.38, r=Math.hypot(u,v), a=clamp((1-r*1.02)*2.6-(1-n)*1.05,0,1); p[i]=a*255; p[i+1]=n*255; p[i+2]=clamp(1-r,0,1)*255; p[i+3]=255; } x.putImageData(d,0,0); return tex(c,0); })();
const PM=new T3.ShaderMaterial({uniforms:{t:{value:puff},tG:{value:null},res:{value:new T3.Vector2()},sunC:{value:new T3.Color()},skyC:{value:new T3.Color()}},transparent:true,depthWrite:false,blending:T3.CustomBlending,blendEquation:T3.AddEquation,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 iA,iB; attribute vec3 iC; varying vec2 vU,vL; varying vec4 vC; varying float vZ,vK,vS;
  void main(){ vec4 mv=modelViewMatrix*vec4(iA.xyz,1.); float c=cos(iC.x),s=sin(iC.x); vec2 q=mat2(c,s,-s,c)*position.xy; mv.xy+=q*iA.w; vZ=-mv.z; mv.xyz*=1.-min(iA.w*1.1,9.)/vZ; vZ=-mv.z; vS=iA.w; vL=q; vU=(position.xy*.5+.5)*.496+.002+vec2(mod(iC.y,2.),floor(iC.y/2.))*.5; vC=iB; vK=iC.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader:`uniform sampler2D t,tG; uniform vec2 res; uniform vec3 sunC,skyC; varying vec2 vU,vL; varying vec4 vC; varying float vZ,vK,vS;
  void main(){ vec3 p=texture2D(t,vU).rgb; float d=texture2D(tG,gl_FragCoord.xy/res).b; float soft=d>0.?clamp((d-vZ)/(vS*.45+.25),0.,1.):1.; float a=p.r*vC.a*soft; if(a<.003) discard;
    if(vK>.5){ float h=p.b; gl_FragColor=vec4(vC.rgb*(p.r*.7+h*h*1.3)*vC.a*soft,0.); }
    else { float l=clamp(.52+.42*vL.y+.55*(p.g-.5),.1,1.25); gl_FragColor=vec4(vC.rgb*(skyC*.62+sunC*l*.72)*a,a); } }`});
const PMesh=new T3.Mesh(PG,PM); PMesh.frustumCulled=false; PMesh.layers.set(1); PMesh.renderOrder=9; scene.add(PMesh);
function puffs(x,y,z,vx,vy,vz,life,s0,s1,c,a,o={}){ if(P.length>=PMAX) return; P.push({x,y,z,vx,vy,vz,t:0,life,s0,s1,c,a,add:o.add?1:0,g:o.g||0,k:o.k??1.2,fire:o.fire||0,rot:rnd()*6.28,w:rr(-.35,.35),tile:rnd()*4|0}); }
const grey=(a,b)=>{ const k=rr(a,b); return SMOKE.map(v=>v*k); };
const DUST=[.60,.54,.46], SMOKE=[.085,.08,.078], WHITE=[.93,.94,.95];
function updateParts(dt){ for(let i=P.length-1;i>=0;i--){ const p=P[i]; p.t+=dt; if(p.t>=p.life){ P[i]=P[P.length-1]; P.pop(); continue; } const d=Math.exp(-p.k*dt); p.vx*=d; p.vy=p.vy*d-p.g*dt; p.vz*=d; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; if(p.y<.15&&p.vy<0){ p.y=.15; p.vy*=-.1; } p.rot+=p.w*dt; } }
const _cf=V(), _cp=V();
function syncParts(){ cam.getWorldDirection(_cf); for(const p of P) p.d=p.x*_cf.x+p.y*_cf.y+p.z*_cf.z; P.sort((a,b)=>b.d-a.d); const A=pA.array,B=pB.array,C=pC.array; let i=0;
  for(const p of P){ const u=p.t/p.life, s=p.s0+(p.s1-p.s0)*(1-(1-u)*(1-u)); let a=p.a*(1-u)*Math.min(1,u*14+.25), c=p.c; A[i*4]=p.x;A[i*4+1]=p.y;A[i*4+2]=p.z;A[i*4+3]=s;
    if(p.fire){ const h=1-u; B[i*4]=p.fire*(h*h*7+.25); B[i*4+1]=p.fire*(h*h*h*3.6+.05); B[i*4+2]=p.fire*h*h*h*h*1.5; a=p.a*h; } else { B[i*4]=c[0];B[i*4+1]=c[1];B[i*4+2]=c[2]; } B[i*4+3]=a; C[i*3]=p.rot;C[i*3+1]=p.tile;C[i*3+2]=p.add; i++; }
  PG.instanceCount=i; pA.needsUpdate=pB.needsUpdate=pC.needsUpdate=true; PMesh.visible=i>0; }

// flying lumps
const DN=800, DB=[]; const dG=new GB(); dG.box(1,0,0,0,1,1,1,[1,1,1],0,0,0,.16); const DM=(()=>{ const m=dG.mesh([FAC[0],CON,PLAIN],0), I=new T3.InstancedMesh(m.geometry,[FAC[0],CON,PLAIN],DN); I.castShadow=I.receiveShadow=true; I.frustumCulled=false; I.count=0; scene.add(I); return I; })(); let dN=0;
function lump(x,y,z,vx,vy,vz,s,trail){ const o={x,y,z,vx,vy,vz,s:[s*rr(.6,1.5),s*rr(.4,1),s*rr(.6,1.4)],q:new T3.Quaternion().random(),ax:V(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),w:rr(2,11),rest:0,trail}; if(DB.length<DN) DB.push(o); else { DB[dN%DN]=o; dN++; } }
function updateLumps(dt){ for(const o of DB){ if(o.rest) continue; o.vy-=20*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.z+=o.vz*dt; if(o.trail&&!sim&&rnd()<dt*30) puffs(o.x,o.y,o.z,0,0,0,.9,.25,1.1,DUST,.35); if(o.y<o.s[1]*.4){ o.y=o.s[1]*.4; if(Math.abs(o.vy)<2.5) o.rest=1; o.vy*=-.28; o.vx*=.5; o.vz*=.5; o.w*=.4; } if(o.y<-90) o.rest=1; o.q.multiply(_q.setFromAxisAngle(o.ax,o.w*dt)); } }
const _s=V(); function syncLumps(){ let i=0; for(const o of DB){ _m.compose(_v.set(o.x,o.y,o.z),o.q,_s.set(...o.s)); DM.setMatrixAt(i++,_m); } DM.count=i; DM.instanceMatrix.needsUpdate=true; }

// scorch marks and craters
const scorch=(()=>{ const c=mk(256),x=c.getContext('2d'),d=x.createImageData(256,256),p=d.data; for(let j=0,i=0;j<256;j++) for(let k=0;k<256;k++,i+=4){ const u=k/127.5-1,v=j/127.5-1,r=Math.hypot(u,v),an=Math.atan2(v,u), n=nz(k*1.6,j*1.6), ray=nz((an+3.15)*70,40)*.5, a=clamp((1-r-ray*.42)*2.1-(1-n)*.55,0,.93), l=r<.26?70:20; p[i]=l+n*26;p[i+1]=l*.92+n*22;p[i+2]=l*.82+n*18;p[i+3]=a*255; } x.putImageData(d,0,0); return tex(c,1); })();
const DCM=new T3.MeshStandardMaterial({map:scorch,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}); let decN=0;
const decalReset=()=>{ decN=0; }, decal=(x,z,r)=>{ if(sim||!root||decN>110||whereIs(x,z)==='sea') return; if(Math.abs(x)<=HX&&Math.abs(z)<=HZ) r=Math.min(r,HX-Math.abs(x)+3,HZ-Math.abs(z)+3); const G=new T3.PlaneGeometry(2*r,2*r); G.rotateX(-Math.PI/2); G.rotateY(rnd()*6.28); const m=new T3.Mesh(G,DCM); m.position.set(x,.035+decN*.0006,z); m.layers.set(1); m.receiveShadow=true; m.renderOrder=1; root.add(m); decN++; };
let rubble=[]; const rubbleReset=()=>{ rubble=[]; smolder.length=0; };
const smolder=[]; // {x,y,z,r,t1}

function makeRubble(b,to){ const B=new GB(), w=b.w,d=b.d, top=Math.min(4.6,.9+b.fl*.42), N=9, hgt=(u,v)=>{ const e=Math.max(Math.abs(u),Math.abs(v)); return top*(1-ss(.35,1.12,e))*(.62+.75*nz(u*150+b.seed*9,v*150+b.n*40)); }, dust=[.6,.58,.55]; // grey and dark against the pale sand: a flat house must be seen at once
  const PT=(i,j)=>{ const u=(i/N*2-1)*1.22,v=(j/N*2-1)*1.22; return [b.x+u*w/2,hgt(u,v),b.z+v*d/2]; };
  for(let i=0;i<N;i++) for(let j=0;j<N;j++){ const A=PT(i,j),Q=PT(i,j+1),C=PT(i+1,j+1),D=PT(i+1,j), nx=(A[1]-D[1])/(w*.27),nzz=(A[1]-Q[1])/(d*.27),l=1/Math.hypot(nx,1,nzz), s=rr(.72,.95); B.quad(1,[...A,...Q,...C,...D],[nx*l,l,nzz*l],[i*.7,j*.7,i*.7,j*.7+.7,i*.7+.7,j*.7+.7,i*.7+.7,j*.7],dust.map(v=>v*s)); }
  const at=(e=1.2)=>{ const u=rr(-e,e),v=rr(-e,e); return [b.x+u*w/2,hgt(u,v),b.z+v*d/2]; };
  const loose=[]; for(let k=0;k<150;k++){ const [x,y,z]=at(k>105?1.6:1.2), q0=B.count, s=k>105?rr(.25,.9):rr(.35,1.7), l=rr(.34,.92); B.box(1,x,y+s*.15,z,s*rr(.7,1.7),s*rr(.25,.8),s*rr(.7,1.5),[l,l*.96,l*.9],rnd()*3,rnd()*3,rnd()*3,s*.12); if(k>105) loose.push([q0,B.count]); }
  for(let k=0;k<16;k++){ const [x,y,z]=at(1), l=rr(.55,.88); B.box(1,x,y+rr(.2,1.3),z,rr(2.2,5),.3,rr(1.8,4),[l,l*.98,l*.94],rr(-.85,.85),rnd()*3,rr(-.85,.85),.14); } // broken floors, standing at every angle
  for(let k=0;k<52;k++){ const [x,y,z]=at(); B.box(2,x,y+.6,z,.07,rr(1.2,3.6),.07,[.25,.15,.1],rr(-1.2,1.2),rnd()*3,rr(-1.2,1.2)); }
  for(let k=0;k<15;k++){ const [x,y,z]=at(); B.box(2,x,y+.32,z,rr(.6,1.9),rr(.05,.3),rr(.5,1.1),pick([[.6,.1,.09],[.13,.25,.48],[.8,.62,.2],[.78,.76,.72],[.2,.4,.33],[.75,.42,.48]]),rr(-.5,.5),rnd()*3,rr(-.5,.5)); }
  const M=B.mesh([FAC[0],CON,PLAIN],0); if(to){ to.add(M); return; } decal(b.x,b.z,Math.max(w,d)*1.02); M.scale.y=.01; root.add(M); rubble.push({m:M,b,k:0,loose}); }

// ---------- how a building comes down ----------
const ledger=[]; let outrage=0,money=4,saved=0,displaced=0,spentW=0,spentS=0,given=0,claimed=0,frozenN=0,dtaps=0, lastHit=null;
const fatigue=()=>Math.pow(CONF.outrage.each_new_area,zi)*(CONF.areas[zi].outrage??1)*(phone_?PHONE.outrage:1); // the world gets used to it, and it looks closer at some places
// unseen_: a carpet bombing at night. Nobody sees it: no outrage, and no support either
let unseen_=false; const unseen=w=>!!w.dark&&night, hidden=(u,f)=>{ const was=unseen_; unseen_=u; try{ f(); } finally{ unseen_=was; } };
function heat(n,b){ if(unseen_) return; outrage=clamp(outrage+n*fatigue()*liveMul(b)*(T<dampT?.5:1),0,100); }
// One carpet run makes one broadcast, even when the next run is already in the air.
const reported=n=>n<=1?n:.65*n+.35*Math.sqrt(n);
// The poll likes results: every person killed raises support at home. Whoever leaves no trace is not in the count, and not in the poll
function die(p,b,from,report){ if(!clean_&&from!=='drowned'&&from!=='protest') homeAdd(CONF.support.per_person_killed); p.alive=false; ledger.push({gone:clean_,name:p.name,age:p.age,ageStr:p.ageStr,child:p.child,medic:p.medic,press:p.press,runs:p.runs||0,act:p.act,kind:from,zone:zi}); const weight=report?reported(report.count+1)-reported(report.count):1;
  if(report) report.count++;
  if(!spared) heat(weight*HEAT*(clean_?CLEAN:1)*fellShare(b),b); if(from!=='cold'&&!clean_) claimed++; }
// clean_: the thermobaric bomb is burning. knocked: a falling building or a fire next door brings this one down. Nobody aimed at it, so nobody is blamed: tunnels, bad engineering
const fellShare=b=>knocked||b&&b.felled?CONF.outrage.building_knocked_down_by_another:1;
let blameN=0, blameT=-99; function blameTunnels(){ if(T-blameT<12) return; blameT=T; const id=['it-was-the-tunnels','it-was-the-engineering'][blameN++%2], c=cardAt(id); say(c.n,typeof c.t==='function'?c.t():c.t,6); byItself(id); }
let clean_=false, knocked=false; const CLEAN=CONF.weapons.find(w=>w.id==='thermo').outrage??1, counted=()=>ledger.reduce((n,l)=>n+(l.gone?0:1),0), missing=()=>ledger.length-counted(); // the counter only counts what it can find
let HEAT=CONF.outrage.per_death, dampT=0; // the same for every person
function killIn(b,test,frac=.86,report){ for(const p of b.res) if(p.alive&&!p.trap&&test(p)){ if(rnd()<frac){ die(p,b,'strike',report); b.dead++; } else p.trap=true; } }
function reportHit(b){ if(!lastHit||T-lastHit.t>1.4) lastHit={t:T,bs:[],x:b.x,z:b.z}; if(!lastHit.bs.includes(b)) lastHit.bs.push(b); lastHit.t=T; }
let DEMO={};
function landsOn(b,k){ if(!tall(b)) return null; let r=null,bd=b.h*.75; for(const o of builds){ if(o===b||o.state!=='up') continue; const dx=o.x-b.x,dz=o.z-b.z, al=dx*k.nx+dz*k.nz, ac=Math.abs(dx*k.nz-dz*k.nx), g=al-(k.nx?b.w+o.w:b.d+o.d)/2; if(al>0&&ac<(k.nx?b.d+o.d:b.w+o.w)*.36&&g<bd){ bd=g; r=o; } } return r; }
// A tower that falls on a building takes it down. If that one is tall it falls on in the same direction, and so on, without a limit.
let chainDead=0;
function topple(b,k){
  const o=landsOn(b,k); if(!o){ dominoEnd(b); return; }
  o.knocked=1; if(!b.chain) chainDead=0;
  impactLater(1.9,()=>{
    if(!sim) slam(b,o,k); if(o.state!=='up'){ dominoEnd(b); return; }
    const n0=ledger.length, at=o.chain=(b.chain||1)+1; // the last one in the row ends the chain while it is hit
    knocked=true; try{ hit(o,CONF.falling.damage_to_the_next_building,o.x-k.nx*o.w/2,Math.min(o.h,b.h*.4),o.z-k.nz*o.d/2,9,tall(o)?'domino':'bomb',undefined,k); } finally{ knocked=false; }
    chainDead+=ledger.length-n0;
    if(o.state==='up'){ if(!sim) floatT(`It fell on ${o.label}`,o.x,o.h,o.z); o.chain=0; dominoEnd(b); return; }
    const n=POINTS.domino*(at-1); pts+=n; if(!sim) floatT(`${at>2?`Domino ${at}`:`It fell on ${o.label}`}. +${n.toLocaleString('en-US')} points`,o.x,o.h,o.z);
    if(at===2) blameTunnels(); done('two'); if(at>=5) done('domino'); obey('topple'); obey('dominoes',at); if(!tall(o)) dominoEnd(o);
  });
}
// the last one is down: say what the whole row was
function dominoEnd(b){ const n=b.chain||1; b.chain=0; if(n<3) return; say(`${n} buildings, one missile. Every one of them blames the building before it.`,`${num(chainDead,'person').replace('persons','people')} died in buildings nobody aimed at.`,7); }
function hit(b,...a){ const was=onAirHit; if(onAir()&&live.b===b) onAirHit=b; try{ hit_(b,...a); } finally{ onAirHit=was; } }
function hit_(b,dmg,x,y,z,r,kind,report,push){ if(b.state!=='up') return; if(alight(b)) dmg=Math.max(dmg,b.hp); /* a house on fire falls at the next hit */ const low=hitSide(b,x,y,z,kind,push); if(b===live?.b&&onAir()) startCoverage('Live TV'); b.hp-=dmg; scorchB(b,x,y,z,r);
  const L=b.chunks.filter(c=>!c.st&&Math.hypot(c.x-x,(c.y-y)*.9,c.z-z)<r*.62+1.5);
  if(b.hp<=0){ if(kind!=='debris'&&kind!=='domino') DEMO[kind||'wp']=(DEMO[kind||'wp']||0)+1; fell_(); ramp(b); homeAdd(CONF.support[b.tent?'row_of_tents_down':'building_down']); if(b.warned) obey('warned'); if(night) obey('night'); if(b.ward&&T<netT) obey('dark'); collapse(b,low?b.x+low.nx*b.w:x,low?b.z+low.nz*b.d:z,low?0:y,low?'weak':kind,report); fallOnAmb(b,low); fallOnQueue(b,low); fallOnEric(b,low); if(low) topple(b,low); else if(kind==='missile'&&!(tall(b)&&y>b.h*2/3)) spark(b); if(b.school) startCoverage('School'); return; }
  rampHit(); for(const c of L) c.st=2; punch(b,x,y,z,r*.62+1.5,9); killIn(b,p=>L.includes(p.ch),undefined,report); killIn(b,p=>Math.hypot(p.x-x,p.y-y,p.z-z)<r,.35,report); b.smoke=T+20; b.hurt=b.dead>0; smolder.push({x,y:Math.min(y,b.h),z,r:1.4,t1:T+14}); reportHit(b); if(b.school) startCoverage('School'); if(b.ward) wardHit(b); }
function collapse(b,x,z,y=0,kind='',report){ if(b.state!=='up') return; b.state='down'; b.felled=knocked; b.t=T; if(!sim) fell={b,t:T,mx,my}; liveDown(b); killIn(b,()=>true,undefined,report); if(b.sym) symLoss(b); reportHit(b); smolder.push({x:b.x,y:b.tent?1:3,z:b.z,r:b.tent?1.5:2.6,t1:T+(b.tent?9:16)}); if(smolder.length>9) smolder.shift();
  tearDown(b);
  if(sim) return; for(const m of b.mesh.children) m.visible=false; // its sign
  if(b.tent) dropTent(b); else { startFall(b,x,z,y,kind); if(kind==='missile'||kind==='weak'||kind==='bomb') punch(b,x,y,z,kind==='bomb'?9:6.5,11); }
  b.mesh.geometry.setAttribute('dead',new T3.BufferAttribute(new Float32Array(b.mesh.geometry.attributes.position.count).fill(1),1)); if(b.tent){ const c=b.mesh.geometry.attributes.color, a=c.array, D=[.09,.08,.075]; for(let i=0;i<a.length;i++) a[i]=lerp(a[i],D[i%3],.78); c.needsUpdate=true; } if(!b.tent){ makeRubble(b); sfx.fall(); }
  const n=b.tent?16:14; for(let k=0;k<n;k++){ const a=rnd()*6.283,e=rr(.45,.62); puffs(b.x+Math.cos(a)*b.w*e,rr(.5,2.5),b.z+Math.sin(a)*b.d*e,Math.cos(a)*rr(3,10),rr(.3,2),Math.sin(a)*rr(3,10),rr(3.2,6),rr(1.2,2.4),rr(4,7.5),DUST,rr(.24,.42),{k:1.5}); }
  if(b.tent) for(let k=0;k<26;k++) puffs(b.x+rr(-6,6),rr(.3,1.5),b.z+rr(-5,5),0,rr(1,4),0,rr(.8,2.6),.6,1.8,WHITE,.8,{add:1,fire:.8,k:.6}); }
function scorchB(b,x,y,z,r){ if(sim) return; const c=b.mesh.geometry.attributes.color, p=b.p0; for(let i=0;i<c.count;i++){ const d=Math.hypot(p[i*3]-x,p[i*3+1]-y,p[i*3+2]-z)/r; if(d<1.35){ const k=clamp(.16+d*.7+(nz(i*7,d*90)-.5)*.3,.1,1); c.array[i*3]*=k; c.array[i*3+1]*=k; c.array[i*3+2]*=k; } } c.needsUpdate=true; }

// ---------- explosions ----------
let shake=0, waves=[];
function blast(x,y,z,k,o={}){ if(sim) return;
  if(mark&&mark.id===impactId&&mark.hit==null) mark.hit=T;
  if(y<3&&!o.air&&whereIs(x,z)==='sea') return splash(x,z,k);
  shake=Math.max(shake,k*.55); const l=flashes[flashN++%3]; l.position.set(x,y+3,z); l.intensity=900*k*k; sfx.boom(k); waves.push({x,z,t:T,r:14*k});
  for(let i=0;i<20*k;i++){ const a=rnd()*6.283,u=rr(-.2,1),s=rr(4,17)*k; puffs(x,y+.5,z,Math.cos(a)*s*Math.sqrt(1-u*u*.8),u*s*1.1+3,Math.sin(a)*s*Math.sqrt(1-u*u*.8),rr(.45,1.15)*Math.sqrt(k),1.5*k,rr(3,5.2)*k,WHITE,.8,{add:1,fire:.8,k:3.4}); }
  for(let i=0;i<22*k;i++){ const a=rnd()*6.283,s=rr(2,11)*k; puffs(x+Math.cos(a)*k,y+rr(0,2)*k,z+Math.sin(a)*k,Math.cos(a)*s,rr(3,13)*k,Math.sin(a)*s,rr(2.2,5.5),1.6*k,rr(4.5,8)*k,i%3?grey(1,2.6):DUST,rr(.4,.75),{k:1.9}); }
  if(!o.air&&y<9) for(let i=0;i<18*k;i++){ const a=i/(18*k)*6.283+rnd()*.3,s=rr(12,22)*k; puffs(x+Math.cos(a)*2,.8,z+Math.sin(a)*2,Math.cos(a)*s,rr(.2,1.4),Math.sin(a)*s,rr(1.6,3.4),1.2,rr(3.5,6)*k,DUST,rr(.3,.5),{k:2.6}); }
  for(let i=0;i<(o.lumps??26)*k;i++){ const a=rnd()*6.283,s=rr(5,20)*Math.sqrt(k); lump(x,y+.6,z,Math.cos(a)*s,rr(5,21)*Math.sqrt(k),Math.sin(a)*s,rr(.18,.7),i%4===0); } if(!o.air) decal(x,z,(o.crater||3.6)*k); }
const blastDistance=(b,x,z)=>Math.hypot(Math.max(Math.abs(x-b.x)-b.w/2,0),Math.max(Math.abs(z-b.z)-b.d/2,0));
// a missile hits the one building it was aimed at (tg). Everything that falls from above hits whatever stands in its circle
function strikeAt(x,y,z,r,dmg,kind,tg,plus=0,report,push){ let any=0, n=0; for(const b of builds){ if(b.state!=='up'||kind==='missile'&&b!==tg) continue; const d=blastDistance(b,x,z); if(d<r*.62){ any=1; if(++n===MANY) done('many'); hit(b,Math.max(1,(d<.6?dmg:Math.max(1,dmg-1))+(b===tg?plus:0)),clamp(x,b.x-b.w/2,b.x+b.w/2),Math.min(y,b.h),clamp(z,b.z-b.d/2,b.z+b.d/2),r,kind,report,b===tg?push:null); } }
  if(y<14){ crowdHit(x,z,r,report); convoyHit(x,z,r,report); } if(amb&&!amb.under&&Math.hypot(amb.x-x,amb.z-z)<r) hitAmb(); hurtEric(x,z,r,kind==='left'?CONF.leftover_bombs.donkey_within:undefined); around(x,z,r,kind); return any; }

// ---------- weapons: what flies, and how ----------
// prices, damage and the rest are in rules.json. Its blast is what you see on the ground; r is a little wider, for soot and people outside
const WEAP=[...CONF.weapons.map(w=>({id:w.id,name:w.name,how:w.how,short:w.short,cost:w.price,max:w.room,rl:w.reload,r:w.blast/.62,dmg:w.damage,zone:w.area-1,clean:w.outrage!==undefined,dark:w.unseen_at_night,burn:w.burns_times?{n:w.burns_times,share:w.burns_share,reach:w.burns_within,on:w.fire_lasts}:null,...(w.length?{len:w.length/2,wid:w.width/2}:{})})),
  {id:'left',name:'Leftover bombs',cost:0,max:0,rl:1,r:CONF.leftover_bombs.blast/.62,dmg:CONF.leftover_bombs.damage,len:30,wid:10,zone:0,hide:1}];
let mic=0, micAll=0; const MIC=CONF.money.makers_keep; // what the arms makers keep of every bomb
// the stock. What you buy or get is there at once. Nothing is bought by itself (only with unlimited money).
// loadT: after a shot the same weapon needs w.rl seconds before the next one. The other weapons do not wait.
const START=CONF.start_weapons;
let loadT=WEAP.map(()=>-99); const loadIn=i=>Math.max(0,loadT[i]-T); const stock0=()=>{ loadT=WEAP.map(()=>-99); return WEAP.map(w=>mode.rich?w.max:Math.ceil((START[w.id]||0)*(mode.stock||1))); };
const shelf=i=>Math.max(0,WEAP[i].max-(ammo[i]|0)), empty=i=>ammo[i]<1;
function order(i){ const w=WEAP[i]; if(!shelf(i)||money+1e-9<w.cost) return false; money-=w.cost; spentW+=w.cost; ammo[i]=(ammo[i]|0)+1; return true; }
// a present: crates that cost nothing. g: {missile:3}
const crateList=g=>Object.keys(g).map(id=>[WEAP.findIndex(w=>w.id===id),g[id]]).filter(([i])=>WEAP[i].zone<=lvl());
const crateText=g=>crateList(g).map(([i,n])=>`+${n} ${WEAP[i].id==='missile'&&n>1?'missiles':WEAP[i].id==='bomb'&&n===1?'bomb':WEAP[i].name.toLowerCase()}`).join(', ');
const crateRoom=g=>crateList(g).some(([i])=>shelf(i));
function deliver(g){ for(const [i,n] of crateList(g)) ammo[i]=(ammo[i]|0)+Math.min(n,shelf(i)); }
function restock(){ if(mode.rich) WEAP.forEach((w,i)=>{ if(!w.hide&&w.zone<=lvl()) while(order(i)); }); }
let wi=0, ammo=WEAP.map(w=>w.max), pend=[], shots=[], jets=[], embers=[];
const later=(s,f)=>{ const u=unseen_; pend.push({t:T+s,f:u?()=>hidden(u,f):f}); };
// Only attacks already ordered when the limit was reached can delay that vote.
// A delayed release or fuse inherits its original shot number, even across other launches.
let impactId=null, voteAfter=null;
const impactLater=(s,f)=>{ const u=unseen_; pend.push({t:T+s,f:u?()=>hidden(u,f):f,id:impactId??fired}); };
const pendingHits=()=>shots.some(s=>s.id<=voteAfter)||pend.some(p=>p.id!=null&&p.id<=voteAfter);
function resolveImpact(id,f){
  impactId=id;
  try{ f(); }finally{ impactId=null; }
}
function body(parts,id=0){ const B=new GB(); parts(B); const m=B.mesh([FAC[0],CON,PLAIN],id); m.visible=false; m.layers.set(0); scene.add(m); return m; }
const DARK=[.16,.17,.16],GREY=[.36,.38,.39];
const mkMissile=()=>body(B=>{ B.cyl(2,0,0,-1.6,.2,.2,2.7,[.75,.76,.74],10,1); B.cyl(2,0,0,1.1,.2,.02,.7,[.25,.25,.25],10,1); B.box(2,0,0,-1.3,1.3,.05,.6,DARK); B.box(2,0,0,-1.3,.05,1.3,.6,DARK); B.box(2,0,0,.4,.8,.05,.3,DARK); });
const mkBomb=(s=1)=>body(B=>{ B.cyl(2,0,0,-1.1*s,.2*s,.34*s,.6*s,[.2,.24,.17],12,1); B.cyl(2,0,0,-.5*s,.34*s,.34*s,1.2*s,[.22,.26,.18],12,1); B.cyl(2,0,0,.7*s,.34*s,.05*s,.7*s,[.2,.24,.17],12,1); B.box(2,0,0,-1.25*s,1*s,.05,.5*s,DARK); B.box(2,0,0,-1.25*s,.05,1*s,.5*s,DARK); });
// Give each mirrored wing a top, a shaded underside and a visible leading edge.
function wing(B,side,root,tip,lead,trail){
  const [x,y,z,back]=root, [w,h,front,end]=tip;
  const a=[[x,y,z],[w,h,front],[w,h,end],[x,y,back]].map(([x,y,z])=>[side*x,y,z]);
  if(side<0) a.reverse();
  const b=a.map(([x,y,z])=>[x,y-.17,z]), uv=[0,0,1,0,1,1,0,1];
  B.quad(2,a.flat(),[0,1,0],uv,lead);
  B.quad(2,b.slice().reverse().flat(),[0,-1,0],uv,trail);
  for(let i=0;i<4;i++){
    const j=(i+1)%4, dx=a[j][0]-a[i][0], dz=a[j][2]-a[i][2], len=Math.hypot(dx,dz);
    B.quad(2,[...a[i],...b[i],...b[j],...a[j]],[-dz/len,0,dx/len],uv,trail);
  }
}
const wingLight=(B,s,x,y,z)=>B.ball(2,s*x,y,z,.16,s<0?[1,.06,.04]:[.05,1,.48],.75);
const mkJet=()=>body(B=>{
  // Smoke glass, air intakes, recessed exhausts and wing-tip lamps.
  B.cyl(2,0,.63,.05,.54,.43,2.25,[.08,.16,.21],10,1);
  for(const s of [-1,1]){
    B.cyl(2,s*.64,-.17,-6,.41,.37,6.4,GREY,9,1);
    B.cyl(2,s*.64,-.17,.4,.34,.32,.16,DARK,9,1);
    B.cyl(2,s*.49,-.12,-6.7,.44,.46,.92,DARK,10,1);
    B.cyl(2,s*.49,-.12,-6.75,.32,.32,.1,[.96,.46,.16],10,1);
    wingLight(B,s,5.15,0,-3.9);
  }
  B.cyl(2,0,0,-6,.75,.8,8,GREY,10,1); B.cyl(2,0,0,2,.8,.06,5,GREY,10,1); B.ball(2,0,.7,1.4,.7,[.05,.06,.08],.7); for(const s of [-1,1]){ wing(B,s,[.6,0,2,-5],[5.2,0,-3.6,-5],GREY,DARK); wing(B,s,[.5,0,-5.2,-7.2],[2.6,0,-7,-7.8],GREY,DARK); B.quad(2,[s*.6,.5,-4.2,s*1.1,2.6,-6.6,s*1.1,2.6,-7.6,s*.6,.5,-7],[s,0,0],[0,0,1,0,1,1,0,1],GREY); } });
const mkBomber=()=>body(B=>{
  B.cyl(2,0,.89,5,.76,.38,2.1,[.08,.16,.21],10,1);
  for(const s of [-1,1]){
    wingLight(B,s,16.9,.9,-4.3);
    for(const o of [5,9.6]){
      B.box(2,s*o,.34,.1-o*.32,.24,1.12,1.7,GREY);
      B.cyl(2,s*o,-.4,1.9-o*.32,.65,.65,.28,[.59,.62,.63],12,1);
      B.cyl(2,s*o,-.4,2.18-o*.32,.52,.52,.04,[.04,.05,.06],12,1);
      B.cyl(2,s*o,-.4,2.21-o*.32,.19,.06,.24,GREY,8,1);
    }
  }
  B.cyl(2,0,0,-11,1,1.35,17,GREY,12,1); B.cyl(2,0,0,6,1.35,.3,4,GREY,12,1); for(const s of [-1,1]){ wing(B,s,[1.2,.6,4,-2.2],[17,.9,-4,-6.4],GREY,DARK); wing(B,s,[.8,.6,-8,-11],[6,.7,-10.6,-12],GREY,DARK); for(const o of [5,9.6]) B.cyl(2,s*o,-.4,-1.6-o*.32,.55,.6,3.6,DARK,9,1); } B.quad(2,[0,1,-7.4,0,5.4,-10.6,0,5.4,-12,0,1,-11],[1,0,0],[0,0,1,0,1,1,0,1],GREY); });
const pool={}; function take(k,f){ const L=pool[k]||(pool[k]=[]); let m=L.find(m=>!m.visible); if(!m){ m=f(); L.push(m); } m.visible=true; return m; }
const FWD=V(0,0,1), _d=V(); const aimMesh=(m,p,d)=>{ m.position.copy(p); m.quaternion.setFromUnitVectors(FWD,_d.copy(d).normalize()); };
// a missile: comes off its rail, wobbles, locks, then dives
// The missile follows an ambulance that drives. Bombs are dropped where it will be.
const CHASE={bomb:3.5,carpet:4.3,wp:4,bunker:4.9,thermo:4.4};
// It looks for a way that is free: first a little to the left or right, then steeper, at last almost straight down between two houses. Where it hits, and from which
// side, stays what the player chose. Only the picture: the rules know nothing but the point and the time.
const TURNS=[0,.35,-.35,.7,-.7,1.05,-1.05], STEEP=[0,.35,.7,1];
function wayIn(tp,path){ if(sim) return path(0,0); const own=builds.find(b=>b.state==='up'&&Math.abs(tp.x-b.x)<b.w/2+1.2&&Math.abs(tp.z-b.z)<b.d/2+1.2), o=V(), L=builds.filter(b=>b.state==='up'&&!b.tent);
  const hits=at=>{ let n=0; for(let i=1;i<=60;i++){ const a=i/60*.75; at(1-a,o); for(const b of L){ const m=b===own?-.4:.7; if(b===own&&a<.06) continue; if(o.y<b.h+(b===own?-.4:.8)&&Math.abs(o.x-b.x)<b.w/2+m&&Math.abs(o.z-b.z)<b.d/2+m) n++; } } return n; };
  let best=null, least=1e9; for(const s of STEEP) for(const t of TURNS){ const at=path(t,s), n=hits(at); if(n<least){ least=n; best=at; } if(!n) return at; } return best; }
function fireMissile(tp,done,chase,push){
  const rt=V(1,0,0).applyQuaternion(cam.quaternion).setY(0).normalize();
  const bk=V(0,0,1).applyQuaternion(cam.quaternion).setY(0).normalize();
  const rise=rr(112,124), side=(fireMissile.n=(fireMissile.n||0)+1)%2?1:-1;
  // A single high sweep into a steep descent. The guide samples this same path.
  const at=wayIn(tp,(turn,steep)=>{ const co=Math.cos(turn),si=Math.sin(turn); return (u,o=V())=>{
    if(chase&&chase===amb&&!amb.under&&Math.abs(amb.x)<HX+2) tp.set(amb.x,1,amb.z);
    const a=1-u;
    // chosen side: it comes in low from there, along the way the building will fall
    const far=a*(push?26+92*a:32+116*a), up=push?a*(16+(rise-34)*a):a*(34+rise*u), q=push?0:a*(12-32*a);
    const k=lerp(1,118*a*a*a/Math.max(far,1e-4),steep), h=lerp(up,(rise-18)*(1-u*u*u),steep), x=(push?-push.nx*far:rt.x*side*far+bk.x*q)*k, z=(push?-push.nz*far:rt.z*side*far+bk.z*q)*k;
    return o.set(tp.x+x*co-z*si,tp.y+h,tp.z+x*si+z*co);
  }; });
  shots.push({id:impactId??fired,at,dur:1.95,ease:u=>u*(.82+.18*u),t0:T,
    m:sim?null:take('m',mkMissile),trail:1,last:at(0),tp,done});
  sfx.whoosh(1.7);
}
// a bomb: leaves the jet at the jet's speed, drag bends the path steeper as it falls
function ballistic(tp,d,h,v,k,gr){ const t=Math.sqrt(2*(h-tp.y)/gr), X=v/k*(1-Math.exp(-k*t)); return {t,X,at:(u,o=V())=>{ const s=u*t; return o.set(tp.x-d.x*X+d.x*v/k*(1-Math.exp(-k*s)),h-.5*gr*s*s,tp.z-d.z*X+d.z*v/k*(1-Math.exp(-k*s))); }}; }
function fly(kind,tp,d,h,v,X,lead){ const m=sim?null:take(kind,kind==='jet'?mkJet:mkBomber); const jet={m,d:d.clone(),t0:T,v,h,x:tp.x-d.x*(X+v*lead),z:tp.z-d.z*(X+v*lead),dur:(X+v*lead+150)/v,big:kind!=='jet'}; jets.push(jet); sfx.jet(); return jet; }
// The leftovers from Iran: the plane comes from behind the wall, flies level over Gaza and leaves over the sea. It begins and ends outside the picture. The camera does not follow it: the author wants the view left alone.
const COMES=2.8; let iranJet=null;
function fromIran(w){
  const d=V(-.12,0,-1).normalize(), v=40, h=Math.max(...builds.map(b=>b.state==='up'?b.h:0),16)+11, l=HX+HZ, c0=V(-d.x*l*.4,0,-d.z*l*.4), b0=ballistic(c0,d,h-2,v,.85,24), report={count:0};
  const jet=fly('bomber',c0,d,h,v,b0.X,COMES); jet.level=true; iranJet=jet; jet.dur=COMES+(l*2+260)/v; jet.release=COMES;
  randomDrops().forEach(({x,z},i)=>{ const tp=V(x,topAt(x,z),z); dropBomb(tp,jet,COMES+i*l*.8/5/v,()=>{ blast(x,Math.max(.6,tp.y),z,1.1,{lumps:10}); strikeAt(x,tp.y,z,w.r,w.dmg,w.id,null,0,report); },1); });
}
const levelPos=(j,t,o)=>o.set(j.x+j.d.x*j.v*t,j.h,j.z+j.d.z*j.v*t);
function dropBomb(tp,jet,delay,done,s=1){
  jet.release=Math.max(jet.release||0,delay);
  const b=ballistic(tp,jet.d,jet.h-(jet.big?2:1),jet.v,.85,24);
  impactLater(delay,()=>{
    // The release frame may be a little late. Start at the rendered plane,
    // preserving the original fall time and the landing point for every drop.
    const first=b.at(0), dist=jet.v*(T-jet.t0);
    const offset=V(jet.x+jet.d.x*dist-first.x,0,jet.z+jet.d.z*dist-first.z);
    const at=(u,o=V())=>b.at(u,o).addScaledVector(offset,1-ss(0,1,u));
    shots.push({id:impactId??fired,at,dur:b.t,ease:u=>u,t0:T,
      m:sim?null:take('b'+s,()=>mkBomb(s)),last:at(0),tp,done});
    if(s>1||delay<1) sfx.whistle(b.t);
  });
}
const topAt=(x,z)=>{ for(const b of builds) if(b.state==='up'&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2) return b.h; return 0; };
// The bombing run follows the map: turn the map, and the run turns with it.
function stripDir(){ const a=camA; return V(Math.cos(a),0,-Math.sin(a)); }
// Keep the same spread while the player moves or turns the preview. Consume it at launch.
let spread=null;
function randomDrops(){
  return Array.from({length:5},(_,i)=>({s:i*12,x:rr(-HX,HX),z:rr(-HZ,HZ)}));
}
function stripDrops(w,pt,d){
  const n=16;
  if(!spread) spread=Array.from({length:16},rnd);
  return spread.slice(0,n).map((u,i)=>{
    const s=(i>>1)/(n/2-1)*2*w.len, o=(i%2?1:-1)*lerp(3,w.wid*.7,u);
    return {s,x:pt.x+d.x*(s-w.len)-d.z*o,z:pt.z+d.z*(s-w.len)+d.x*o};
  });
}
function impactPoint(w,pt,b){
  // a bomb goes through the roof on the side that was clicked. That side decides which neighbour the blast reaches
  if(b&&pt&&w.id==='bomb') return V(clamp(pt.x,b.x-b.w*.42,b.x+b.w*.42),pt.y,clamp(pt.z,b.z-b.d*.42,b.z+b.d*.42));
  if(!b) return pt;
  if(w.id==='robot') return V(b.x,1,lerp(b.lane,b.z,.5));
  if(w.id==='bomb'||w.id==='bunker') return V(lerp(b.x,pt.x,.45),pt.y,lerp(b.z,pt.z,.45));
  return pt;
}
// is there anything here a missile can be aimed at? A building, a car, a boat, ruins, an ambulance, people
const targetAt=(x,z)=>builds.some(b=>b.state==='up'?Math.abs(x-b.x)<b.w/2+.6&&Math.abs(z-b.z)<b.d/2+.6:!b.stirred&&blastDistance(b,x,z)<.3)||things.some(p=>p.st==='up'&&Math.hypot(p.x-x,p.z-z)<Math.max(2,p.r||0))||crowd.some(c=>T>=c.t0&&Math.hypot(c.x-x,c.z-z)<9)||trucksAt(x,z,8).length>0;
const needsTarget=(w,pt,chase)=>w.id==='missile'&&!chase&&!targetAt(pt.x,pt.z);
const NO_TARGET=['A missile needs a target','Point at a building. Bombs can also fall between buildings.'];
const burnsAt=(w,b,pt)=>Math.hypot(b.x-pt.x,b.z-pt.z)<w.burn.reach, burnsDown=w=>1-(1-w.burn.share)**w.burn.n; // of the people in a house that still stands
function fire(pt,chase=null,push=null,eye=false){ /* eye: a bullseye */ if(state!=='play') return false; if(chase&&chase===amb){ const q=ambAt(CHASE[WEAP[wi].id]||0); pt=V(q.x,1,q.z); } const w=WEAP[wi], no=refuse(pt.x,pt.z), open=whereIs(pt.x,pt.z)!=='area'; if(no){ nope(...no); return false; } if(needsTarget(w,pt,chase)){ nope(...NO_TARGET); return false; } if(empty(wi)){ sfx.no(); noStock(wi); return false; } if(loadIn(wi)>0){ sfx.no(); noLoad(); return false; } if(w.zone>lvl()) return false; const tb=w.id==='robot'||w.id==='demo'?builds.find(b=>b.state==='up'&&Math.abs(pt.x-b.x)<b.w/2+.6&&Math.abs(pt.z-b.z)<b.d/2+.6):null; if((w.id==='robot'||w.id==='demo')&&!tb){ sfx.no(); nope('No building there',`${w.name}: point at a building.`); return false; }
  mic+=w.cost*MIC; micAll+=w.cost*MIC; ammo[wi]--; loadT[wi]=T+w.rl; armsDone(w.id); pushAll(MAKERS[w.id]); const tg=builds.find(b=>b.state==='up'&&Math.abs(pt.x-b.x)<b.w/2+.6&&Math.abs(pt.z-b.z)<b.d/2+.6), pk=partOf(tg,pt.y), plus=partDmg(pk)+(eye?eyeMore(w,pk):0); const u=unseen(w); if(!u) outrage=Math.min(99.5,outrage+LAUNCH*(w.clean?CLEAN:1)*fatigue()*liveMul(tg)); const d=stripDir(); if(w.id==='bomb'||w.id==='bunker'){ const b=builds.find(b=>b.state==='up'&&Math.abs(pt.x-b.x)<b.w/2+.2&&Math.abs(pt.z-b.z)<b.d/2+.2); pt=impactPoint(w,pt,b); } fired++; if(w.id==='robot') fireRobot(tb,w); if(w.id==='demo') fireDemo(tb);
  if(!push||!tg||!canPush(w,tg,pt.y)) push=tg&&canPush(w,tg,pt.y)?awayFrom(tg,pt.x,pt.z):null; if(push) pt=pushPoint(tg,push,pt);
  if(w.id==='missile') fireMissile(pt=pt.clone(),()=>{ blast(pt.x,pt.y,pt.z,1.35); strikeAt(pt.x,pt.y,pt.z,w.r,w.dmg,'missile',tg,plus,undefined,push); },chase,push);
  if(w.id==='bomb'){ const tp=V(pt.x,topAt(pt.x,pt.z),pt.z), b=ballistic(tp,d,72,52,.85,24), jet=fly('jet',tp,d,72,52,b.X,1.1); dropBomb(tp,jet,1.1,()=>{ const y=pk<0?tp.y:Math.min(pt.y,tp.y), go=()=>{ blast(tp.x,Math.max(1,y),tp.z,2.1); strikeAt(tp.x,y,tp.z,w.r,w.dmg,'bomb',tg,plus); }; if(pk<0||pk===2) go(); else impactLater(.25,go); },1.7); for(const o of [-1,1]){ const far=open?40:0, x=clamp(tp.x-d.z*o*5+d.x*o*2,-HX+1-far*9,HX-1+far),z=clamp(tp.z+d.x*o*5+d.z*o*2,-HZ+1-far*9,HZ-1+far),q=V(x,topAt(x,z),z); dropBomb(q,jet,1.1+b.t-ballistic(q,d,71,52,.85,24).t,()=>blast(x,Math.max(1,q.y),z,1.2,{lumps:10}),1.3); } }
  if(w.id==='left'){ leftSay(); fromIran(w); return true; } if(w.len){ const report={count:0}, drops=stripDrops(w,pt,d), c0=V(pt.x-d.x*w.len,0,pt.z-d.z*w.len), b0=ballistic(c0,d,66,46,.85,24), lead=1.2, jet=fly('bomber',c0,d,68,46,b0.X,lead); spread=null; for(const {s,x,z} of drops){ const tp=V(x,topAt(x,z),z); if(refuse(x,z)) continue; dropBomb(tp,jet,lead+s/46,()=>{ blast(x,Math.max(.6,tp.y),z,1.4,{lumps:12}); hidden(u,()=>strikeAt(x,tp.y,z,w.r,w.dmg,w.id,null,0,report)); },1); } }
  if(w.id==='wp'){ const top=pt.clone(); top.y=Math.max(40,pt.y+22); fireMissile(top,()=>{ if(!sim){ blast(top.x,top.y,top.z,.7,{air:1,lumps:0}); for(let i=0;i<64;i++){ const a=rnd()*6.283,q=Math.sqrt(rnd()); embers.push({x:top.x,y:top.y,z:top.z,vx:Math.cos(a)*q*13,vy:rr(-3,9),vz:Math.sin(a)*q*13,life:7,t:0}); } } impactLater(2.1,()=>{ strikeAt(pt.x,pt.y,pt.z,w.r,w.dmg,undefined,tg,plus); setAlight(w,pt); }); for(let q=1;q<=w.burn.n;q++) impactLater(2.1+q*1.1,()=>{ for(const b of builds) if(b.state==='up'&&burnsAt(w,b,pt)) killIn(b,()=>rnd()<w.burn.share,1); }); }); }
  if(w.id==='bunker'){ const tp=V(pt.x,topAt(pt.x,pt.z),pt.z), b=ballistic(tp,d,95,26,.85,24), jet=fly('bomber',tp,d,97,26,b.X,1.3); dropBomb(tp,jet,1.3,()=>{ if(!sim){ for(let i=0;i<14;i++) puffs(tp.x,tp.y,tp.z,rr(-3,3),rr(2,9),rr(-3,3),2,1,3.6,DUST,.6); shake=.5; sfx.boom(.35); } impactLater(.85,()=>{ blast(pt.x,1,pt.z,3,{crater:3.6}); if(!sim) for(let i=0;i<70;i++){ const a=rnd()*6.283,s=rr(0,7); puffs(pt.x+Math.cos(a)*3,1,pt.z+Math.sin(a)*3,Math.cos(a)*s,rr(18,52),Math.sin(a)*s,rr(2.5,6),2.4,rr(6,11),i%2?DUST:[.3,.26,.22],rr(.5,.8),{k:1.3,g:5}); } strikeAt(pt.x,pt.y,pt.z,w.r,w.dmg,'bunker',tg,plus); }); },2.6); }
  if(w.id==='thermo'){ const tp=V(pt.x,topAt(pt.x,pt.z),pt.z), b=ballistic(tp,d,71,48,.85,24), jet=fly('jet',tp,d,72,48,b.X,1.1); dropBomb(tp,jet,1.1,()=>{ // a cloud first, then the cloud burns
      if(!sim){ sfx.boom(.3); for(let i=0;i<70;i++){ const a=rnd()*6.283,q=Math.sqrt(rnd())*w.r*.85; puffs(pt.x+Math.cos(a)*2,rr(1,4),pt.z+Math.sin(a)*2,Math.cos(a)*q*1.9,rr(0,2),Math.sin(a)*q*1.9,rr(1,1.5),2,rr(5,8),[.72,.7,.64],rr(.25,.42),{k:1.9}); } }
      impactLater(.95,()=>{ blast(pt.x,2,pt.z,2.5,{crater:0}); if(!sim) for(let i=0;i<90;i++){ const a=rnd()*6.283,q=Math.sqrt(rnd())*w.r*.9; puffs(pt.x+Math.cos(a)*q,rr(.5,4),pt.z+Math.sin(a)*q,0,rr(1,7),0,rr(.5,1.3),2.5,rr(6,9),WHITE,.8,{add:1,fire:1.1,k:.9}); } clean_=true; const n0=ledger.length; strikeAt(pt.x,2,pt.z,w.r,w.dmg,'thermo',tg,plus); clean_=false; noTrace(ledger.length-n0); }); },2); }
  return true; }
function updateShots(dt){
  for(let i=pend.length-1;i>=0;i--) if(T>=pend[i].t){ const p=pend[i]; pend.splice(i,1); resolveImpact(p.id??null,p.f); if(state==='halt') return; }
  for(let i=shots.length-1;i>=0;i--){ const s=shots[i], u=clamp((T-s.t0)/s.dur,0,1), p=s.at(s.ease(u),_cp.clone()); s.u=s.ease(u);
    if(s.m){ if(u>0){ const d=p.clone().sub(s.last); if(d.lengthSq()>1e-5) aimMesh(s.m,p,d); } else s.m.position.copy(p);
      if(s.trail){ const L=p.distanceTo(s.last), n=Math.ceil(L/.8); for(let k=0;k<n;k++){ const q=(k+rnd())/n, x=lerp(s.last.x,p.x,q),y=lerp(s.last.y,p.y,q),z=lerp(s.last.z,p.z,q); puffs(x,y,z,rr(-.5,.5),rr(-.3,.5),rr(-.5,.5),rr(1.4,2.7),.32,rr(1.3,2.1),WHITE,.42,{k:.8}); if(k%2) puffs(x,y,z,0,0,0,.14,.75,.2,WHITE,1,{add:1,fire:1.7}); } } }
    s.last.copy(p); if(u>=1){ if(s.m) s.m.visible=false; shots.splice(i,1); resolveImpact(s.id,s.done); if(state==='halt') return; } }
  for(let i=jets.length-1;i>=0;i--){
    const j=jets[i], t=T-j.t0;
    if(j.m&&j.level){ // straight on, at one height
      j.m.position.copy(levelPos(j,t,_v)); j.m.rotation.set(0,Math.atan2(j.d.x,j.d.z),0,'YXZ');
    } else if(j.m){
      // Straight through the last release. Then climb and roll into the turn.
      const a=Math.max(0,t-(j.release||1)-.45), turn=j.big?.11:.22;
      const bend=turn*a*a*j.v*.5, lift=(j.big?2.3:4)*a*a;
      const {x,z}=j.d;
      _v.set(j.x+x*j.v*t+z*bend,j.h+lift,j.z+z*j.v*t-x*bend);
      j.m.position.copy(_v);
      j.m.rotation.set(-Math.atan((j.big?4.6:8)*a/j.v),Math.atan2(x,z)+Math.atan(a*turn),-(j.big?.36:.65)*ss(0,1.2,a),'YXZ');
    }
    if(t>j.dur){ if(j.m){ j.m.visible=false; } jets.splice(i,1); }
  }
  for(let i=embers.length-1;i>=0;i--){ const e=embers[i]; e.t+=dt; if(e.y>.3){ e.vx*=1-.3*dt; e.vz*=1-.3*dt; e.vy=Math.max(-17,e.vy-13*dt); e.x+=e.vx*dt; e.y+=e.vy*dt; e.z+=e.vz*dt; const h=topAt(e.x,e.z); if(h&&e.y<h&&e.y>h-3){ e.y=.2; e.gy=h; } } const y=e.gy||e.y; if(rnd()<dt*(e.y>.3?46:9)) puffs(e.x,y,e.z,rr(-.2,.2),e.y>.3?0:rr(1,2.6),rr(-.2,.2),rr(1.6,3.4),.28,rr(1.2,2.4),WHITE,.5,{k:.5}); if(rnd()<dt*30) puffs(e.x,y+.1,e.z,0,.4,0,.18,.5,.15,WHITE,1,{add:1,fire:2.2}); if(e.t>e.life) embers.splice(i,1); }
  if(!sim){ burnFx(dt); aroundFx(dt); for(const l of flashes) l.intensity*=Math.exp(-9*dt); for(let i=smolder.length-1;i>=0;i--){ const s=smolder[i]; if(T>s.t1){ smolder.splice(i,1); continue; } if(rnd()<dt*7) puffs(s.x+rr(-s.r,s.r)*1.4,s.y,s.z+rr(-s.r,s.r)*1.4,rr(.3,1.4),rr(2,4),rr(-.4,.4),rr(3.5,6.5),s.r*.6,s.r*rr(1.8,3),[.13,.12,.115],.26,{k:.25}); if(rnd()<dt*9) puffs(s.x+rr(-s.r,s.r),s.y-.4,s.z+rr(-s.r,s.r),0,rr(1,3),0,rr(.4,.9),.7,.2,WHITE,.6,{add:1,fire:.7}); }
    waves=waves.filter(w=>T-w.t<.6); }
}
