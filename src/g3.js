
// ---------- the pass that draws the machine's view ----------
const geoRT=new T3.WebGLRenderTarget(4,4,{type:T3.FloatType,minFilter:T3.NearestFilter,magFilter:T3.NearestFilter}), colRT=new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType,samples:4}), blA=new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType}), blB=blA.clone();
const GEO=new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:GU,vertexShader:GPUV+`
attribute float aId; varying vec3 vN; varying float vD,vI; void main(){ vec3 transformed=position, objectNormal=normal; ${PIECE_N} ${PIECE_P} vec4 p=vec4(transformed,1.); vec3 n=objectNormal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
 #endif
 vec4 m=modelViewMatrix*p; vN=normalMatrix*n; vD=-m.z; vI=aId; gl_Position=projectionMatrix*m; }`,fragmentShader:`varying vec3 vN; varying float vD,vI; void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n.xy,vD,vI); }`});
const FS=`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const BLUR=new T3.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T3.Vector2()},thr:{value:0}},depthTest:false,vertexShader:FS,fragmentShader:`uniform sampler2D t; uniform vec2 d; uniform float thr; varying vec2 vUv; void main(){ if(thr>0.){ vec3 q=vec3(0.); for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec3 c=texture2D(t,vUv+d*(vec2(float(i),float(j))-1.5)).rgb; q+=min(max(c-thr,0.),vec3(8.)); } gl_FragColor=vec4(q/16.,1.); return; } vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)/14.); vec3 c=texture2D(t,vUv+d*float(i)).rgb; s+=c*k; w+=k; } gl_FragColor=vec4(s/w,1.); }`});
const U={daylight:{value:1},tC:{value:colRT.texture},tG:{value:geoRT.texture},tB:{value:blA.texture},res:{value:new T3.Vector2()},cur:{value:new T3.Vector2(-999,-999)},lens:{value:150},ex:{value:0},cw:{value:new T3.Matrix4()},cp:{value:V()},tanF:{value:new T3.Vector2()},sel:{value:new Float32Array(40)},scan:{value:Array.from({length:40},()=>new T3.Vector4())},sec:{value:new T3.Vector4()},ar:{value:new T3.Vector4()},time:{value:0},expo:{value:1},px:{value:1},cyb:{value:1},rage:{value:V()},wv:{value:[new T3.Vector4(),new T3.Vector4(),new T3.Vector4(),new T3.Vector4()]}};
const COMP=new T3.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:FS,fragmentShader:`
uniform sampler2D tC,tG,tB; uniform vec2 res,cur,tanF; uniform float lens,ex,time,expo,px,cyb,daylight; uniform mat4 cw; uniform vec3 cp; uniform vec4 sec,ar; uniform float sel[40]; uniform vec4 scan[40]; uniform vec3 rage; uniform vec4 wv[4]; varying vec2 vUv;
vec3 vp(vec2 uv,float z){ return vec3((uv*2.-1.)*tanF*z,-z); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float sl(float i){ int k=int(i+.5); if(k<=0||k>=40) return 0.; return sel[k]; }
vec3 nrm(vec2 e){ return vec3(e,sqrt(max(0.,1.-dot(e,e)))); }
void main(){ vec2 uv=vUv, e=1./res; if(rage.x>.01){ float t=rage.z, a=rage.x*rage.x*rage.y*.0085; uv+=a*vec2(sin(uv.y*17.+t*1.9)+.5*sin(uv.y*37.-t*2.7),sin(uv.x*13.+t*1.6)+.5*sin(uv.x*29.+t*2.3)); uv=clamp(uv,e,1.-e); } vec4 G=texture2D(tG,uv); float z=G.b; bool bg=z<=0.;
  vec2 w1=vec2(0.); for(int i=0;i<4;i++){ if(wv[i].w>0.&&!bg){ vec3 W=cp+mat3(cw)*vp(uv,z); float d=distance(W.xz,wv[i].xy)-wv[i].z; w1+=normalize(W.xz-wv[i].xy+.001)*exp(-d*d*.09)*wv[i].w; } }
  vec3 c=texture2D(tC,uv+w1*.006).rgb; float ao=1.; if(rage.x>.05){ vec2 q=(vUv-.5)*rage.x*rage.x*.0045; c.r=texture2D(tC,uv+q).r; c.b=texture2D(tC,uv-q).b; }
  if(!bg){ vec3 P=vp(uv,z),N=nrm(G.rg); float s=0.,r0=ign(gl_FragCoord.xy)*6.283, R=min(3.4/z/tanF.y*.5,.09); for(int i=0;i<14;i++){ float a=r0+float(i)*2.3999, r=R*sqrt((float(i)+.5)/14.); vec2 q=uv+vec2(cos(a)*res.y/res.x,sin(a))*r; float d=texture2D(tG,q).b; if(d<=0.) continue; vec3 v=vp(q,d)-P; float l=dot(v,v); s+=max(0.,dot(N,v)-.03-z*.0007)/(l+.25)*smoothstep(24.,4.,l); } ao=clamp(1.-s*.21,.16,1.); }
  c*=mix(1.,ao,.92); c+=texture2D(tB,uv).rgb*.5; c*=expo;
  // the machine's outline
  float nd=0.,id=0.; vec4 A=texture2D(tG,uv+vec2(e.x*px,0.)),B=texture2D(tG,uv-vec2(e.x*px,0.)),C=texture2D(tG,uv+vec2(0.,e.y*px)),D=texture2D(tG,uv-vec2(0.,e.y*px)); vec3 n0=nrm(G.rg);
  if(!bg||A.b>0.||B.b>0.||C.b>0.||D.b>0.){ nd=max(max(1.-dot(n0,nrm(A.rg)),1.-dot(n0,nrm(B.rg))),max(1.-dot(n0,nrm(C.rg)),1.-dot(n0,nrm(D.rg)))); float dz=max(max(abs(A.b-z),abs(B.b-z)),max(abs(C.b-z),abs(D.b-z))); nd=max(smoothstep(.12,.5,nd),smoothstep(.012,.05,dz/max(z,1.))); }
  // Only pixels belonging to selected buildings change colour. The blast circle is drawn by drawBlast.
  vec2 fc=gl_FragCoord.xy;
  vec3 W=bg?vec3(0.):cp+mat3(cw)*vp(uv,z);
  float lum=dot(c,vec3(.3,.55,.15)), fy=max(fwidth(W.y),.02);
  vec3 coral=mix(vec3(1.,.125,.085),vec3(1.,.52,.2),ex);
  vec3 out3=mix(c,mix(c,vec3(lum),.55)*.8,ex*.75);
  if(!bg&&sl(G.a)>.5){
    // Project the far walls through the visible face. The ID mask clips the
    // scan to the silhouette, including objects in front of the building.
    vec4 box=scan[int(G.a+.5)];
    vec3 ray=normalize(W-cp);
    vec2 side=sign(ray.xz);
    vec2 span=(box.zw-(W.xz-box.xy)*side)/max(abs(ray.xz),vec2(.0001));
    float depth=max(0.,min(span.x,span.y));
    vec3 back=W+depth*ray;
    float footprint=step(.1,box.z)*smoothstep(0.,1.,depth)*step(0.,back.y);
    float edge=1.-min(min(sl(A.a),sl(B.a)),min(sl(C.a),sl(D.a)));
    float slabs=1.-smoothstep(.04,.18,abs(mod(back.y+1.6,3.2)-1.6));
    float post=1.-smoothstep(.04,.22,abs(span.x-span.y));
    float floorLine=1.-smoothstep(.03,.13,abs(mod(W.y+1.6,3.2)-1.6));
    float raster=.97+.03*cos(fc.y*1.57/px);
    vec3 glass=mix(out3,vec3(.04,.13,.18)*(.55+lum),.55);
    vec3 tint=glass+coral*(.05+.11*lum+.09*nd);
    tint+=vec3(.20,.68,.82)*(.38*floorLine*step(.1,box.z)*step(.025,fy)+footprint*(.48*slabs+.55*post));
    if(sec.w>.5&&abs(G.a-sec.x)<.5){
      float d=min(abs(W.y-sec.y),abs(W.y-sec.z));
      if(W.y>=sec.y&&W.y<=sec.z) tint+=coral*.14;
      tint=mix(tint,vec3(.8,1.12,1.25),(1.-smoothstep(fy*.6,fy*1.6,d))*step(fy,1.)*.8);
    }
    out3=mix(out3,tint*raster+coral*.78*edge,cyb);
  }
  // everything outside the area you play is quieter, and fades into the dark
  if(!bg){ float d=length(max(abs(W.xz-ar.xy)-ar.zw,0.)), k=smoothstep(2.,19.,d), l=dot(out3,vec3(.3,.55,.15)); out3=mix(out3,mix(out3,vec3(l),.82)*.53,k); out3=mix(out3,vec3(.010,.012,.015),smoothstep(70.,230.,d)*.97); }
  out3=aces(out3); out3=pow(out3,vec3(1./2.2)); vec2 vg=uv-.5; out3*=1.-dot(vg,vg)*.55; out3+=(fract(sin(dot(fc+time*60.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
  if(rage.x>.01){ float beat=pow(.5+.5*sin(rage.z*(3.+3.5*rage.x)),3.)*rage.y, k=rage.x*smoothstep(.16,.74,length(vg*vec2(1.,.92)))*(.62+.38*beat); out3=mix(out3,vec3(dot(out3,vec3(.3,.5,.2))*.9+.13,.012,.008),clamp(k*1.15,0.,.9)); }
  if(bg&&dot(c,vec3(1.))<.004){
    float y=normalize(mat3(cw)*vp(uv,1.)).y;
    vec3 dusk=mix(vec3(.11,.14,.20),vec3(.46,.53,.59),daylight);
    vec3 high=mix(vec3(.018,.032,.072),vec3(.14,.26,.38),daylight);
    out3=mix(dusk,high,smoothstep(-.04,.22,y))*(1.-smoothstep(.63,1.,uv.y)*.84)+(ign(fc)-.5)*.008;
  } gl_FragColor=vec4(out3,1.); }`});
const fsq=new T3.Mesh(new T3.PlaneGeometry(2,2),COMP), fsS=new T3.Scene(), fsC=new T3.OrthographicCamera(-1,1,1,-1,0,1); fsq.frustumCulled=false; fsS.add(fsq);
let quality=1;
function resize(){ W=innerWidth; H=innerHeight; const d=Math.min(devicePixelRatio||1,2); DPR=d; let r=d*quality; if(W*H*r*r>5.2e6) r=Math.sqrt(5.2e6/(W*H)); R3.setPixelRatio(r); R3.setSize(W,H,false); const w=Math.max(2,Math.floor(W*r)),h=Math.max(2,Math.floor(H*r)); geoRT.setSize(w,h); colRT.setSize(w,h); blA.setSize(w>>2,h>>2); blB.setSize(w>>2,h>>2); U.res.value.set(w,h); PM.uniforms.res.value.set(w,h); U.px.value=Math.max(1,r); U.k=r; cam.aspect=W/H; cam.updateProjectionMatrix(); ov.width=W*d; ov.height=H*d; }
function render(){ syncParts(); syncLumps(); const y=cam.fov*Math.PI/360; U.tanF.value.set(Math.tan(y)*cam.aspect,Math.tan(y)); U.cw.value.copy(cam.matrixWorld); U.cp.value.copy(cam.position); U.time.value=T%1000; U.expo.value=expo; U.daylight.value=dayLight; { const q=trip?1-camX/trip.x:1; U.ar.value.set(camX,0,lerp(trip?trip.s*.56:HX,HX,q),lerp(trip?trip.s*.44:HZ,HZ,q)); } if(seaT) seaT.offset.set(T*.004,T*.006); for(let i=0;i<4;i++){ const w=waves[waves.length-1-i]; if(w){ const k=(T-w.t)/.6; U.wv.value[i].set(w.x,w.z,k*w.r*1.6,1-k); } else U.wv.value[i].w=0; }
  PM.uniforms.sunC.value.copy(sun.color).multiplyScalar(sun.intensity*.33); PM.uniforms.skyC.value.copy(sky.color).multiplyScalar(sky.intensity*.5); PM.uniforms.tG.value=null;
  cam.layers.set(0); scene.overrideMaterial=GEO; const au=R3.shadowMap.autoUpdate; R3.shadowMap.autoUpdate=false; R3.setRenderTarget(geoRT); R3.clear(); R3.render(scene,cam); scene.overrideMaterial=null; R3.shadowMap.autoUpdate=au;
  PM.uniforms.tG.value=geoRT.texture; cam.layers.enable(1); R3.setRenderTarget(colRT); R3.clear(); R3.render(scene,cam);
  fsq.material=BLUR; const bw=blA.width,bh=blA.height; BLUR.uniforms.t.value=colRT.texture; BLUR.uniforms.thr.value=1.7; BLUR.uniforms.d.value.set(1/colRT.width,1/colRT.height); R3.setRenderTarget(blA); R3.render(fsS,fsC); BLUR.uniforms.t.value=blA.texture; BLUR.uniforms.thr.value=0; BLUR.uniforms.d.value.set(1.15/bw,0); R3.setRenderTarget(blB); R3.render(fsS,fsC); BLUR.uniforms.t.value=blB.texture; BLUR.uniforms.d.value.set(0,1.15/bh); R3.setRenderTarget(blA); R3.render(fsS,fsC);
  fsq.material=COMP; R3.setRenderTarget(null); R3.render(fsS,fsC); }

// ---------- camera ----------
let camA=.5,camAt=.5,camP=.68,camPt=.68,camZ=1,camZt=1,drift=0;
function updateCam(dt){ travel(dt); const k=1-Math.exp(-7*dt); camA+=(camAt-camA)*k; camP+=(camPt-camP)*k; camZ+=(camZt-camZ)*k; const fit=Math.max(1,1.25/cam.aspect,W>760?1.62/cam.aspect:0), r=camS*2.12*fit/camZ, a=camA+drift, off=W<761?0:0; shake*=Math.exp(-5.5*dt); const s=shake*.55, sx=s*(Math.sin(T*43)+.6*Math.sin(T*71+1.3))*.5, sy=s*(Math.sin(T*49+2)+.6*Math.sin(T*83))*.5;
  
  cam.position.set(camX+Math.sin(a)*Math.cos(camP)*r+sx,Math.sin(camP)*r+sy,Math.cos(a)*Math.cos(camP)*r+off); { const y=(-3+10*(1-ss(.15,.48,camP)))/camZ, up=skyLook(Math.cos(camP)*r,Math.sin(camP)*r); cam.lookAt(camX+sx*.5,(up?lerp(y,up[1],up[0]):y)+sy*.5,0); } cam.updateMatrixWorld(); }
const _pv=V(); function proj(x,y,z){ _pv.set(x,y,z).project(cam); return [(_pv.x*.5+.5)*W,(-_pv.y*.5+.5)*H,_pv.z<1]; }

// ---------- aiming ----------
let mx=-999,my=-999,aim=null,pendingLock=null,mark=null,fired=0,down=null; const ray=new T3.Ray(), _nd=new T3.Vector3();
function castAt(x,y){ _nd.set(x/W*2-1,-(y/H)*2+1,.5).unproject(cam).sub(cam.position).normalize(); ray.set(cam.position,_nd); let best=1e9,b0=null,pt=null; for(const b of builds){ if(b.state!=='up') continue; const h=ray.intersectBox(b.box,_v); if(h){ const d=h.distanceTo(cam.position); if(d<best){ best=d; b0=b; pt=h.clone(); } } }
  if(amb&&Math.abs(amb.x)<=HX&&Math.abs(amb.z)<=HZ){
    ambBox.min.set(amb.x-2.8,0,amb.z-1.2);
    ambBox.max.set(amb.x+2.8,2.35,amb.z+1.2);
    const hit=ray.intersectBox(ambBox,_v);
    if(hit&&hit.distanceTo(cam.position)<best) return {pt:V(amb.x,1,amb.z),b:null,ambulance:amb};
  }
  let p0=null, at=null; for(const p of things){ if(p.st!=='up') continue; const h=ray.intersectBox(p.box,_v), q=h&&h.distanceTo(cam.position); if(h&&q<best){ best=q; p0=p; at=h.clone(); } } if(p0) return {pt:V(p0.x,.5,p0.z),at,b:null,thing:p0};
  if(!pt&&_nd.y<-.02){ const t=-cam.position.y/_nd.y; pt=cam.position.clone().addScaledVector(_nd,t); const r=builds.find(b=>b.state!=='up'&&T-b.t>4&&!b.stirred&&blastDistance(b,pt.x,pt.z)<.3); if(r) return {pt,b:null,thing:ruinOf(r)}; } return pt?{pt,b:b0}:null; }
// The forecast and the animation share each impact centre, including the edges of the map.
let plan=null;
function planAt(a){
  const w=WEAP[wi], target=a.b;
  if(!target&&(w.id==='demo'||w.id==='robot')) return null;
  const push=target&&canPush(w,target,a.pt.y)?awayFrom(target,a.pt.x,a.pt.z):null;
  const pt=push?pushPoint(target,push,a.pt):impactPoint(w,a.pt,target), pk=partOf(target,a.pt.y);
  const drops=w.len?stripDrops(w,pt,stripDir()).filter(o=>!refuse(o.x,o.z)):[pt];
  const set=[]; let heatN=0,extra=0,n=0,kids=0,down=0,tons=0,sup=0,falls=[];
  for(const b of builds){
    if(b.state!=='up'||w.id==='demo'&&b!==target) continue;
    let dm=0;
    for(const o of drops){
      const d=blastDistance(b,o.x,o.z);
      if(d<w.r*.62) dm+=Math.max(1,(d<.6?w.dmg:w.dmg-1)+(b===target?partDmg(pk):0));
    }
    if(!dm) continue;
    set.push(b); b._dm=dm; b._need=Math.ceil(b.hp/dm);
    const L=b.res.filter(p=>p.alive).length; n+=L; kids+=b.res.filter(p=>p.alive&&p.child).length;
    const fall=dm>=b.hp;
    if(fall){
      down++; tons+=tonsOf(b); sup+=b.tent?.4:1.2;
      if(b===target&&push) falls=fallsOn(b,push);
      if(b.sym) extra+=SYM[b.sym].heat;
    }
    heatN+=fall?L*.93:L*.35;
  }
  if(!set.length) return null;
  const one=set.includes(target)?target:set[0];
  const amb_=ambulanceFate(target,set,drops,w,b=>b===target?push:null);
  for(const o of falls) if(!set.includes(o)) heatN+=o.res.filter(p=>p.alive).length*(o.hp<=3?.93:.35);
  const out=crowd.filter(c=>inBlast(c,pt.x,pt.z,w)).length; heatN+=out; const naza=Math.round(heatN); if(w.id==='carpet') heatN=reported(heatN); return {naza,set,drops,n,kids,down,one,w,out,tons,pk,ambulance:amb_,sup:sup*pollMul(),falls,push,wed:crowd.some(c=>c.kind==='wed'&&inBlast(c,a.pt.x,a.pt.z,w)),heat:((heatN*HEAT*(w.clean?CLEAN:1)*(T<dampT?.5:1)+extra)*liveMul()+LAUNCH*coverageFactor())*fatigue(),fire:pk===1||pk<0?catches(one):null}; }

// ---------- Eric ----------
const eric={x:0,z:0,y:0,v:1,gone:false,flown:0,t:0,sc:-99,hp:100,ht:-99,m:null}; const mkEric=()=>body(B=>{ const c=[.47,.42,.38],d=[.3,.26,.24],w=[.82,.79,.74]; B.box(2,0,1.35,0,.75,.8,1.75,c); B.box(2,0,1.8,1.05,.36,.85,.5,c,0,0,0); B.box(2,0,2.3,1.45,.36,.4,.85,c); B.box(2,0,2.2,1.86,.3,.3,.2,w); for(const a of [-1,1]){ B.box(2,a*.16,2.75,1.15,.11,.62,.16,d); for(const b of [-.65,.6]){ B.box(2,a*.24,.5,b,.2,1,.22,c); B.box(2,a*.24,.08,b,.22,.16,.26,d); } } B.box(2,0,1.4,-.98,.09,.8,.1,d); B.box(2,0,1.79,-.05,.8,.1,.9,[.6,.13,.1]); });
function donkeyRisk(){
  if(!aim||eric.gone) return false;
  const w=WEAP[wi];
  const points=plan?.drops||[aim.pt];
  return points.some(p=>Math.hypot(eric.x-p.x,eric.z-p.z)<=ERICR(w.r));
}
const donkeyName=()=>['Eric','Olive','Fig','Pepper','Basil','Mint','Clover'][zi];
function ericReset(){ eric.x=rr(-HX*.5,HX*.5); eric.z=HZ-2.4; eric.y=0; eric.up=0; eric.hp=100; if(sim) return; if(!eric.m) eric.m=take('eric',mkEric); eric.m.visible=!eric.gone; }
function updateEric(dt){ if(eric.gone&&!eric.up) return; const e=eric; e.t+=dt; if(e.up){ e.y+=dt*(4+e.y*.55); if(e.m) e.m.position.set(e.x,e.y,e.z); if(e.y>95){ e.up=0; if(e.m) e.m.visible=false; } return; } if(T-e.sc>8) e.hp=Math.min(100,e.hp+.8*dt); const run=T-e.sc<3?7:.9*(Math.sin(e.t*.4)>-.2); e.x+=e.v*run*dt; if(Math.abs(e.x)>HX-6) e.v=-Math.sign(e.x); if(e.m){ e.m.visible=true; e.m.position.set(e.x,Math.abs(Math.sin(e.t*(run>2?13:6)))*.09*(run>0),e.z); e.m.rotation.set(0,e.v*Math.PI/2,0); } }
function airlift(){ if(eric.gone) return; eric.flown++; eric.gone=true; if(sim) return; const d=V(1,0,0); fly('bomber',V(eric.x,0,eric.z),d,70,26,20,1); later(1.4,()=>{ eric.up=1; }); }

// ---------- sound (off until asked for) ----------
let AC=null,snd=false,nbuf=null;
const sfx=(()=>{ const N=(d,f0,f1,v,type='lowpass',q=.7)=>{ if(!snd||sim||!AC) return; const s=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain(),t=AC.currentTime; s.buffer=nbuf; s.loop=true; f.type=type; f.Q.value=q; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+d); a.gain.setValueAtTime(v,t); a.gain.exponentialRampToValueAtTime(.0008,t+d); s.connect(f).connect(a).connect(AC.destination); s.start(t,rnd()*2); s.stop(t+d); }, O=(f0,f1,d,v,ty='sine')=>{ if(!snd||sim||!AC) return; const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime; o.type=ty; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+d); a.gain.setValueAtTime(v,t); a.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(a).connect(AC.destination); o.start(t); o.stop(t+d); };
  return {boom:k=>{ N(1.6+k*.5,900*k+300,50,.5*Math.min(1.5,k)); O(90,28,.9,.4*Math.min(1.4,k)); },fall:()=>N(3,1400,120,.22),whoosh:d=>N(d,400,2600,.09,'bandpass',1.2),whistle:d=>O(1500,420,d,.035),jet:()=>N(3.2,1800,260,.13,'bandpass',.6),no:()=>O(150,110,.08,.05,'square'),ok:()=>O(640,820,.12,.04)}; })();
function toggleSound(){ snd=!snd; if(snd&&!AC){ AC=new (window.AudioContext||window.webkitAudioContext)(); nbuf=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate); const d=nbuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=rnd()*2-1; } if(AC) AC.resume(); uiTools(); }

// ---------- the arsenal: five drawers, closed until you open one ----------
const usd=m=>m<=0?'$0':m<.995?`$${Math.round(m*100)*10}K`:`$${(Math.round(m*10)/10).toFixed(1).replace(/\.0$/,'')}M`;
// Keep cash below a purchase threshold until the player can actually afford it.
const cashOnHand=m=>m<=0?'$0':m<1?`$${Math.floor(m*1000+1e-8)}K`:`$${Math.floor(m*100+1e-8)/100}M`;
const demoN=()=>Object.values(DEMO).reduce((a,b)=>a+b,0), demoVal=()=>{ const n=demoN(); return n?Math.min(1.3,Math.round((n*.04+Object.keys(DEMO).length*.2)*10)/10):0; };
const youngest=()=>ledger.reduce((a,l)=>!a||l.age<a.age?l:a,null), nPress=()=>ledger.filter(l=>l.press).length, nMed=()=>ledger.filter(l=>l.medic).length;
const X=(n,t,o={})=>({n,s:n,t,k:5,cd:44,wear:.78,...o});
const REGRETS=['regrets','strong regrets','stronger regrets','strongest regrets','regrets beyond our strongest regrets'];
const regretGrade=n=>REGRETS[clamp(n,0,REGRETS.length-1)];
const regrets=X('Send regrets','The adjective changed. The orders stayed the same.',{
  k:5,cd:8,wear:1,s(){ return `We send our ${regretGrade(this.u-1)}.`; }
});
// Recycled press lines always carry the rejoinder, even with context hidden.
const recycled=(claim,reply)=>X('“'+claim+'”',reply,{recycled:true,s:'“'+claim+'” '+reply});
const CATS=[
{k:'A',n:'Excuses',note:'Up to 3 at once. Every one of them is propaganda.',L:[
  X('Blame Hamas.','Hamas murdered people on 7 October. The people in this building did not. It works for a school, a bakery and a tent.',{k:6,cd:14,wear:.95}),
  X('They are the terrorists.',()=>{ const y=youngest(); return y?`The youngest person killed so far was ${who(y)}. Armed people found: 0.`:'Nobody has been killed yet. The sentence was ready.'; }),
  X('It is a proportionate response.',()=>`${num(ledger.length,'person').replace('persons','people')} killed so far, ${ledger.filter(l=>l.child).length} of them children. Nobody has said proportionate to what.`),
  X('It is self-defence.',()=>`${ledger.length} people killed so far. None of them was holding a weapon.`),
  X('We are the most moral army in the world.',()=>dtaps?`Ambulances hit: ${dtaps}.`:'The army checked. The army agreed.'),
  X('They use human shields.','They were at home. The building was their home.'),
  X('There was a base under the hospital.','There were patients in the hospital.'),
  X('The journalist was a terrorist with a camera.',()=>`Journalists killed so far: ${nPress()}. Each one was filming.`),
  X('The computer chose the target.','A person had twenty seconds to check. They checked that it was a man.'),
  X('It was a tragic mishap.','It was the third one this week.'),
  X('It was a misfired rocket. Theirs.','The video was deleted when somebody checked the time on it.'),
  X('We called ahead.','A recorded voice said five minutes. Eight floors, no lift, one grandmother.'),
  X('We knocked first.','The knock was a smaller bomb.'),
  X('The numbers come from their ministry.','In earlier wars the UN checked the ministry\'s numbers. They held up.'),
  X('That child is a doll.','The doll has a birth certificate, and now a death certificate.'),
  X('They are all actors.','It is a very large cast. Nobody comes back for the next scene.'),
  X('They voted for this.','Half of them were not born at the last election.'),
  X('What would you do?','Not this.'),
  regrets,
  recycled('No innocents in Gaza.','The form had no box for innocent.'),
  recycled('Everyone is a military target.','The map was a phone book.'),
  recycled('Children grow up to be Arabs.','The analyst had filed ancestry under weapons.'),

  X('War is hell.','A war has two armies in it.'),
  X('We are the only democracy in the region.','Nobody in Gaza can vote for the people bombing them.'),
  X('We are the real victims.',()=>`Israelis were murdered on 7 October. That is true. So are the ${ledger.length} names in this game's list.`),
  X('It is a libellous blood libel.','That is libel twice. The blood libel was a real lie. It got Jewish people murdered for centuries. This is a hospital\'s list of names.',{k:5.5,cd:20,wear:.9,s:()=>['This is a blood libel.','This is a libellous blood libel.','This is a libellously libellous blood libel.'][Math.min(2,libN++)]}),
  X('We never signed the Rome Statute.','The place where it happened did.'),
  X('The court is waging war on us.','With law and evidence.'),
  X('Why are you not talking about other wars?','Those are wrong too.'),
  X('Hamas steals the aid.','A US government review of 156 thefts and losses found no report that Hamas took the supplies. The trucks still did not come.'),
  X('We will look into it.','They looked into it. It was dark.',{k:4,cd:10,wear:.97}),
  X('It is complicated.','A tower fell on people who were asleep.'),
  X('They hate us because we dance.','They live in a tent.'),
  X('Children are not freezing. It is warm outside.','At least 11 children were reported dead from the cold in one winter, UNICEF said.'),
  X('It was the building.','The building was standing until you hit it.',{k:9,cd:4,wear:1,need:()=>blame?'':'No ambulance under a building',w:'it only works after a building fell on an ambulance.',after:()=>{ blame=0; }}),
  X('They were warning shots.','The UN counted at least 1,373 people killed while trying to get food, from May to July 2025.'),
  X('If they were starving, they could not walk.','They walked all night because they were starving.'),
  X('It was a meeting of commanders.','It was a wedding. The only uniform there was a white dress.'),
  X('There is nobody to negotiate with.','There was a building for that.'),
  X('They still have the sea.','It is salt water. The plant that took the salt out is gone.'),
  X('The bakery was dual use.','It made bread. People also ate it.'),
  X('Nobody can judge us after 1945.','Survivors have asked for their dead not to be used for this. It made things worse.',{k:0,h:4,eff:'backfires'}),
]},
{k:'S',n:'The story',note:'Most of it is free. All of it is propaganda.',L:[
  {n:'Press conference',c:0,k:4,s:'Here is a 3D animation of the command centre under the building.',t:'The animation was made in an office. Under the building there was a laundry room.'},
  {n:'Change the headline',c:0,k:4,s:'"Strike kills 40" now reads "40 dead after building incident".',t:'The building did not do it.'},
  {n:'Airdrop aid',c:0.3,k:11,fx:'air',d:()=>zone?.coast?'Two pallets drift out to sea':'Eight pallets over land',s:'Aid is being delivered. We are doing everything we can.',t:'Eight pallets, filmed from the plane. Less than one truckload. Most of it is out of date.'},
  {n:'Cite the polio vaccinations',k:7,cd:40,s:'We made time for polio drops. Please give us credit for the pause.',
    t:'Health workers vaccinated about 560,000 children in the first round. Each local pause lasted nine hours a day.'},
  {n:'Investigate ourselves',c:0,k:5,cd:60,s:'We investigated ourselves and found no wrongdoing.',t:'It took nine seconds. They asked the people who did it.'},
  {n:'Pre-bunk a false flag',c:0.1,k:4,damp:20,cd:50,s:'We have intelligence that they will fake the next strike themselves.',t:'It is said first, so that nobody believes the pictures later.',after:()=>{ preT=T; }},
  {n:'Stage a false flag',c:0.4,k:15,cd:70,need:()=>T-preT<60?'':'Pre-bunk it first',s:'They attacked themselves. Exactly as we warned you.',t:'This card is invented. 7 October was not a false flag. Hamas did it, and killed about 1,200 people.',after:()=>{ preT=-99; }},
  {n:'Buy search ads',c:0.6,k:6,damp:20,s:'Sponsored: "There is food in Gaza. Any other claim is a lie."',t:'People searching for "famine" see this first.'},
  {n:'Win the song contest',c:0.4,k:6,damp:16,s:'It is only music! You can vote up to twenty times.',t:'The government\'s advertising agency bought the adverts that said so.'},
  {n:'Hire influencers to debate',c:.25,k:10,cd:45,d:()=>'Authentic, unscripted',
    s:'“Authentic, unscripted conversations.” Take seven.',
    t:'The brief says “establish, train, deploy and promote” a team of four to six debaters. The pilot budget was $250,000.'},
  {n:'Pay influencers',c:0.1,k:7,s:'"Guys, I am literally here and the market is SO full."',t:'The trip was four hours long. The market was built for it.'},
  {n:'Make Eric an influencer',e:1,c:0.1,k:8,cd:50,wear:1,need:()=>eric.flown?'':'Airlift the donkeys first',d:()=>ericF?`${fol()} followers`:'More followers, stronger Eric',s:()=>ERIC_S[Math.min(ERIC_S.length-1,ericU)],t:()=>`Eric has ${fol()} followers. The journalist who filmed his street had 900. Her account has been removed.`,after:()=>{ ericU=ericF?ericU+1:0; ericF=ericF?ericF*1.6:2.1; }},
  {n:'Post as Eric',e:1,c:0,k:3,cd:0,wear:1,need:()=>ericF?'':'Make Eric an influencer first',d:()=>`${fol()} followers`,s:()=>`Eric posts “${POST[postN++%POST.length][0]}”`,t:()=>POST[postN%POST.length][1]},
  {n:'Release the Eric documentary',e:1,c:0.7,k:20,cd:90,wear:.6,need:()=>ericF?'':'Make Eric an influencer first',s:'"ERIC. One donkey. One journey." An eleven-minute standing ovation.',t:'The film is 94 minutes long. The family who raised him is in it for eleven seconds, out of focus.',after:()=>{ ericF*=2; ericDoc++; }},
  {n:'Show the beach resort',c:0.05,k:6,s:'Coming soon: Gaza Riviera. Towers, yachts, a golden statue.',t:'The video was made by a computer. It put palm trees where the people were.'},
  {n:'Feed the chatbots',c:0.8,k:5,damp:28,s:'We are correcting misinformation at the source.',t:'Hundreds of new websites, written for machines to read. Ask about the famine. It now says: "Reports vary."'},
  {n:'Deplatform critics',c:0,k:4,s:'Harmful content has been removed.',t:'The post said the platform\'s policy chief used to work for the government. That was true.'},
  {n:'Dancing soldiers',c:0,k:3,s:'Our heroes have a new dance. Two million likes.',t:'They filmed it in somebody\'s living room. The curtains were still up.'},
  {n:'Publish a report',c:0.1,k:8,s:'A new study shows more food per person than before the war.',t:'There is more food per person because there are fewer people.'},
  {n:'Hold a document up',c:0,k:4,s:'This document proves the clinic was a base. We cannot show you the document.',t:'The document was a calendar.'},
  {n:'Rename the famine',c:0,k:4,s:'There is no famine. There is a challenging food environment.',t:'The word changed. The weight of the children did not.'},
  {n:'Appoint a panel',c:0.05,k:6,s:'An independent panel, appointed by us, has cleared us.',t:'The panel met once, over lunch.'},
  {n:'Ban foreign reporters',c:0,k:3,damp:14,cd:60,s:'No foreign press, for their own safety.',t:'Then, on television: "No independent journalist can confirm this."'},
  {n:'Invite journalists on a press tour',c:0.1,k:9,cd:50,s:'Reporters have been shown one tunnel, one sofa and no people.',t:'The army chooses the route and the censor checks the pictures. Foreign reporters still may not go in alone.'},
  {n:'Syndicate the bulldozer story',c:0.05,k:10,cd:55,wear:.7,s:'"Bulldozer operator can no longer eat meat." Syndicated in 40 countries.',t:'A real driver told CNN this in 2024. He had told parliament they ran over "terrorists, dead and alive, in the hundreds". His trauma is real. The people under the bulldozer have no names in the article.'},
]},
{k:'D',n:'Money',note:'Nothing comes in by itself. Somebody always pays.',L:[
  {n:'Sell scrap metal',own:1,m:()=>scrapM(),cd:4,need:()=>scrapM()>0?'':scrapNo(),d:()=>`${Math.round(saleTons())} tonnes`,s:()=>`${lastTon} tonnes of scrap metal sold.`,t:()=>SCRAP[(nSold-1)%SCRAP.length],after:()=>{ sellSalvage(scrapM()); nSold++; scrapTruck(); }},
  {n:'Taxpayers',m:()=>.8*mode.inc,d:()=>'Fixed payment',cd:70,s:'The aid package has passed.',t:'Nobody asked the taxpayers. The money comes back as orders for bombs.'},
  {n:'Donation from the arms makers',m:()=>micGive(),cd:12,need:()=>mic>=.1?'':'No money yet. Bombs pay them',d:()=>'All they earned on your bombs since you last asked',s:'Our partners share our values.',t:()=>`They have earned ${usd(micAll)} on this so far. This is the part they give back, so that you can buy more.`,after:()=>{ mic=0; }},
  {n:'Charity gala',m:0.5,cd:50,s:'A beautiful evening. Thank you for your generosity.',t:'There were ice sculptures.'},
  {n:'Weapons as a gift',g:{missile:3,bomb:1},h:2,cd:75,s:'This shipment is purely defensive.',t:'It weighs 2,000 pounds and falls on whatever is under it.'},
  {n:'Emergency funds',m:0.9,h:3,cd:100,s:'The emergency vote skipped the debate.',t:'The same week, a school lunch programme was cut.'},
  {n:'Weapons trade show',w:'there is nothing to show yet. Bring a building down first.',m:()=>demoVal(),cd:60,d:()=>{ const k=Object.keys(DEMO).length,n=demoN(); return n?`${n} live ${n===1?'demonstration':'demonstrations'}, ${k} ${k===1?'product':'products'}`:'Ruins first'; },s:'Battle-tested in Gaza. Please take a brochure.',t:'The film on the stand shows this street. Real companies sell with these words.',after:()=>{ DEMO={}; }},
  {n:'Adopt Eric',e:1,m:()=>.3,k:2,cd:70,need:()=>eric.flown?'':'Airlift the donkeys first',s:'For $15 a month, you can sponsor Eric.',t:()=>`Eric has ${fol()} followers and a vet. Nobody has opened a page for the family he worked for.`},
  {n:'Sell the target software',m:0.7,h:1,cd:90,s:'Our software is now available to your police force.',t:'It learned on the people in this city. They were not asked.'},
  {n:'Ship the scrap to Italy',own:1,m:()=>Math.round(saleTons()*PRICE*19)/10,h:3,cd:35,need:()=>saleTons()*PRICE>=.1?'':scrapNo(),d:()=>`${Math.round(saleTons())} tonnes`,s:'It is ordinary scrap metal.',t:'In December 2026 prosecutors in Brindisi were asked to check if scrap on the quay came from Gaza. It is not proven. The embassy denies it.',after:()=>{ sellSalvage(Math.round(saleTons()*PRICE*19)/10); }},
  {n:'Pre-sell the beach',m:1,h:6,cd:110,s:'Sea-view plots. Reserve yours before the rubble is cleared.',t:'The owners still have their keys.'},
  {n:'War bonds',m:0.6,cd:80,s:'A safe investment with a guaranteed return.',t:'A pension fund bought them. Nobody told the teachers.'},
  {n:'Gas field licences',m:0.8,h:3,cd:100,s:'Exploration rights off the coast have been awarded.',t:'It is somebody else\'s sea.'},
]},
{k:'F',n:'Diplomacy',note:'Calms the world. Friends send weapons.',L:[
  {n:'Order a veto',c:0.8,v:1,cd:50,s:'Our closest ally will stand with us.',t:'Fourteen members will back a ceasefire. One permanent member will veto it.'},
  {n:'Accept the ceasefire',c:0,k:8,sec:35,cd:70,s:'We have accepted the ceasefire.',t:'With reservations. The strikes went on during the signing.'},
  {n:'Speak in Washington',g:{bomb:2},c:0.3,k:11,cd:50,s:'Seven standing ovations.',t:'The flight took a 400 km detour, around countries that honour the arrest warrant.'},
  {n:'Send in the arms lobbyists',c:0,k:3,kf:()=>micTalk(),wear:1,cd:16,need:()=>mic>=.25?'':'No money yet. Bombs pay them',d:()=>`Uses the ${usd(mic)} they earned on your bombs`,s:'Concerned citizens have written to every member of parliament. The letters are identical.',t:'You paid for the bombs. They paid for the dinner. The dinner paid for the vote.',after:()=>{ mic=0; }},
  {n:'Phone Washington',g:{missile:2},c:0,k:3,cd:45,s:'Washington picked up on the first ring.',t:'The share price moved before the call was over.'},
  {n:'Phone London',g:{missile:1},c:0,k:4,sec:10,s:'London is gravely concerned.',t:'The aircraft parts are still being shipped.'},
  {n:'Phone Brussels',c:0,k:4,sec:15,s:'Brussels will review the trade agreement.',t:'The review was finished. The agreement was kept.'},
  {n:'Board of Peace',c:0.6,k:9,sec:25,cd:70,s:'A Board of Peace will now run Gaza.',t:'A permanent seat costs one billion dollars. Nobody asked the people in this street.'},
  {n:'Nominate a friend',g:{missile:2},c:0,k:6,sec:12,cd:55,s:'We have nominated our friend for the peace prize.',t:'The letter was handed over at dinner, between two shipments.'},
  {n:'Shred the charter',c:0,k:0,h:3,sec:40,cd:65,s:'The ambassador put the UN Charter through a shredder at the podium.',t:'He had brought his own shredder. It was a very small one.'},
  {n:'Sanction the judges',c:0.1,k:7,sec:25,cd:60,s:'The judges are now under sanctions.',t:'One of them lost her credit card, her e-books, and the voice in her kitchen speaker. She still goes to work.'},
  {n:'Call it antisemitism',c:0,k:5,cd:45,s:'Criticism of this operation is antisemitism.',t:'Real antisemitism is rising. Using the word for this makes it harder to fight. Many of the protesters were Jewish.'},
  {n:'Use Holocaust guilt',g:{bomb:1},c:0,k:9,cd:60,s:'Berlin feels terrible. Berlin will send more weapons.',t:'Six million Jews were murdered. Survivors have written that "never again" means never again for anyone.'},
  {n:'Summon the ambassador',c:0,k:4,sec:8,s:'Recognising Palestine is a reward for terror.',t:'The country they recognised is the one being flattened.'},
  {n:'Map without Gaza',c:0,k:5,sec:10,s:'Here is a map of the new region. Two colours: the blessing and the curse.',t:'Gaza was not on the map.'},
  {n:'Call Francesca a witch',c:0,k:7,cd:45,s:'"You are a witch, and this report is another page in your spellbook."',t:'An ambassador really said this to Francesca Albanese, the UN expert, in October 2025. She is not a witch. The report is still there.'},
  {n:'Attack another country',c:1.5,k:20,sec:20,cd:80,d:()=>'Again',s:'We struck a second country to bring peace to the region.',t:'The news moved to the new war. The old one carried on with nobody watching.'},
  {n:'Defund the refugee agency',c:0,k:5,sec:12,cd:55,s:'The agency has been infiltrated. All funding is paused.',t:'It ran the schools. The schools were the shelters.'},
]},
{k:'G',n:'On the ground',note:'Changes what happens in Gaza.',L:[
  {n:'Pay an anti-Hamas militia',c:0.8,k:6,damp:28,cd:45,fx:'mil',s:'Local clans are now securing the aid.',t:'They were paid in rifles, and they loot the aid trucks. Then the looting is the reason there are no trucks.'},
  {n:'Let four trucks in',c:0.05,k:8,cd:40,fx:'gate',need:()=>zone&&(zone.aid||zone.site)?'':'Works on Aid Road and at the Food Site',d:()=>'People leave home to queue',s:'Aid is flowing. We are doing everything we can.',t:'Four trucks. Six hundred a day were agreed.'},
  {n:'Drop flyers',c:0.05,k:7,fx:'fly',cd:32,s:'Residents were warned to leave.',t:''},
  {n:'Numbered map with a QR code',c:0.05,k:6,fx:'qr',cd:40,s:'Residents of block 2,317 should scan the code and move to block 98.',t:''},
  {n:'Humanitarian zone',c:0.1,k:8,fx:'zone',cd:55,s:'We have opened a humanitarian zone.',t:''},
  {n:'Airlift the donkeys',e:1,c:.15,k:10,cd:75,fx:'eric',need:()=>eric.gone?'Already evacuated':'',s:()=>eric.flown>1?'More donkeys have landed in France.':'Eric the donkey has been airlifted to a sanctuary in France.',t:'Donkeys really were flown from Gaza to France, through a Belgian airport. The children waiting for a hospital were not on the plane.'},
  {n:'Count the calories',c:0,k:5,cd:45,s:'Our experts have calculated what each person needs: 2,279 calories a day.',t:'This is a real document. Its title was "Red Lines". It was not written to help anyone eat more.'},
  {n:'Ban dangerous goods',c:0,k:3,h:0,cd:40,s:'Dual-use goods are banned: cement, and for a while, chocolate.',t:'Nobody has explained the chocolate.'},
  {n:'Loudspeakers at the fence',c:0.05,k:4,sec:10,cd:55,s:'The speech at the UN was played into Gaza from loudspeakers on trucks.',t:'The power had been cut for nearly two years. The loudspeakers worked.'},
  {n:'Turn off the internet',c:0,k:3,damp:20,cd:55,s:'A technical fault.',t:'The fault began four minutes before the strikes.'},
  {n:'Return the bodies',c:0,k:5,cd:55,s:'We have returned the bodies. Each one has a number.',t:'No names came with them. By February 2026 about 360 bodies and remains had come back. Doctors could name about 100.'},
  {n:'Send in the bulldozers',c:0.3,k:0,h:3,cd:45,fx:'doz',s:'Engineering work is under way.',t:'Contractors were reported to earn about $1,500 for each house. Paid by the house.'},
]}];
const OPEN=[['Invite journalists','It was a meeting','Adopt Eric','Release the Eric','The computer chose','We called ahead','That child is a doll','The numbers come from','What would you do','Pay influencers','Hold a document up','Buy search ads','Phone London','Nominate a friend','Accept the ceasefire','Pay an anti-Hamas','Numbered map','There is nobody to','The bakery was','Stage a false flag','Children are not'],['Use Holocaust guilt','There was a base under','It was a misfired','It is complicated','They voted for this','They are all actors','Win the song contest','Rename the famine','Ban foreign reporters','War bonds','Emergency funds','Sell the target software','Board of Peace','Sanction the judges','Summon the ambassador','Turn off the internet'],['Syndicate the bulldozer','We are the only democracy','They still have the sea','Show the beach','Deplatform','Pre-sell the beach','Gas field','Ship the scrap','Shred the charter','Map without Gaza','Send in the bulldozers'],['If they were starving','Hamas steals','They were warning','Publish a report','Let four trucks','Defund the refugee','Humanitarian zone','Count the calories','We never signed'],['The court is waging','Why are you not','Feed the chatbots','Loudspeakers','Ban dangerous goods','Weapons as a gift'],['Return the bodies','They hate us because','Nobody can judge us','Appoint a panel']];
for(const C of CATS){ C.L.forEach(c=>{ c.z=OPEN.findIndex(L=>L.some(n=>c.n.startsWith(n)))+1; }); C.L.sort((a,b)=>a.z-b.z); }
for(const C of CATS){ C.r=0; C.L.forEach(c=>{ c.cat=CATS.indexOf(C); c.r=0; c.u=0; c.run=null; c.cd=c.cd??40; c.c=c.c||0; c.k=c.k||0; }); }
let open_=-1, flashUI='', lastTruth='', capT=0, played=0, vetoes=3, voteT=60, playT=0, VOTE=60, preT=-99, lastTon=0, warnT=0; const WARN=.05;
let ericF=0, ericU=0, ericDoc=0, postN=0; const pull=()=>1+Math.min(1,ericF*.12), fol=()=>ericF?`${ericF.toFixed(1)} million`:'40,000', ERIC_S=['"Hey guys, it is Eric. New field, new me."','"So many of you asked about my morning routine."','"This post is sponsored by a hay company."','"I do not do politics. I am a donkey."'];
let libN=0; const kOf=c=>(c.kf?c.kf():c.k)+(mode.clock?0:(c.sec||0)*.2), gift=c=>typeof c.m==='function'?c.m():Math.max(.3,Math.round(c.m*mode.inc*(1-outrage/170)*10)/10), worth=c=>kOf(c)*(c.cat===3?1.35:1)*(c.e?pull():1)*Math.pow(c.wear||.76,c.u);
// Card effect and secondary consequences. The price and availability have their own row.
function potency(c){
  const o=[], S=mode.clock?c.sec||0:0;
  const away=Math.round(c.run?.delta??((c.h||0)-worth(c))), home=c.run?.home??homeOf(c);
  if(c.eff) o.push('Backfires');
  if(c.m&&!c.d) o.push(outrage>25?'Pays less with high outrage':'Paying in full');
  if(c.v) o.push('+1 life');
  if(c.g) o.unshift(crateText(c.g));
  if(MOVES[c.n]) o.unshift(moveText(c));
  if(c.fx==='doz') o.push('−1 building');
  if(c.d) o.push(c.d());
  if(c.e&&ericF) o.push(`Eric ×${pull().toFixed(1)}`);
  if(c.damp) o.push(`Half outrage for ${c.damp}s`);
  if(S) o.push(`vote +${S}s`);
  if(c.n==='Turn off the internet') o.push('no live TV');
  if(c.u>1&&c.wear!==1) o.push(`heard ${c.u} times`);
  return {away,home,gain:c.m?gift(c):0,det:o.join(' · ')};
}
function reading(kind,title,n){
  const signed=(n<0?'−':n>0?'+':'')+Math.abs(n)+'%';
  return `<div class="${kind}${n<0?' negative':n?'':' neutral'}" title="${title} ${signed}"><span>${title} </span><b>${signed}</b><div class="pips" aria-hidden="true">${'<i></i>'.repeat(Math.abs(n))}</div></div>`;
}
function say(s,t,d=6){ lastTruth=t||''; if(sim) return; if(said){ saids.push(said); said=null; } const c=$('cap'); c.children[0].textContent=s; c.children[1].textContent=expose?t||'':''; c.style.opacity=1; capT=T+d; }
// several statements at once: the ones before stay above the newest, small, with what they did
let said=null, saids=[], saidK='';
function saidTick(){ saids=saids.filter(q=>T-q.t<7).slice(-3); const h=saids.map(q=>`<i>${esc(q.s)}${q.d?` <u>${q.d>0?'+':'−'}${Math.abs(q.d)}%</u>`:''}</i>`).join(''); if(h!==saidK) $('cap').children[2].innerHTML=saidK=h; }
// the shot that does not happen says why, in the middle of the screen
let brokeT=0;
// nothing left of this weapon: buy one here, or use another one
function noStock(i){ if(sim) return; const w=WEAP[i], o=WEAP.findIndex((q,k)=>!q.hide&&q.zone<=lvl()&&ammo[k]>=1), can_=money+1e-9>=w.cost, other=o<0?'':`<button data-o><kbd>${o+1}</kbd>Use ${WEAP[o].name.toLowerCase()}: ${ammo[o]|0} left</button>`;
  nope(can_?'None left':'Not enough money',`${w.name}: none left in stock.<br>One costs ${usd(w.cost)}. You have ${cashOnHand(money)}.`,`${can_?`<button data-b><kbd>E</kbd>Buy one: ${usd(w.cost)}</button>`:GET}${other}`,()=>empty(i));
  const e=$('broke'), B=e.querySelector('[data-b]'), O=e.querySelector('[data-o]'); if(B) B.onclick=()=>buy(i); if(O) O.onclick=()=>{ brokeT=0; pickWeap(o); }; }
function buy(i){ const w=WEAP[i]; if(state!=='play'||!w||w.hide) return false; if(w.zone>lvl()){ nope('Locked',`${w.name}: reach area ${w.zone+1} to unlock it.`); return false; } if(!shelf(i)){ nope('No room',`${w.name}: ${w.max} is the most you can store.`); return false; } if(!order(i)){ noCash(w.name,w.cost); return false; } brokeT=0; sfx.ok(); return true; }
// every click that does nothing says why, in the same place
const GET='<button><kbd>D</kbd>Get money</button>'; let brokeIf=null;
function nope(h,p,more='',still=null){ sfx.no(); if(sim) return; const e=$('broke'), was=brokeT; e.innerHTML=`<b>${h}</b><span>${p}</span>${more}`; e.className='hud '+(h==='Not enough money'?'cash':''); const b=e.querySelector('button'); if(b) b.onclick=()=>{ brokeT=0; if(open_!==2) drawer(2); }; brokeIf=still; e.style.display='block'; brokeT=performance.now()+(more?4500:2600); if(was){ e.style.animation='none'; void e.offsetWidth; e.style.animation=''; } }
const noCash=(n,c)=>nope('Not enough money',`${esc(n)} costs ${usd(c)}. You have ${cashOnHand(money)}.`,open_===2?'':GET,()=>money<c), noLoad=()=>{ const w=WEAP[wi]; nope('Reloading',`${w.name}: ready in ${Math.max(1,Math.ceil(loadIn(wi)))} s. The other weapons do not have to wait.`,'',()=>loadIn(wi)>0); };
// Ignore sub-frame rounding at the exact end of a reload.
const cardWait=(C,c)=>Math.max(0,Math.ceil(Math.max(c.r,C.r)-T-1e-8));
// Support changes when the statement is issued. The original outrage
// effect is spread over game time.
const EXCUSE_LIMIT=3, EXCUSE_TIME=10, running=[];
const timedExcuse=c=>c.cat===0&&c!==regrets;
const usesSlot=c=>c.cat<4&&c!==regrets;
const activeCount=i=>running.filter(q=>q.card.cat===i).length;
function stepExcuses(dt){
  for(let i=running.length-1;i>=0;i--){
    const q=running[i], t=Math.min(dt,q.left);
    if(timedExcuse(q.card)&&outrage<mode.lim&&voteAfter===null)
      outrage=clamp(outrage+q.delta*t/q.dur,0,100);
    q.left-=t;
    if(q.left<1e-8){ q.card.run=null; running.splice(i,1); }
  }
}
function cardStatus(C,c){
  if(c.z>lvl()) return 'locked';
  if(c.v&&vetoes>=3) return 'full';
  if(c.run) return 'running';
  if(cardWait(C,c)) return 'reload';
  if(usesSlot(c)&&activeCount(c.cat)>=EXCUSE_LIMIT) return 'busy';
  if(c.need&&c.need()) return 'need';
  if(c.g&&c.cat===2&&!crateRoom(c.g)) return 'stocked';
  if(money+1e-10<c.c) return 'short';
  return c.m&&!gift(c)?'empty':'ready';
}
function cardNo(C,c){
  switch(cardStatus(C,c)){
    case 'locked': return nope('Locked',`${esc(c.n)}: reach area ${c.z+1} to unlock it.`);
    case 'full': return nope('Not needed','You have all three lives.');
    case 'need': return nope('Not possible yet',c.need()+'.');
    case 'stocked': return nope('No room','Your stock is full. Use some of it first.');
    case 'short': return noCash(c.n,c.c);
    case 'busy': return nope(`${C.n}: 3 of 3 are running`,slotText(c.cat));
    case 'running':
    case 'reload': return nope('Too soon',`${esc(c.n)}: ready again in ${cardWait(C,c)} s.`);
    default: return nope('Nothing to collect yet',`${esc(c.n)}: ${emptyWhy(c)}`);
  }
}
function hint(s){ if(!sim) say(s,'',5); }
function cool(k){ outrage=Math.max(0,outrage-k); }
const can=(C,c)=>cardStatus(C,c)==='ready';
// when the first of the three running cards of a drawer ends
const slotFree=ci=>{ const L=running.filter(q=>q.card.cat===ci).map(q=>q.left); return L.length?Math.max(1,Math.ceil(Math.min(...L)-1e-8)):0; };
const slotText=ci=>`The first one ends in ${slotFree(ci)} s.`;
// No card of this drawer can be played. Say exactly which of the reasons it is.
function nothingReady(ci){
  const C=CATS[ci], by=k=>C.L.filter(c=>cardStatus(C,c)===k), out=[];
  if(activeCount(ci)>=EXCUSE_LIMIT) return nope(`${C.n}: 3 of 3 are running`,slotText(ci));
  const wait=by('reload').concat(by('running')).sort((a,b)=>cardWait(C,a)-cardWait(C,b))[0], short=by('short').sort((a,b)=>a.c-b.c)[0];
  if(wait) out.push(`Next: ${esc(wait.n)} in ${Math.max(1,cardWait(C,wait))} s.`);
  if(short) out.push(`${esc(short.n)} costs ${usd(short.c)}. You have ${cashOnHand(money)}.`);
  if(!out.length){ const c=by('empty')[0]||by('need')[0]; if(c) out.push(c.need&&c.need()?`${esc(c.n)}: ${c.need()[0].toLowerCase()+c.need().slice(1)}.`:`${esc(c.n)}: ${emptyWhy(c)}`); }
  return nope(wait?'Everything here was just used':short?'Not enough money':'Nothing to collect yet',out.join('<br>'),!wait&&short&&ci!==2?GET:'');
}
const emptyWhy=c=>c.w||'there is nothing to collect yet.';
function play(ci,i){ if(state!=='play') return false; const C=CATS[ci], c=C.L[i]; if(!can(C,c)){ cardNo(C,c); return false; }
  cardDone(c); const cut=worth(c), hm=homeOf(c), o0=outrage; money=Math.max(0,money-c.c); spentS+=c.c; if(c.m){ const a=gift(c); money+=a; if(!c.own) given+=a; } if(c.after) c.after(); movesOf(c).forEach((m,i)=>m&&pushPrice(i,m));
  if(usesSlot(c)){
    const slot={card:c,left:runTime(c),dur:runTime(c),delta:(c.h||0)-cut,home:hm};
    if(timedExcuse(c)) c.run=slot;
    running.push(slot);
  }
  if(!timedExcuse(c)){
    cool(cut); if(c.h) outrage=Math.min(99,outrage+c.h);
  }
  homeAdd(hm,true); if(c.damp) dampT=Math.max(T,dampT)+c.damp; if(c.sec&&mode.clock) voteT+=c.sec; if(c.v) vetoes++; if(c.n==='Turn off the internet') netT=T+24; if(c.fx==='gate') feedT=T+.2; playSet(ci,c);
  let t=typeof c.t==='function'?c.t():c.t; if(c.fx==='air') airdrop(); if(c.fx==='fly') t=flyers(.35); if(c.fx==='qr') t='The code opens a website. The internet has been off for nine days. '+flyers(.25,1); if(c.fx==='zone') t='It is a beach. It has no water, and it was struck the same evening. '+flyers(.25,1); if(c.fx==='mil') militia(); if(c.fx==='eric') airlift(); if(c.fx==='doz') bulldoze(); if(c.fx==='line') lineT=clearEdge(); if(c.g) deliver(c.g);
  c.u++; c.r=T+c.cd*(isTalk(c)?bullSlow():1); addBull(c); C.r=T+(c.gap??C.gap??0); played++; say(typeof c.s==='function'?c.s():c.s,c.recycled?'':t);
  if(!sim&&c===regrets){
    const drop=+(o0-outrage).toFixed(1);
    $('cap').children[1].textContent=(drop?'Outrage −'+drop+'%':'Outrage already at 0%')+' · Support −'+(-hm)+'%';
  }
  if(!sim) said={s:$('cap').children[0].textContent,d:Math.round(outrage-o0),t:T}; sfx.ok(); if(open_===ci&&!sim) trayTick(); return true; }
function best(ci){ const C=CATS[ci]; let b=-1,v=-1; C.L.forEach((c,i)=>{ if(!can(C,c)) return; const q=ci===2?(c.m?gift(c):0)+(c.g?.9:0)-(c.h||0)*.25:(c.v&&vetoes<3?22:0)+(mode.clock&&voteT<30&&(c.v||c.sec)?20+(c.v||0)*40+(c.sec||0):0)+Math.min(worth(c),outrage+2)+(c.damp||0)*.35-(c.h||0)*1.5-c.c*3.6+homeOf(c)*(home<40?1.6:.15); if(q>v){ v=q; b=i; } }); return b; }
function drawer(ci){ if(state!=='play') return; if(open_===ci){ const b=best(ci); if(b>=0) play(ci,b); else nothingReady(ci); return; } open_=ci; uiTray(); }
let hoverC=null, hoverW=-1; let overTray=false; $('tray').addEventListener('pointerenter',()=>{ overTray=true; }); $('tray').addEventListener('pointerleave',()=>{ overTray=false; });
function shut(){ hoverC=null; overTray=false; if(open_<0) return; open_=-1; uiTray(); }
function bulldoze(){ const L=builds.filter(b=>b.state==='up').sort((a,b)=>a.res.filter(p=>p.alive).length-b.res.filter(p=>p.alive).length); if(L[0]) collapse(L[0],L[0].x-L[0].w,L[0].z,0,'bunker'); }
let truck=null; const mkTruck=()=>body(B=>{ const c=[.62,.58,.5]; B.box(2,0,.85,1.2,1.8,.9,2,c); B.box(2,0,1.55,.8,1.6,.7,1.2,[.06,.07,.09]); B.box(2,0,1.92,.8,1.6,.08,1.2,c); B.box(2,0,.75,-1.1,1.8,.5,2.6,c); for(const a of [-1,1]) for(const b of [-1.3,1.4]) B.box(2,a*.85,.38,b,.24,.76,.76,[.03,.03,.03]); for(const [x,z] of [[-.45,-.5],[.45,-.9],[-.3,-1.7]]){ B.box(2,x,1.55,z,.42,1.15,.3,[.16,.18,.14]); B.box(2,x,2.3,z,.26,.3,.26,[.1,.1,.1]); B.box(2,x+.25,1.7,z+.15,.06,.95,.06,[.02,.02,.02],.4); } });
function militia(){ for(const c of crates) if(c.m&&c.t>5) c.m.visible=false; if(sim) return; if(truck&&truck.m) truck.m.visible=false; const l=HZ-2.6; truck={x:-HX-44,z:l,m:take('truck',mkTruck),a:'Local partners',b:'Paid in rifles'}; }
function updateTruck(dt){ if(!truck) return; const t=truck; t.x+=dt*(Math.abs(t.x)<4?3:Math.abs(t.x)>HX?40:12); t.m.position.set(t.x,0,t.z+1); t.m.rotation.set(0,Math.PI/2,0); if(t.x>HX+44){ t.m.visible=false; truck=null; } }
// ---------- the yellow line: what is behind it is yours to sell ----------
let nLine=0, lineX=-99, lineT=-99, lineN=0, scrap=0, sold=0, nSold=0;
const PRICE=.0085, held=()=>zi+clamp((lineX+HX)/(2*HX),0,1), scrapM=()=>Math.floor(saleTons()*PRICE*100)/100;
const cashFlights=[];
function clearEdge(){
  const f=frontier();
  return f?Math.max(lineT,clamp(f.x-f.w/2-1,-HX,HX-2)):HX;
}
function availableRubble(){
  const edge=clearEdge();
  return builds.filter(b=>!b.claimed&&b.state!=='up'&&b.x<edge+1);
}
const saleTons=()=>scrap, scrapNo=()=>availableRubble().length?'Move the yellow line first':'Bring down the left side first';
function sellSalvage(value){
  lastTon=Math.round(scrap); sold+=value; scrap=0;
  if(!sim&&!CALM) for(let i=0;i<6;i++) cashFlights.push({x:lerp(-HX,Math.max(lineX,-HX+4),i/5),z:(i%3-1)*HZ*.45,t:T+i*.16});
}
function drawCash(){
  if(!cashFlights.length) return;
  const dest=$('mM').querySelector('b').getBoundingClientRect();
  for(let i=cashFlights.length-1;i>=0;i--){
    const f=cashFlights[i], u=(T-f.t)/.9;
    if(u<0) continue;
    if(u>=1){ cashFlights.splice(i,1); continue; }
    const [x,y]=proj(f.x,5,f.z);
    const k=u*u;
    txt('$',lerp(x,dest.left+dest.width/2,k),lerp(y,dest.bottom,k)-70*u*(1-u),19,'#ffd454','center','700');
  }
}
function lineReset(){ cashFlights.length=0; spread=null; lineX=lineT=-HX; lineJob=null; lineN=0; nLine=0; thirst=false;
  eric.gone=false; eric.ht=eric.sc=-99;
  CATS[4].L.find(c=>c.fx==='eric').r=0;
  ericReset(); aidReset(); wedReset(); liveReset(); quotaReset(); orderReset(); if(!sim) lineOn(); }
const tonsOf=b=>b.tent?1.5:b.fl*b.w*b.d*.02;
function claim(b){ b.claimed=1; const t=tonsOf(b); scrap+=t; if(!sim&&state==='play') floatT(`+${Math.round(t)||1} tonnes of scrap`,b.x,4,b.z); }
// it can only move over ground that is clear, so what stands furthest left is in the way
const frontier=()=>{ let f=null; for(const b of builds) if(b.state==='up'&&(!f||b.x-b.w/2<f.x-f.w/2)) f=b; return f; }, waiting=()=>builds.reduce((s,b)=>s+(b.state!=='up'&&!b.claimed?tonsOf(b):0),0);
function updateLine(dt){ const dn=builds.reduce((n,b)=>n+(b.state!=='up'),0); if(dn!==lineN){ lineN=dn; nLine=dn; if(dn===builds.length) lineT=HX; } stepLine(dt); for(const b of builds) if(lineX>-HX&&!b.claimed&&b.state!=='up'&&b.x<lineX+1&&T-b.t>1.5) claim(b); if(!sim) lineFx(dt); }
const SCRAP=['It was bed frames, front doors and water pipes.','Rights monitors say this happens. The buyers say they do not know where the metal is from.','Somebody will melt down a school and sell it as new.','The owners were not asked. Some of them are still under it.'];
function scrapTruck(){ if(sim) return; if(truck&&truck.m) truck.m.visible=false; truck={x:-HX-44,z:HZ-2.6,m:take('scrap',mkScrap),a:'Recycling',b:'Somebody\'s home'}; }
const mkScrap=()=>body(B=>{ const c=[.7,.4,.12]; B.box(2,0,1.25,2.2,2.2,1.9,1.5,c); B.box(2,0,1.6,2.75,1.9,.8,.5,[.06,.07,.09]); B.box(2,0,.95,-1,2.3,.3,4.6,[.2,.19,.18]); for(const a of [-1.1,1.1]) B.box(2,a,1.5,-1,.1,1,4.6,c); for(let i=0;i<26;i++) B.box(2,rr(-.8,.8),rr(1.3,2.7),rr(-3,1),rr(.1,.3),rr(.1,.3),rr(.8,2.2),pick([[.45,.43,.4],[.5,.28,.16],[.3,.36,.42],[.62,.6,.56]]),rr(-.5,.5),rr(0,3)); for(const a of [-1,1]) for(const b of [-2.6,-1.6,2.2]) B.box(2,a,.45,b,.3,.9,.9,[.03,.03,.03]); });
const AMBULANCE=hit=>`<svg class="${hit?'hit':''}" viewBox="0 0 28 18" aria-hidden="true"><path d="M1.5 2.5h15v11h-15zM16.5 6h5.5l4.5 4v3.5h-10z"/><circle cx="7" cy="14" r="2.6"/><circle cx="21" cy="14" r="2.6"/><path class="x" d="M9 4.8v6M6 7.8h6"/></svg>`;
const strip=()=>ZONES.map((z,i)=>`<i><u style="width:${clamp(held()-i,0,1)*100}%"></u></i>`).join('');
const opened=a=>[...WEAP.filter(w=>w.zone===a).map(w=>w.name),...CATS.slice(1).reverse().flatMap(C=>C.L.filter(c=>c.z===a).slice(0,2).map(c=>c.n)),`${CATS[0].L.filter(c=>c.z===a).length} new excuses`], num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function vote(full){ voteAfter=null; vetoes--; const nth=3-vetoes; if(vetoes>0){ done('vote'); voteT=Math.max(voteT,0)+45; outrage=0; if(!sim){ stopCard(full?'loud':'vote'); return true; } say(`Strike ${nth} of 3. The world voted to stop you: 14 in favour, 1 veto.`,`Fourteen members backed a ceasefire. One permanent member vetoed it.`,8); return true; } vetoes=0; state='halt'; doneT=T; endCard('halt'); return false; }
// a life is lost: everything stops and the page says why, and what to do about it
let stopT=0, stopK=''; const STOP={
  loud:()=>['Too much outrage.',`Overseas outrage reached ${mode.lim}%. Fourteen Security Council members voted for a ceasefire. One permanent member vetoed it.`,
    'Please continue. Just make the Western world care less.',
    ['Three excuses can run at once. Diplomacy works at once (<kbd>F</kbd>).',
     'Outrage doubles while you are on air, and counts five times at the hospital. Hold your fire until it is over.'],
    'The ceasefire failed. The press office has been promoted.',`Go on with ${Math.round(outrage)}% outrage`],
  soft:()=>['You lost support at home.','Support at home fell to 0%. You were seen as too soft and lost your mandate. The new coalition is the old coalition, with one more general in it.','You do not have to be right. You only have to look harder.',['Bring a building down. Support goes up.','Go easy on aid, regrets and ceasefires. They cost support.'],'Not too hard, either. Overseas they are watching.',`Go on with ${Math.round(home)}% support`],
  vote:()=>['Ceasefire vetoed.','Fourteen Security Council members voted for a ceasefire. One permanent member vetoed it.','The next vote is already planned.',['Work faster, or order a veto: open Diplomacy (<kbd>F</kbd>).'],'',`Go on. The next vote is in ${Math.ceil(voteT)} seconds`]};
STOP.eric=()=>['You hit Eric.','A donkey was hurt, and the whole world saw it. Fourteen countries voted to stop you within the hour.','He will live. A plane took him to a clinic in France the same day.',['Look where he is before you strike. His life is over his head.','The bigger the bomb, the further it reaches.','Leave him alone for a while and he gets better.'],'The children on the waiting list are still on the waiting list.','Go on. Outrage is down to 0%'];
function stopCard(k){ stopT=performance.now(); stopK=k; shut(); pendingLock=null; mark=null; down=null; state='stop'; const [h,p,q,L,n,go]=STOP[k](), bar=(id,l,v)=>`<div class="m" id="${id}"><div><span>${l}</span><b>${v}%</b></div><i><u style="width:${v}%"></u></i></div>`; $('black').style.transition='opacity .25s'; $('black').style.opacity=.86; if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); sfx.no();
  card(`<div class="stop"><div class="bars">${k==='vote'?'':k==='eric'?bar('sE','Eric',0):k==='loud'?bar('sO','Outrage overseas',mode.lim)+bar('sH','Support at home',Math.round(home)):bar('sO','Outrage overseas',Math.round(outrage))+bar('sH','Support at home',0)}</div><h2>${h}</h2><div class="lv">${[0,1,2].map(i=>`<i class="${i<vetoes?'on':''}"></i>`).join('')}<span>${vetoes===1?'You lost a life. This is the last one.':`You lost a life. ${vetoes} left.`}</span></div><p>${p}</p><p><b>${q}</b></p><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>${n?`<p class="fine">${n}</p>`:''}<div class="go">${go}</div></div>`); addPoster(k); stopT=performance.now(); }
// the click that caused it must not close it
function stopGo(){ if(performance.now()-stopT<700) return; card(null); $('black').style.opacity=0; state='play'; const soft=stopK==='soft', left=vetoes===1?'One life left.':'Two lives left.'; const er=stopK==='eric'; playSet(3,{n:er?'Eric, in France':soft?'A new coalition':'Order a veto'}); if(show) show.n=`${er?'Eric is in France':soft?'A new coalition':'Vetoed'}. ${left}`; }
const mmss=s=>{ s=Math.max(0,Math.ceil(s)); return `${s/60|0}:${String(s%60).padStart(2,'0')}`; };
function flyers(frac=.35,quiet){ let n=0; const last=zi===ZONES.length-1; for(const b of builds){ if(b.state!=='up') continue; const go=b.res.filter(p=>p.alive&&!p.trap&&rnd()<frac); if(!last){ for(const p of go) runAway(p,b,rr(.4,6)); n+=go.length; } }
  if(!sim&&!quiet) for(let k=0;k<260;k++) puffs(rr(-HX,HX),rr(38,62),rr(-HZ,HZ),rr(-1,1),0,rr(-1,1),rr(9,13),.22,.22,[1,.98,.92],1,{k:.6,g:2.4}); return last?'There is nowhere left to go.':`${n} people are leaving with what they can carry. ${whereTo()}`; }
let crates=[]; const mkCrate=()=>body(B=>{ B.box(2,0,0,0,1.7,1.3,1.7,[.55,.42,.26]); B.ball(2,0,6.4,0,3.1,[.88,.86,.8],.5); for(const a of [-1,1]) for(const b of [-1,1]) B.box(2,a*1.1,3.4,b*1.1,.05,5.6,.05,[.8,.8,.78],b*.28,0,-a*.28); });
// The manifest counts the pallets. The ledger counts the people.
function airdrop(){
  const d=stripDir(), coast=zone.coast;
  if(!sim){
    fly('bomber',V(0,0,0),d,74,30,30,1.2);
    for(let k=0;k<8;k++) later(1+k*.35,()=>{
      const sea=coast&&k<2;
      const x=sea?k*8-4:clamp(d.x*(k-3.5)*11+rr(-5,5),-HX,HX);
      const z=sea?-HZ-28-k*3:clamp(d.z*(k-3.5)*11+rr(-8,8),-HZ,HZ);
      crates.push({m:take('crate',mkCrate),x,z,y:70,ph:rnd()*6,t:0,sea});
    });
  }
  if(coast) later(10.5,()=>{
    const busy=new Set(crowd.map(c=>c.p));
    let n=0;
    for(const b of builds.filter(b=>b.state==='up').sort((a,b)=>a.z-b.z)){
      const p=b.res.find(p=>p.alive&&!p.child&&!p.press&&!p.trap&&!busy.has(p));
      if(!p) continue;
      const home=[b.x,b.z-b.d/2], beach=[b.x,-HZ-12], water=[n?4:-4,-HZ-25];
      const path=n?[home,beach,water,beach,home]:[home,beach,water];
      outer(p,{kind:'aid',b,from:true,path,atSea:!n,v:8});
      if(++n===2) break;
    }
    if(!sim) floatT('Two pallets in the water',0,1,-HZ-28);
  });
}
function seaLoss(c){
  c.p.act='drowned trying to retrieve aid';
  die(c.p,null,'drowned');
  const line=`${who(c.p)} drowned trying to retrieve aid.`;
  if(!sim) floatT(line,0,1,-HZ-22);
  say('All eight pallets were recorded as delivered.',line,7);
}
function moveCrates(dt){
  crates=crates.filter(c=>{
    c.t+=dt;
    if(c.t>16){ c.m.visible=false; return false; }
    const ground=c.sea?0:.7;
    c.y=Math.max(ground,c.y-7.5*dt);
    const landed=c.y===ground;
    if(landed&&c.sea&&!c.l){
      c.m.visible=false; c.m=take('floatingAid',()=>body(B=>{
        B.box(2,0,0,0,1.9,1.4,1.9,[.92,.7,.36]);
        B.box(2,0,.72,0,.4,.07,2,[1,1,1]);
      })); c.l=true;
    }
    c.m.position.set(c.x+(landed?0:Math.sin(c.t+c.ph)*.7),c.y+(landed&&c.sea?.16*Math.sin(c.t*3):0),c.z);
    return true;
  });
}

// ---------- one ambulance ----------
// Building IDs occupy 1–35. Keep the vehicle in a separate slot in the same mask.
const AMB_ID=39, ambBox=new T3.Box3();
let amb=null, ambNext=0; const mkAmb=()=>body(B=>{ B.box(2,0,1.15,-.3,2,1.8,3.6,[.95,.95,.93]); B.box(2,0,.95,2.1,1.9,1.35,1.3,[.95,.95,.93]); B.box(2,0,1.25,2.45,1.7,.6,.7,[.05,.07,.1]); B.box(2,0,1,-.3,2.04,.25,3.62,[.75,.06,.05]); B.box(2,0,2.15,1.2,1.3,.2,.35,[1.6,.1,.08]); for(const a of [-1,1]) for(const b of [-1,1]) B.box(2,a*.92,.38,b*1.5,.25,.75,.75,[.03,.03,.03]); },AMB_ID);
// it stops close to the house, also in a wide street
const ambZ=b=>Math.min(b.lane,b.z+b.d/2+2.6);
function updateAmb(dt){ if(!amb){ if(T<ambNext) return; const waits=b=>b.res.some(p=>p.trap&&p.alive)&&T-(b.t||0)>4&&(b.state==='down'||T-(b.smoke||0)>-16);
  // first the crew of the last ambulance, then a building that was hit and still stands, then everybody else
  const b=builds.find(b=>b.tap&&waits(b))||builds.find(b=>b.state==='up'&&b.hurt&&T-b.smoke>-17)||builds.find(waits)||(quotaLeft()&&allDown()?pick(builds):null); if(!b) return; b.hurt=0; const sd=b.x<0?-1:1, z=ambZ(b); amb={b,x:sd*(HX+40),z,tx:b.x+sd*2,sd,crew:3,st:'in',t:0,m:sim?null:take('amb',mkAmb)}; if(!sim) ambHint(); return; }
  const a=amb, sp=Math.abs(a.x)>HX+2?60:15; if(a.under){} else if(a.st==='in'){ a.x-=a.sd*sp*dt; if((a.x-a.tx)*a.sd<=0){ a.st='dig'; a.t=T; } } else if(a.st==='dig'){ if(T-a.t>7){ let n=0; for(const p of a.b.res) if(p.trap&&p.alive){ p.trap=false; p.gone=true; n++; } a.b.res=a.b.res.filter(p=>!p.gone); saved+=n; a.n=n; a.st='out'; if(!sim&&n) floatT(`${n} pulled out alive`,a.b.x,5,a.b.z); } } else { a.x+=a.sd*sp*dt; if(Math.abs(a.x)>HX+42){ if(a.m) a.m.visible=false; amb=null; ambNext=T+6; return; } }
  if(a.m){ a.m.position.set(a.x,0,a.z); a.m.rotation.set(0,(a.st==='out'?a.sd:-a.sd)*Math.PI/2,0); } }
// by: the building that fell on it. Without one, everybody saw that it was you.
let blame=0; // a building fell on an ambulance, and nobody has explained it yet
function hitAmb(by){ const a=amb; spared=!!by; if(by){ done('fell'); blame=1; } else quota.aimed++; amb=null; ambNext=T+(allDown()?4:9); dtaps++; if(a.m) a.m.visible=false; const n=a.b.tap=(a.b.tap||1)+1; for(const p of a.b.res) if(p.trap&&p.alive){ p.trap=false; die(p,a.b,'rubble'); a.b.dead++; } for(let i=0;i<a.crew;i++){ const m=medic(i); if(i<a.crew-1) die(m,null,'ambulance'); else { m.trap=true; m.act='paramedic, waiting for the next ambulance'; m.ch=a.b.chunks[0]; m.x=a.b.x; m.y=1; m.z=a.b.z; a.b.res.push(m); } } spared=false; if(!by&&n===2) done('dtap'); addPts(n===2&&!by?1000:n*100,a.x,a.z); if(by){ say('It wasn’t us. It was the building.',`You bombed the building. ${num(a.crew,'paramedic')} were digging under it.`,7); quotaHit(6); if(!sim) for(let i=0;i<16;i++) puffs(a.x+rr(-3,3),rr(.5,2),a.z+rr(-2,2),rr(-5,5),rr(.5,3),rr(-5,5),rr(2.5,5),1.4,5,DUST,.5); return; }
  say(`${TAPS[n]||n+'-fold'} tap bonus: +${(n===2?1000:n*100).toLocaleString('en-US')} points.`,n===2?`Three paramedics were digging. One of them is still alive under the rubble. ${NOUSE}`:`They had come for the crew of the last ambulance. ${NOUSE}`); startCoverage('Ambulance'); quotaHit(); if(!sim) blast(a.x,.5,a.z,.7); }
let ambTold=false; function ambHint(){ if(ambTold) return; ambTold=true; say(`An ambulance. The quota for this area is ${quota.of}. Aim at it, and the world will see. If a building falls on it, it wasn’t you.`,'They are digging for people who are still alive.'); }

// ---------- the round ----------
let state='intro', expose=false, exT=0, doneT=0, coldT=0, cardT=0, hinted=0, over=0, floats=[];
const floatT=(s,x,y,z)=>floats.push({s,x,y,z,t:T});
const flat=()=>builds.length?builds.reduce((s,b)=>s+(b.state!=='up'?1:1-b.hp/b.hp0),0)/builds.length:0;
const alive=()=>builds.reduce((s,b)=>s+b.res.filter(p=>p.alive).length+awayN(b),0);
function startGame(){ syncMode(mode); recordReset(); running.length=0; coverage.left=0; coverage.cause=''; if(!sim) proClear(); ledger.length=0; outrage=0; money=mode.money; peak=0; paused=false; devUsed=unlocked=false; warnT=ambNext=0; preT=-99; libN=0; offer=null; offerN=0; offerT=T+30; DEMO={}; marketReset(); home=HOME0; homeLost=pts=0; softTold=homeFell=false; quota={n:0,of:2,up:0}; night=false; nightTold=0; eric.gone=false; eric.ht=-99; eric.flown=0; eric.t=0; eric.v=1; eric.sc=-99; ericF=ericU=ericDoc=postN=last=0; saved=displaced=spentW=spentS=given=claimed=frozenN=dtaps=fired=played=0; wi=0; blame=0; ammo=stock0(); for(const C of CATS){ C.r=0; for(const c of C.L){ c.r=0; c.u=0; c.run=null; } } vetoes=3; voteT=VOTE; playT=0; bull=mic=micAll=scrap=sold=nSold=0; dampT=0; hinted=0; ambTold=false; expose=false; moved=[]; clearAir(); buildZone(0); lineReset(); state='play'; $('black').style.opacity=0; card(null); uiWeap(); uiTools(); say(mode.clock?'Erase Gaza from existence before the world votes to stop you.':'Erase Gaza from existence. Use Money to move the yellow line and sell scrap.','People live here.',8); }
function clearAir(){ voteAfter=null; for(const s of shots) if(s.m) s.m.visible=false; for(const j of jets) if(j.m) j.m.visible=false; for(const c of crates) c.m.visible=false; if(amb&&amb.m) amb.m.visible=false; if(truck&&truck.m) truck.m.visible=false; truck=null; said=null; saids=[]; brokeT=0; if(!sim) tvQ.length=0; open_=-1; if(!sim) uiTray(); shots=[]; jets=[]; pend=[]; crowd.length=0; for(const f of feeds) if(f.m) f.m.visible=false; feeds=[]; if(show){ ST.remove(show.s.G); show=null; } embers=[]; crates=[]; amb=null; P.length=0; DB.length=0; waves=[]; floats=[]; lastHit=null; pendingLock=null; mark=null; }
function update(dt){
  if(state==='halt') return;
  if(state==='play'&&dt>0){
    coverage.left=Math.max(0,coverage.left-dt);
    if(coverage.left<1e-8) coverage.left=0;
    stepExcuses(dt); fadeBull(dt);
  }
  T+=dt; updateShots(dt); if(state==='halt') return; stepPhysics(dt); updateCrowd(dt); peak=Math.max(peak,outrage); areaPeak=Math.max(areaPeak,outrage); if(mode.rich) money=99; restock(dt); if(!sim){ updateParts(dt); updateLumps(dt); if(crates.length) moveCrates(dt); }
  if(state==='play'||state==='clear') updateLine(dt);
  if(state==='play'){ updateDay(); updateAmb(dt); updateEric(dt); if(state!=='play') return; updateMarket(dt); if(!sim) updateTruck(dt); updateAid(dt); updateLive(); updateOffer(); playT+=dt; if(mode.clock&&voteAfter===null&&outrage<mode.lim){ if(!shots.length||voteT>.3) voteT-=dt; if(voteT<=0&&(!vote(false)||state!=='play')) return; } if(outrage<mode.lim) outrage=Math.max(0,outrage-((thirst?.12:.22)+(ericF?.04*pull():0))*dt);
    if(zone.camp&&T>coldT&&frozenN<3){ coldT=T+13; const L=[]; for(const b of builds) if(b.state==='up') for(const p of b.res) if(p.alive&&p.child&&p.age<4) L.push([p,b]); L.sort((a,b)=>a[0].age-b[0].age); if(L.length){ const [p,b]=L[0]; p.alive=false; frozenN++; ledger.push({...p,ch:null,act:'froze to death in a tent',kind:'cold',zone:zi}); outrage=Math.min(99,outrage+.2); floatT(`${who(p)} — froze to death`,b.x,5,b.z); say('Weather-related. Organically frozen. Not attributed to operations.',`${p.name} was ${p.age?p.age+(p.age>1?' years':' year'):p.ageStr} old. Blankets were waiting at the crossing.`); } }
    updateWed(); if(!updateHome(dt)||state!=='play') return; if(outrage>=mode.lim&&voteAfter===null) voteAfter=fired;
    if(voteAfter!==null){
      if(pendingHits()){ outrage=mode.lim; return; }
      if(!vote(true)||state!=='play') return;
    }
    if(areaDone()){ areaRecord(); state='clear'; doneT=T; } }
  if(state==='clear'&&T-doneT>4.6&&!lineJob){ state='between'; cardT=T; if(zi<ZONES.length-1) zoneCard(); else { state='end'; over=performance.now(); if(!sim) document.body.classList.add('done'); } } }
function nextZone(){ if(state!=='between') return; state='fade'; const go=()=>{ for(const b of builds) if(!b.claimed) claim(b); homecoming(); const pos=gather(); clearAir(); const D=moveOn(); lineReset(); const came=arrive(D,pos); outrage=bull=0; voteAfter=null; state='play'; coldT=T+9; voteT=Math.max(voteT,50); card(null); uiWeap(); $('black').style.transition='opacity .7s'; $('black').style.opacity=0; const u=WEAP.filter(w=>w.zone===zi&&!w.hide).map(w=>w.name.toLowerCase()); say(`${zone.name}.${u.length?` New: ${u.join(' and ')}.`:''}`,zone.camp?`Everyone who was told to leave was sent here. ${came} people are arriving now.`:came?`${alive()} people live here. ${came} more are arriving from the last area.`:`${alive()} people live here.`,7); if(eric.flown) later(9,postcard); }; if(sim) return go(); $('black').style.transition='opacity .45s'; $('black').style.opacity=1; setTimeout(go,480); }

// ---------- the interface ----------
const card=h=>{ if(sim) return; const c=$('card'); c.style.display=h?'flex':'none'; c.innerHTML=h||''; for(const e of document.querySelectorAll('.hud')) if(e.id!=='tools') e.style.opacity=h?0:e.id==='cap'?e.style.opacity:1; };
function uiTools(){ $('bE').innerHTML=`<kbd>T</kbd>${expose?'Hide details':'Show details'}`; $('bE').classList.toggle('on',expose); $('bP').innerHTML=`<kbd>Space</kbd>${paused?'Go on':'Pause'}`; $('bP').classList.toggle('on',paused); $('bS').innerHTML=`<kbd>M</kbd>Sound ${snd?'on':'off'}`; }
function pickWeap(i){ const w=WEAP[i]; if(!w) return; if(w.zone>lvl()){ if(state==='play') nope('Locked',`${w.name}: reach area ${w.zone+1} to unlock it.`); return; } pendingLock=null; wi=i; brokeT=0; if(state==='play'&&empty(i)) noStock(i); uiTick(); }
function uiWeap(){ if(sim) return; $('weap').innerHTML=''; WEAP.forEach((w,i)=>{ if(w.hide) return; const d=document.createElement('div'), b=document.createElement('button'), L=w.zone>lvl(); d.className='wpn'; b.innerHTML=`<s></s><kbd>${i+1}</kbd>${w.short||w.name}<small>${L?`Area ${w.zone+1}`:'<u></u>'}</small><em class="pw" title="Power"><i style="width:${Math.min(100,w.dmg/8*100)}%"></i></em><em class="pw ar" title="Area"><i style="width:${(w.len?1:Math.max(.05,w.r/26))*100}%"></i></em>`; b.onpointerenter=()=>{ hoverW=i; }; b.onpointerleave=()=>{ hoverW=-1; }; b.className=L?'gun lock':'gun'; b.onclick=()=>pickWeap(i); b.dataset.i=i; b.title=w.name; d.append(b);
  if(!L){ const q=document.createElement('button'); q.className='buy'; q.innerHTML=`<b>+</b>${usd(w.cost)}`; q.title=`Buy one: ${w.name}, ${usd(w.cost)} (Shift+${i+1})`; q.setAttribute('aria-label',q.title); q.onclick=()=>buy(i); d.append(q); } $('weap').append(d); }); $('moves').innerHTML='<div id="prop"><div><span>Propaganda</span><b></b></div><i><u></u><em></em></i></div>'; CATS.forEach((C,i)=>{ const b=document.createElement('button'); b.innerHTML=`<s></s><kbd>${C.k}</kbd>${C.n}<small></small>`; b.onclick=()=>open_===i?shut():drawer(i); $('moves').append(b); }); }
function uiTray(){ if(sim) return; const t=$('tray'), C=CATS[open_]; t.style.display=C?'flex':'none'; document.body.classList.toggle('tray',!!C); if(!C) return; if(t._c!==open_) page_=0; t._c=open_; t.innerHTML=`<header><b>${C.n}</b><span>${C.note} Press ${C.k} again for the best one.</span><nav><button aria-label="Previous page">‹</button><i></i><button aria-label="Next page">›</button></nav><button class="x" aria-label="Close">Close</button></header><div class="grid"></div>`; t.querySelector('.x').onclick=shut; { const N=t.querySelectorAll('nav button'); N[0].onclick=()=>flip(-1); N[1].onclick=()=>flip(1); } const G=t.lastElementChild; C.L.forEach((c,i)=>{ const b=document.createElement('button');
    b.innerHTML=`<div class="cardBody"><div>${esc(c.n)}<small></small></div><aside></aside></div><div class="terms"><span></span><b class="${c.c||c.m?'price':''}"></b></div><i></i>`;
    b.onpointerenter=()=>{ hoverC=c; }; b.onpointerleave=()=>{ if(hoverC===c) hoverC=null; };
    b.onclick=()=>play(open_,i); G.append(b);
  }); trayTick(); fitTray();
}
// Every drawer has the same size and the same cards. What does not fit goes to the next page.
let page_=0; const CARD_H=66, CARD_W=236, CARD_GAP=4;
function fitTray(){
  const t=$('tray'), grid=t.lastElementChild, n=grid.childElementCount;
  const fit=(room,size)=>Math.max(1,Math.floor((room+CARD_GAP)/(size+CARD_GAP)));
  const cols=fit(t.clientWidth-12,CARD_W), rows=fit(t.clientHeight-t.firstElementChild.offsetHeight-12,CARD_H), pages=Math.ceil(n/(cols*rows));
  page_=clamp(page_,0,pages-1);
  grid.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))'; grid.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))';
  [...grid.children].forEach((b,i)=>{ b.hidden=(i/(cols*rows)|0)!==page_; });
  const nav=t.querySelector('nav'); nav.hidden=pages<2; nav.querySelector('i').textContent=`${page_+1} of ${pages}`;
  const N=nav.querySelectorAll('button'); N[0].disabled=page_===0; N[1].disabled=page_===pages-1;
}
function flip(d){ const old=page_; page_+=d; hoverC=null; fitTray(); return page_!==old; }
let wheelT=0; $('tray').addEventListener('wheel',e=>{ e.preventDefault(); const t=performance.now(); if(Math.abs(e.deltaY)<8||t-wheelT<350) return; wheelT=t; flip(Math.sign(e.deltaY)); },{passive:false});
addEventListener('resize',()=>{ if(open_>=0&&!sim) fitTray(); });
function trayTick(){
  const C=CATS[open_]; if(!C) return;
  const G=$('tray').lastElementChild;
  C.L.forEach((c,i)=>{
    const b=G.children[i], status=cardStatus(C,c);
    let label;
    switch(status){
      case 'locked': label=`Locked · Area ${c.z+1}`; break;
      case 'running': label=`Running · ${Math.ceil(c.run.left-1e-8)}s`; break;
      case 'busy': label='3/3 running'; break;
      case 'reload': label=`Reloading · ${cardWait(C,c)}s`; break;
      case 'short': label=`$${Math.max(1,Math.ceil((c.c-money)*1000-1e-8))}K short`; break;
      case 'full': label='All lives filled'; break;
      case 'need': label=c.need(); break;
      case 'empty': label='Nothing to collect'; break;
      case 'stocked': label='Your stock is full'; break;
      default: label='Ready';
    }
    const e=potency(c);
    const key=[status,label,e.away,e.home,e.gain,e.det].join('|');
    if(b._key!==key){
      b._key=key; b.className=status;
      b.setAttribute('aria-disabled',status!=='ready');
      b.title=[c.n,e.det,label,'Outrage '+e.away+'%','Support '+e.home+'%'].filter(Boolean).join(' · ');
      b.querySelector('.terms span').textContent=label;
      b.querySelector('small').textContent=status==='locked'||status==='need'?'':e.det;
      b.querySelector('aside').innerHTML=reading('away','Outrage',e.away)+reading('home','Support',e.home);
      b.querySelector('.terms b').textContent=c.c?usd(c.c):c.m?(e.gain?'+'+usd(e.gain):'$0'):'Free';
    }
    if(status==='running') b.lastElementChild.style.width=100*(1-c.run.left/c.run.dur)+'%';
    if(status==='reload'){
      const remaining=Math.max(c.r,C.r)-T;
      b.lastElementChild.style.width=100*clamp(1-remaining/(c.cd||C.gap||1),0,1)+'%';
    }
  });
}
const regretButton=$('bR');
regretButton.onclick=()=>play(0,CATS[0].L.indexOf(regrets));
regretButton.onpointerenter=()=>{ hoverC=regrets; };
regretButton.onpointerleave=()=>{ if(hoverC===regrets) hoverC=null; };
function regretShortcut(){
  const b=regretButton, grade=Math.min(regrets.u+1,REGRETS.length);
  if(b.hidden!==(state!=='play')) b.hidden=state!=='play';
  const support=homeOf(regrets), wait=cardWait(CATS[0],regrets);
  if(b._grade===grade&&b._support===support&&b._wait===wait) return;
  b._grade=grade; b._support=support; b._wait=wait; b.classList.toggle('wait',wait>0);
  b.querySelector('small').textContent=wait?`Again in ${wait} s`:`Outrage −${regrets.k}% · Support −${-support}%`;
  b.querySelector('span').textContent=grade+'/'+REGRETS.length;
  b.title=`Send ${regretGrade(grade-1)} · Free · Outrage −${regrets.k}% · Support −${-homeOf(regrets)}%`;
}
const ericCards=['Make Eric an influencer','Post as Eric'].map(n=>CATS[1].L.findIndex(c=>c.n===n));
$('ericPost').onclick=()=>play(1,ericCards[+!!ericF]);
function ericShortcut(){
  const b=$('ericPost');
  b.hidden=!eric.flown||state!=='play';
  if(b.hidden) return;
  const c=CATS[1].L[ericCards[+!!ericF]], cut=Math.round(worth(c));
  const title=ericF?'Post as Eric':'Make Eric an influencer';
  const detail=ericF?`${ericF.toFixed(1)}M · Outrage −${cut}%`:`${usd(c.c)} · Outrage −${cut}%`;
  if(b.querySelector('strong').textContent!==title) b.querySelector('strong').textContent=title;
  if(b.querySelector('small').textContent!==detail) b.querySelector('small').textContent=detail;
  b.title=`${title} · Support at home ${homeOf(c)}%`;
}
function uiTick(){ regretShortcut(); ericShortcut(); const o=Math.round(outrage), f=Math.round(flat()*100), set=(id,l,v,w,hot)=>{ const e=$(id), k=l+v+w+hot; if(e._k===k) return; e._k=k; e.children[0].children[0].textContent=l; e.children[0].children[1].textContent=v; e.children[1].children[0].style.width=w+'%'; e.classList.toggle('hot',!!hot); };
  { let go=0,gm=0,gh=0; if(state==='play'){ const c=hoverC; if(c&&c.z<=lvl()){ go=-(c.eff?0:Math.min(o,worth(c)))+(c.h||0); gm=c.m&&!(c.need&&c.need())?gift(c):-c.c; gh=homeOf(c); } else if(plan&&!$('tray').offsetHeight){ go=plan.heat; gh=plan.sup; gm=0; } } const G=(id,v,d,mx)=>{ const e=$(id).children[1].children[1], a=clamp(Math.min(v,v+d)/mx*100,0,100), w=clamp(Math.abs(d)/mx*100,0,100-a), k=a.toFixed(1)+w.toFixed(1)+(d>0); if(e._k!==k){ e._k=k; e.style.left=a+'%'; e.style.width=w+'%'; e.className=d>0?'up':'dn'; } }; G('mO',o,go,mode.lim); G('mM',money,gm,9); G('mH',home,gh,100); }
  $('cap').classList.toggle('lift',!!aim?.ambulance&&my>H*.66&&open_<0);
  const coverageNote=hospitalLive()?'×5 LIVE':coverage.left?`×2 · ${Math.ceil(coverage.left-1e-8)}s`:onAir()?'×2 LIVE':'';
  if($('coverage').textContent!==coverageNote) $('coverage').textContent=coverageNote;
  set('mO',voteAfter!==null?'Vote pending':coverageNote?'Outrage':T<dampT?`Half heat, ${Math.ceil(dampT-T)}s`:'Outrage overseas',mode.lim<100?`${o}/${mode.lim}%`:o+'%',Math.min(100,o/mode.lim*100),o>mode.lim*.65); set('mH',onAir()?'Support ×2':expose?'Votes':'Support at home',Math.round(home)+'%',home,home<SOFT); set('mM','Money',mode.rich?'No limit':cashOnHand(money),clamp(money/9*100,0,100)); set('mF',expose?'Homes gone':'Flattened',f+'%',f); $('zone').textContent=zone.name+(mode.id==='strategy'?'':`. ${mode.n}`);
  for(const d of $('weap').children){ const b=d.firstChild; if(b.classList.contains('lock')) continue; const i=+b.dataset.i,w=WEAP[i], a=ammo[i]|0, k=loadIn(i)/w.rl, t='●'.repeat(a)+'○'.repeat(Math.max(0,w.max-a)), u=b.querySelector('u'); if(u.textContent!==t){ u.textContent=t; b.title=`${w.name}. ${a} in stock, room for ${w.max}.`; } b.classList.toggle('on',i===wi); b.classList.toggle('wait',k>0&&a>0); b.classList.toggle('poor',empty(i)); d.lastChild.classList.toggle('no',money+1e-9<w.cost||!shelf(i)); b.children[0].style.width=k>0?(1-k)*100+'%':'0'; }
  const M=$('moves').querySelectorAll('button'); uiBull(); if(M.length){ CATS.forEach((C,i)=>{ const n=C.L.filter(c=>can(C,c)).length, k=clamp((C.r-T)/(C.gap||1),0,1), s=M[i].lastElementChild, t=activeCount(i)?`${activeCount(i)}/3 running`:`${n} ready`; if(s.textContent!==t) s.textContent=t; M[i].classList.toggle('wait',k>0); M[i].classList.toggle('on',open_===i); M[i].children[0].style.width=k>0?(1-k)*100+'%':'0'; }); $('moves').classList.toggle('need',o>55); } trayTick();
  { const S=$('stat'), put=(e,t)=>{ if(e.textContent!==t) e.textContent=t; }; put($('ck'),mode.clock?mmss(voteT):''); $('clk').classList.toggle('hot',!!mode.clock&&voteT<20&&state==='play'); put($('ckl'),mode.clock?'to the ceasefire vote':''); [...$('lv').children].forEach((e,i)=>{ e.className=i<vetoes?'on':''; }); $('lv').classList.toggle('last',vetoes===1); { const t=`${vetoes===1?'Last life':vetoes+' lives'}. Outrage at ${mode.lim}% or support at 0% takes one.`; if($('lv').title!==t) $('lv').title=t; } put($('tK'),String(expose?ledger.length:counted())); for(const [id,n] of [['tM',nMed()],['tJ',nPress()],['tW',displaced]]){ put($(id),String(n)); $(id).parentNode.hidden=!n; } { const e=$('qt'), k=Math.min(quota.n,quota.of)+'/'+quota.of; if(e._k!==k){ e._k=k; e.innerHTML=Array.from({length:quota.of},(_,i)=>AMBULANCE(i<quota.n)).join(''); e.title=`Ambulance quota: ${k.replace('/',' of ')}`; e.setAttribute('aria-label',e.title); } }
  put($('quotaHint'),allDown()&&quotaLeft()?'Fill the quota to advance.':''); $('qt').className=quotaLeft()?(allDown()?'now':'due'):''; put($('pt'),pts?`${pts.toLocaleString('en-US')} points`:''); const L=$('land').children, h=held(); ZONES.forEach((z,i)=>{ L[i].firstChild.style.width=clamp(h-i,0,1)*100+'%'; L[i].className=i===zi?'now':''; }); $('pau').style.display=paused&&state==='play'?'block':'none'; }
  saidTick(); recordTick(); marketTick(); uiMarket(); uiOrder(); if(brokeT&&(performance.now()>brokeT||state!=='play'||brokeIf&&!brokeIf())) brokeT=0; if(!brokeT&&$('broke').style.display==='block') $('broke').style.display='none'; uiOffer(); if(T>capT) $('cap').style.opacity=0; }
const esc=s=>String(s).replace(/[&<]/g,c=>c==='&'?'&amp;':'&lt;'), nameRow=l=>`<div>${l.child?`<em>${esc(l.name)}, ${esc(l.ageStr)}</em>`:`${esc(l.name)}, ${esc(l.ageStr)}`} — ${esc(l.act)}</div>`;
let scrollN=null;
function zoneCard(){ if(sim) return; const L=ledger.filter(l=>l.zone===zi), k=L.filter(l=>l.child).length; $('black').style.transition='opacity .8s'; $('black').style.opacity=.82; card(`<div><h2>${L.length} ${L.length===1?'person':'people'} no longer live${L.length===1?'s':''} there.</h2>${L.some(l=>l.gone)?`<p>${L.filter(l=>l.gone).length} of them left no trace. They are not in the official count. They are in this list.</p>`:''}<p>${k} children. ${num(L.filter(l=>l.medic).length,'first responder')}. ${num(L.filter(l=>l.press).length,'journalist')}.${L.some(l=>l.runs)?`<br>${L.filter(l=>l.runs).length} of them had already run from another area.`:''}<br>Militants claimed: ${L.length}. Militants found: 0.</p><div class="names"><div id="roll">${L.map(nameRow).join('')}</div></div><div class="land big">${strip()}</div><p>Ambulance quota: filled. The yellow line has moved. You hold ${zi+1} of ${ZONES.length} areas.</p>${recordLine()}<p class="new"><b>Unlocked in area ${zi+2}:</b> ${esc(opened(zi+1).join(', '))}, and more.</p><div class="go">Next area: ${ZONES[zi+1].name}</div></div>`); scrollN={t:performance.now(),dur:12000}; }
function report(kind){ const r={days:1+(playT/DAY|0),spent:Math.round((spentW+spentS)*10)/10,made:Math.round((given+sold)*10)/10,peak:Math.round(peak)}, {b,nw}=kind==='end'?bestSave(r):{b:bestGet(),nw:{}}, row=(l,v,k,f=x=>x)=>`<tr><td>${l}</td><td>${v}</td><td>${kind!=='end'||devUsed||!k?'':nw[k]?'Best so far':`Best: ${f(b[k])}`}</td></tr>`;
  return `<table class="rep"><caption>${mode.n}${devUsed?', with developer mode':''}</caption>${row('Land taken',Math.round((kind==='end'?1:held()/ZONES.length)*100)+'%')}${row('Days',r.days,'days')}${row('Money spent',usd(r.spent),'spent',usd)}${row('Money made',usd(r.made),'made',usd)}${row('Highest outrage',r.peak+'%','peak',x=>x+'%')}${row('Lives left',vetoes)}${row('Support at home',Math.round(home)+'%')}${pts?`<tr><td>Points</td><td>${pts.toLocaleString('en-US')}</td><td style="color:inherit">Not accepted in The Hague</td></tr>`:''}${dtaps?`<tr><td>Ambulances hit</td><td>${dtaps}</td><td style="color:inherit">${quota.up?`Quota filled in ${quota.up===1?'1 area':quota.up+' areas'}`:'Quota not filled'}</td></tr>`:''}${row('People warned, who ran',displaced)}<tr><td>Accomplished</td><td>${got.length}</td><td style="color:inherit">${got.length?`Of ${RECORD.length}. Last: ${RECORD.find(r=>r.id===got[got.length-1]).n}`:`Of ${RECORD.length}`}</td></tr>${eric.flown?`<tr><td>Donkeys evacuated</td><td>${eric.flown}</td><td style="color:inherit">${ericF?fol()+' followers':'By plane'}</td></tr><tr><td>Children evacuated</td><td>0</td><td style="color:inherit">No plane was found</td></tr>`:''}<tr class="k"><td>People killed</td><td>${ledger.length}</td><td>${ledger.length?'Their names are below':''}</td></tr><tr class="k"><td>Was that too many, or too few?</td><td></td><td>Precisely undefined</td></tr>${missing()?`<tr class="k"><td>Left out of the count</td><td>${missing()}</td><td>No trace was found</td></tr>`:''}</table>`; }
function endCard(kind){ if(sim) return; const kids=ledger.filter(l=>l.child).length, med=ledger.filter(l=>l.medic).length, left=alive(); $('black').style.transition='opacity 1.4s'; $('black').style.opacity=.9; const rows=ledger.map(nameRow).join(''), more=ZONES.length-1-zi;
  if(['halt','soft','eric'].includes(kind)) card(`<div><h2>${kind==='eric'?donkeyName()+' reached zero health. Ceasefire.':kind==='soft'?'Too soft. You have lost your mandate.':mode.clock&&outrage<mode.lim?'Ceasefire.':'Three strikes. Ceasefire.'}</h2><p>You lost. ${kind==='soft'?`Your successor has promised to be harder. ${left} people in ${zone.name} are alive today`:`${left} people in ${zone.name} are alive because of ${kind==='eric'?'a donkey':'it'}`}${more?`, and ${more} more area${more===1?' is':'s are'} still standing`:''}.<br>Killed before it stopped: ${kids} children, ${num(med,'first responder')}, ${num(nPress(),'journalist')} and ${ledger.length-kids-med-nPress()} other people.</p>${report(kind)}<div class="names"><div id="roll">${rows}</div></div><div class="go">Start again</div></div>`);
  else card(`<div><h2>All of Gaza is flat.</h2>${report(kind)}<p>${kids} children. ${num(med,'first responder')}. ${num(nPress(),'journalist')}. ${frozenN} froze to death. ${saved} pulled out alive.<br>Militants claimed: ${claimed}. Militants found: 0. People held responsible: 0.</p><div class="names"><div id="roll">${rows}</div></div><p>Whack-a-mole is a game. Every window was a home.<br>This may look like dark satire. Some people would say it is real.</p><div class="go">Start again</div></div>`);
  addPoster();
  scrollN={t:performance.now()+800,dur:Math.max(16000,ledger.length*85),loop:1}; }
function tickCard(){ const r=$('roll'); if(!r||!scrollN) return; const k=clamp((performance.now()-scrollN.t)/scrollN.dur,0,1), h=Math.max(0,r.scrollHeight-r.parentElement.clientHeight); r.style.transform=`translateY(${-h*k}px)`; if(state==='between'&&performance.now()-scrollN.t>scrollN.dur+600) nextZone(); }
function introCard(){ $('black').style.opacity=.62; const was=mode; card(`<div><h1>Naza-a-mole</h1><p class="how"><b>The goal: erase Gaza from existence.</b><span>Keep the outrage within the acceptable level.</span><span>Maintain the popular support at home.</span><span>To clear the level you need to clear the level and fulfill the ambulance quota.</span><span>There are no terrorists and no hostages.</span></p><div class="modes">${MODES.map((m,i)=>{ mode=m; const b=bestGet(); return `<button data-m="${i}"><b>${m.n}</b>${m.d}<small>${b.days?`Best: ${num(b.days,'day')}, ${usd(b.spent)} spent, outrage ${b.peak}%`:''}</small></button>`; }).join('')}</div><p class="fine">This may look like dark satire. Some people would say it is real.${matchMedia('(pointer:coarse)').matches?'<br>Best played on a computer.':''}<br><u id="goAbout">About, the film, and what is real</u></p></div>`); mode=was; for(const b of $('card').querySelectorAll('[data-m]')) b.onclick=e=>{ e.stopPropagation(); mode=MODES[+b.dataset.m]; advance(); }; if($('goAbout')) $('goAbout').onclick=e=>{ e.stopPropagation(); aboutShow(true); }; }

// ---------- overlay: reticle, flight paths, who was inside ----------
const MONO='ui-monospace,"SF Mono",Menlo,Consolas,monospace'; const txt=(s,x,y,z,c,al='left',w='500')=>{ g.font=`${w} ${z}px ${MONO}`; g.textAlign=al; g.fillStyle=c; g.fillText(s,x,y); };
// You see what you did: the red circle fades out while the building under it falls, until the mouse moves on or 4.5 seconds are over.
let fell=null; function watching(){ if(!fell||T-fell.t>4.5||Math.hypot(mx-fell.mx,my-fell.my)>40) return false; const q=proj(fell.b.x,fell.b.h*.4,fell.b.z); return Math.hypot(q[0]-mx,q[1]-my)<U.lens.value/U.k*1.4; }
// Labels are drawn on the canvas, under the panels. So they step aside: down from the top panels, up from the bottom ones.
let labs=[], panels=[], capBox=null; const hitsCap=(x,y,w,h)=>capBox&&x<capBox.right&&x+w>capBox.left&&y<capBox.bottom&&y+h>capBox.top; const panelsNow=()=>{ labs=[]; panels=[['meters',1],['quo',1],['tools',1],['pau',1],['ericPost',1],['weap',0],['moves',0]].map(([id,top])=>[$(id).getBoundingClientRect(),top]).filter(q=>q[0].width>2); capBox=T<capT&&$('cap').textContent?$('cap').getBoundingClientRect():null; }, clearOf=(x,y,w,h)=>{ for(const [r,top] of panels) if(!r.lock&&x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top) y=top?r.bottom+6:Math.max(8,r.top-h-6); return y; };
// Prefer the pointer's right side. Try the other corners and gaps above and below reports.
function labelPosition(x,y,w,h,hover){
  const blocks=labs.concat(panels.map(([r])=>r),tvBox?[tvBox]:[],hover?[...$('stat').children].map(e=>e.getBoundingClientRect()).filter(r=>r.width):[]);
  if(open_>=0) blocks.push($('tray').getBoundingClientRect());
  // with a drawer open the caption can step aside, the drawer cannot
  const cap=capBox&&open_>=0?capBox:null;
  if(capBox&&!cap) blocks.push(capBox);
  const bounds=blocks.map(r=>[r.x,r.y,r.right??r.x+r.w,r.bottom??r.y+r.h]);
  const xs=hover?[x,clamp(mx-w-26,8,W-w-8)]:[x];
  const ys=[y,...(hover?[my-h-20]:[]),...bounds.flatMap(r=>[r[1]-h-6,r[3]+6])];
  let best=Infinity, pos=[x,y];
  for(const a of xs) for(const b of ys){
    if(b<8||b+h>H-8||a<8) continue;
    let cost=Math.abs(a-x)*.12+Math.abs(b-y);
    if(mx>a-12&&mx<a+w+12&&my>b-12&&my<b+h+12) cost+=1500;
    if(cap&&hitsCap(a,b,w,h)) cost+=hover?400:1e6;
    for(let i=0;i<bounds.length;i++){
      const [l,t,r,d]=bounds[i], area=Math.max(0,Math.min(a+w,r)-Math.max(a,l))*Math.max(0,Math.min(b+h,d)-Math.max(b,t));
      if(area) cost+=i<labs.length?2000+area:1e7+area;
    }
    if(cost<best){ best=cost; pos=[a,b]; }
  }
  return pos;
}
function label(lines,x,y,al='left'){ g.font=`600 14px ${MONO}`; const w=Math.max(...lines.map(l=>{ g.font=`${l[1]?700:500} ${l[1]?15:13}px ${MONO}`; return g.measureText(l[0]).width; }))+22, h=lines.length*19+12; if(al==='center') x-=w/2; x=clamp(x,8,W-w-(W>760&&W<=1330?200:8)); y=clamp(y,8,H-h-8); if(al==='left'&&open_>=0){ const r=$('tray').getBoundingClientRect(); if(my>r.top&&x+w>r.left&&y+h>r.top&&r.left>w+16) x=r.left-w-8; } if(tvBox&&x+w>tvBox.left&&y<tvBox.bottom+6&&y+h>tvBox.top) y=tvBox.bottom+8; y=clearOf(x,y,w,h); if(al==='left'||paused||hitsCap(x,y,w,h)||panels.some(([r])=>r.lock&&x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top)||labs.some(l=>x<l.x+l.w&&x+w>l.x&&y<l.y+l.h&&y+h>l.y)) [x,y]=labelPosition(x,y,w,h,al==='left'); labs.push({x,y,w,h,al,s:lines[0][0]}); g.fillStyle=al==='left'?'rgba(8,7,7,.97)':'rgba(8,7,7,.8)'; g.fillRect(x,y,w,h); lines.forEach((l,i)=>txt(l[0],x+11,y+22+i*19,l[1]?15:13,l[2]||'#f3efe9','left',l[1]?'700':'500')); }
// The reticle itself is the one-click control. The last lock stays in world
// space while the pointer is free to inspect another building.
function lockText(){
  if(!mark) return '';
  if(mark.hit!=null) return T-mark.hit<.52?'BOOM':'';
  return T-mark.t<6?'INCOMING':'';
}
function markerCovered(x,y){
  return panels.some(([r])=>r.lock&&x+8>r.left&&x-8<r.right&&y-11>r.top&&y-24<r.bottom);
}
function lockBadge(x,y,text){
  const boom=text==='BOOM', col='#ffab90';
  const w=boom?48:96, left=clamp(x-w/2,6,W-w-6), top=y>52?y-48:y+22;
  panels.push([{lock:true,x:left,y:top,left,top,right:left+w,bottom:top+22},0]);
  g.save(); g.translate(Math.round(left)+.5,Math.round(top)+.5);
  g.fillStyle='rgba(6,14,20,.94)'; g.strokeStyle=col; g.lineWidth=1;
  g.beginPath(); g.roundRect(0,0,w,22,3); g.fill(); g.stroke();
  if(!boom){
    g.fillStyle=Math.sin(performance.now()*.014)>0||CALM?col:'#5a2a20'; g.beginPath(); g.moveTo(8,6); g.lineTo(18,6); g.lineTo(13,16); g.fill();
  }
  txt(text,boom?w/2:25,15,12,col,boom?'center':'left','700'); g.restore();
}
// what drives away is harder to click: its FIRE mark is wider
const lockR=()=>pendingLock?.ambulance?34:18;
function lockPoint(){
  const a=pendingLock;
  if(!a) return null;
  if(state!=='play'||wi!==a.weapon||(a.b&&a.b.state!=='up')||(a.thing&&a.thing.st!=='up')||(a.ambulance&&a.ambulance!==amb)){
    pendingLock=null; return null;
  }
  if(a.ambulance) a.pt.set(amb.x,1,amb.z);
  const p=a.at||a.pt; // on a tall thing FIRE stays where the mouse is, the strike goes to its foot
  return proj(p.x,p.y,p.z);
}
// ---------- the blast: a circle on the ground, as big as it is. Every building it touches is hit ----------
const blastR=w=>w.id==='demo'?0:w.r*.62;
function groundRing(x,z,r){ let ok=true; g.beginPath(); for(let i=0;i<=44;i++){ const a=i/44*6.2832, q=proj(x+Math.cos(a)*r,.3,z+Math.sin(a)*r); if(!q[2]){ ok=false; break; } i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } return ok; }
function drawBlast(){
  const lock=!!pendingLock, w=WEAP[wi], r=blastR(w); if(state!=='play'||!aim||down?.drag||!lock&&(mx<-900||watching()&&!aim.ambulance)) return;
  if(aim.ambulance&&['demo','robot'].includes(w.id)) return; const at=aim.ambulance?[{x:amb.x,z:amb.z}]:plan?plan.drops:aim.b||aim.thing||refuse(aim.pt.x,aim.pt.z)?[]:[aim.pt];
  g.save();
  if(r) for(const o of at) if(groundRing(o.x,o.z,r)){ g.fillStyle=`rgba(255,59,48,${at.length>1?.07:lock?.2:.08})`; g.fill(); if(at.length===1){ g.strokeStyle=lock?'#ff5a48':'rgba(255,110,96,.65)'; g.lineWidth=lock?2.5:1.3; g.stroke(); } }
  // which way it goes over: away from the side that is hit
  const b=aim.b, k=plan?.push; if(b&&k){ const l=b.h*.8, s=2.2, a=V(b.x+k.nx*b.w/2,.3,b.z+k.nz*b.d/2), P=(u,v)=>proj(a.x+k.nx*u-k.nz*v,.3,a.z+k.nz*u+k.nx*v), Q=[P(1,-s),P(l-6,-s),P(l-6,-s*2.3),P(l,0),P(l-6,s*2.3),P(l-6,s),P(1,s)]; if(Q.every(q=>q[2])){ g.beginPath(); Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.closePath(); g.fillStyle=lock?'rgba(242,185,15,.8)':'rgba(242,185,15,.4)'; g.fill(); } }
  g.restore();
}
// with the target locked: what this one shot does, in one or two lines
function lockSays(){
  const p=plan; if(!p||!pendingLock) return []; const n=p.set.length, L=[], F=p.push&&p.one===pendingLock.b?fallsOn(p.one,p.push):[], left=p.one._need-1;
  if(p.w.id==='demo'||n===1) L.push([left<1?`${p.one.label} falls`:`${p.one.label}: ${left} more ${left===1?'hit':'hits'} after this`,0]); else L.push([`Hits ${n} buildings. ${p.down?`${p.down} ${p.down===1?'falls':'fall'}`:'None falls yet'}`,0]);
  if(p.push) L.push([F.length?`It ${left<1?'falls':'will fall'} on ${F.map(b=>low1(b.label)).join(', then ')}`:`It ${left<1?'falls':'will fall'} into the street`,0,F.length?'#f2b90f':undefined]);
  if(p.ambulance&&p.ambulance!=='later') L.push([p.ambulance==='aimed'?'The ambulance is in the blast':'The ambulance is under it',0,'#f2b90f']);
  return L;
}
function drawLock(){
  if(state!=='play'||down?.drag) return;
  const point=lockPoint();
  if(point&&point[2]){
    const [x,y]=point;
    const over=Math.hypot(mx-x,my-y)<=lockR();
    panels.push([{lock:true,x:x-22,y:y-22,left:x-22,top:y-22,right:x+22,bottom:y+22},0]);
    g.save(); g.fillStyle=over?'#ff2418':'rgba(20,12,12,.92)'; g.strokeStyle=over?'#fff':'#ffac92'; g.lineWidth=2;
    g.beginPath(); g.arc(x,y,over?21:18,0,Math.PI*2); g.fill(); g.stroke();
    txt('FIRE',x,y+4,11,'#fff','center','700'); g.restore();
    { const S=lockSays(); if(S.length) label(S,x,y+(S.length>1?66:46),'center'); }
    return;
  }
  const status=lockText();
  if(status){
    if(mark.chase&&mark.chase===amb&&mark.hit==null) mark.pt.set(amb.x,1,amb.z);
    const p=mark.pt, [x,y,visible]=proj(p.x,p.y,p.z);
    if(visible&&x>0&&x<W&&y>0&&y<H) lockBadge(x,y,status);
  }
}
/*TROPHY*/
const open_panel=()=>open_>=0; // With a drawer open there is not always room for both. Then what you point at goes first, and the caption waits.
function capGivesWay(){ const l=open_>=0&&labs.find(l=>l.al==='left'); $('cap').classList.toggle('under',!!(l&&hitsCap(l.x,l.y,l.w,l.h))); }
function overlay(){ drawOverlay(); capGivesWay(); }
function drawOverlay(){ panelsNow(); g.setTransform(DPR,0,0,DPR,0,0); g.clearRect(0,0,W,H); const col=expose?'#ffc98a':'#ff3b30';
  if(zone&&zone.rain&&state!=='end'){ g.strokeStyle='rgba(200,215,235,.17)'; g.lineWidth=1; g.beginPath(); for(let i=0;i<170;i++){ const x=(i*97.3+T*90)%(W+60)-30, y=(i*181.7+T*(900+i%7*60))%(H+60)-30; g.moveTo(x,y); g.lineTo(x-3,y+17); } g.stroke(); }
  if(state==='end'){ if(last) return; const t=performance.now()-over; if(t<TR){ drawTrophies(t); return; } if(t<TE){ drawTears(t-TR); return; } if($('card').style.display!=='flex') endCard('end'); return; }
  drawCash(); drawBlast(); placeTag(); drawLineTag(); if(!pendingLock) drawLock();
  // people under the lens
  if(state==='play'&&aim&&plan){ const L=U.lens.value/U.k; for(const b of plan.set){ if(!U.sel.value[b.n]) continue; const c=proj(b.x,b.h/2,b.z); if(Math.hypot(c[0]-mx,c[1]-my)>L+130) continue; for(const p of b.res){ if(!p.alive||p.ch.st) continue; const q=proj(p.x,p.y,p.z), d=Math.hypot(q[0]-mx,q[1]-my); if(d>L*.94) continue; g.globalAlpha=(1-d/L)*.95+.05; g.fillStyle=p.child?'#fff':expose?'#ffd9a0':'#ff8f86'; const s=(p.child?4:5); g.fillRect(q[0]-s/2,q[1]-s/2-(s*.7),s,s*2.1); } } g.globalAlpha=1; }
  if(state==='play'){ const S=new Set(plan?plan.set:[]); for(const b of builds){ if(b.state!=='up') continue; const q=proj(b.x,b.h+1.4,b.z); if(!q[2]) continue; let barY=q[1]-4;
    if(pendingLock?.b===b){
      const [x,y]=lockPoint();
      if(Math.abs(q[0]-x)<60&&barY>y-60&&barY<y+22) barY=y-61;
    }
    { const hurt=pendingLock&&plan?plan.set.includes(b)?b._dm:plan.falls.includes(b)?3:0:0; lifeBar(q[0],barY,Math.max(24,b.hp0*9),b.hp0,Math.max(0,b.hp),barCol(b),hurt); } if(b.sym&&(paused||S.has(b)||b.hp<b.hp0)) label([[b.label,0]],q[0],q[1]-42,'center'); }
    { const f=frontier(); if(f&&T>4){ const q=proj(f.x,f.h+1.4,f.z); q[1]=Math.max(q[1],W<1331?208:158); if(q[2]&&!lineCan()&&!markerCovered(q[0],q[1])){ g.fillStyle='#f2b90f'; g.beginPath(); g.moveTo(q[0]-8,q[1]-24); g.lineTo(q[0]+8,q[1]-24); g.lineTo(q[0],q[1]-11); g.fill(); if((paused||nLine<2&&zi===0)&&!plan) label([['The yellow line waits for this',0,'#f2b90f']],q[0],q[1]-60,'center'); } } }
    for(const b of builds) if(b.burn&&b.state==='up'){ const q=proj(b.x,b.h+2,b.z); if(q[2]) label([[expose?`On fire. ${b.res.filter(p=>p.alive).length} people are inside`:'On fire. Nobody aimed at it',0,'#ffb27a']],q[0],q[1]-60,'center'); }
    if(live&&live.b.state==='up'){ const b=live.b,q=proj(b.x,b.h+4,b.z), on=onAir(); if(q[2]) label([[on?'● Live on TV':'Journalist, filming',on?1:0,on?'#ff3b30':undefined]],q[0],q[1]-(b.sym?74:46),'center'); } }
  // where it is going
  for(const s of shots){ g.strokeStyle=col; g.lineWidth=1.6; g.setLineDash([5,6]); g.globalAlpha=.85; g.beginPath(); let n=0; for(let k=0;k<=24;k++){ const u=lerp(s.u||0,1,k/24), p=s.at(u,_cp), q=proj(p.x,p.y,p.z); if(!q[2]) continue; n++?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } g.stroke(); g.setLineDash([]); const q=proj(s.tp.x,s.tp.y,s.tp.z), r=6+22*(1-clamp((T-s.t0)/s.dur,0,1)); g.beginPath(); g.arc(q[0],q[1],r,0,7); g.stroke(); g.globalAlpha=1; }
  if(amb&&state==='play'){ const q=proj(amb.x,4,amb.z), e=proj(eric.x,2.6,eric.z), up=!eric.gone&&Math.abs(e[0]-q[0])<170&&Math.abs(e[1]-q[1])<40; label([[expose?(amb.st==='dig'?'Paramedics, digging':'Ambulance'):quotaLeft()?`Ambulance. Quota: ${quota.n} of ${quota.of}`:'Ambulance. Quota filled',0,!expose&&quotaLeft()?'#f2b90f':undefined]],q[0],up?Math.min(q[1]-44,e[1]-86):q[1]-44,'center'); g.fillStyle=col; g.beginPath(); g.moveTo(q[0]-5,q[1]-9); g.lineTo(q[0]+5,q[1]-9); g.lineTo(q[0],q[1]-2); g.fill(); }
  if(wed&&!wed.over&&!wed.hit&&state==='play'){ const q=proj(wed.x,5.6,wed.z); label([[expose?`${wed.bride.name} and ${wed.groom.name} are getting married`:'Wedding. Bonus: 500 points',0,'#f2b90f']],q[0],q[1]-30,'center'); }
  if(!eric.gone&&state==='play'){ const q=proj(eric.x,2.6,eric.z); label([[donkeyName(),0]],q[0],q[1]-46,'center');
    if(donkeyRisk()){
      g.save(); g.globalAlpha=CALM?1:.65+.35*Math.sin(performance.now()*.012);
      g.strokeStyle='#ffae66'; g.lineWidth=2; g.strokeRect(q[0]-31,q[1]-17,62,13); g.restore();
    }
    lifeBar(q[0],q[1]-11,54,1,eric.hp/100,eric.hp>60?'#7fd08a':eric.hp>30?'#f2b90f':'#ff3b30'); }
  if(truck&&state==='play'){ const q=proj(truck.x,3,truck.z); label([[expose?truck.b:truck.a,0]],q[0],q[1]-44,'center'); }
  // who lived there
  if(lastHit&&state!=='between'){ const a=T-lastHit.t; if(a>5.2) lastHit=null; else if(a>.5){ const D=lastHit.bs.filter(b=>b.state==='down'); if(D.length){ let n=0,k=0; for(const b of D){ n+=b.total; k+=b.kids; } const q=proj(lastHit.x,9,lastHit.z); g.globalAlpha=clamp((5.2-a)*2,0,1)*clamp((a-.5)*3,0,1); label([[D.length===1?`${n} people lived there.`:`${n} people lived in those ${D.length} ${D[0].tent?'rows of tents':'buildings'}.`,1],[`${k} children.${D.some(b=>b.out)?` ${D.reduce((s,b)=>s+(b.out||0),0)} people got out.`:''}${D.some(awayN)?` ${D.reduce((s,b)=>s+awayN(b),0)} were not at home.`:''}`,0]],q[0],Math.max(q[1]-96,112),'center'); g.globalAlpha=1; } } }
  floats=floats.filter(f=>T-f.t<4.5); for(const f of floats){ const q=proj(f.x,f.y,f.z), a=T-f.t; g.globalAlpha=clamp((4.5-a)*2,0,1); label([[f.s,1]],q[0],q[1]-40-a*5,'center'); g.globalAlpha=1; }
  if(pendingLock) drawLock();
  if(state==='play'&&mx>-900&&!down?.drag&&!pendingLock){ g.strokeStyle='#fff'; g.lineWidth=1.5; g.beginPath(); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ g.moveTo(mx+a*6,my+b*6); g.lineTo(mx+a*15,my+b*15); } g.stroke(); g.fillStyle='#fff'; g.fillRect(mx-1,my-1,2,2);
    if(aim?.ambulance&&!brokeT){
      const note=!U.sel.value[AMB_ID]?`${WEAP[wi].name} needs a building`:`${amb.crew} paramedics`;
      label([['Ambulance',1],[note,0]],mx+26,my+20);
    } else if(aim?.thing&&!brokeT&&!(plan&&WEAP[wi].len)){ // a strip is about the whole strip, not about the one thing under the mouse
      const p=aim.thing, L=thingHits(p), also=plan?plan.set.filter(b=>!L.includes(b)):[], n=Math.round(thingNaza(p)+(plan?plan.naza:0));
      if(p.box){ const q=proj(p.x,p.h/2,p.z), e=proj(p.x,p.h,p.z), s=clamp(Math.abs(e[1]-q[1])+8,16,120); g.strokeStyle='#ffd23a'; g.lineWidth=2; for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ g.beginPath(); g.moveTo(q[0]+a*s,q[1]+b*(s-9)); g.lineTo(q[0]+a*s,q[1]+b*s); g.lineTo(q[0]+a*(s-9),q[1]+b*s); g.stroke(); } }
      label([[p.n||THING[p.k].n,1],[thingSays(p),0,L.length?'#ffb27a':undefined],...(also.length?[[`The blast also hits ${also.length===1?low1(also[0].label):also.length+' buildings'}`,0]]:[]),...(n?[[`Naza: ${n} expected dead`,0,'#ff8f86']]:[])],mx+26,my+20);
    } else if(aim&&!plan&&!watching()){ const C=crowd.filter(c=>c.go&&Math.hypot(c.x-aim.pt.x,c.z-aim.pt.z)<9); if(C.length) label([[`${num(C.length,'person').replace('persons','people')} here`,1],...(expose?C.slice(0,5).map(c=>[`${who(c.p)} — ${c.p.act}`,0,c.p.child?'#fff':'#ffd9a0']):[[C.some(c=>c.kind==='wed')?'Dancing at a wedding. Bonus: 500 points':C.some(c=>c.kind==='aid')?'Running for flour':'Running away',0],['There is no building to hit',0,'rgba(243,239,233,.7)']])],mx+26,my+20); }
    if(aim&&plan&&(!aim.thing||WEAP[wi].len)&&!brokeT){ const p=plan,o=p.one,w=p.w,L=[]; if(expose&&p.set.length===1){ L.push([o.label,1],[p.n===1?'1 person is inside':`${p.n} people are inside`,0]); o.res.filter(p=>p.alive).slice(0,6).forEach(p=>L.push([`${who(p)} — ${p.act}`,0,p.child?'#fff':'#ffd9a0'])); }
      else { const m1=w.id==='missile'||p.set.length===1; L.push([m1?`${o.label}${o.tent?'':`, ${o.fl} floors`}`:`${p.set.length} buildings`,1],[`${p.n} inside, ${p.kids} of them children`,0],[`Naza: ${p.naza} expected dead`,0,'#ff8f86']); { const a=p.set.reduce((n,b)=>n+awayN(b),0); if(a) L.push([`${a} more are sleeping ${nightPlace()}`,0]); } if(donkeyRisk()) L.push([donkeyName()+' is in range',0,'#f2b90f']); { const f=m1&&o.res?o.res.filter(q=>q.runs&&q.alive).length:0; if(f) L.push([`${f} of them ran here from another area`,0]); } if(m1&&o.warned) L.push([`${o.out||0} got out`,0]); if(w.id==='carpet') L.push(['One news story for the whole run.',0]); if(p.w.clean) L.push(['No trace. Not added to the count.',0,'#f2b90f']); if(p.tons>=1) L.push([`Scrap: ${Math.round(p.tons)} tonnes, ${usd(p.tons*PRICE)}`,0,'rgba(243,239,233,.7)']); if(p.out) L.push([`${num(p.out,'person').replace('persons','people')} outside, in the open`,0]); const nd=o._need; if(m1&&p.set.length>1) L.push([`Damages ${num(p.set.length-1,'neighbour')} too`,0,'rgba(243,239,233,.7)']); if(p.pk>=0) L.push([`${PART[p.pk]}: ${PSAY[p.pk]}`,0]); if(p.falls.length) L.push([`It will fall on ${p.falls.map(b=>low1(b.label)).join(', then ')}`,0,'#fff']); if(p.ambulance) L.push([FATE[p.ambulance],0,p.ambulance==='aimed'?'#ffb27a':'#f2b90f']); if(m1&&p.fire) L.push([`Debris may set ${low1(p.fire.label)} on fire`,0,'#ffb27a']); if(p.wed) L.push(['There is a wedding next to it',0,'#fff']); L.push([!m1?`${w.name}: ${p.down} of ${p.set.length} fall`:nd<=1?`${w.name}: it falls`:`${w.name}: needs ${nd} hits, ${usd(nd*w.cost)}`,0,nd<=1?'#fff':'#ff8f86']); L.push([`Outrage +${Math.max(1,Math.round(p.heat))}%${p.sup>=.5?`, support at home +${Math.round(p.sup)}%`:''}`,0,outrage+p.heat>=100?col:undefined]); if(w.len) L.push(['R turns it',0,'rgba(243,239,233,.7)']); else if(!o.warned) L.push([`W warns them, ${usd(WARN)}`,0,'rgba(243,239,233,.7)']); }
      label(open_>=0&&!paused&&!expose?L.filter(l=>l[2]!=='rgba(243,239,233,.7)'&&!/^(Base|Middle|Top): /.test(l[0])):L,mx+26,my+20); } }
}

// ---------- input ----------
const onUI=e=>e.target!==cv;
cv.addEventListener('pointermove',e=>{
  if(down&&down.id!==e.pointerId) return;
  mx=e.clientX; my=e.clientY;
  if(down){
    const dx=mx-down.x,dy=my-down.y;
    if(Math.hypot(dx,dy)>7) down.drag=true;
    if(down.drag){ if(WEAP[wi].len) pendingLock=null; camAt=down.a-dx*.006; camPt=clamp(down.p+dy*.004,.15,1.25); }
  }
});
cv.addEventListener('pointerdown',e=>{
  if(e.button!==0||down) return;
  mx=e.clientX; my=e.clientY;
  down={x:mx,y:my,id:e.pointerId,a:camAt,p:camPt};
  if(e.isTrusted) cv.setPointerCapture(e.pointerId);
});
addEventListener('pointercancel',e=>{ if(down?.id===e.pointerId) down=null; });
addEventListener('blur',()=>{ down=null; });
addEventListener('pointerup',e=>{
  const d=down;
  if(!d||d.id!==e.pointerId) return;
  down=null;
  if(d.drag||e.button!==0||Math.hypot(e.clientX-d.x,e.clientY-d.y)>7) return;
  if(state==='end'){ advance(); return; }
  if(state!=='play') return;
  const point=lockPoint();
  if(point&&point[2]&&Math.hypot(point[0]-d.x,point[1]-d.y)<=lockR()){
    if(!empty(wi)&&loadIn(wi)>0){ noLoad(); return; }
    const a=pendingLock; pendingLock=null;
    if(fire(a.pt,a.ambulance)){
      mark={id:fired,pt:a.pt,b:a.b,t:T,chase:a.ambulance};
      hinted=Math.max(hinted,1);
    }
    return;
  }
  if(overLine(d.x,d.y)){ pendingLock=null; moveLine(); return; }
  pendingLock=null;
  const a=castAt(d.x,d.y);
  if(!a) return; // the sky
  { const no=refuse(a.pt.x,a.pt.z); if(no){ nope(...no); return; } }
  if(ammo[wi]<1||(!a.b&&['demo','robot'].includes(WEAP[wi].id))){ fire(a.pt); return; }
  pendingLock={...a,weapon:wi}; mark=null; brokeT=0;
});
cv.addEventListener('pointerleave',()=>{ if(!down) mx=my=-999; }); addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{ if(onUI(e)) return; camZt=clamp(camZt*Math.exp(-e.deltaY*.0012),.6,3.2); },{passive:true});
const TR=9600, TE=22500; function advance(){ if(state==='stop') stopGo(); else if(state==='intro'){ document.body.classList.remove('done'); $('black').style.opacity=0; startGame(); } else if(state==='halt'||state==='end'){ if(state==='end'){ const t=performance.now()-over; if(t<TE){ if(t>1500&&(t<TR||t>TR+1200)) over=performance.now()-(t<TR?TR:TE); return; } if(!last){ lastLook(); return; } if(performance.now()-last<900) return; last=0; } document.body.classList.remove('done'); clearAir(); buildZone(0); lineReset(); state='intro'; syncMode(null); introCard(); } else if(state==='between') nextZone(); }
function pauseToggle(){ if(state!=='play') return; paused=!paused; uiTools(); sfx.ok(); }
$('card').addEventListener('click',()=>{ if(state!=='intro') advance(); });
function toggleExpose(){ expose=!expose; uiTools(); if(expose&&lastTruth&&capT>T-4){ $('cap').children[1].textContent=lastTruth; $('cap').style.opacity=1; capT=Math.max(capT,T+6); } else if(!expose) $('cap').children[1].textContent=''; }
// a button that was clicked keeps no frame around it. Reached with the keyboard, it does.
addEventListener('click',e=>{ if(e.detail>0) e.target.closest?.('button')?.blur(); });
$('bE').title='Show residents’ names, uncounted deaths and the context behind each statement.';
$('bE').onclick=toggleExpose; $('bS').onclick=toggleSound; $('bP').onclick=pauseToggle; $('bX').onclick=()=>devToggle(); let about_=false; function aboutShow(v){ about_=v; $('about').style.display=v?'block':'none'; trailer(v); if(v) $('about').scrollTop=0; } $('bA').onclick=()=>aboutShow(!about_); $('aboutX').onclick=()=>aboutShow(false);
addEventListener('keydown',e=>{ if(e.metaKey||e.ctrlKey||e.altKey) return; const k=e.key.toLowerCase(); if(about_&&k!=='escape'||state==='stop'&&!['m','escape','enter',' '].includes(k)) return; if(k==='m') toggleSound(); if(k==='t') toggleExpose(); if(/^Digit[1-8]$/.test(e.code)&&e.shiftKey) buy(e.code[5]-1); else if(k>='1'&&k<='8') pickWeap(k-1); if(k==='e') buy(wi); if(k==='x') devToggle(); const ci='asdfg'.indexOf(k); if(ci>=0) drawer(ci); if(k==='w') sendWarning(); if(k==='b') takeOffer(); if(k==='escape'){ if(about_) aboutShow(false); else if($('dev').style.display==='block') devToggle(); else if(open_>=0) shut(); else { pendingLock=null; mark=null; down=null; } } if(k==='r'){ pendingLock=null; stripA+=Math.PI/4; } if(k==='l') moveLine(); if((k==='arrowleft'||k==='arrowright')&&WEAP[wi].len) pendingLock=null; if(k==='arrowleft'||k==='arrowright'){ const s=k==='arrowleft'?-1:1; if(open_>=0&&!$('tray').querySelector('nav').hidden) flip(s); else camAt+=.2*s; } if(k===' '&&state==='play'){ e.preventDefault(); if(!e.repeat) pauseToggle(); if(document.activeElement.blur) document.activeElement.blur(); } else if((k==='enter'||k===' ')&&document.activeElement.tagName!=='BUTTON'){ e.preventDefault(); advance(); } });
addEventListener('resize',resize);

// ---------- frame ----------
let lt=0, slow=0, slowT=1;
function view(dt){ exT+=((expose?1:0)-exT)*(1-Math.exp(-6*dt)); U.ex.value=exT; for(const m of FAC) m.emissiveIntensity=exT*1.5+(zone.camp?.5:zone.lamps||0)+(1-dayLight)*.42; if(state==='intro') drift+=dt*.03; if(state==='clear') drift+=dt*.05; updateCam(dt);
  const point=lockPoint();
  lineHot=!down?.drag&&!(point&&Math.hypot(mx-point[0],my-point[1])<=lockR())&&overLine(mx,my);
  const cursor=down?.drag?'grabbing':lineHot?'pointer':point?(Math.hypot(mx-point[0],my-point[1])<=18?'pointer':'crosshair'):'';
  if(cv.style.cursor!==cursor) cv.style.cursor=cursor;
  aim=point?pendingLock:lineHot?null:state==='play'&&mx>-900&&!down?.drag?castAt(mx,my):null;
  if(mark&&!lockText()) mark=null;
  const src=aim;
  plan=src&&!src.ambulance?planAt(src):null;
  const on=state==='play'&&mx>-900&&(!watching()||aim?.ambulance);
  U.cyb.value=on?Math.min(1,U.cyb.value+.12):state==='play'&&mx>-900?Math.max(0,U.cyb.value-.08):0;
  U.cur.value.set((point?point[0]:mx)*U.k,(H-(point?point[1]:my))*U.k);
  U.lens.value=clamp(Math.min(W,H)*.2,80,190)*U.k;
  U.sel.value.fill(0); U.sec.value.w=0;
  if(aim?.ambulance&&!['demo','robot'].includes(WEAP[wi].id)){
    U.sel.value[AMB_ID]=1;
    U.scan.value[AMB_ID].set(amb.x,amb.z,0,0);
  }
  if(src?.thing) for(const b of thingHits(src.thing)) U.sel.value[b.n]=1;
  if(plan){
    if(plan.w.id==='missile'&&src.b&&!pendingLock) U.sel.value[src.b.n]=1;
    else for(const b of plan.set) U.sel.value[b.n]=1;
    for(const o of plan.set) if(U.sel.value[o.n])
      U.scan.value[o.n].set(o.x,o.z,o.tent?0:o.w/2,o.d/2);
    const k=plan.pk, b=src.b;
    if(k>=0) U.sec.value.set(b.n,b.h*k/3,k===2?b.h+6:b.h*(k+1)/3,1);
  }
}
function frame(ts){ requestAnimationFrame(frame); let dt=Math.min(.05,(ts-lt)/1000||.016); const real=ts-lt; lt=ts; if(document.hidden) return; if(real>30&&real<400) slow++; else slow=Math.max(0,slow-1.5); if(slow>70&&quality>.55){ quality-=.15; slow=0; resize(); }
  // reading in a drawer slows time, but never while something you launched is under way
  const real_=dt; if(about_||state==='stop'||paused&&state==='play') dt=0; { const want=!mode.clock&&open_>=0&&overTray&&!shots.length&&!jets.length&&!falling.length?.3:1; slowT+=(want-slowT)*(1-Math.exp(-7*dt)); } update(dt*slowT); view(about_?0:real_); syncCrowd(); rageView(real_); render(); tvRender(); overlay(); tvHole(); uiTick(); proStep(real_); tickCard();
  if(state==='play'&&hinted===1&&T>capT+1){ hinted=2; hint('Outrage overseas rises with every death. Open a drawer and explain it. But every step back costs support at home.'); hintAt=T; } if(state==='play'&&hinted===2&&!paused&&T>hintAt+14&&!mode.clock&&!spTold){ spTold=1; hint('Press Space to stop the world and think. You can aim and plan while it is stopped.'); } if(state==='play'&&hinted===2&&wi===2){ hinted=3; hint('Press R to turn the bombing run.'); } }
let hintAt=0, spTold=0;
/*G4*/
buildZone(0); resize(); uiTools(); uiWeap(); uiTray(); $('land').innerHTML=strip(); lineReset(); openingScreen(); updateCam(0); warmUp(); /*BOOT*/requestAnimationFrame(frame);
