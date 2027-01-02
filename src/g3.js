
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
const U={nv:{value:0},fr:{value:new T3.Vector4()},daylight:{value:1},tC:{value:colRT.texture},tG:{value:geoRT.texture},tB:{value:blA.texture},res:{value:new T3.Vector2()},cur:{value:new T3.Vector2(-999,-999)},lens:{value:150},ex:{value:0},cw:{value:new T3.Matrix4()},cp:{value:V()},tanF:{value:new T3.Vector2()},sel:{value:new Float32Array(40)},scan:{value:Array.from({length:40},()=>new T3.Vector4())},sec:{value:new T3.Vector4()},ar:{value:new T3.Vector4()},fw:{value:new T3.Vector4()},time:{value:0},expo:{value:1},px:{value:1},cyb:{value:1},rage:{value:V()},gli:{value:V()},wv:{value:[new T3.Vector4(),new T3.Vector4(),new T3.Vector4(),new T3.Vector4()]}};
const COMP=new T3.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:FS,fragmentShader:`
uniform sampler2D tC,tG,tB; uniform vec2 res,cur,tanF; uniform float lens,ex,time,expo,px,cyb,daylight,nv; uniform mat4 cw; uniform vec3 cp; uniform vec4 sec,ar,fw,fr; uniform float sel[40]; uniform vec4 scan[40]; uniform vec3 rage; uniform vec3 gli; uniform vec4 wv[4]; varying vec2 vUv; float gh(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float fogH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float fogN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(fogH(i),fogH(i+vec2(1.,0.)),f.x),mix(fogH(i+vec2(0.,1.)),fogH(i+vec2(1.,1.)),f.x),f.y); }
vec3 vp(vec2 uv,float z){ return vec3((uv*2.-1.)*tanF*z,-z); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float sl(float i){ int k=int(i+.5); if(k<=0||k>=40) return 0.; return sel[k]; }
// night vision: a green tube. Dark things are lifted, bright ones burn out, fine lines run across
vec3 tube(vec3 c,vec2 f){ float l=pow(clamp(dot(c,vec3(.34,.5,.16)),0.,1.),.7)*1.12; l*=.93+.07*cos(f.y*2.1/px); l+=(ign(f+floor(time*24.)*7.)-.5)*.05; return mix(vec3(.004,.05,.018),vec3(.13,.86,.27),clamp(l,0.,1.))+vec3(.62,.3,.5)*smoothstep(.72,1.1,l); }
// the sky, and the haze that everything far away melts into. y: how far up you look. Without it the land has an edge and the wall floats
vec3 heaven(float y,float up){ vec3 low=mix(vec3(.085,.108,.145),vec3(.33,.375,.415),daylight), high=mix(vec3(.018,.032,.072),vec3(.14,.26,.38),daylight); return mix(low,high,smoothstep(0.,.26,y))*(1.-smoothstep(.63,1.,up)*.84); }
// the fog of war at one point: x how thick, y its pattern. fr: how far behind, in front and to the left it begins. fw.x: where it begins on the right
vec2 bank(vec3 p){ vec2 r=p.xz-ar.xy; float d=max(max(-r.y-ar.w-fr.x,r.y-ar.w-fr.y),max(-r.x-ar.z-fr.z,p.x-fw.x)); if(d<-8.) return vec2(0.);
  vec2 q=p.xz*.052+vec2(time*.026,time*.011)+p.y*vec2(.05,-.07); float n=.62*fogN(q)+.38*fogN(q*2.7+7.), top=3.6+7.*n; return vec2(smoothstep(-4.,12.,d+n*13.-6.5)*(1.-smoothstep(top*.2,top,p.y)),n); }
vec3 nrm(vec2 e){ return vec3(e,sqrt(max(0.,1.-dot(e,e)))); }
void main(){ vec2 uv=vUv, e=1./res; float gs=0.;
  // too much propaganda. gli: how much, the time, and 0 for people who asked for less movement
  if(gli.x>.01&&gli.z>0.){ float t=floor(gli.y*8.), on=step(gh(vec2(floor(gli.y*1.7),3.)),.25+.35*gli.x), row=floor(uv.y*mix(9.,26.,gh(vec2(t,1.)))), h=gh(vec2(row,t));
    if(h<.34*gli.x) gs=(gh(vec2(row,t+9.))-.5)*.13*gli.x*on;
    vec2 cell=floor(uv*vec2(20.,12.)); if(gh(cell+floor(gli.y*3.))<.13*gli.x*on) uv=(floor(uv*vec2(150.,90.))+.5)/vec2(150.,90.);
    uv.x=clamp(uv.x+gs,e.x,1.-e.x); }
  if(rage.x>.01){ float t=rage.z, a=rage.x*rage.x*rage.y*.0085; uv+=a*vec2(sin(uv.y*17.+t*1.9)+.5*sin(uv.y*37.-t*2.7),sin(uv.x*13.+t*1.6)+.5*sin(uv.x*29.+t*2.3)); uv=clamp(uv,e,1.-e); } vec4 G=texture2D(tG,uv); float z=G.b; bool bg=z<=0.; float cov=clamp(texture2D(tC,uv).a,0.,1.);
  if(bg&&cov>.01){ for(int i=0;i<6;i++){ vec4 q=texture2D(tG,uv+(i==0?vec2(e.x,0.):i==1?vec2(-e.x,0.):i==2?vec2(0.,e.y):vec2(0.,-e.y*(i==3?1.:i==4?5.:13.)*px))); if(q.b>G.b&&(i<4||G.b<=0.)) G=q; } z=G.b; bg=z<=0.; } // half sky, half something: what is next to it says how far
  vec2 w1=vec2(0.); for(int i=0;i<4;i++){ if(wv[i].w>0.&&!bg){ vec3 W=cp+mat3(cw)*vp(uv,z); float d=distance(W.xz,wv[i].xy)-wv[i].z; w1+=normalize(W.xz-wv[i].xy+.001)*exp(-d*d*.09)*wv[i].w; } }
  vec3 c=texture2D(tC,uv+w1*.006).rgb; float ao=1.; if(rage.x>.05){ vec2 q=(vUv-.5)*rage.x*rage.x*.0045; c.r=texture2D(tC,uv+q).r; c.b=texture2D(tC,uv-q).b; }
  if(gli.x>.01){ vec2 q=vec2(.0035*gli.x+abs(gs)*.35,0.); c.r=texture2D(tC,uv+q).r; c.b=texture2D(tC,uv-q).b; }
  c/=max(cov,.02);
  if(!bg){ vec3 P=vp(uv,z),N=nrm(G.rg); float s=0.,r0=ign(gl_FragCoord.xy)*6.283, R=min(3.4/z/tanF.y*.5,.09); for(int i=0;i<14;i++){ float a=r0+float(i)*2.3999, r=R*sqrt((float(i)+.5)/14.); vec2 q=uv+vec2(cos(a)*res.y/res.x,sin(a))*r; float d=texture2D(tG,q).b; if(d<=0.) continue; vec3 v=vp(q,d)-P; float l=dot(v,v); s+=max(0.,dot(N,v)-.03-z*.0007)/(l+.25)*smoothstep(24.,4.,l); } ao=clamp(1.-s*.21,.16,1.); }
  c*=mix(1.,ao,.92); vec3 glow=texture2D(tB,uv).rgb*.5; c+=glow; c*=expo;
  // the machine's outline
  float nd=0.,id=0.; vec4 A=texture2D(tG,uv+vec2(e.x*px,0.)),B=texture2D(tG,uv-vec2(e.x*px,0.)),C=texture2D(tG,uv+vec2(0.,e.y*px)),D=texture2D(tG,uv-vec2(0.,e.y*px)); vec3 n0=nrm(G.rg);
  if(!bg||A.b>0.||B.b>0.||C.b>0.||D.b>0.){ nd=max(max(1.-dot(n0,nrm(A.rg)),1.-dot(n0,nrm(B.rg))),max(1.-dot(n0,nrm(C.rg)),1.-dot(n0,nrm(D.rg)))); float dz=max(max(abs(A.b-z),abs(B.b-z)),max(abs(C.b-z),abs(D.b-z))); nd=max(smoothstep(.12,.5,nd),smoothstep(.012,.05,dz/max(z,1.))); }
  // Only pixels belonging to selected buildings change colour. The blast circle is drawn by drawBlast.
  vec2 fc=gl_FragCoord.xy;
  vec3 W=bg?vec3(0.):cp+mat3(cw)*vp(uv,z);
  float lum=dot(c,vec3(.3,.55,.15)), fy=max(fwidth(W.y),.02);
  vec3 coral=mix(mix(vec3(1.,.07,.045),vec3(1.,.52,.2),ex),vec3(.75,1.5,.8),nv);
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
    vec3 glass=mix(out3*mix(vec3(1.05,.10,.075),vec3(1.05,.55,.3),ex),out3,nv); // red light on the house itself: white walls turn red, not pink
    vec3 tint=glass+coral*(.13+.12*nd);
    tint+=mix(vec3(1.,.20,.14),vec3(.20,.68,.82),ex)*(.38*floorLine*step(.1,box.z)*step(.025,fy)+footprint*(.48*slabs+.55*post));
    if(sec.w>.5&&abs(G.a-sec.x)<.5){
      float d=min(abs(W.y-sec.y),abs(W.y-sec.z));
      if(W.y>=sec.y&&W.y<=sec.z) tint+=coral*.14;
      tint=mix(tint,vec3(.8,1.12,1.25),(1.-smoothstep(fy*.6,fy*1.6,d))*step(fy,1.)*.8);
    }
    out3=mix(out3,tint*raster+coral*1.15*edge,cyb);
  }
  // everything outside the area you play is quieter, and fades into the dark
  if(!bg){ float d=length(max(abs(W.xz-ar.xy)-ar.zw,0.)), k=smoothstep(2.,19.,d), l=dot(out3,vec3(.3,.55,.15)); out3=mix(out3,mix(out3,vec3(l),.82)*.53,k); out3=mix(out3,vec3(.010,.012,.015),smoothstep(70.,230.,d)*.97); }
  // the fog of war hangs in front of what stands in it: the last stretch of the way to each point is measured, not the point itself.
  // So it is soft against walls and houses, and never lies between you and the area.
  if(fr.w>0.&&!bg&&W.y<10.){ vec3 R=W-cp; float len=length(R), L=min(len-1.,24.); R/=len; if(R.y<0.) L=min(L,(10.-W.y)/-R.y);
    vec2 s=vec2(0.); float j=ign(fc)*.12; for(int i=0;i<4;i++){ float t=(float(i)+.25+j)*.25; vec2 b=bank(W-R*L*t*t); s+=vec2(b.x*(.25+1.5*t),b.x*b.y); }
    if(s.x>.001){ float n=s.y/max(s.x,.001), far=length(max(abs(W.xz-ar.xy)-ar.zw,0.)); vec3 mist=mix(vec3(.030,.038,.052),vec3(.115,.135,.160),daylight)*(.55+1.1*n)*(1.-.7*smoothstep(70.,200.,far));
      out3=mix(out3,mist,1.-exp(-s.x*.25*L*.44)); } }
  out3=aces(out3); out3=pow(out3,vec3(1./2.2));
  { vec3 dir=normalize(mat3(cw)*vp(uv,1.)), sky=heaven(dir.y,uv.y);
    if(!bg){ float d=length(max(abs(W.xz-ar.xy)-ar.zw,0.)); out3=mix(out3,sky,smoothstep(30.,170.,d)*(1.-smoothstep(.015,.16,-dir.y))); }
    out3=mix(sky+glow*.5,out3,bg?cov:max(cov,.0)); }
  vec2 vg=uv-.5; out3*=1.-dot(vg,vg)*.55; out3+=(fract(sin(dot(fc+time*60.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
  if(nv>0.) out3=mix(out3,tube(out3,fc)*(1.-dot(vg,vg)*.9),nv);
  if(rage.x>.01){ float beat=pow(.5+.5*sin(rage.z*(3.+3.5*rage.x)),3.)*rage.y, k=rage.x*smoothstep(.16,.74,length(vg*vec2(1.,.92)))*(.62+.38*beat); out3=mix(out3,vec3(dot(out3,vec3(.3,.5,.2))*.9+.13,.012,.008),clamp(k*1.15,0.,.9)); }
  if(gli.x>.01){ float l=dot(out3,vec3(.3,.55,.15)); out3=mix(out3,vec3(l*.86,l*1.02,l*1.1)+.012,.5*gli.x); out3*=1.-gli.x*.2*step(.5,fract(fc.y/(3.*max(1.,px)))); if(gs!=0.) out3=out3*1.12+.02; out3+=(gh(floor(fc/2.)+floor(gli.y*12.*gli.z))-.5)*.09*gli.x; }
gl_FragColor=vec4(out3,1.); }`});
const fsq=new T3.Mesh(new T3.PlaneGeometry(2,2),COMP), fsS=new T3.Scene(), fsC=new T3.OrthographicCamera(-1,1,1,-1,0,1); fsq.frustumCulled=false; fsS.add(fsq);
// edges between near and far things, softened on the finished picture (after FXAA by Timothy Lottes)
const ldrRT=new T3.WebGLRenderTarget(4,4,{depthBuffer:false}), FXAA=new T3.ShaderMaterial({uniforms:{t:{value:ldrRT.texture},e:{value:new T3.Vector2()}},depthTest:false,depthWrite:false,vertexShader:FS,fragmentShader:`uniform sampler2D t; uniform vec2 e; varying vec2 vUv; float l(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
void main(){ vec3 m=texture2D(t,vUv).rgb; float M=l(m), a=l(texture2D(t,vUv+vec2(-1.,-1.)*e).rgb), b=l(texture2D(t,vUv+vec2(1.,-1.)*e).rgb), c=l(texture2D(t,vUv+vec2(-1.,1.)*e).rgb), d=l(texture2D(t,vUv+e).rgb), lo=min(M,min(min(a,b),min(c,d))), hi=max(M,max(max(a,b),max(c,d)));
  if(hi-lo<max(.045,hi*.11)){ gl_FragColor=vec4(m,1.); return; } vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); r=clamp(r/(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03125,.0078)),-8.,8.)*e;
  vec3 A=.5*(texture2D(t,vUv-r/6.).rgb+texture2D(t,vUv+r/6.).rgb), B=A*.5+.25*(texture2D(t,vUv-r*.5).rgb+texture2D(t,vUv+r*.5).rgb); float q=l(B); gl_FragColor=vec4(q<lo||q>hi?A:B,1.); }`});
let quality=1;
function resize(){ W=innerWidth; H=innerHeight; const d=Math.min(devicePixelRatio||1,2); DPR=d; let r=d*quality; if(W*H*r*r>5.2e6) r=Math.sqrt(5.2e6/(W*H)); R3.setPixelRatio(r); R3.setSize(W,H,false); const w=Math.max(2,Math.floor(W*r)),h=Math.max(2,Math.floor(H*r)); geoRT.setSize(w,h); colRT.setSize(w,h); ldrRT.setSize(w,h); FXAA.uniforms.e.value.set(1/w,1/h); blA.setSize(w>>2,h>>2); blB.setSize(w>>2,h>>2); U.res.value.set(w,h); PM.uniforms.res.value.set(w,h); U.px.value=Math.max(1,r); U.k=r; cam.aspect=W/H; cam.updateProjectionMatrix(); ov.width=W*d; ov.height=H*d; }
function render(){ syncParts(); syncLumps(); const y=cam.fov*Math.PI/360; U.tanF.value.set(Math.tan(y)*cam.aspect,Math.tan(y)); U.cw.value.copy(cam.matrixWorld); U.cp.value.copy(cam.position); U.time.value=T%1000; U.expo.value=expo; U.daylight.value=dayLight; { const q=trip?1-camX/trip.x:1; U.ar.value.set(camX,0,lerp(trip?trip.s*.56:HX,HX,q),lerp(trip?trip.s*.44:HZ,HZ,q)); } fogSet(); if(seaT) seaT.offset.set(T*.004,T*.006); for(let i=0;i<4;i++){ const w=waves[waves.length-1-i]; if(w){ const k=(T-w.t)/.6; U.wv.value[i].set(w.x,w.z,k*w.r*1.6,1-k); } else U.wv.value[i].w=0; }
  PM.uniforms.sunC.value.copy(sun.color).multiplyScalar(sun.intensity*.33); PM.uniforms.skyC.value.copy(sky.color).multiplyScalar(sky.intensity*.5); PM.uniforms.tG.value=null;
  cam.layers.set(0); scene.overrideMaterial=GEO; const au=R3.shadowMap.autoUpdate; R3.shadowMap.autoUpdate=false; R3.setRenderTarget(geoRT); R3.clear(); R3.render(scene,cam); scene.overrideMaterial=null; R3.shadowMap.autoUpdate=au;
  PM.uniforms.tG.value=geoRT.texture; cam.layers.enable(1); R3.setRenderTarget(colRT); R3.clear(); R3.render(scene,cam);
  fsq.material=BLUR; const bw=blA.width,bh=blA.height; BLUR.uniforms.t.value=colRT.texture; BLUR.uniforms.thr.value=1.7; BLUR.uniforms.d.value.set(1/colRT.width,1/colRT.height); R3.setRenderTarget(blA); R3.render(fsS,fsC); BLUR.uniforms.t.value=blA.texture; BLUR.uniforms.thr.value=0; BLUR.uniforms.d.value.set(1.15/bw,0); R3.setRenderTarget(blB); R3.render(fsS,fsC); BLUR.uniforms.t.value=blB.texture; BLUR.uniforms.d.value.set(0,1.15/bh); R3.setRenderTarget(blA); R3.render(fsS,fsC);
  fsq.material=COMP; R3.setRenderTarget(ldrRT); R3.render(fsS,fsC); fsq.material=FXAA; R3.setRenderTarget(null); R3.render(fsS,fsC); }

// ---------- camera ----------
let panX=0,panZ=0,panXt=0,panZt=0; // how far the player has moved the map
let camA=.5,camAt=.5,camP=.68,camPt=.68,camZ=1,camZt=1,drift=0;
function updateCam(dt){ travel(dt); const k=1-Math.exp(-7*dt); camA+=(camAt-camA)*k; camP+=(camPt-camP)*k; camZ+=(camZt-camZ)*k; if(trip) panXt=panZt=0; panX+=(panXt-panX)*k; panZ+=(panZt-panZ)*k; const fit=Math.max(1,1.25/cam.aspect,W>760?1.62/cam.aspect:0), r=camS*2.12*fit*(phone_?W>H?1.5:1.12:1)/camZ, a=camA+drift, off=W<761?0:0; shake*=Math.exp(-5.5*dt); const s=shake*.55, sx=s*(Math.sin(T*43)+.6*Math.sin(T*71+1.3))*.5, sy=s*(Math.sin(T*49+2)+.6*Math.sin(T*83))*.5;
  
  const px=camX+panX, ph=phoneShift(r,a); cam.position.set(px+Math.sin(a)*Math.cos(camP)*r+sx,Math.sin(camP)*r+sy,Math.cos(a)*Math.cos(camP)*r+off+panZ); cam.lookAt(px+sx*.5,(-3+10*(1-ss(.15,.48,camP)))/camZ+sy*.5,panZ); cam.position.x+=ph[0]; cam.position.z+=ph[1]; cam.updateMatrixWorld(); }
// The player takes hold of the ground and pulls: dx and dy in pixels. The middle of the picture never leaves the area.
function panBy(dx,dy){ const r=Math.hypot(cam.position.x-camX-panX,cam.position.y,cam.position.z-panZ), k=2*r*Math.tan(cam.fov*Math.PI/360)/H, a=camA+drift, s=Math.sin(a), c=Math.cos(a), X=dx*k, Y=dy*k/Math.max(.4,Math.sin(camP));
  panXt=clamp(panXt-c*X-s*Y,-HX,HX); panZt=clamp(panZt+s*X-c*Y,-HZ,HZ); }
const tiltTo=p=>camPt=clamp(p,.15,1.25);
const _pv=V(); function proj(x,y,z){ _pv.set(x,y,z).project(cam); return [(_pv.x*.5+.5)*W,(-_pv.y*.5+.5)*H,_pv.z<1]; }

// ---------- aiming ----------
let mx=-999,my=-999,aim=null,pendingLock=null,mark=null,fired=0,down=null; const ray=new T3.Ray(), _nd=new T3.Vector3();
// Everything that comes from the air can hit an ambulance, and locks on to it like a missile. A robot and a demolition team need a building
const airborne=w=>!['demo','robot'].includes(w.id), AMB_NEAR=34;
function castAt(x,y){ _nd.set(x/W*2-1,-(y/H)*2+1,.5).unproject(cam).sub(cam.position).normalize(); ray.set(cam.position,_nd); let best=1e9,b0=null,pt=null; for(const b of builds){ if(b.state!=='up') continue; const h=ray.intersectBox(b.box,_v); if(h){ const d=h.distanceTo(cam.position); if(d<best){ best=d; b0=b; pt=h.clone(); } } }
  if(amb&&Math.abs(amb.x)<=HX){
    ambBox.min.set(amb.x-2.8,0,amb.z-1.2);
    ambBox.max.set(amb.x+2.8,2.35,amb.z+1.2);
    const hit=ray.intersectBox(ambBox,_v);
    if(hit&&hit.distanceTo(cam.position)<best) return {pt:V(amb.x,1,amb.z),b:null,ambulance:amb};
  }
  let p0=null, at=null; for(const p of things){ if(p.st!=='up') continue; const h=ray.intersectBox(p.box,_v), q=h&&h.distanceTo(cam.position); if(h&&q<best){ best=q; p0=p; at=h.clone(); } } if(p0) return {pt:V(p0.x,.5,p0.z),at,b:null,thing:p0};
  if(amb&&airborne(WEAP[wi])&&Math.abs(amb.x)<=HX&&best>cam.position.distanceTo(_v.set(amb.x,1,amb.z))){ const q=proj(amb.x,1,amb.z); if(q[2]&&Math.hypot(q[0]-x,q[1]-y)<(b0?AMB_NEAR*.7:AMB_NEAR)) return {pt:V(amb.x,1,amb.z),b:null,ambulance:amb}; } // close enough: it moves, and it is small
  if(!pt&&_nd.y<-.02){ const t=-cam.position.y/_nd.y; pt=cam.position.clone().addScaledVector(_nd,t); const r=builds.find(b=>b.state!=='up'&&T-b.t>4&&!b.stirred&&blastDistance(b,pt.x,pt.z)<.3); if(r) return {pt,b:null,thing:ruinOf(r)}; } return pt?{pt,b:b0}:null; }
// The forecast and the animation share each impact centre, including the edges of the map.
let plan=null;
// What a bomb on the ambulance does to the houses around it. It drives, so this is about the place where the bomb meets it. A missile hits nothing else
const ambPlan=()=>{ const w=WEAP[wi]; if(w.id==='missile'||!airborne(w)) return null; const q=ambAt(CHASE[w.id]||0); return planAt({pt:V(q.x,1,q.z),b:null}); };
function planAt(a,eye=false){
  const w=WEAP[wi], target=a.b, more=eye?eyeMore(w,partOf(a.b,a.pt.y)):0;
  if(!target&&['demo','robot','missile'].includes(w.id)) return null;
  const push=target&&canPush(w,target,a.pt.y)?awayFrom(target,a.pt.x,a.pt.z):null;
  const pt=push?pushPoint(target,push,a.pt):impactPoint(w,a.pt,target), pk=partOf(target,a.pt.y);
  const drops=w.len?stripDrops(w,pt,stripDir()).filter(o=>!refuse(o.x,o.z)):[pt];
  const set=[]; let heatN=0,hot=0,dominoN=0,extra=0,n=0,kids=0,down=0,tons=0,sup=0,falls=[];
  // heatN: people whose death is an outrage. hot: what the building with the camera adds to that
  const M=b=>liveMul(b)/liveMul()-1, hotter=(n,b)=>{ heatN+=n; hot+=n*M(b); };
  for(const b of builds){
    if(b.state!=='up'||(w.id==='demo'||w.id==='missile')&&b!==target) continue;
    let dm=0;
    for(const o of drops){
      const d=blastDistance(b,o.x,o.z);
      if(d<w.r*.62) dm+=Math.max(1,(d<.6?w.dmg:w.dmg-1)+(b===target?partDmg(pk)+more:0));
    }
    if(!dm) continue; if(alight(b)) dm=Math.max(dm,b.hp);
    set.push(b); b._dm=dm; b._need=Math.ceil(b.hp/dm);
    const L=b.res.filter(p=>p.alive).length; n+=L; kids+=b.res.filter(p=>p.alive&&p.child).length;
    const fall=dm>=b.hp;
    if(fall){
      down++; tons+=tonsOf(b); sup+=CONF.support[b.tent?'row_of_tents_down':'building_down'];
      if(b===target&&push) falls=fallsOn(b,push);
      if(b.sym) extra+=SYM[b.sym].heat*(1+M(b));
    }
    hotter(fall?L*.93:L*(w.burn?.6:.35),b);
  }
  if(!set.length) return null;
  if(w.burn) for(const b of builds) if(b.state==='up'&&!(set.includes(b)&&b._dm>=b.hp)&&burnsAt(w,b,pt)) hotter(b.res.filter(p=>p.alive).length*burnsDown(w)*(set.includes(b)?.4:1),b); // the burning afterwards
  const one=set.includes(target)?target:set[0];
  const amb_=ambulanceFate(target,set,drops,w,b=>b===target?push:null);
  for(const o of falls) if(!set.includes(o)){ const L=o.res.filter(p=>p.alive).length*.93, k=CONF.outrage.building_knocked_down_by_another; hotter(L*k,o); dominoN+=L*(1-k); } // everybody counts as dead, only part of it as outrage
  const under=new Set(target&&push&&target._dm>=target.hp&&set.includes(target)?[target,...falls].flatMap(b=>underIt(b,push)):[]), hitT=new Set(drops.flatMap(o=>trucksAt(o.x,o.z,w.r)));
  const hitC=c=>inBlast(c,pt.x,pt.z,w), inQ=c=>hitC(c)||under.has(c), out=crowd.filter(hitC).length, fellOn=crowd.filter(c=>under.has(c)&&!hitC(c)).length, inQueue=crowd.filter(c=>c.kind==='aid'&&inQ(c)).length; { const k=CONF.outrage.building_knocked_down_by_another; heatN+=out+hitT.size*2+fellOn*k; dominoN+=fellOn*(1-k); } if(hitT.size&&!feedOff) extra+=FEED.outrage; const naza=Math.round(heatN+dominoN); if(w.id==='carpet'&&heatN){ hot*=reported(heatN)/heatN; heatN=reported(heatN); } heatN+=hot; return {naza,set,drops,n,kids,down,one,w,out,inQueue,trucks:hitT.size,donkeys:donkeysHit(drops,w,target&&push&&target._dm>=target.hp&&set.includes(target)?[target,...falls]:[],push),get donkey(){ return this.donkeys.length>0; },tons,pk,ambulance:amb_,unseen:unseen(w),sup:unseen(w)?0:(sup+(w.clean?0:naza*CONF.support.per_person_killed))*pollMul(),falls,push,wed:crowd.some(c=>c.kind==='wed'&&inBlast(c,a.pt.x,a.pt.z,w)),heat:unseen(w)?0:((heatN*HEAT*(T<dampT?.5:1)+extra)*liveMul()+LAUNCH*liveMul(target))*fatigue()*(w.clean?CLEAN:1),fire:pk===1?catches(one):null}; }

// ---------- BeeBee the donkey. The code calls him eric, that was his first name ----------
const eric={x:0,z:0,v:1,sent:false,flown:0,med:0,home:false,t:0,sc:-99,ht:-99,hit:null,who:null,m:null}, pal={x:0,z:0,v:1,side:1,fly:0,come:0,m:null}, donkeys=[eric,pal], leaving_={x:0,y:0,z:0,up:0,m:null}; const mkEric=(o={})=>body(B=>{ const c=o.coat||[.47,.42,.38],d=[.3,.26,.24],w=[.82,.79,.74]; B.box(2,0,1.35,0,.75,.8,1.75,c); B.box(2,0,1.8,1.05,.36,.85,.5,c,0,0,0); B.box(2,0,2.3,1.45,.36,.4,.85,c); B.box(2,0,2.2,1.86,.3,.3,.2,w); for(const a of [-1,1]){ B.box(2,a*.16,2.75,1.15,.11,.62,.16,d); for(const b of [-.65,.6]){ B.box(2,a*.24,.5,b,.2,1,.22,c); B.box(2,a*.24,.08,b,.22,.16,.26,d); } } B.box(2,0,1.4,-.98,.09,.8,.1,d); B.box(2,0,1.79,-.05,.8,.1,.9,o.saddle||[.6,.13,.1]); if(!o.coat) B.box(2,0,1.72,1.05,.5,.2,.64,[1.5,1.05,.16]); }); // the golden collar is BeeBee's
// would this shot cost a life? drops: where it hits, falls: the row that goes over, k: which way
const donkeysHit=(drops,w,falls,k)=>donkeys.filter(e=>drops.some(p=>Math.hypot(e.x-p.x,e.z-p.z)<ERICR(w.r))||!!k&&falls.some(b=>crushes(b,k,e)));
const donkeyHit=(...a)=>donkeysHit(...a).length>0, tooClose=()=>{ const L=(plan?plan.donkeys:aim?donkeysHit([aim.pt],WEAP[wi],[],null):[]).map(e=>e===pal?friend().name:donkeyName()); return `${L.join(' and ')} ${L.length>1?'are':'is'} too close. That costs a life`; };
const donkeyRisk=()=>!!aim&&(plan?plan.donkey:donkeyHit([aim.pt],WEAP[wi],[],null));
const donkeyName=()=>'BeeBee';
// Clearly apart, so one plane or one strike does not seem to take both. Further apart is harder: 10 cost a careful player 5 wins in 60. How far changes a little all the time. BeeBee turns back early enough for the friend beside him to stay in the area, too
// Leave space for a body and the edge of a concrete block. If the remaining
// strip is too narrow, the pair continue towards the next area.
const beeEdge=()=>Math.max(-HX+3,lineX+3);
const beeSpace=()=>BEE.side_by_side+BEE.gap_changes_by;
const beeGap=()=>Math.min(beeSpace(),BEE.side_by_side+BEE.gap_changes_by*Math.sin(eric.t*.31));
function beeRoom(){
  const gap=beeSpace(), lo=pal.side<0?beeEdge()+gap:Math.max(6-HX,beeEdge());
  // Continue along the road out of the area when the blocks squeeze the path.
  return [lo,Math.max(lo+16,pal.side>0?HX-3-gap:HX-6)];
}
function keepAhead(){
  const edge=beeEdge();
  for(const e of donkeys){
    if(e===pal&&pal.come) continue;
    const minX=edge+(!pal.come&&(e===pal)===(pal.side>0)?3:0);
    if(e.x<minX){ e.x=minX; e.v=1; showBee(e,0); }
  }
}
function ericReset(){ eric.x=rr(-HX*.5,HX*.5); eric.z=pal.z=HZ-2.4; eric.hit=null; pal.side=-sideOut(); { const [a,b]=beeRoom(); eric.x=clamp(eric.x,a,b); } pal.x=eric.x+pal.side*BEE.side_by_side; pal.v=eric.v; leaving_.up=0; if(pal.fly) friendN++; pal.come=pal.fly||T<pal.come?T+BEE.next_friend_after:0; pal.fly=0; if(pal.come){ pal.side=1; pal.x=HX+16; } for(const e of donkeys) e.th=e.go=undefined; if(sim) return; if(leaving_.m){ leaving_.m.visible=false; leaving_.m=null; } if(!eric.m) eric.m=take('eric',mkEric); eric.m.visible=true; dressPal(); }
// They turn around slowly, past the houses, and only when they really want to go the other way. th: 0 looks to the right, PI to the left
const turnBee=(e,dt)=>{ const to=e.v>0?0:Math.PI, scared=T-eric.sc<3; if(e.th===undefined){ e.th=e.go=to; return; } if(e.go!==to){ e.wait=(e.wait||0)+dt; if(e.wait>.8||scared){ e.go=to; e.wait=0; } } else e.wait=0; const d=e.go-e.th, k=(scared?5:1.5)*dt; e.th+=clamp(d,-k,k); };
const showBee=(e,run,dt=0)=>{ if(!e.m) return; turnBee(e,dt); e.m.visible=!(e===pal&&T<pal.come); e.m.position.set(e.x,Math.abs(Math.sin(eric.t*(run>2.5?13:6)+(e===pal)))*.09*(run>0),e.z); e.m.rotation.set(0,e.th+Math.PI/2,0); };
// Two donkeys, side by side: BeeBee and a friend. When the friend flies, BeeBee stays, and another friend trots in from outside. So there is never a moment without a donkey.
function updateEric(dt){ const e=eric;
  if(e.hit!==null&&T>=e.hit){ keepAhead(); ericDown(); return; }
  { const l=leaving_; if(l.up){ if(T>=l.up) l.y+=dt*(4+l.y*.55); if(l.m){ l.m.visible=l.y<=95; l.m.position.set(l.x,l.y,l.z); } if(l.y>95) l.up=0; } }
  e.t+=dt;
  const [lo,hi]=beeRoom();
  // When the D9s catch up, move onto the verge between the blocks and the road.
  const pressed=lineX>-HX&&e.x-lo<BEE.runs_within;
  const verge=HZ+(pressed?1.5:-2.4);
  e.z+=clamp(verge-e.z,-dt*2,dt*2);
  if(pressed&&e.v<0) e.v=1;
  const run=e.hit!==null?0:T-e.sc<3||pressed&&lineJob?7:e.x<lo||e.x>hi?2.2:.9*(Math.sin(e.t*.4)>-.2); e.x+=e.v*run*dt; if(e.x>=hi) e.v=-1; else if(e.x<=lo) e.v=1;
  e.x=Math.max(e.x,lo); showBee(e,run,dt);
  if(pal.fly&&T>=pal.fly) airlift(true);
  if(pal.come){ if(T<pal.come){ showBee(pal,0); return; } pal.come=0; if(!sim&&state==='play') say(...BEE_SAYS[friendN>1?'next_friend':'first_friend'].map(s=>s.replace(/\{new\}/g,friend().name)),7); }
  const far=e.x+pal.side*beeGap()-pal.x, d=Math.abs(far), trot=e.hit!==null?0:d>.4?Math.min(8,run+1+d*1.5):run; pal.v=d>.4?Math.sign(far):e.v; pal.x+=d>.4?Math.sign(far)*Math.min(d,trot*dt):e.v*run*dt; pal.x=Math.max(beeEdge(),pal.x);
  if(pal.side<0) pal.x=Math.max(beeEdge(),Math.min(pal.x,e.x-3));
  else pal.x=Math.max(pal.x,e.x+3);
  pal.z=e.z; showBee(pal,trot,dt); }
// the plane: ordered (once in each area) or because he was hit
function flyOut(){ eric.sent=true; airlift(); }
// hurt: he was counted when it happened, and the plane comes a little later. The next friend takes his time
function airlift(hurt){ if(!hurt){ if(pal.fly) eric.med--; eric.flown++; if(ericF) ericF+=BEE.followers_per_friend; } const x=pal.x, z=pal.z, m=pal.m; flownLast=friend().name; friendN++; pal.side=1; pal.x=HX+16; pal.fly=0; pal.come=T+BEE.next_friend_after; pal.th=undefined; if(sim) return; if(hurt&&state==='play') say(`A plane has come for ${flownLast}.`,'It is the only ambulance that nobody shoots at.',6); pal.m=null; dressPal(); if(leaving_.m) leaving_.m.visible=false; Object.assign(leaving_,{x,z,y:0,up:T+1.4,m}); fly('bomber',V(x,0,z),V(1,0,0),70,26,20,1); }

// ---------- sound (off until asked for) ----------
let AC=null,snd=false,nbuf=null;
const sfx=(()=>{ const N=(d,f0,f1,v,type='lowpass',q=.7)=>{ if(!snd||sim||!AC) return; const s=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain(),t=AC.currentTime; s.buffer=nbuf; s.loop=true; f.type=type; f.Q.value=q; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+d); a.gain.setValueAtTime(v,t); a.gain.exponentialRampToValueAtTime(.0008,t+d); s.connect(f).connect(a).connect(AC.destination); s.start(t,rnd()*2); s.stop(t+d); }, O=(f0,f1,d,v,ty='sine')=>{ if(!snd||sim||!AC) return; const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime; o.type=ty; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+d); a.gain.setValueAtTime(v,t); a.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(a).connect(AC.destination); o.start(t); o.stop(t+d); };
  return {boom:k=>{ N(1.6+k*.5,900*k+300,50,.5*Math.min(1.5,k)); O(90,28,.9,.4*Math.min(1.4,k)); },fall:()=>N(3,1400,120,.22),whoosh:d=>N(d,400,2600,.09,'bandpass',1.2),whistle:d=>O(1500,420,d,.035),jet:()=>N(3.2,1800,260,.13,'bandpass',.6),no:()=>O(150,110,.08,.05,'square'),win:()=>{ [523,659,784,1047].forEach((f,i)=>setTimeout(()=>O(f,f*.995,i===3?.7:.2,.09,'triangle'),i*110)); },ok:()=>O(640,820,.12,.04),eye:()=>{ O(1180,1760,.22,.07,'triangle'); O(90,40,.3,.2); },step:n=>{ const f=330*2**(n*2/12); O(f,f*1.01,.22,.08,'triangle'); setTimeout(()=>O(f*1.5,f*1.5,.3,.06,'triangle'),80); },pop:()=>{ N(.28,2200,160,.2); O(170,48,.14,.16); }}; })();
function toggleSound(){ snd=!snd; if(snd&&!AC){ AC=new (window.AudioContext||window.webkitAudioContext)(); nbuf=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate); const d=nbuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=rnd()*2-1; } if(AC) AC.resume(); uiTools(); }

// ---------- the arsenal: five drawers, closed until you open one ----------
const usd=m=>m<=0?'$0':m<.995?`$${Math.round(m*100)*10}K`:`$${(Math.round(m*10)/10).toFixed(1).replace(/\.0$/,'')}M`;
// Keep cash below a purchase threshold until the player can actually afford it.
const cashOnHand=m=>m<=0?'$0':m<1?`$${Math.floor(m*1000+1e-8)}K`:`$${Math.floor(m*100+1e-8)/100}M`;
const demoN=()=>Object.values(DEMO).reduce((a,b)=>a+b,0), demoVal=()=>{ const n=demoN(); return n?Math.min(1.3,Math.round((n*.04+Object.keys(DEMO).length*.2)*10)/10):0; };
const youngest=()=>ledger.reduce((a,l)=>!a||l.age<a.age?l:a,null), nPress=()=>ledger.filter(l=>l.press).length, nMed=()=>ledger.filter(l=>l.medic).length;
/*CARDS*/
for(const C of [...CATS,{L:AUTO}]){ C.r=0; C.L.forEach(c=>{ c.z0=c.z; c.cat=Math.max(0,CATS.indexOf(C)); c.r=0; c.u=0; c.at=-1; c.run=null; c.cd=c.cd??40; c.once=C.key==='excuses'&&!c.always&&!c.auto; c.uses=c.uses||1; c.hit=0; c.c=c.c||0; c.k=c.k||0; }); }
// a card opens with its area or with its drawer, whichever comes later
const netCard=cardAt('turn-off-the-internet'); // not in a drawer: its button is on the television
const flyCard=cardAt('airlift-the-donkeys'); // not in a drawer either: the donkey has a button of his own, from area 1 on
{ const once=flyCard.need; flyCard.need=()=>once&&once()||(T<pal.come?'The next donkey is still on the way':''); }
const signalCard=cardAt('release-an-old-intercept'); // it is in The story, and beside the propaganda bar from area 1 on
function openAll(v){ everything=v; for(const C of CATS) for(const c of C.L) c.z=v?c.z0:Math.max(c.z0,c===flyCard||c===signalCard?0:CONF.opens_in_area[c===netCard?'journalists':C.key]-1); }
openAll(false);
// a card that nobody has to click
function byItself(id,bonus){
  const apply=()=>{ if(bonus) bonus(); applyAutomatic(id); };
  if(!pressDesk.defer(cardAt(id),apply)) apply();
}
function applyAutomatic(id){ const c=cardAt(id), o0=outrage; cool(worth(c)); c.u++; used.excuse.add(c.n); if(sim) return; playSet(0,c); said={s:$('cap').children[0].textContent,d:Math.round(outrage-o0),t:T}; }
let open_=-1, flashUI='', lastTruth='', capT=0, played=0, vetoes=LIVES, voteT=60, playT=0, VOTE=CONF.game.seconds_to_the_vote, preT=-99, lastTon=0, warnT=0; const WARN=CONF.game.warning_price;
let ericF=0, ericU=0, ericDoc=0, postN=0; const pull=()=>1+Math.min(1,ericF*.12), fol=()=>ericF?`${ericF.toFixed(1)} million`:'40,000';
// an excuse has one use in each area, some have two ("uses" in excuses.json)
const usesLeft=c=>c.at===zi?Math.max(0,c.uses-c.hit):c.uses, spent=c=>c.once&&!usesLeft(c);
let libN=0; const tired=c=>!!c.again&&T<(c.fresh||0); /* used again too soon: the cameras go dark, nothing else */ const kOf=c=>(c.kf?c.kf():c.k)+(mode.clock?0:(c.sec||0)*.2), gift=c=>typeof c.m==='function'?c.m():Math.max(.3,Math.round(c.m*mode.inc*(1-outrage/170)*10)/10), worth=c=>tired(c)?0:kOf(c)*(c.once?CONF.propaganda.excuse_said_once:1)*(c.cat===3?1.35:1)*(c.e?pull():1)*(c.once||c.always?1:Math.pow(c.wear||CONF.propaganda.same_again,c.u));
// Card effect and secondary consequences. The price and availability have their own row.
function potency(c){
  const o=[], S=mode.clock?c.sec||0:0;
  // the bonus for several excuses stands in the top bar of the drawer: the squares must not change while you look
  const away=Math.round(c.run?c.run.delta:(c.h||0)-worth(c)), home=c.run?.home??homeOf(c);
  if(c.eff) o.push('Backfires');
  if(c.m&&!c.d) o.push(outrage>25?'Pays less with high outrage':'Paying in full');
  if(c.v) o.push('+1 life');
  if(c.g) o.unshift(crateText(c.g));
  if(c.mv&&isOpen('shares')) o.unshift(moveText(c));
  if(c.fx==='doz') o.push('−1 building');
  if(c.d) o.push(c.d());
  if(c.e&&ericF) o.push(`BeeBee ×${pull().toFixed(1)}`);
  if(c.damp&&!tired(c)) o.push(`Half outrage for ${c.damp}s`);
  if(S) o.push(`vote +${S}s`);
  if(c.dark) o.push(`nobody can film for ${c.dark} seconds`);
  if(c.u>1&&c.wear!==1) o.push(`heard ${c.u} times`);
  return {away,home,gain:c.m?gift(c):0,det:o.join(' · ')};
}
// squares instead of numbers, one for each percent: filled is more, outlined is less. Nothing at all for zero
// always the same size. More than a dozen stand in rows, both blocks of a card in the same number of rows
const rowsOf=(a,h=0,room=999)=>{ for(let r=1;r<5;r++){ const A=Math.ceil(Math.abs(a)/r), B=Math.ceil(Math.abs(h)/r); if(Math.max(A,B)<=12&&8*(A+B)+(a&&h?7:0)<=room) return r; } return 5; };
const dots=(kind,n,rows=rowsOf(n))=>n?`<span class="pips ${kind}${n<0?' less':''}" style="grid-template-columns:repeat(${Math.ceil(Math.abs(n)/rows)},6px)" aria-hidden="true">${'<i></i>'.repeat(Math.abs(n))}</span>`:'';
// a row of squares for stock and running cards: a are filled, of n
const boxes=(a,n)=>`<span class="box" aria-hidden="true">${'<i class="on"></i>'.repeat(a)+'<i></i>'.repeat(Math.max(0,n-a))}</span>`;
function say(s,t,d=6){ lastTruth=t||''; if(sim) return; if(said){ saids.push(said); said=null; } const c=$('cap'); c.children[0].textContent=s; c.children[1].textContent=expose?t||'':''; c.style.opacity=1; capT=T+d; }
// several statements at once: the ones before stay above the newest, small, with what they did
let said=null, saids=[], saidK='';
function saidTick(){ saids=saids.filter(q=>T-q.t<7).slice(-3); const h=saids.map(q=>`<i>${esc(q.s)}${q.d?` <u>${q.d>0?'+':'−'}${Math.abs(q.d)}%</u>`:''}</i>`).join(''); if(h!==saidK) $('cap').children[2].innerHTML=saidK=h; }
// the shot that does not happen says why, in the middle of the screen
let brokeT=0;
// nothing left of this weapon: buy one here. It never offers another weapon, the author asked for that
function noStock(i){ if(sim) return; const w=WEAP[i], can_=money+1e-9>=w.cost;
  nope(can_?'None left':'Not enough money',`${w.name}: none left in stock.<br>One costs ${usd(w.cost)}. You have ${cashOnHand(money)}.`,`${can_?`<button data-b><kbd>E</kbd>Buy one: ${usd(w.cost)}</button>`:GET}`,()=>empty(i));
  const e=$('broke'), B=e.querySelector('[data-b]'); if(B) B.onclick=()=>buy(i); }
function buy(i){ const w=WEAP[i]; if(state!=='play'||!w||w.hide) return false; if(w.zone>lvl()){ nope('Locked',`${w.name}: reach area ${w.zone+1} to unlock it.`); return false; } if(!shelf(i)){ nope('No room',`${w.name}: ${w.max} is the most you can store.`); return false; } if(!order(i)){ noCash(w.name,w.cost); return false; } brokeT=0; sfx.ok(); return true; }
// every click that does nothing says why, in the same place
const GET='<button><kbd>D</kbd>Get money</button>'; let brokeIf=null;
function nope(h,p,more='',still=null){ sfx.no(); if(sim) return; const e=$('broke'), was=brokeT; e.innerHTML=`<b>${h}</b><span>${p}</span>${more}`; e.className='hud '+(h==='Not enough money'?'cash':''); const b=e.querySelector('button'); if(b) b.onclick=()=>{ brokeT=0; if(open_!==2) drawer(2); }; brokeIf=still; e.style.display='block'; brokeT=performance.now()+(more?4500:2600); if(was){ e.style.animation='none'; void e.offsetWidth; e.style.animation=''; } }
const noCash=(n,c)=>nope('Not enough money',`${esc(bare(n))} costs ${usd(c)}. You have ${cashOnHand(money)}.`,open_===2?'':GET,()=>money<c), noLoad=()=>{ const w=WEAP[wi]; nope('Reloading',`${w.name}: ready in ${Math.max(1,Math.ceil(loadIn(wi)))} s. The other weapons do not have to wait.`,'',()=>loadIn(wi)>0); };
// Ignore sub-frame rounding at the exact end of a reload.
const cardWait=(C,c)=>Math.max(0,Math.ceil(Math.max(c.r,c===netCard?0:C.r)-T-1e-8)); // the internet can be turned off at any time
// Support changes when the statement is issued. The original outrage
// effect is spread over game time.
const EXCUSE_TIME=CONF.game.card_seconds, running=[], slotsOf=ci=>ci===0?CONF.game.excuses_at_once:CONF.game.cards_at_once;
// Four excuses at once confuse people, five even more: then every running excuse takes away more outrage
const confusionOf=n=>n>=5?CONF.propaganda.confusion_from_five:n===4?CONF.propaganda.confusion_from_four:1, confusion=()=>confusionOf(activeCount(0)), moreText=k=>`+${Math.round((k-1)*100)}%`;
// how long a card is busy once it is played: until it can be played again, or, when it works only once in an area, until it has done its work
const busyFor=c=>Math.round(c.once?runTime(c):Math.max(timedExcuse(c)?runTime(c):0,c.cd*(bullOf(c)>0?bullSlow():1))), leftNow=(C,c)=>Math.max(c.run?c.run.left:0,c.once?0:Math.max(c.r,C.r)-T), leftOf=(C,c)=>Math.ceil(leftNow(C,c)-1e-8);
const timedExcuse=c=>c.cat===0&&c!==regrets;
const usesSlot=c=>c.cat<4&&c!==regrets&&c!==signalCard; // the old documents are there when the bar is high, and then every story is slow: with a slot they were blocked just when they were needed
const activeCount=i=>running.filter(q=>q.card.cat===i).length;
function stepExcuses(dt){
  const k=confusion();
  for(let i=running.length-1;i>=0;i--){
    const q=running[i], t=Math.min(dt,q.left);
    if(timedExcuse(q.card)&&outrage<mode.lim&&voteAfter===null)
      outrage=clamp(outrage+q.delta*(q.delta<0?k:1)*t/q.dur,0,100);
    q.left-=t;
    if(q.left<1e-8){ q.card.run=null; running.splice(i,1); }
  }
}
function cardStatus(C,c){
  if(c.z>lvl()) return 'locked';
  if(c.v&&vetoes>=LIVES) return 'full';
  if(c.run) return 'running';
  if(spent(c)) return 'used';
  if(cardWait(C,c)) return 'reload';
  if(usesSlot(c)&&activeCount(c.cat)>=slotsOf(c.cat)) return 'busy';
  if(c.need&&c.need()) return 'need';
  if(c.g&&c.cat===2&&!crateRoom(c.g)) return 'stocked';
  if(money+1e-10<c.c) return 'short';
  return c.m&&!gift(c)?'empty':'ready';
}
// a statement without its full stop, for "Blame Hamas: ready in 5 s"
const bare=n=>n.replace(/\.(”?)$/,'$1');
function cardNo(C,c){
  switch(spent(c)?'used':cardStatus(C,c)){
    case 'locked': return nope('Locked',`It opens in area ${c.z+1}.`);
    case 'used': return nope('Said already',`${esc(bare(c.n))}: used up until the next area.`);
    case 'full': return nope('Not needed',`You already have ${vetoes} lives.`);
    case 'need': return nope('Not possible yet',c.need()+'.');
    case 'stocked': return nope('No room','Your stock is full. Use some of it first.');
    case 'short': return noCash(c.n,c.c);
    case 'busy': return nope(`${C.n}: ${slotsOf(c.cat)} of ${slotsOf(c.cat)} are running`,slotText(c.cat));
    case 'running':
    case 'reload': return nope('Too soon',`${esc(bare(c.n))}: ready again in ${cardWait(C,c)} s.`);
    default: return nope('Nothing to collect yet',`${esc(bare(c.n))}: ${emptyWhy(c)}`);
  }
}
function hint(s){ if(!sim) say(s,'',5); }
function cool(k){ outrage=Math.max(0,outrage-k); }
const can=(C,c)=>cardStatus(C,c)==='ready';
// said once in a game for four, and once for five
let confusedAt=1; function confused(){ const k=confusion(); if(k<=confusedAt) return; confusedAt=k; const n=activeCount(0); if(!sim) later(1.6,()=>{ if(state==='play') say(`Confusion: every excuse works ${moreText(k).slice(1)} better. The bullshit grows ${n===4?'faster':'twice as fast'}.`,`${n===4?'Four':'Five'} explanations for one building. They cannot all be true.`,5); }); }
// when the first of the running cards of a drawer ends
const slotFree=ci=>{ const L=running.filter(q=>q.card.cat===ci).map(q=>q.left); return L.length?Math.max(1,Math.ceil(Math.min(...L)-1e-8)):0; };
const slotText=ci=>`The first one ends in ${slotFree(ci)} s.`;
// No card of this drawer can be played. Say exactly which of the reasons it is.
function nothingReady(ci){
  const C=CATS[ci], by=k=>C.L.filter(c=>cardStatus(C,c)===k), out=[];
  if(activeCount(ci)>=slotsOf(ci)) return nope(`${C.n}: ${slotsOf(ci)} of ${slotsOf(ci)} are running`,slotText(ci));
  const wait=by('reload').concat(by('running')).sort((a,b)=>cardWait(C,a)-cardWait(C,b))[0], short=by('short').sort((a,b)=>a.c-b.c)[0];
  if(wait) out.push(`Next: ${esc(bare(wait.n))} in ${Math.max(1,cardWait(C,wait))} s.`);
  if(short) out.push(`${esc(bare(short.n))} costs ${usd(short.c)}. You have ${cashOnHand(money)}.`);
  if(!out.length){ const c=by('empty')[0]||by('need')[0]; if(c) out.push(c.need&&c.need()?`${esc(bare(c.n))}: ${c.need()[0].toLowerCase()+c.need().slice(1)}.`:`${esc(bare(c.n))}: ${emptyWhy(c)}`); }
  return nope(wait?'Everything here was just used':short?'Not enough money':'Nothing to collect yet',out.join('<br>'),!wait&&short&&ci!==2?GET:'');
}
const emptyWhy=c=>c.w||'there is nothing to collect yet.';
function play(ci,i){ if(pressDesk.busy || state!=='play') return false; const C=CATS[ci], c=C.L[i]; if(!can(C,c)){ cardNo(C,c); return false; }
  if(pressDesk.defer(c,()=>{ if(state==='play' && can(C,c)) applyCard(ci,C,c); })) return false;
  return applyCard(ci,C,c);
}
function applyCard(ci,C,c){
  cardDone(c); const cut=worth(c), hm=homeOf(c), o0=outrage; money=Math.max(0,money-c.c); spentS+=c.c; if(c.m){ const a=gift(c); money+=a; if(!c.own) given+=a; } if(c.after) c.after(); movesOf(c).forEach((m,i)=>m&&pushPrice(i,m)); tipOff(c);
  if(usesSlot(c)){
    const slot={card:c,left:runTime(c),dur:runTime(c),delta:(c.h||0)-cut,home:hm};
    if(timedExcuse(c)) c.run=slot;
    running.push(slot);
  }
  if(!timedExcuse(c)){
    cool(cut); if(c.h) outrage=Math.min(99,outrage+c.h);
  }
  homeAdd(hm,true); if(c.damp&&!tired(c)) dampT=Math.max(T,dampT)+c.damp; if(c.sec&&mode.clock) voteT+=c.sec; if(c.v) vetoes++; if(c.dark){ netT=T+c.dark; coverage.left=0; } if(c.fx==='gate'){ feedOff=false; feedT=T; } if(c.fx==='tv') beeShow(); if(c.fx!=='tv'||filmed()) playSet(ci,c);
  if(c.fx==='fly') leaving=flyers(.35); if(c.fx==='qr'||c.fx==='zone') leaving=flyers(.25,1); const t=typeof c.t==='function'?c.t():c.t; if(c.fx==='air') airdrop(); if(c.fx==='mil') militia(); if(c.fx==='eric') flyOut(); if(c.fx==='doz') bulldoze(); if(c.g) deliver(c.g);
  c.u++; c.hit=c.at===zi?c.hit+1:1; c.at=zi; c.rt=c.once?runTime(c):c.cd*(bullOf(c)>0?bullSlow():1); c.r=T+c.rt; if(c.again&&!tired(c)) c.fresh=T+c.again; addBull(c); if(ci===0&&c.run) confused(); if(c!==netCard) C.r=T+(c.gap??C.gap??0); played++; say(typeof c.s==='function'?c.s():c.s,c.recycled?'':t);
  if(!sim&&c===regrets){
    const drop=+(o0-outrage).toFixed(1);
    $('cap').children[1].textContent=(drop?'Outrage −'+drop+'%':'Outrage already at 0%')+' · Support −'+(-hm)+'%';
  }
  if(!sim) said={s:$('cap').children[0].textContent,d:Math.round(outrage-o0),t:T}; sfx.ok(); if(open_===ci&&!sim) trayTick(); return true; }
function best(ci){ const C=CATS[ci]; let b=-1,v=-1; C.L.forEach((c,i)=>{ if(c===netCard||c===regrets||c===flyCard||!can(C,c)) return; const q=ci===2?(c.m?gift(c):0)+(c.g?.9:0)-(c.h||0)*.25:(c.v&&vetoes<LIVES?22:0)+(mode.clock&&voteT<30&&(c.v||c.sec)?20+(c.v||0)*40+(c.sec||0):0)+Math.min(worth(c),outrage+2)+(c.damp||0)*.35-(c.h||0)*1.5-c.c*3.6+homeOf(c)*(home<40?1.6:.15); if(q>v){ v=q; b=i; } }); return b; }
const drawerShut=C=>!everything&&zi+1<CONF.opens_in_area[C.key];
function drawer(ci){ if(state!=='play'||phone_) return; if(drawerShut(CATS[ci])){ nope('Not open yet',`${CATS[ci].n} opens in area ${CONF.opens_in_area[CATS[ci].key]}.`); return; } if(open_===ci){ const b=best(ci); if(b>=0) play(ci,b); else nothingReady(ci); return; } open_=ci; uiTray(); }
let hoverC=null, hoverW=-1; let overTray=false; $('tray').addEventListener('pointerenter',()=>{ overTray=true; }); $('tray').addEventListener('pointerleave',()=>{ overTray=false; });
function shut(){ hoverC=null; overTray=false; if(open_<0) return; open_=-1; uiTray(); }
function bulldoze(){ const L=builds.filter(b=>b.state==='up').sort((a,b)=>a.res.filter(p=>p.alive).length-b.res.filter(p=>p.alive).length); if(L[0]) collapse(L[0],L[0].x-L[0].w,L[0].z,0,'bunker'); }
const wheel=(B,x,y,z,r,w)=>{ B.cyl(2,x-w/2,y,z,r,r,w,[.03,.03,.03],14,3,true); B.cyl(2,x-w/2-.02,y,z,r*.5,r*.5,w+.04,[.5,.5,.48],10,3,true); }; // the axle runs from left to right
let truck=null; const mkTruck=()=>body(B=>{ const c=[.62,.58,.5]; B.box(2,0,.85,1.2,1.8,.9,2,c); B.box(2,0,1.55,.8,1.6,.7,1.2,[.06,.07,.09]); B.box(2,0,1.92,.8,1.6,.08,1.2,c); B.box(2,0,.75,-1.1,1.8,.5,2.6,c); for(const a of [-1,1]) for(const b of [-1.3,1.4]) wheel(B,a*.85,.38,b,.38,.26); for(const [x,z] of [[-.45,-.5],[.45,-.9],[-.3,-1.7]]){ B.box(2,x,1.55,z,.42,1.15,.3,[.16,.18,.14]); B.box(2,x,2.3,z,.26,.3,.26,[.1,.1,.1]); B.box(2,x+.25,1.7,z+.15,.06,.95,.06,[.02,.02,.02],.4); } });
function militia(){ for(const c of crates) if(c.m&&c.t>5) c.m.visible=false; if(sim) return; if(truck&&truck.m) truck.m.visible=false; truck=onRoad({m:take('truck',mkTruck),a:'Local partners',b:'Paid in rifles'}); }
// ---------- the road: a free strip in front of the houses, one lane for the food trucks and one further out for the heavy machines ----------
// It follows the edge of the land, so it also passes in front of the houses of the areas before and after. At both ends of the land there is a wall: there they turn round.
const LANE={food:4.5,heavy:11.2}, roadZ=(x,off)=>widthAt(x+ZX[zi])+off, sideIn=()=>zi===0?1:-1, sideOut=()=>zi===ZONES.length-1?-1:1;
const onRoad=t=>{ const s=sideIn(); return {...t,x:s*(HX+44),d:-s,z:roadZ(s*(HX+44),LANE.heavy),a_:-s*Math.PI/2}; };
// puts a vehicle on the road: at the height of the ground, its front where it drives
function drive(m,x,z,d,a){ const y0=bumpAt(x-d*2.4,z), y1=bumpAt(x+d*2.4,z); m.position.set(x,(y0+y1)/2,z); m.rotation.set(-Math.atan2(y1-y0,4.8),a,0,'YXZ'); }
const heading=(x,d,off)=>{ const q=roadZ(x+d,off)-roadZ(x-d,off); return Math.atan2(d*2,q); }, turnTo=(a,b,dt)=>{ const q=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; return a+clamp(q,-dt*2.2,dt*2.2); };
function moveTruck(t,dt){ const out=sideOut(); if(t.d!==out&&t.x*t.d>=0) t.d=out; const want=heading(t.x,t.d,LANE.heavy); t.a_=turnTo(t.a_,want,dt); const off=Math.abs(((t.a_-want+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI); if(off<.3) t.x+=t.d*dt*(Math.abs(t.x)<4?3:Math.abs(t.x)>HX?40:12); t.z=roadZ(t.x,LANE.heavy); return t.d===out&&t.x*out>HX+44; }
function updateTruck(dt){ if(!truck) return; const t=truck, x0=t.x, gone=moveTruck(t,dt); drive(t.m,t.x,t.z,t.d,t.a_); t.way=(t.way||0)+Math.abs(t.x-x0); rollTracks(t.m,t.way); if((t.puff-=dt)<0){ t.puff=.12; puffs(t.x+t.d*1.9,6.4,t.z+.5,rr(-.6,0)*t.d,rr(1.6,2.6),0,rr(.3,.5),1.4,rr(1,1.8),[.16,.15,.14],.5); puffs(t.x+t.d*6.5,.5,t.z+rr(-3,2.6),rr(.5,2)*t.d,rr(.4,1.2),rr(-.6,.6),rr(.5,.9),1.5,rr(1.2,2),[.62,.54,.43],.35); } if(gone){ t.m.visible=false; truck=null; } }
// ---------- the yellow line: what is behind it is yours to sell ----------
let lineX=-99, lineT=-99, lineN=0, scrap=0, sold=0, nSold=0;
const PRICE=CONF.money.scrap_per_tonne, held=()=>zi+clamp((lineX+HX)/(2*HX),0,1), scrapM=()=>Math.floor(saleTons()*PRICE*100)/100;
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
function lineReset(){ cashFlights.length=0; spread=null; lineX=lineT=-HX; lineJob=null; lineN=0; thirst=false;
  eric.sent=false; eric.ht=eric.sc=-99;
  cardAt('airlift-the-donkeys').r=0;
  ericReset(); beeReset(); aidReset(); wedReset(); liveReset(); quotaReset(); missionReset(); if(!sim) lineOn(); }
const tonsOf=b=>b.tent?1.5:b.fl*b.w*b.d*.02;
function claim(b){ b.claimed=1; const t=tonsOf(b); scrap+=t; if(!sim&&state==='play') floatT(`+${Math.round(t)||1} tonnes of scrap`,b.x,4,b.z); }
// it can only move over ground that is clear, so what stands furthest left is in the way
const frontier=()=>{ let f=null; for(const b of builds) if(b.state==='up'&&(!f||b.x-b.w/2<f.x-f.w/2)) f=b; return f; }, waiting=()=>builds.reduce((s,b)=>s+(b.state!=='up'&&!b.claimed?tonsOf(b):0),0);
function updateLine(dt){ const dn=builds.reduce((n,b)=>n+(b.state!=='up'),0); if(dn!==lineN)lineN=dn; if(state==='clear') lineT=HX; stepLine(dt); for(const b of builds) if(lineX>-HX&&!b.claimed&&b.state!=='up'&&b.x<lineX+1&&T-b.t>1.5) claim(b); if(!sim) lineFx(dt); }
function scrapTruck(){ if(sim) return; if(truck&&truck.m) truck.m.visible=false; truck=onRoad({puff:0,m:take('d9',mkD9),a:'D9 bulldozer',b:'Somebody\'s home'}); }
// the D9: curved blade with wings, two lift cylinders, high tracks like a triangle, armoured cab with bars, ripper behind. The front is +z.
// load: what it pushes. On the road it is somebody's home, at the yellow line a block.
const mkD9=(load=true)=>{ const m=body(B=>{ const Y=[1,.66,.05], D=[.74,.47,.04], K=[.05,.05,.05], S=[.36,.35,.33], G=[.17,.24,.28], disc=(x,y,z,r,w,c,n=16)=>B.cyl(2,x-w/2,y,z,r,r,w,c,n,3,true); // a wheel: its axle runs from left to right
  for(const a of [-1.35,1.35]){ const o=Math.sign(a); // the wheels inside the tracks: two idlers low, seven rollers between them, the drive wheel with its teeth high up
    for(const z of [2.1,-2.1]){ disc(a,.62,z,.43,.5,Y,20); disc(a,.62,z,.27,.56,D,16); disc(a,.62,z,.12,.64,K,10); }
    for(let i=0;i<7;i++){ disc(a,.33,-1.5+i*.5,.18,.5,S,14); disc(a,.33,-1.5+i*.5,.07,.58,K,8); }
    disc(a,1.95,-.95,.4,.34,S,22); for(let i=0;i<14;i++){ const u=i/14*6.283; B.box(2,a,1.95+.42*Math.sin(u),-.95+.42*Math.cos(u),.2,.1,.12,S,-u); } disc(a+o*.12,1.95,-.95,.29,.5,Y,18); disc(a+o*.2,1.95,-.95,.15,.5,D,14); for(let i=0;i<8;i++){ const u=i/8*6.283; B.box(2,a+o*.38,1.95+.22*Math.sin(u),-.95+.22*Math.cos(u),.04,.05,.05,K); }
    B.box(2,a,.68,0,.4,.36,3.4,D); B.box(2,a+o*.21,.68,0,.03,.2,3,Y); B.box(2,a,1.02,.6,.34,.34,1.5,D,-.12); B.box(2,a,1.35,-.95,.3,.9,.34,D); // the frame that carries them
    B.box(2,a*1.4,.72,1.95,.22,.36,3.9,Y); disc(a*1.4,.72,.15,.26,.3,D,14); // push arm and its joint
    B.box(2,a*.98,2.62,-.95,.86,.08,1.7,D); B.box(2,a*1.27,2.5,-.95,.06,.24,1.7,Y); // mudguard
  }
  B.box(2,0,1.72,1.1,1.5,1.3,2.6,Y); B.box(2,0,2.42,.95,1.34,.14,2.3,Y); B.box(2,0,2.36,2.2,1.34,.12,.5,D,.3); for(const a of [-.76,.76]) for(let i=0;i<6;i++) B.box(2,a,1.8,.2+i*.34,.03,.8,.16,K); // engine
  B.box(2,0,1.72,2.44,1.34,1.16,.1,D); for(let i=0;i<6;i++) B.box(2,0,1.28+i*.17,2.51,1.1,.07,.05,K); for(const a of [-.56,.56]) B.box(2,a,2.3,2.5,.26,.18,.12,[1.7,1.6,1.2]);
  B.cyl(2,.42,2.45,1.35,.1,.1,1.05,K,10); B.cyl(2,-.42,2.45,1.05,.16,.16,.65,K,10);
  B.box(2,0,1.5,-1,1.7,1.1,1.9,Y); B.box(2,0,2.05,-2.15,1.9,1.05,.6,Y); B.box(2,0,2.05,-2.47,1.5,.8,.04,D); // body and tank
  { const C=[.075,.08,.085], z=-.85; B.box(2,0,2.4,z,1.86,.7,1.8,C); B.box(2,0,3.92,z,2.06,.2,2,C); B.box(2,0,4.1,z-.35,1.1,.2,.8,[.13,.14,.14]); B.cyl(2,-.8,4,z-.8,.025,.02,1.5,K,5); // armoured cab: posts, thick glass, bars
    for(const a of [-.86,.86]) for(const b of [-.82,.82]) B.box(2,a,3.25,z+b,.16,1.3,.16,C); for(const a of [-.8,.8]){ B.box(2,a,3.25,z,.06,1.1,1.5,G); for(let i=0;i<5;i++) B.box(2,a*1.1,3.25,z-.56+i*.28,.05,1.1,.05,C); } for(const b of [-.76,.76]){ B.box(2,0,3.25,z+b,1.5,1.1,.06,G); for(let i=0;i<5;i++) B.box(2,-.56+i*.28,3.25,z+b*1.12,.05,1.1,.05,C); }
    for(const a of [-.7,-.3,.3,.7]) B.box(2,a,4.1,z+.98,.22,.17,.14,[1.7,1.6,1.2]); }
  for(const a of [-.46,.46]){ B.box(2,a,2.08,2.95,.2,.2,1.5,K,.62); B.box(2,a,1.74,3.5,.11,.11,1.1,[.8,.8,.79],.62); } // lift cylinders
  B.box(2,0,1.15,-2.75,1.5,.3,.7,Y); B.box(2,0,.85,-3.15,2.2,.34,.3,D); for(const a of [-.7,0,.7]){ B.box(2,a,.6,-3.35,.18,1,.3,S,.25); B.box(2,a,.16,-3.2,.14,.3,.34,K,.7); } // ripper
  if(load)
  for(let i=0;i<46;i++){ const x=rr(-2,2), h=(1-Math.abs(x)/2.8)*1.5; B.box(2,x,rr(.1,h),rr(4.7,6.3),rr(.1,.45),rr(.08,.35),rr(.6,1.9),pick([[.45,.43,.4],[.5,.28,.16],[.3,.36,.42],[.62,.6,.56]]),rr(-.7,.7),rr(0,3),rr(-.4,.4)); } // what it pushes: somebody's home
 }); m.blade=body(B=>{ const Y=[1,.66,.05], D=[.74,.47,.04], S=[.36,.35,.33]; // a part of its own: with a block it goes up
  { const N=7, at=u=>[.12+2.1*u,4.3-.42*Math.sin(Math.PI*(u*.86+.07))+.1*u]; for(let i=0;i<N;i++){ const [y0,z0]=at(i/N), [y1,z1]=at((i+1)/N), q=Math.atan2(z1-z0,y1-y0), l=Math.hypot(y1-y0,z1-z0)+.05; B.box(2,0,(y0+y1)/2,(z0+z1)/2,4.5,l,.14,i?Y:S,q); for(const a of [-2.42,2.42]) B.box(2,a,(y0+y1)/2,(z0+z1)/2+.3,.14,l,.85,i?Y:S,q,Math.sign(a)*.3); }
    for(const a of [-1.5,-.5,.5,1.5]) B.box(2,a,1.2,3.78,.12,1.7,.2,D); B.box(2,0,.72,3.78,4.2,.2,.22,D); B.box(2,0,1.75,3.78,4.2,.16,.2,D); B.box(2,0,.1,4.42,4.7,.14,.3,S); } // blade, its ribs behind, its steel edge
  if(!load) for(const a of [-1,1]){ B.box(2,a,.07,5.05,.34,.1,1.9,S); B.box(2,a,.7,4.5,.34,1.3,.12,S); } // the fork that goes under a yellow block
 }); m.add(m.blade); m.scale.setScalar(1.25); m.tracks=TRACK.map(q=>{ const t=body(B=>{ for(const a of [-1.35,1.35]) for(const [y,z,r] of q){ const c=Math.cos(r), i=Math.sin(r); B.box(2,a,y,z,.74,.09,.3,[.15,.145,.14],-r); B.box(2,a,y-c*.09,z+i*.09,.74,.13,.06,[.36,.35,.33],-r); B.box(2,a,y+c*.08,z-i*.08,.26,.1,.32,[.07,.07,.07],-r); } }); t.visible=false; m.add(t); return t; }); m.tracks[0].visible=true; return m; };
// The track runs around its three wheels, one steel shoe after the other. Four pictures of it, a quarter of a shoe apart: shown in turn they make it roll
const mkDozer=()=>{ const m=mkD9(false); m.scale.setScalar(1.05); return m; };
const SHOE=.36, TRACK=(()=>{ const P=[]; for(const [y,z,r] of [[.62,2.1,.52],[.62,-2.1,.52],[1.95,-.95,.54]]) for(let i=0;i<48;i++){ const u=i/48*6.283; P.push([z+r*Math.cos(u),y+r*Math.sin(u)]); }
  P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]); const side=L=>{ const o=[]; for(const p of L){ while(o.length>1){ const [a,b]=o.slice(-2); if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])<=0) o.pop(); else break; } o.push(p); } return o.slice(0,-1); }, H=[...side(P),...side([...P].reverse())], len=H.map((p,i)=>{ const q=H[(i+1)%H.length]; return Math.hypot(q[0]-p[0],q[1]-p[1]); }), all=len.reduce((a,b)=>a+b), n=Math.round(all/SHOE);
  return [0,.25,.5,.75].map(f=>Array.from({length:n},(_,k)=>{ let d=(k+f)*all/n, i=0; while(d>len[i]) d-=len[i++]; const p=H[i], q=H[(i+1)%H.length], u=d/len[i]; return [lerp(p[1],q[1],u),lerp(p[0],q[0],u),Math.atan2(q[1]-p[1],q[0]-p[0])]; })); })();
function rollTracks(m,way){ if(!m||!m.tracks) return; const k=((Math.floor(-way/(SHOE*1.25)*4)%4)+4)%4; m.tracks.forEach((t,i)=>{ t.visible=i===k; }); }
const AMBULANCE=hit=>`<svg class="${hit?'hit':''}" viewBox="0 0 28 18" aria-hidden="true"><path d="M1.5 2.5h15v11h-15zM16.5 6h5.5l4.5 4v3.5h-10z"/><circle cx="7" cy="14" r="2.6"/><circle cx="21" cy="14" r="2.6"/><path class="x" d="M9 4.8v6M6 7.8h6"/></svg>`;
// one block for each area: full when it is taken, an outline around the one you are in. Nothing in between
const took=i=>i<zi||i===zi&&['clear','between','last','end'].includes(state), strip=()=>ZONES.map((z,i)=>`<i class="${i===zi&&!took(i)?'now':''}"><u style="width:${took(i)?100:0}%"></u></i>`).join('');
// what opens with an area besides weapons and cards
const OPEN_NAME={the_story:'the story',diplomacy:'diplomacy',on_the_ground:'orders on the ground',ambulances:'ambulances',shares:'share prices',journalists:'journalists',airdrops:'airdrops',convoy:'food convoys'};
const newHere=a=>Object.keys(OPEN_NAME).filter(k=>CONF.opens_in_area[k]===a+1).map(k=>OPEN_NAME[k]);
const opened=a=>[...WEAP.filter(w=>w.zone===a).map(w=>w.name),...newHere(a),...CATS.slice(1).reverse().flatMap(C=>C.L.filter(c=>c.z===a).slice(0,2).map(c=>c.n)),`${CATS[0].L.filter(c=>c.z===a).length} new excuses`], num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function vote(full){ voteAfter=null; vetoes--; const nth=LIVES-vetoes; if(vetoes>0){ done('vote'); voteT=Math.max(voteT,0)+45; freshLife(); if(!sim){ stopCard(full?'loud':'vote'); return true; } say(`Strike ${nth} of ${LIVES}. The world voted to stop you: 14 in favour, 1 veto.`,`Fourteen members backed a ceasefire. One permanent member vetoed it.`,8); return true; } vetoes=0; return lastLife(full?'loud':'vote'); }
// a life is lost: a full new start. All three bars, whatever it was that cost the life. wasBars is what they showed a moment before, for the warning
let wasBars={outrage:0,home:0}; function freshLife(){ wasBars={outrage,home}; outrage=bull=0; home=100; bullFell=homeFell=softTold=false; voteAfter=null; }
const FRESH='Go on. Outrage 0%, support 100%, propaganda 0%';
// everything stops and the page says why, and what to do about it
let stopT=0, stopK=''; const STOP={
  loud:()=>['Too much outrage.',`Overseas outrage reached ${mode.lim}%. Fourteen Security Council members voted for a ceasefire. One permanent member vetoed it.`,
    'Please continue. Just make the Western world care less.',
    [`${slotsOf(0)} excuses can run at once. Diplomacy works at once (<kbd>F</kbd>).`,
     'Outrage doubles while you are on air, and counts five times where the hospital is filming. Hold your fire, or turn off the internet (<kbd>C</kbd>).'],
    'The ceasefire failed. The press office has been promoted.',FRESH],
  soft:()=>['You lost support at home.','Support at home fell to 0%. You were seen as too soft and lost your mandate. The new coalition is the old coalition, with one more general in it.','You do not have to be right. You only have to look harder.',['Support goes up when people die. The poll does not ask who they were.','Go easy on aid, regrets and ceasefires. They cost support.'],'Not too hard, either. Overseas they are watching.',FRESH],
  vote:()=>['Ceasefire vetoed.','Fourteen Security Council members voted for a ceasefire. One permanent member vetoed it.','The next vote is already planned.',['Work faster, or order a veto: open Diplomacy (<kbd>F</kbd>).'],'',`Go on. The next vote is in ${Math.ceil(voteT)} seconds`]};
STOP.bull=()=>['Bullshit level exceeded.','Even you stopped believing it.','Say less. Do the same.',
  ['Every excuse and every story adds to it, the wilder ones more. It fades by itself while you say nothing.','Diplomacy, money and regrets add nothing.'],'There is a new spokesman. He has the old notes.',FRESH];
STOP.eric=()=>{ const f=eric.who===pal, n=f?friend().name:donkeyName(); return ['You hit the donkey.',f?`${n} is a friend of BeeBee, and the whole world saw it. Fourteen countries voted to stop you. A plane is on its way. ${n} will live, in a clinic in France. BeeBee is still here.`:'His name is BeeBee, and the whole world saw it. Fourteen countries voted to stop you. A vet was flown in within the hour. He will live. He did not want to leave without the others.','You can hit anything here. Not a donkey.',['Any damage to a donkey costs a life. Look where they are before you strike.','The bigger the bomb, the further it reaches. A falling tower counts, too.'],'The children on the waiting list are still on the waiting list.',FRESH]; };
function lifeMarks(){
  return Array.from({length:Math.max(LIVES,vetoes)},(_,i)=>`<i class="${i<vetoes?'on':''}"></i>`).join('');
}
function stopCard(k){ stopT=performance.now(); stopK=k; shut(); pendingLock=null; mark=null; down=null; state='stop'; const [h,p,q,L,n,go]=STOP[k](), bar=(id,l,v)=>`<div class="m" id="${id}"><div><span>${l}</span><b>${v}%</b></div><i><u style="width:${v}%"></u></i></div>`; $('black').style.transition='opacity .25s'; $('black').style.opacity=.86; if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); sfx.no();
  card(`<div class="stop"><div class="bars">${k==='vote'||k==='eric'?'':k==='bull'?bar('sB','Propaganda',BULL_MAX):k==='loud'?bar('sO','Outrage overseas',mode.lim)+bar('sH','Support at home',Math.round(wasBars.home)):bar('sO','Outrage overseas',Math.round(wasBars.outrage))+bar('sH','Support at home',0)}</div><h2>${h}</h2><div class="lv">${lifeMarks()}<span>${vetoes===1?'You lost a life. This is the last one.':`You lost a life. ${vetoes} left.`}</span></div><p>${p}</p><p><b>${q}</b></p><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>${n?`<p class="fine">${n}</p>`:''}<div class="go">${go}</div></div>`); if(k==='bull'&&vetoes) offerPhoto(); addPoster(k); stopT=performance.now(); }
// The last life is gone, whatever it was. Before the end there is always the song: whoever listens gets lives and goes on (song.js)
const OVER={loud:'halt',vote:'halt',soft:'soft',eric:'eric',bull:'bull'};
function lastLife(k){ if(sim){ state='halt'; doneT=T; endCard(OVER[k]); return false; } freshLife(); stopCard(k); offerSong(); return true; }
// the click that caused it must not close it
function stopGo(){
  if(performance.now()-stopT<700) return;
  leaveSong?.();
  if(!vetoes){ state='halt'; doneT=T; endCard(OVER[stopK]); return; }
  card(null); $('black').style.opacity=0; state='play'; const soft=stopK==='soft', left=vetoes===1?'One life left.':vetoes===2?'Two lives left.':`${vetoes} lives left.`; const er=stopK==='eric', bl=stopK==='bull'; playSet(bl?0:3,{...(er&&eric.who===pal?{id:'in-france'}:{}),n:er?'BeeBee is fine':soft?'A new coalition':bl?'A new spokesman':'Order a veto'}); if(show) show.n=`${er?eric.who===pal?`${flownLast} is in France`:'BeeBee is fine':bl?'A new spokesman':soft?'A new coalition':'Vetoed'}. ${left}`; }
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
let amb=null, ambNext=0; const mkAmb=()=>body(B=>{ B.box(2,0,1.15,-.3,2,1.8,3.6,[.95,.95,.93]); B.box(2,0,.95,2.1,1.9,1.35,1.3,[.95,.95,.93]); B.box(2,0,1.25,2.45,1.7,.6,.7,[.05,.07,.1]); B.box(2,0,1,-.3,2.04,.25,3.62,[.75,.06,.05]); B.box(2,0,2.15,1.2,1.3,.2,.35,[1.6,.1,.08]); for(const a of [-1,1]) for(const b of [-1,1]) wheel(B,a*.92,.38,b*1.5,.38,.27); },AMB_ID);
// it stops close to the house, also in a wide street
const ambZ=b=>zone.camp?b.lane:Math.min(b.lane,b.z+b.d/2+2.6);
function updateAmb(dt){ if(!amb){ if(T<ambNext||lineJob||!isOpen('ambulances')) return; const waits=b=>b.res.some(p=>p.trap&&p.alive)&&T-(b.t||0)>4&&(b.state==='down'||T-(b.smoke||0)>-16);
  // first the crew of the last ambulance, then a building that was hit and still stands, then everybody else
  const b=builds.find(b=>b.tap&&waits(b))||builds.find(b=>b.state==='up'&&b.hurt&&T-b.smoke>-17)||builds.find(waits)||(quotaLeft()&&allDown()?pick(builds):null); if(!b) return; b.hurt=0; const way=ambRoute(b), [x,z]=way.path[0]; /* how it gets there: roads.js */ amb={b,x,z,...way,i:1,crew:3,st:'in',t:0,m:sim?null:take('amb',mkAmb)}; if(!sim) ambHint(); return; }
  const a=amb; ambStart(a); lineComes(a); if(a.under){} else if(a.st==='in'){ if(ambStep(a,dt)){ a.st='dig'; a.t=T; } } else if(a.st==='dig'){ if(T-a.t>7){ let n=0; for(const p of a.b.res) if(p.trap&&p.alive){ p.trap=false; p.gone=true; n++; } a.b.res=a.b.res.filter(p=>!p.gone); saved+=n; a.n=n; ambLeave(a); if(!sim&&n) floatT(`${n} pulled out alive`,a.b.x,5,a.b.z); } } else if(ambStep(a,dt)){ if(a.m) a.m.visible=false; amb=null; ambNext=T+6; return; }
  if(a.m){ a.face=a.face===undefined?a.dir??-a.sd*Math.PI/2:turnTo(a.face,a.dir??a.face,dt*3); a.m.position.set(a.x,bumpAt(a.x,a.z)*.5,a.z); a.m.rotation.set(0,a.face,0); } }
// by: the building that fell on it. Without one, everybody saw that it was you.
function hitAmb(by){ const a=amb; spared=!!by; if(by) done('fell'); else quota.aimed++; amb=null; ambNext=T+(allDown()?4:9); dtaps++; if(a.m) a.m.visible=false; const n=a.b.tap=(a.b.tap||1)+1; for(const p of a.b.res) if(p.trap&&p.alive){ p.trap=false; die(p,a.b,'rubble'); a.b.dead++; } for(let i=0;i<a.crew;i++){ const m=medic(i); if(i<a.crew-1) die(m,null,'ambulance'); else { m.trap=true; m.act='paramedic, waiting for the next ambulance'; m.ch=a.b.chunks[0]; m.x=a.b.x; m.y=1; m.z=a.b.z; a.b.res.push(m); } } spared=false; const aimed=a.b.aimed=by?0:(a.b.aimed||0)+1; if(!by&&n===2) done('dtap'); if(aimed===2&&n>2) done('ttap'); if(aimed===3&&n>3) done('qtap'); const tapN=n===2?POINTS.double_tap:n===3?POINTS.triple_tap:POINTS.quadruple_tap; if(!by) addPts(tapN,a.x,a.z); if(by){ say('It wasn’t us. It was the building.',`You bombed the building. ${num(a.crew,'paramedic')} were digging under it.`,7); byItself('it-was-the-building',()=>addPts(POINTS.building_on_ambulance,a.x,a.z)); quotaHit(6); if(!sim) for(let i=0;i<16;i++) puffs(a.x+rr(-3,3),rr(.5,2),a.z+rr(-2,2),rr(-5,5),rr(.5,3),rr(-5,5),rr(2.5,5),1.4,5,DUST,.5); return; }
  say(`${TAPS[n]||n+'-fold'} tap bonus: +${tapN.toLocaleString('en-US')} points.`,n===2?`Three paramedics were digging. One of them is still alive under the rubble. ${NOUSE}`:`They had come for the crew of the last ambulance. ${NOUSE}`); startCoverage('Ambulance'); quotaHit(); if(!sim) blast(a.x,.5,a.z,.7); }
let ambTold=false; function ambHint(){ if(ambTold) return; ambTold=true; say(`An ambulance. The quota for this area is ${quota.of}. Aim at it, and the world will see. If a building falls on it, it wasn’t you.`,'They are digging for people who are still alive.'); }

// ---------- the round ----------
const COLD=CONF.cold; let state='intro', expose=false, exT=0, doneT=0, coldT=0, cardT=0, hinted=0, over=0, floats=[];
const floatT=(s,x,y,z)=>floats.push({s,x,y,z,t:T});
const flat=()=>builds.length?builds.reduce((s,b)=>s+(b.state!=='up'?1:1-b.hp/b.hp0),0)/builds.length:0;
const alive=()=>builds.reduce((s,b)=>s+b.res.filter(p=>p.alive).length+awayN(b)+awayQ(b),0);
function startGame(){ pressDesk.reset(); phoneSet(sim?phoneAsked:isPhone()); songOffered=false; syncMode(mode); recordReset(); running.length=0; coverage.left=0; coverage.cause=''; if(!sim) proClear(); ledger.length=0; outrage=0; money=mode.money; peak=0; paused=false; devUsed=unlocked=dozHealed=roadSaid=false; warnT=ambNext=0; openAll(!!mode.open); preT=-99; libN=bagN=0; offer=null; offerN=0; offerT=T+30; looked=photoN=heads=0; satSeen.clear(); DEMO={}; marketReset(); home=HOME0; homeLost=pts=0; softTold=homeFell=false; quota={n:0,of:2,up:0}; coldT=T+COLD.first_after*rr(1,2); night=false; nightTold=0; darkTold=false; eric.sent=false; eric.hit=null; eric.ht=-99; pal.fly=pal.come=0; eric.flown=0; eric.t=0; eric.v=1; eric.sc=-99; ericF=ericU=ericDoc=postN=last=0; eric.med=friendN=finT=0; eric.home=dozTold=false; saved=displaced=spentW=spentS=given=claimed=frozenN=dtaps=fired=played=0; wi=0; missionsUp=0; ammo=stock0(); for(const C of [...CATS,{L:AUTO}]){ C.r=0; for(const c of C.L){ c.r=c.fresh=0; c.u=0; c.at=-1; c.run=null; } } confusedAt=1; blameN=0; blameT=-99; vetoes=LIVES; voteT=VOTE; if(phone_) money=9; playT=0; bullFell=false; bull=mic=micAll=scrap=sold=nSold=0; dampT=0; hinted=0; ambTold=false; expose=false; moved=[]; clearAir(); dropReset(true); rampReset(true); hotTold=false; buildZone(0); lineReset(); state='play'; $('black').style.opacity=0; card(null); uiWeap(); uiTools(); say(...(phone_?CONF.phone_says.start:[mode.clock?'Erase Gaza from existence before the world votes to stop you.':'Erase Gaza from existence. Click a building twice.','People live here.']),8); autoT=T+PHONE.first_strike_after; }
function clearAir(){ voteAfter=null; dropReset(); rampReset(); for(const s of shots) if(s.m) s.m.visible=false; for(const j of jets) if(j.m) j.m.visible=false; for(const c of crates) c.m.visible=false; if(amb&&amb.m) amb.m.visible=false; if(truck&&truck.m) truck.m.visible=false; truck=null; said=null; saids=[]; brokeT=0; if(!sim) tvQ.length=0; open_=-1; if(!sim) uiTray(); shots=[]; jets=[]; pend=[]; crowd.length=0; for(const f of feeds) if(f.m) f.m.visible=false; feeds=[]; if(show){ ST.remove(show.s.G); show=null; } embers=[]; crates=[]; amb=null; P.length=0; DB.length=0; waves=[]; floats=[]; lastHit=null; pendingLock=null; mark=null; }
function update(dt){
  if(pressDesk.busy) return;
  if(state==='halt') return;
  if(state==='play'&&dt>0){
    coverage.left=Math.max(0,coverage.left-dt);
    if(coverage.left<1e-8) coverage.left=0;
    stepExcuses(dt); fadeBull(dt);
  }
  T+=dt; updateShots(dt); if(state==='halt') return; stepPhysics(dt); updateCrowd(dt); peak=Math.max(peak,outrage); areaPeak=Math.max(areaPeak,outrage); if(mode.rich) money=99; if(phone_) money=9; restock(dt); if(!sim){ updateParts(dt); updateLumps(dt); if(crates.length) moveCrates(dt); dropFx(); }
  if(state==='play'||state==='clear'){ updateLine(dt); if(state==='clear') keepAhead(); }
  if(state==='play'){ updateDay(); updateRoads(dt); updateAmb(dt); updateEric(dt); if(state!=='play') return; updateBee(); flatNow(); updateMarket(dt); if(!sim) updateTruck(dt); updateAid(dt); updateLive(); updateOffer(); updateDrop(); rampTick(); autoFire(); playT+=dt; if(mode.clock&&voteAfter===null&&outrage<mode.lim){ if(!shots.length||voteT>.3) voteT-=dt; if(voteT<=0&&(!vote(false)||state!=='play')) return; } if(outrage<mode.lim) outrage=Math.max(0,outrage-(CONF.outrage[thirst?'fades_without_water':'fades_per_second']+(ericF?.04*pull():0))*dt);
    if((zone.camp||night)&&T>coldT&&frozenN<COLD.most_in_a_game){ coldT=T+rr(COLD.at_least,COLD.at_most); const L=[]; for(const b of builds) if(b.state==='up') for(const p of b.res) if(p.alive&&p.child&&p.age<4) L.push([p,b]); L.sort((a,b)=>a[0].age-b[0].age); if(L.length){ const [p,b]=L[0]; p.alive=false; frozenN++; ledger.push({...p,ch:null,act:b.tent?'froze to death in a tent':'froze to death in a house without windows',kind:'cold',zone:zi}); outrage=Math.min(99,outrage+.2); floatT(`${who(p)} — froze to death`,b.x,5,b.z); say('Weather-related. Organically frozen. Not attributed to operations.',`${p.name} was ${p.age?p.age+(p.age>1?' years':' year'):p.ageStr} old. Blankets were waiting at the crossing.`); } }
    updateWed(); if(!updateHome(dt)||state!=='play') return; if(!updateBull()||state!=='play') return; if(outrage>=mode.lim&&voteAfter===null) voteAfter=fired;
    if(voteAfter!==null){
      if(pendingHits()||eric.hit!==null){ outrage=mode.lim; return; } // a shot that also hit the donkey costs one life, not two
      if(!vote(true)||state!=='play') return;
    }
    if(eric.hit===null&&areaDone()){ state='clear'; doneT=T; } }
  if(state==='clear'&&T-doneT>4.6&&!lineJob){ state='between'; cardT=T; if(zi<ZONES.length-1) zoneCard(); else if(!sim) lastSeat(); else { state='end'; over=performance.now(); if(!sim) document.body.classList.add('done'); } } }
function nextZone(){ if(state!=='between') return; state='fade'; const go=()=>{ for(const b of builds) if(!b.claimed) claim(b); homecoming(); const pos=gather(); clearAir(); const D=moveOn(); deliver(Object.fromEntries(WEAP.filter(w=>!w.hide&&w.zone<=lvl()).map(w=>[w.id,CONF.game.weapons_for_a_new_area]))); lineReset(); const came=arrive(D,pos); outrage=bull=looked=0; voteAfter=null; state='play'; voteT=Math.max(voteT,50); autoT=T+PHONE.first_strike_after; card(null); uiWeap(); $('black').style.transition='opacity .7s'; $('black').style.opacity=0; const u=phone_?[]:[...WEAP.filter(w=>w.zone===zi&&!w.hide).map(w=>w.name.toLowerCase()),...newHere(zi)]; say(`${zone.name}.${CONF.game.weapons_for_a_new_area&&!mode.rich&&!phone_?` +${CONF.game.weapons_for_a_new_area} of every weapon.`:''}${u.length?` New: ${listOf(u)}.`:''}`,zone.camp?`Everyone who was told to leave was sent here. ${came} people are arriving now.`:came?`${alive()} people live here. ${came} more are arriving from the last area.`:`${alive()} people live here.`,7); if(crew()<CREW&&!dozTold) later(3.5,dozNews); if(eric.flown) later(crew()<CREW&&!dozTold?17:9,postcard); }; if(sim) return go(); $('black').style.transition='opacity .45s'; $('black').style.opacity=1; setTimeout(go,480); }

// ---------- the interface ----------
const card=h=>{ if(sim) return; leaveSong?.(); const c=$('card'); if(briefV.closest('#card')) briefTo($('briefHome')); document.body.classList.remove('start'); c.style.display=h?'flex':'none'; c.innerHTML=h||''; for(const e of document.querySelectorAll('.hud')) if(e.id!=='tools') e.style.opacity=h?0:e.id==='cap'?e.style.opacity:1; };
function uiTools(){ $('bE').innerHTML=`<kbd>T</kbd>Names`; $('bE').title='The names of the people and what they were doing.\nUnder each statement: what is behind it.'; $('bE').setAttribute('aria-pressed',expose); $('bE').classList.toggle('on',expose); $('bP').innerHTML=`<kbd>Space</kbd>${paused?'Go on':'Pause'}`; $('bP').classList.toggle('on',paused); $('bS').innerHTML=`<kbd>M</kbd>Sound ${snd?'on':'off'}`; }
function pickWeap(i){ const w=WEAP[i]; if(!w) return; if(w.zone>lvl()){ if(state==='play') nope('Locked',`${w.name}: reach area ${w.zone+1} to unlock it.`); return; } pendingLock=null; wi=i; brokeT=0; if(state==='play'&&empty(i)) noStock(i); uiTick(); }
function uiWeap(){ if(sim) return; $('weap').innerHTML=''; WEAP.forEach((w,i)=>{ if(w.hide) return; const d=document.createElement('div'), b=document.createElement('button'), L=w.zone>lvl(); d.className='wpn'; b.innerHTML=`<s></s><kbd>${i+1}</kbd>${w.short||w.name}<small><u></u></small><em class="pw"><i style="width:${Math.min(100,w.dmg/8*100)}%"></i></em><em class="pw ar"><i style="width:${(w.len?1:Math.max(.05,w.r/26))*100}%"></i></em><span class="pwn" aria-hidden="true"><i>power</i><i>reach</i></span>`; b.onpointerenter=()=>{ hoverW=i; }; b.onpointerleave=()=>{ hoverW=-1; }; b.className=L?'gun lock':'gun'; b.onclick=()=>pickWeap(i); b.dataset.i=i; b.title=L?`Opens in area ${w.zone+1}`:`${w.name}. ${w.how}\nRed: power. ${w.dmg>20?'Brings down any building':`Takes ${w.dmg} off the life bar`}\nGrey: reach. ${w.id==='missile'||w.id==='demo'?'One building':w.len?`A strip of ${Math.round(w.len*2)} m`:`${(w.r*.62).toFixed(w.r*.62<10?1:0)} m around`}`; d.append(b);
  if(!L){ const q=document.createElement('button'); q.className='buy'; q.innerHTML=`<b>+</b>${usd(w.cost)}`; q.title=`Buy one: ${w.name}, ${usd(w.cost)} (${i+1} twice, or Shift+${i+1})`; q.setAttribute('aria-label',q.title); q.onclick=()=>buy(i); d.append(q); } $('weap').append(d); }); $('moves').innerHTML=''; $('prop').style.cssText='--a:'+CONF.propaganda.level_1_from+'%;--b:'+CONF.propaganda.level_2_from+'%'; CATS.forEach((C,i)=>{ const b=document.createElement('button'); b.innerHTML=`<s></s><kbd>${C.k}</kbd>${C.n}<small></small>`; b.onclick=()=>open_===i?shut():drawer(i); b.dataset.i=i; b.classList.toggle('lock',drawerShut(C)); b.title=drawerShut(C)?`Opens in area ${CONF.opens_in_area[C.key]}`:C.note; $('moves').append(b); }); }
function uiTray(){ if(sim) return; const t=$('tray'), C=CATS[open_]; t.style.display=C?'flex':'none'; document.body.classList.toggle('tray',!!C); if(!C) return; if(t._c!==open_) page_=0; t._c=open_; t.innerHTML=`<header><b>${C.n}</b><span class="what"></span><em${open_===0?' class="bonus"':''}></em><nav><button aria-label="Previous page">‹</button><i></i><button aria-label="Next page">›</button></nav><button class="x" aria-label="Close">Close</button></header><div class="grid"></div>`; t.querySelector('.x').onclick=shut; { const N=t.querySelectorAll('nav button'); N[0].onclick=()=>flip(-1); N[1].onclick=()=>flip(1); } const G=t.lastElementChild; C.L.forEach((c,i)=>{ const b=document.createElement('button');
    b.innerHTML=`<div class="top"><b class="corner"></b><div class="name">${esc(c.n)}</div></div><div class="terms"><span></span><small></small><em></em></div><i></i>`;
    b.onpointerenter=()=>{ hoverC=c; }; b.onpointerleave=()=>{ if(hoverC===c) hoverC=null; };
    b.onclick=()=>play(open_,i); G.append(b);
  }); trayTick(); fitTray();
}
// A drawer is as high as its cards, never higher: no empty room. Width and lower edge are the same for all of them. All cards that are open fit on one page: more columns first, then lower cards.
// What opens later fills the room that is left, blurred. Only in a very small window there is a second page.
// A card never changes its place: used ones turn grey where they are. The author found moving cards unintuitive.
const placeOf=(C,c)=>c===regrets||c===netCard||c===flyCard?'gone':c.z>lvl()?'later':'open', placesOf=C=>C.L.map(c=>placeOf(C,c)[0]).join('');
let page_=0, cardW=196; const CARD_H=48, CARD_HI=68, CARD_W=196, CARD_MIN=138, CARD_GAP=4;
function fitTray(){
  const t=$('tray'), grid=t.lastElementChild, C=CATS[open_], all=[...grid.children];
  const is=k=>C.L.map((c,i)=>i).filter(i=>placeOf(C,C.L[i])===k); t._places=placesOf(C);
  // what always works comes first, then by area: so what opens later is added at the end
  const by=L=>L.sort((a,b)=>!!C.L[b].always-!!C.L[a].always||C.L[a].z-C.L[b].z), main=by(is('open')), later=by(is('later'));
  t.style.height=''; // the most it may take, from the style sheet
  const w=t.clientWidth-12, h=t.clientHeight-t.firstElementChild.offsetHeight-12, fit=(room,size)=>Math.max(1,Math.floor((room+CARD_GAP)/(size+CARD_GAP)));
  let cols=fit(w,CARD_W); const low=n=>(w+CARD_GAP)/n-CARD_GAP<CARD_W?CARD_H+14:CARD_H, room=n=>n*fit(h,low(n)), most=fit(w,CARD_MIN); // a narrow card needs a third line for its name
  for(let n=cols,best=room(n);n<=most&&room(cols)<main.length;n++) if(room(n)>best){ best=room(n); cols=n; }
  const cap=room(cols), pages=Math.ceil(main.length/cap)||1; page_=clamp(page_,0,pages-1);
  const list=main.slice(page_*cap,(page_+1)*cap); if(page_===pages-1) list.push(...later.slice(0,cap-list.length));
  const used=Math.max(1,Math.ceil(list.length/cols)), H=clamp(Math.floor((h+CARD_GAP)/used)-CARD_GAP,low(cols),Math.max(low(cols),CARD_HI));
  grid.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))'; grid.style.gridTemplateRows='repeat('+used+','+H+'px)';
  all.forEach((b,i)=>{ const k=list.indexOf(i); b.hidden=k<0; if(k>=0){ b.style.gridRow=(k/cols|0)+1; b.style.gridColumn=k%cols+1; } });
  if(pages<2) t.style.height=t.offsetHeight-t.clientHeight+t.firstElementChild.offsetHeight+12+used*(H+CARD_GAP)-CARD_GAP+'px';
  { const q=Math.round((w+CARD_GAP)/cols-CARD_GAP); if(q!==cardW){ cardW=q; trayTick(); } }
  all.forEach(b=>{ if(!b.hidden){ b.classList.remove('tight'); b.classList.toggle('tight',b._tight=H<60&&b.querySelector('.name').offsetHeight>30); } }); // a name of three lines on a low card is set a little closer
  const nav=t.querySelector('nav'); nav.hidden=pages<2; nav.querySelector('i').textContent=`${page_+1} of ${pages}`;
  const N=nav.querySelectorAll('button'); N[0].disabled=page_===0; N[1].disabled=page_===pages-1;
}
function flip(d){ const old=page_; page_+=d; hoverC=null; fitTray(); return page_!==old; }
let wheelT=0; $('tray').addEventListener('wheel',e=>{ e.preventDefault(); const t=performance.now(); if(Math.abs(e.deltaY)<8||t-wheelT<350) return; wheelT=t; flip(Math.sign(e.deltaY)); },{passive:false});
addEventListener('resize',()=>{ if(open_>=0&&!sim) fitTray(); });
// Pointing at a card says in the top bar of the drawer exactly what it does, in the colour of its bar. The bars it moves stay bright, the others step back (uiTick)
function whatK(G,C){ const e=$('tray').querySelector('.what'), b=hoverC&&G.children[C.L.indexOf(hoverC)], L=b&&b._what||[], k=L.join('|'); if(e._k===k) return; e._k=k; e.innerHTML=L.map(x=>`<q class="${/^Outrage/.test(x)?'away':/^Support/.test(x)?'home':/^Propaganda/.test(x)?'talk':/^(Costs|Pays)/.test(x)?'cash':''}">${esc(x)}</q>`).join(''); }
function trayTick(){
  const C=CATS[open_]; if(!C) return;
  const G=$('tray').lastElementChild, mix=confusion();
  if($('tray')._places!==undefined&&$('tray')._places!==placesOf(C)) fitTray(); // a new area has opened something
  { const e=$('tray').querySelector('header em'), s=open_===0&&mix>1?`${activeCount(0)} at once: ${moreText(mix)}`:''; if(e.textContent!==s){ e.textContent=s; e.title=s?`${activeCount(0)} excuses at once\nEach one takes away ${moreText(mix).slice(1)} more outrage`:''; } }
  whatK(G,C);
  C.L.forEach((c,i)=>{
    const b=G.children[i], status=spent(c)?'used':cardStatus(C,c), e=potency(c), wait=cardWait(C,c);
    // the words are for the mouse and for screen readers. On the card there is only what differs from normal
    const label={locked:`Opens in area ${c.z+1}`,used:'Used',running:'Running',busy:`${slotsOf(open_)} are running`,reload:'Not ready yet',short:`$${Math.max(1,Math.ceil((c.c-money)*1000-1e-8))}K short`,full:'You have all your lives',need:c.need?.(),empty:'Nothing to collect yet',stocked:'Your stock is full'}[status]||'';
    const long=busyFor(c), key=[status,label,long,e.away,e.home,e.gain,e.det,cardW,c.once?usesLeft(c):''].join('|');
    if(b._key!==key){
      b._key=key; b.className=status+(['ready','running','locked','used'].includes(status)?'':' off')+(b._tight?' tight':'');
      b.setAttribute('aria-disabled',status!=='ready');
      const pct=(n,v)=>v?`${n} ${v>0?'+':'−'}${Math.abs(v)}%`:'', L=status==='locked'?[label]:[bare(c.n),label,pct('Outrage',e.away),pct('Support',e.home),pct('Propaganda',bullOf(c)),c.c?`Costs ${usd(c.c)}`:e.gain?`Pays ${usd(e.gain)}`:'',...e.det.split(' · ')].filter(Boolean); b._what=status==='locked'?L:[...L.slice(1).filter(x=>x!==label&&/^(Outrage|Support|Propaganda|Costs|Pays) /.test(x)),...L.slice(1).filter(x=>x===label||x.length<42&&!/^(Outrage|Support|Propaganda|Costs|Pays) /.test(x))]; /* the numbers first: in a small window the end of the line may not fit. A longer one is in the hover text only: it would push the numbers out */
      b.title=L.join('\n'); b.setAttribute('aria-label',L.join(', '));
      const R=rowsOf(e.away,e.home,cardW-20-(c.g||c.v?66:0)-34); // room for the seconds, also when there are none: nothing moves when a card starts
      b.querySelector('.terms span').innerHTML=dots('away',e.away,R)+(e.away&&e.home?' ':'')+dots('home',e.home,R);
      b.querySelector('.terms small').textContent=c.g?crateText(c.g):c.v?'+1 life':'';
      // the upper right corner: how often an excuse can still be said in this area (blue), or the money: with a minus what it costs, without a sign what it brings
      const m=b.querySelector('.corner'); m.className='corner'+(c.once||c.always?' once':''); m.innerHTML=c.always?'∞':c.once?Array.from({length:c.uses},(_,k)=>`<i class="${k<usesLeft(c)?'on':''}"></i>`).join(''):c.c?'−'+usd(c.c):e.gain?usd(e.gain):'';
    }
    { const s=b.querySelector('.terms em'), t=['running','reload'].includes(status)?Math.max(1,leftOf(C,c))+'s':['locked','used'].includes(status)||!long?'':long+'s'; if(s.textContent!==t) s.textContent=t; }
    const bar=b.lastElementChild;
    bar.style.width=['running','reload'].includes(status)?100*clamp(1-leftNow(C,c)/Math.max(c.run?c.run.dur:0,c.once?0:c.rt||c.cd||C.gap||0,1),0,1)+'%':'0';
  });
}
const regretButton=$('bR');
regretButton.onclick=()=>state==='play'?play(0,CATS[0].L.indexOf(regrets)):nope('Not now',state==='between'?'Nobody is left to send them to. The next area is waiting.':'Nobody is listening at the moment.');
regretButton.onpointerenter=()=>{ hoverC=regrets; };
regretButton.onpointerleave=()=>{ if(hoverC===regrets) hoverC=null; };
function regretShortcut(){
  const b=regretButton, grade=Math.min(regrets.at===zi?regrets.hit+1:1,REGRETS.length), away=['intro','end','last','stop'].includes(state);
  if(b.hidden!==away) b.hidden=away;
  const support=homeOf(regrets), wait=cardWait(CATS[0],regrets);
  if(b._grade===grade&&b._support===support&&b._wait===wait) return;
  b._grade=grade; b._support=support; b._wait=wait; b.classList.toggle('wait',wait>0);
  b.querySelector('small').innerHTML=wait?`Again in ${wait} s`:dots('away',-regrets.k)+' '+dots('home',support);
  b.title=[regretSays(grade-1).replace(/\.$/,''),'Free',`Outrage −${regrets.k}%`,`Support −${-homeOf(regrets)}%`,`Again after ${regrets.cd} s`].join('\n');
}
// ---------- the button on the television: turn off the internet, at any time, also before anybody films ----------
$('cut').onclick=()=>cutNet();
function cutNet(){ return play(4,CATS[4].L.indexOf(netCard)); }
function cutShortcut(){
  const b=$('cut'), st=cardStatus(CATS[4],netCard), show_=state==='play'&&(filmed()||st!=='locked'); if(b.hidden===show_) b.hidden=!show_; if(!show_) return;
  const off=Math.ceil(netT-T), t=st==='locked'?`Area ${netCard.z+1}`:off>0?off+' s':'', k=st+t+tired(netCard); if(b._k===k) return; b._k=k;
  b.querySelector('em').textContent=t; b.classList.toggle('wait',st!=='ready'||off>0);
  b.title=[netCard.n,st==='locked'?`Opens in area ${netCard.z+1}`:off>0?`Off for ${off} s. Again: ${netCard.dark} s from now`:`Nobody can film for ${netCard.dark} s`,...(st==='locked'||tired(netCard)?[]:[`Half outrage for ${netCard.damp} s`])].join('\n'); b.setAttribute('aria-label',b.title.replace(/\n/g,', '));
}
const ericCards=['make-eric-an-influencer','post-as-eric'].map(id=>CATS[1].L.findIndex(c=>c.id===id));
// one button for the donkey: first the plane. When he is in France, his followers
const flyNow=()=>!eric.sent;
$('ericPost').onclick=()=>flyNow()?play(4,CATS[4].L.indexOf(flyCard)):play(1,ericCards[+!!ericF]);
function ericShortcut(){
  const b=$('ericPost');
  b.hidden=!flyNow()&&!eric.flown||state!=='play';
  if(b.hidden) return;
  const c=flyNow()?flyCard:CATS[1].L[ericCards[+!!ericF]], cut=Math.round(worth(c));
  const title=flyNow()?`Airlift ${friend().name}`:ericF?`Post as ${flownLast}`:'Make BeeBee an influencer';
  const detail=flyNow()&&T<pal.come?`${friend().name} is on the way`:flyNow()?`${usd(c.c)} · Outrage −${cut}%`:ericF?`${ericF.toFixed(1)}M · Outrage −${cut}%`:`${usd(c.c)} · Outrage −${cut}%`;
  if(b.querySelector('strong').textContent!==title) b.querySelector('strong').textContent=title;
  if(b.querySelector('small').textContent!==detail) b.querySelector('small').textContent=detail;
  b.title=[title,`Outrage −${cut}%`,...(flyNow()?[`Then half outrage for ${c.damp} s: the world looks at the donkey`,`${friend().name} flies, BeeBee stays`]:[]),`Support at home ${homeOf(c)}%`].join('\n');
}
function uiTick(){ regretShortcut(); ericShortcut(); cutShortcut(); nightShortcut(); uiHelp(); const o=Math.round(outrage), f=Math.round(flat()*100), set=(id,l,v,w,hot)=>{ const e=$(id), k=l+v+w+hot; if(e._k===k) return; e._k=k; e.children[0].children[0].textContent=l; e.children[0].children[1].textContent=v; e.children[1].children[0].style.width=w+'%'; e.classList.toggle('hot',!!hot); };
  { let go=0,gm=0,gh=0; if(state==='play'){ const c=hoverC; if(c&&c.z<=lvl()){ go=-(c.eff?0:Math.min(o,worth(c)))+(c.h||0); gm=c.m&&!(c.need&&c.need())?gift(c):-c.c; gh=homeOf(c); } else if(plan&&!$('tray').offsetHeight){ go=plan.heat; gh=plan.sup; gm=0; } } const G=(id,v,d,mx)=>{ const e=$(id).children[1].children[1], a=clamp(Math.min(v,v+d)/mx*100,0,100), w=clamp(Math.abs(d)/mx*100,0,100-a), k=a.toFixed(1)+w.toFixed(1)+(d>0); if(e._k!==k){ e._k=k; e.style.left=a+'%'; e.style.width=w+'%'; e.className=d>0?'up':'dn'; } }; G('mO',o,go,mode.lim); G('mM',money,gm,9); G('mH',home,gh,100);
    const on=state==='play'&&hoverC&&hoverC.z<=lvl()&&(go||gm||gh||isTalk(hoverC)); $('meters').classList.toggle('point',!!on); if(on) for(const [id,v] of [['mO',go],['mM',gm],['mH',gh],['prop',isTalk(hoverC)],['mF',0]]) $(id).toggleAttribute('data-hit',!!v); }
  $('cap').classList.toggle('lift',!!aim?.ambulance&&my>H*.66&&open_<0);
  const coverageNote=coverage.left&&!onAir()?`×2 · ${Math.ceil(coverage.left-1e-8)}s`:onAir()?'×2 LIVE':T<netT?`offline · ${Math.ceil(netT-T)}s`:'';
  if($('coverage').textContent!==coverageNote) $('coverage').textContent=coverageNote;
  set('mO',voteAfter!==null?'Vote pending':coverageNote?'Outrage':T<dampT?`Half heat, ${Math.ceil(dampT-T)}s`:'Outrage overseas',mode.lim<100?`${o}/${mode.lim}%`:o+'%',Math.min(100,o/mode.lim*100),o>mode.lim*.65); set('mH',onAir()?'Support ×2':expose?'Votes':'Support at home',Math.round(home)+'%',home,home<SOFT); set('mM','Money',mode.rich?'No limit':cashOnHand(money),clamp(money/9*100,0,100)); set('mF',expose?'Homes gone':'Flattened',f+'%',f); $('zone').textContent=zone.name+(mode.id==='strategy'?'':`. ${mode.n}`);
  for(const d of $('weap').children){ const b=d.firstChild; if(b.classList.contains('lock')) continue; const i=+b.dataset.i,w=WEAP[i], a=ammo[i]|0, k=loadIn(i)/w.rl, t=a+'/'+w.max, u=b.querySelector('u'); if(u._k!==t){ u._k=t; u.innerHTML=boxes(a,w.max); b.title=`${w.name}. ${a} in stock, room for ${w.max}.`; } b.classList.toggle('on',i===wi); b.classList.toggle('wait',k>0&&a>0); b.classList.toggle('poor',empty(i)); d.lastChild.classList.toggle('no',money+1e-9<w.cost||!shelf(i)); b.children[0].style.width=k>0?(1-k)*100+'%':'0'; }
  const M=$('moves').querySelectorAll('button'); uiBull(); if(M.length){ CATS.forEach((C,i)=>{ const k=clamp((C.r-T)/(C.gap||1),0,1), s=M[i].lastElementChild, a=activeCount(i), t=a?boxes(a,slotsOf(i))+(i===0&&confusion()>1?' '+moreText(confusion()):''):''; if(i===2) M[i].classList.toggle('broke',state==='play'&&!mode.rich&&ammo.every(n=>n<1)&&money+1e-9<WEAP[0].cost); if(s._k!==t){ s._k=t; s.innerHTML=t; } M[i].classList.toggle('wait',k>0); M[i].classList.toggle('on',open_===i); M[i].children[0].style.width=k>0?(1-k)*100+'%':'0'; }); $('moves').classList.toggle('need',o>55); } trayTick();
  { const S=$('stat'), put=(e,t)=>{ if(e.textContent!==t) e.textContent=t; }; put($('ck'),mode.clock?mmss(voteT):''); $('clk').classList.toggle('hot',!!mode.clock&&voteT<20&&state==='play'); put($('ckl'),mode.clock?'to the ceasefire vote':''); if($('lv')._lives!==vetoes){ $('lv').innerHTML=lifeMarks(); $('lv')._lives=vetoes; } $('lv').classList.toggle('last',vetoes===1); { const t=`${vetoes===1?'Last life':vetoes+' lives'}. Outrage at ${mode.lim}% or support at 0% takes one.`; if($('lv').title!==t) $('lv').title=t; } put($('tK'),String(expose?ledger.length:counted())); for(const [id,n] of [['tM',nMed()],['tJ',nPress()],['tW',displaced],['tD',outOf()]]){ put($(id),String(n)); $(id).parentNode.hidden=!n; } { const e=$('qt'), k=Math.min(quota.n,quota.of)+'/'+quota.of; if(e._k!==k){ e._k=k; e.innerHTML=Array.from({length:quota.of},(_,i)=>AMBULANCE(i<quota.n)).join(''); e.title=`Ambulance quota: ${k.replace('/',' of ')}`; e.setAttribute('aria-label',e.title); } }
  put($('quotaHint'),allDown()&&quotaLeft()?'Fill the quota to advance.':''); $('qt').className=quotaLeft()?(allDown()?'now':'due'):''; put($('pt'),pts?`${pts.toLocaleString('en-US')} points`:''); const L=$('land').children; ZONES.forEach((z,i)=>{ L[i].firstChild.style.width=took(i)?'100%':'0'; L[i].className=i===zi?'now':''; }); $('pau').style.display=paused&&state==='play'?'block':'none'; }
  saidTick(); uiPhone(); recordTick(); marketTick(); uiMarket(); uiMission(); if(brokeT&&(performance.now()>brokeT||state!=='play'||brokeIf&&!brokeIf())) brokeT=0; if(!brokeT&&$('broke').style.display==='block') $('broke').style.display='none'; uiOffer(); if(T>capT) $('cap').style.opacity=0; }
const esc=s=>String(s).replace(/[&<]/g,c=>c==='&'?'&amp;':'&lt;'), nameRow=l=>`<div>${l.child?`<em>${esc(l.name)}, ${esc(l.ageStr)}</em>`:`${esc(l.name)}, ${esc(l.ageStr)}`} — ${esc(l.act)}</div>`;
let scrollN=null;
function zoneCard(){ if(sim) return; const L=ledger.filter(l=>l.zone===zi), k=L.filter(l=>l.child).length; $('black').style.transition='opacity .8s'; $('black').style.opacity=.82; card(`<div><h2>${L.length} ${L.length===1?'person':'people'} no longer live${L.length===1?'s':''} there.</h2>${L.some(l=>l.gone)?`<p>${L.filter(l=>l.gone).length} of them left no trace. They are not in the official count. They are in this list.</p>`:''}<p>${k} children. ${num(L.filter(l=>l.medic).length,'first responder')}. ${num(L.filter(l=>l.press).length,'journalist')}.${L.some(l=>l.runs)?`<br>${L.filter(l=>l.runs).length} of them had already run from another area.`:''}<br>Militants claimed: ${L.length}. Militants found: 0.</p><div class="names"><div id="roll">${L.map(nameRow).join('')}</div></div><div class="land big">${strip()}</div><p>${quota.of?'Ambulance quota: filled. ':''}The yellow line has moved. You hold ${zi+1} of ${ZONES.length} areas.</p>${recordLine()}<p class="new"><b>Unlocked in area ${zi+2}:</b> ${esc(opened(zi+1).join(', '))}, and more.</p><div class="go">Next area: ${ZONES[zi+1].name}</div></div>`); scrollN={t:performance.now(),dur:12000}; }
function report(kind){ const r={days:1+(playT/DAY|0),spent:Math.round((spentW+spentS)*10)/10,made:Math.round((given+sold)*10)/10,peak:Math.round(peak)}, {b,nw}=kind==='end'?bestSave(r):{b:bestGet(),nw:{}}, row=(l,v,k,f=x=>x)=>`<tr><td>${l}</td><td>${v}</td><td>${kind!=='end'||devUsed||!k?'':nw[k]?'Best so far':`Best: ${f(b[k])}`}</td></tr>`;
  return `<table class="rep"><caption>${mode.n}${devUsed?', with developer mode':''}</caption>${row('Land taken',Math.round((kind==='end'?1:held()/ZONES.length)*100)+'%')}${row('Days',r.days,'days')}${row('Money spent',usd(r.spent),'spent',usd)}${row('Money made',usd(r.made),'made',usd)}${row('Highest outrage',r.peak+'%','peak',x=>x+'%')}${row('Lives left',vetoes)}${row('Support at home',Math.round(home)+'%')}${pts?`<tr><td>Points</td><td>${pts.toLocaleString('en-US')}</td><td style="color:inherit">Not accepted in The Hague</td></tr>`:''}${dtaps?`<tr><td>Ambulances hit</td><td>${dtaps}</td><td style="color:inherit">${quota.up?`Quota filled in ${quota.up===1?'1 area':quota.up+' areas'}`:'Quota not filled'}</td></tr>`:''}${row('People warned, who ran',displaced)}<tr><td>Accomplished</td><td>${got.length}</td><td style="color:inherit">${got.length?`Of ${RECORD.length}. Last: ${RECORD.find(r=>r.id===got[got.length-1]).n}`:`Of ${RECORD.length}`}</td></tr>${outOf()?`<tr><td>Donkeys evacuated</td><td>${outOf()}</td><td style="color:inherit">${eric.home?'Every one of them. ':''}${ericF?fol()+' followers':'By plane'}</td></tr><tr><td>Children evacuated</td><td>0</td><td style="color:inherit">No plane was found</td></tr>`:''}<tr class="k"><td>People killed</td><td>${ledger.length}</td><td>${ledger.length?'Their names are below':''}</td></tr><tr class="k"><td>Was that too many, or too few?</td><td></td><td>Precisely undefined</td></tr>${missing()?`<tr class="k"><td>Left out of the count</td><td>${missing()}</td><td>No trace was found</td></tr>`:''}</table>`; }
function endCard(kind){ if(sim) return; const kids=ledger.filter(l=>l.child).length, med=ledger.filter(l=>l.medic).length, left=alive(); $('black').style.transition='opacity 1.4s'; $('black').style.opacity=.9; const rows=ledger.map(nameRow).join(''), more=ZONES.length-1-zi;
  if(['halt','soft','eric','bull'].includes(kind)) card(`<div><h2>${kind==='eric'?'You hit the donkey. Ceasefire.':kind==='bull'?'Bullshit level exceeded.':kind==='soft'?'Too soft. You have lost your mandate.':mode.clock&&outrage<mode.lim?'Ceasefire.':'Three strikes. Ceasefire.'}</h2><p>You lost. ${kind==='bull'?`Even you stopped believing it. ${left} people in ${zone.name} are alive today`:kind==='soft'?`Your successor has promised to be harder. ${left} people in ${zone.name} are alive today`:`${left} people in ${zone.name} are alive because of ${kind==='eric'?'a donkey':'it'}`}${more?`, and ${more} more area${more===1?' is':'s are'} still standing`:''}.<br>Killed before it stopped: ${kids} children, ${num(med,'first responder')}, ${num(nPress(),'journalist')} and ${ledger.length-kids-med-nPress()} other people.</p>${report(kind)}<div class="names"><div id="roll">${rows}</div></div><div class="go">Start again</div></div>`);
  else card(`<div><h2>All of Gaza is flat.</h2>${report(kind)}<p>${kids} children. ${num(med,'first responder')}. ${num(nPress(),'journalist')}. ${frozenN} froze to death. ${saved} pulled out alive.<br>Militants claimed: ${claimed}. Militants found: 0. People held responsible: 0.</p><div class="names"><div id="roll">${rows}</div></div><p>Whack-a-mole is a game. Every window was a home.<br>This may look like dark satire. Some people would say it is real.</p><div class="go">Start again</div></div>`);
  addPoster(kind==='bull'?kind:undefined);
  scrollN={t:performance.now()+800,dur:Math.max(16000,ledger.length*85),loop:1}; }
function tickCard(){ const r=$('roll'); if(!r||!scrollN) return; { const n=performance.now(); if(picking()) scrollN.t+=n-(scrollN.n||n); scrollN.n=n; } const k=clamp((performance.now()-scrollN.t)/scrollN.dur,0,1), h=Math.max(0,r.scrollHeight-r.parentElement.clientHeight); r.style.transform=`translateY(${-h*k}px)`; if(state==='between'&&performance.now()-scrollN.t>scrollN.dur+600) nextZone(); }
function introCard(){ phoneSet(false); phoneLook(); const small=isPhone(); $('black').style.opacity=.62; const was=mode; card(`<div class="start"><canvas class="glow" width="32" height="18"></canvas><div class="film_"><div class="said_"><button class="listen" data-say="Listen to the briefing with audio"><svg class="tape" aria-hidden="true"><rect width="100%" height="100%" rx="5"/><rect class="y" width="100%" height="100%" rx="5" pathLength="60"/></svg>${bandOn()}<span class="bunny" role="img" aria-label="A white rabbit with a sign: Collective punishment is a war crime">${BUNNY}</span><svg class="spk" viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M4 9v6h4l5 4.5v-15L8 9zM16 8.2a5 5 0 0 1 0 7.6M18.6 5.4a9 9 0 0 1 0 13.2"/><path class="q" d="M6 5h12v14H6z"/></svg><span>Listen to the briefing with audio</span></button></div></div>
  <div class="say"><h1>${CONF.title}</h1><p class="how"><b>The goal: erase Gaza from existence.</b><span>Keep the outrage within the acceptable level.</span><span>Maintain the popular support at home.</span><span>Keep the propaganda within the acceptable bullshit level.</span><span>To clear the level you need to clear the level and fulfill the ambulance quota.</span><span>Be careful not to hurt the donkey.</span></p></div>
  <div class="modes">${MODES.map((m,i)=>{ mode=m; const b=bestGet(); if(small) return i?'':`<button data-m="0"><b>${CONF.phone_says.button[0]}</b>${CONF.phone_says.button[1]}</button><p class="large">${CONF.phone_says.large_screen.join(' ')}</p>`; return `<button data-m="${i}"><b>${m.n}</b>${m.d}<small>${b.days?`Best: ${num(b.days,'day')}, ${usd(b.spent)} spent, outrage ${b.peak}%`:''}</small></button>`; }).join('')}</div>
  <footer><p class="fine">This may look like dark satire. Some people would say it is real.${matchMedia('(pointer:coarse)').matches&&!small?' Best played on a computer.':''}<br><u id="goAbout">About, the film, and what is real</u></p></footer></div>`); document.body.classList.add('start'); mode=was; for(const b of $('card').querySelectorAll('[data-m]')) b.onclick=e=>{ e.stopPropagation(); mode=MODES[+b.dataset.m]; advance(); }; if($('goAbout')) $('goAbout').onclick=e=>{ e.stopPropagation(); aboutShow(true); }; briefBehind(); }

// ---------- overlay: reticle, flight paths, who was inside ----------
const MONO='ui-monospace,"SF Mono",Menlo,Consolas,monospace'; const txt=(s,x,y,z,c,al='left',w='500')=>{ g.font=`${w} ${z}px ${MONO}`; g.textAlign=al; g.fillStyle=c; g.fillText(s,x,y); };
// You see what you did: the red circle fades out while the building under it falls, until the mouse moves on or 4.5 seconds are over.
let fell=null; function watching(){ if(!fell||T-fell.t>4.5||Math.hypot(mx-fell.mx,my-fell.my)>40) return false; const q=proj(fell.b.x,fell.b.h*.4,fell.b.z); return Math.hypot(q[0]-mx,q[1]-my)<U.lens.value/U.k*1.4; }
// Labels are drawn on the canvas, under the panels. So they step aside: down from the top panels, up from the bottom ones.
let labs=[], panels=[], capBox=null, mktBox=null; const hitsCap=(x,y,w,h)=>capBox&&x<capBox.right&&x+w>capBox.left&&y<capBox.bottom&&y+h>capBox.top; const panelsNow=()=>{ labs=[]; mktBox=$('mkt').getBoundingClientRect(); panels=[['meters',1],['quo',1],['tools',1],['pau',1],['ericPost',1],['weap',0],['moves',0],['phone',0],...(phone_?[['offer',1],['signal',1]]:[])].map(([id,top])=>[$(id).getBoundingClientRect(),top]).filter(q=>q[0].width>2); capBox=T<capT&&$('cap').textContent?$('cap').getBoundingClientRect():null; }, clearOf=(x,y,w,h)=>{ for(const [r,top] of panels) if(!r.lock&&x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top) y=top?r.bottom+6:Math.max(8,r.top-h-6); return y; };
// Prefer the pointer's right side. Try the other corners and gaps above and below reports.
function labelPosition(x,y,w,h,hover){
  const blocks=labs.concat(panels.map(([r])=>r),tvBox?[tvBox]:[],hover?[...$('stat').children].map(e=>e.getBoundingClientRect()).filter(r=>r.width):[]);
  if(open_>=0) blocks.push($('tray').getBoundingClientRect()); if(medals_) blocks.push($('medals').getBoundingClientRect());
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
function label(lines,x,y,al='left'){ g.font=`600 14px ${MONO}`; const w=Math.max(...lines.map(l=>{ g.font=`${l[1]?700:500} ${l[1]?15:13}px ${MONO}`; return g.measureText(l[0]).width; }))+22, h=lines.length*19+12; if(al==='center') x-=w/2; x=clamp(x,8,W-w-(W>760&&W<=1330?200:8)); y=clamp(y,8,H-h-8); if(al==='left'&&open_>=0){ const r=$('tray').getBoundingClientRect(); if(my>r.top&&x+w>r.left&&y+h>r.top&&r.left>w+16) x=r.left-w-8; } if(tvBox&&x+w>tvBox.left&&y<tvBox.bottom+6&&y+h>tvBox.top) y=tvBox.bottom+8; if(al==='center'&&mktBox&&x<mktBox.right+4&&y<mktBox.bottom&&y+h>mktBox.top) x=mktBox.right+8; /* beside the share prices, not under them */ y=clearOf(x,y,w,h); if(al==='center'&&open_>=0){ const r=$('tray').getBoundingClientRect(); if(x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top) return; } /* what it names is under the drawer */ if(al==='left'||paused||hitsCap(x,y,w,h)||panels.some(([r])=>r.lock&&x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top)||labs.some(l=>x<l.x+l.w&&x+w>l.x&&y<l.y+l.h&&y+h>l.y)) [x,y]=labelPosition(x,y,w,h,al==='left'); labs.push({x,y,w,h,al,s:lines[0][0]}); g.fillStyle=al==='left'?'rgba(8,7,7,.97)':'rgba(8,7,7,.8)'; g.fillRect(x,y,w,h); lines.forEach((l,i)=>txt(l[0],x+11,y+22+i*19,l[1]?15:13,l[2]||'#f3efe9','left',l[1]?'700':'500')); }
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
const blastR=w=>w.id==='demo'||w.id==='missile'?0:w.r*.62;
function groundRing(x,z,r){ let ok=true; g.beginPath(); for(let i=0;i<=44;i++){ const a=i/44*6.2832, q=proj(x+Math.cos(a)*r,.3,z+Math.sin(a)*r); if(!q[2]){ ok=false; break; } i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } return ok; }
function drawBlast(){
  const lock=!!pendingLock, w=WEAP[wi], r=blastR(w); if(state!=='play'||!aim||down?.drag&&!(lock&&w.len)||!lock&&(mx<-900||watching()&&!aim.ambulance)) return;
  if(aim.ambulance&&!airborne(w)) return; const at=aim.ambulance?[{x:amb.x,z:amb.z}]:plan?plan.drops:aim.b||aim.thing||refuse(aim.pt.x,aim.pt.z)?[]:[aim.pt];
  g.save();
  if(r) for(const o of at) if(groundRing(o.x,o.z,r)){ g.fillStyle=`rgba(255,59,48,${at.length>1?.07:lock?.2:.08})`; g.fill(); if(at.length===1){ g.strokeStyle=lock?'#ff5a48':'rgba(255,110,96,.65)'; g.lineWidth=lock?2.5:1.3; g.stroke(); } }
  // which way it goes over: away from the side that is hit
  const b=aim.b, k=plan?.push; if(b&&k){ const l=b.h*.8, s=2.2, a=V(b.x+k.nx*b.w/2,.3,b.z+k.nz*b.d/2), P=(u,v)=>proj(a.x+k.nx*u-k.nz*v,.3,a.z+k.nz*u+k.nx*v), Q=[P(1,-s),P(l-6,-s),P(l-6,-s*2.3),P(l,0),P(l-6,s*2.3),P(l-6,s),P(1,s)]; if(Q.every(q=>q[2])){ g.beginPath(); Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.closePath(); g.fillStyle=lock?'rgba(242,185,15,.8)':'rgba(242,185,15,.4)'; g.fill(); } }
  g.restore();
}
// with the target locked: what this one shot does, in one or two lines
function lockSays(){
  const p=plan; if(!p||!pendingLock) return []; const n=p.set.length, L=[], F=p.push&&p.one===pendingLock.b?fallsOn(p.one,p.push):[], left=p.one._need-1;
  if(p.donkey&&beeKnown) L.push([tooClose(),0,'#ff8f86']);
  if(p.w.id==='demo'||n===1) L.push([left<1?`${p.one.label} falls`:`${p.one.label}: ${left} more ${left===1?'hit':'hits'} after this`,0]); else L.push([`Hits ${n} buildings. ${p.down?`${p.down} ${p.down===1?'falls':'fall'}`:'None falls yet'}`,0]);
  if(eyePlan){ L.push([`In the centre, ×${EYE.times}: ${eyeLeft<1?'it falls':`${eyeLeft} more after this`}`,0,'#ffe14a']); if(beeKnown&&eyePlan.donkey&&!p.donkey) L.push(['But then it falls on BeeBee',0,'#ff8f86']); }
  if(p.push) L.push([F.length>2?`Dominoes: ${F.length+1} buildings in a row`:F.length?`It ${left<1?'falls':'will fall'} on ${F.map(b=>low1(b.label)).join(', then ')}`:`It ${left<1?'falls':'will fall'} into the street`,0,F.length?'#f2b90f':undefined]);
  if(F.length&&!CONF.outrage.building_knocked_down_by_another) L.push(['Only the first one costs outrage',0]);
  { const q=thingsIn(p.drops,p.w).filter(q=>thingHits(q).length).sort((a,b)=>b.h-a.h)[0]; if(q&&p.w.id!=='demo') L.push([`${q.n||THING[q.k].n}: ${low1(thingSays(q))}`,0,'#ffb27a']); }
  if(p.fire&&left<1) L.push([`Debris sets ${low1(p.fire.label)} on fire`,0,'#ffb27a']);
  if(p.unseen) L.push(UNSEEN()); if(p.w.len) L.push(['Turn the map to turn the run',0,'#f2b90f']);
  if(p.w.burn&&n>p.down) L.push([`${n-p.down>1?`Sets ${n-p.down} houses`:'Sets it'} on fire: then any hit brings ${n-p.down>1?'them':'it'} down`,0,'#ffb27a']); else if(p.set.some(alight)) L.push(['It burns: any hit brings it down',0,'#ffb27a']);
  if(p.w.clean) L.push([CLEAN?'Nobody is found, few people ask':'No bodies, no outrage',0,'#f2b90f']);
  if(p.ambulance&&p.ambulance!=='later') L.push([p.ambulance==='aimed'?'The ambulance is in the blast':'The ambulance is under it',0,'#f2b90f']);
  return L;
}
// Is this spot on the FIRE mark? An ambulance often stops right next to the building that is locked: a click on it locks it, it never fires at the building
function onFireMark(point,x,y){ if(!point) return false; const d=Math.hypot(point[0]-x,point[1]-y); return d<=lockR()&&!(d>7&&!pendingLock.ambulance&&castAt(x,y)?.ambulance); }
function drawLock(){
  if(state!=='play'||down?.drag&&!WEAP[wi].len) return;
  const point=lockPoint();
  if(point&&point[2]){
    const [x,y]=point;
    const over=onFireMark(point,mx,my);
    panels.push([{lock:true,x:x-22,y:y-22,left:x-22,top:y-22,right:x+22,bottom:y+22},0]);
    g.save(); if(!drawEye(x,y,over)){ g.fillStyle=over?'#ff2418':'rgba(20,12,12,.92)'; g.strokeStyle=over?'#fff':'#ffac92'; g.lineWidth=2;
    g.beginPath(); g.arc(x,y,over?21:18,0,Math.PI*2); g.fill(); g.stroke(); txt('FIRE',x,y+4,11,'#fff','center','700'); }
    g.restore();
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
// the people behind the number: first those in the building you point at, then the neighbours the blast reaches
// Little people where they are in the building: on their floor, at true size. Children are smaller and white, babies lie in cots. Whoever sleeps lies down.
function drawInside(p){
  const L=new Set(p.one&&p.one.state==='up'?[p.one,...p.set]:p.set); let n=0;
  g.save(); g.lineCap='round'; g.lineJoin='round';
  for(const b of L) for(const q of b.res){ if(!q.alive||q.ch.st||n>220) continue; const i=n++, baby=q.child&&q.age<1, h=q.child?baby?1.25:q.age<4?1.05:lerp(1.2,1.6,clamp((q.age-4)/11,0,1)):1.85, y0=b.tent?.1:q.ch.f*3.2+.2, still=CALM||baby||/asleep|sleeping|held/.test(q.act), go=still?0:Math.sin(T*.7+i*2.1)*.55, x=q.x+go;
    const a=proj(x,y0,q.z); if(!a[2]) continue; const c=proj(x,y0+h,q.z), H=a[1]-c[1]; if(H<2.5) continue; const at=castAt(a[0],(a[1]+c[1])/2); if(at&&at.b&&!L.has(at.b)) continue; // a house in front hides them
    if(baby){ drawCot(a[0],a[1],H,CALM?0:Math.sin(T*1.6+i)*.05); continue; }
    drawPerson(a[0],a[1],H,q.child?'#fff':'#ffd9a0',/asleep|sleeping/.test(q.act),still?0:Math.sin(T*5+i)*.5,q.child?q.age<4?.21:.17:.13); }
  g.restore(); }
// a cot: four rails and a bow at each end, the baby's head on the pillow, a blanket. It rocks a little
function drawCot(x,y,H,rock){ g.save(); g.translate(x,y); g.rotate(rock); const w=H*.62, u=Math.max(1,H*.07), wood='#ffd9a0', dark='rgba(12,10,10,.75)';
  const frame=()=>{ g.beginPath(); for(const s of [-1,1]){ g.moveTo(s*w,0); g.lineTo(s*w,-H*.82); } g.moveTo(-w,-H*.16); g.lineTo(w,-H*.16); g.moveTo(-w,-H*.56); g.lineTo(w,-H*.56); if(H>9) for(let k=-2;k<3;k++){ g.moveTo(k*w/3,-H*.16); g.lineTo(k*w/3,-H*.56); } g.stroke(); };
  g.fillStyle=dark; g.fillRect(-w,-H*.6,w*2,H*.46); g.fillStyle='#fff'; g.beginPath(); g.ellipse(w*.28,-H*.42,w*.58,H*.2,0,0,7); g.fill(); g.strokeStyle=dark; g.lineWidth=u+Math.min(2,H*.1); frame();
  g.strokeStyle=wood; g.lineWidth=u; frame(); g.fillStyle=dark; g.beginPath(); g.arc(-w*.5,-H*.62,H*.2+Math.min(1.2,H*.06),0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(-w*.5,-H*.62,H*.2,0,7); g.fill(); g.restore(); }
function drawPerson(x,y,H,col,lying,step,head=.13){ g.save(); g.translate(x,y); if(lying){ g.rotate(-Math.PI/2); g.translate(0,H*.5); }
  const r=H*head, w=Math.max(1.3,H*.15), draw=()=>{ g.beginPath(); g.moveTo(0,-H*.68); g.lineTo(0,-H*.36); g.moveTo(0,-H*.36); g.lineTo(-H*.13-step*H*.1,0); g.moveTo(0,-H*.36); g.lineTo(H*.13+step*H*.1,0); g.moveTo(-H*.2,-H*.4+step*H*.07); g.lineTo(0,-H*.64); g.lineTo(H*.2,-H*.4-step*H*.07); g.stroke(); g.beginPath(); g.arc(0,-H+r,r,0,7); g.fill(); };
  g.strokeStyle=g.fillStyle='rgba(12,10,10,.75)'; g.lineWidth=w+Math.min(2.4,H*.12); draw(); g.beginPath(); g.arc(0,-H+r,r+Math.min(1.2,H*.06),0,7); g.fill(); g.strokeStyle=g.fillStyle=col; g.lineWidth=w; draw(); g.restore(); }
function overlay(){ drawOverlay(); capGivesWay(); }
// what a strike on people in the open would do: no building, but the same two lines
// one line for each bar, in the colour of the bar
const UNSEEN=()=>['Night: nobody sees it. No outrage, no support',0,'#9ab8f5'];
const heatSays=h=>[`Outrage +${h>0?Math.max(1,Math.round(h)):0}%${outrage+h>=mode.lim?', over the limit':''}`,0,'#ff3b30'];
function openAim(pt){ const w=WEAP[wi], n=crowd.filter(c=>inBlast(c,pt.x,pt.z,w)).length, t=trucksAt(pt.x,pt.z,w.r).length, h=unseen(w)?0:(((n+t*2)*HEAT*(T<dampT?.5:1)+(t&&!feedOff?FEED.outrage:0))*liveMul()+LAUNCH*liveMul())*fatigue()*(w.clean?CLEAN:1); return [['There is no building to hit',0,'rgba(243,239,233,.7)'],[`Naza: ${n+t*2} expected dead`,0,'#ff8f86'],heatSays(h)]; }
function drawOverlay(){ panelsNow(); g.setTransform(DPR,0,0,DPR,0,0); g.clearRect(0,0,W,H); const col=expose?'#ffc98a':'#ff3b30';
  if(zone&&zone.rain&&state!=='end'){ g.strokeStyle='rgba(200,215,235,.17)'; g.lineWidth=1; g.beginPath(); for(let i=0;i<170;i++){ const x=(i*97.3+T*90)%(W+60)-30, y=(i*181.7+T*(900+i%7*60))%(H+60)-30; g.moveTo(x,y); g.lineTo(x-3,y+17); } g.stroke(); }
  if(state==='last'){ if(last) drawAway((performance.now()-last)/1000); return; }
  if(state==='end'){ if(last) return; const t=performance.now()-over; if(t<TR){ drawTrophies(t); return; } if(t<TE){ drawTears(t-TR); return; } if($('card').style.display!=='flex') endCard('end'); return; }
  drawCash(); drawBlast(); placeTag(); drawLineTag(); if(!pendingLock) drawLock();
  drawHeat();
  // the people inside
  if(state==='play'&&plan&&(aim||pendingLock)&&!nv) drawInside(plan); // with night vision everybody is drawn already
  if(state==='play'){ const S=new Set(plan?plan.set:[]); for(const b of builds){ if(b.state!=='up') continue; const q=proj(b.x,b.h+1.4,b.z); if(!q[2]) continue; let barY=q[1]-4;
    if(pendingLock?.b===b){
      const [x,y]=lockPoint();
      if(Math.abs(q[0]-x)<60&&barY>y-60&&barY<y+22) barY=y-61;
    }
    { const hurt=pendingLock&&plan?plan.set.includes(b)?b._dm:plan.falls.includes(b)?b.hp:0:0; lifeBar(q[0],barY,Math.max(24,b.hp0*9),b.hp0,alight(b)?1:Math.max(0,b.hp),barCol(b),hurt); heatCount(b,q[0]+Math.max(24,b.hp0*9)/2+7,barY); } if(b.sym&&(paused||S.has(b)||b.hp<b.hp0)) label([[b.label,0]],q[0],q[1]-42,'center'); }
    { const f=frontier(); if(f&&T>4){ const q=proj(f.x,f.h+1.4,f.z); q[1]=Math.max(q[1],W<1331?208:158); if(q[2]&&!lineCan()&&!markerCovered(q[0],q[1])){ g.fillStyle='#f2b90f'; g.beginPath(); g.moveTo(q[0]-8,q[1]-24); g.lineTo(q[0]+8,q[1]-24); g.lineTo(q[0],q[1]-11); g.fill(); } } }
    for(const b of builds) if(b.burn&&b.state==='up'){ const q=proj(b.x,b.h+2,b.z); if(q[2]) label([[expose?`On fire. ${b.res.filter(p=>p.alive).length} people are inside`:'On fire. Nobody aimed at it',0,'#ffb27a']],q[0],q[1]-60,'center'); }
    if(live&&live.b.state==='up'){ const b=live.b,q=proj(b.x,b.h+4,b.z), on=onAir(); if(q[2]) label([[on?`● Live on TV: ×${CONF.outrage.on_television} in the whole area${b.hosp?`, ×${CONF.outrage.hospital_on_television} here`:''}`:T<netT?'Journalist, no internet':'Journalist, filming',on?1:0,on?'#ff3b30':undefined]],q[0],q[1]-(b.sym?74:46),'center'); } }
  // where it is going
  for(const s of shots){ g.strokeStyle=col; g.lineWidth=1.6; g.setLineDash([5,6]); g.globalAlpha=.85; g.beginPath(); let n=0; for(let k=0;k<=24;k++){ const u=lerp(s.u||0,1,k/24), p=s.at(u,_cp), q=proj(p.x,p.y,p.z); if(!q[2]) continue; n++?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } g.stroke(); g.setLineDash([]); const q=proj(s.tp.x,s.tp.y,s.tp.z), r=6+22*(1-clamp((T-s.t0)/s.dur,0,1)); g.beginPath(); g.arc(q[0],q[1],r,0,7); g.stroke(); g.globalAlpha=1; }
  if(amb&&state==='play'){ const q=proj(amb.x,4,amb.z), e=proj(eric.x,2.6,eric.z), up=Math.abs(e[0]-q[0])<170&&Math.abs(e[1]-q[1])<40; label([[expose?(amb.st==='dig'?'Paramedics, digging':'Ambulance'):quotaLeft()?`Ambulance. Quota: ${quota.n} of ${quota.of}`:'Ambulance. Quota filled',0,!expose&&quotaLeft()?'#f2b90f':undefined]],q[0],up?Math.min(q[1]-44,e[1]-86):q[1]-44,'center'); g.fillStyle=col; g.beginPath(); g.moveTo(q[0]-5,q[1]-9); g.lineTo(q[0]+5,q[1]-9); g.lineTo(q[0],q[1]-2); g.fill(); }
  if(wed&&!wed.over&&!wed.hit&&state==='play'){ const q=proj(wed.x,5.6,wed.z); label([[expose?`${wed.bride.name} and ${wed.groom.name} are getting married`:'Wedding. Bonus: 500 points',0,'#f2b90f']],q[0],q[1]-30,'center'); }
  if(state==='play'){ const near_=beeKnown&&donkeyRisk()?plan?plan.donkeys:donkeysHit([aim.pt],WEAP[wi],[],null):[];
    for(const e of donkeys){ if(phone_||Math.abs(e.x)>HX) continue; const q=proj(e.x,2.6,e.z); label([[e===pal?friend().name:donkeyName(),0]],q[0],q[1]-46,'center'); if(!near_.includes(e)) continue;
      g.save(); g.globalAlpha=CALM?1:.65+.35*Math.sin(performance.now()*.012);
      g.strokeStyle='#ff3b30'; g.lineWidth=2; g.strokeRect(q[0]-31,q[1]-17,62,13); g.restore();
    } }
  { const f=feeds.filter(f=>!f.hit&&Math.abs(f.x)<HX), n=f.length?queue().length:0; if(f.length&&state==='play'){ const q=proj(f.reduce((s,f)=>s+f.x,0)/f.length,4,feedZ()); if(q[2]) label([[`Food convoy${n?`, ${num(n,'person').replace('persons','people')}`:''}`,0,'#f2b90f']],q[0],q[1]-34,'center'); } }
  if(truck&&state==='play'){ const q=proj(truck.x,3,truck.z); label([[expose?truck.b:truck.a,0]],q[0],q[1]-44,'center'); }
  // who lived there
  if(lastHit&&state!=='between'){ const a=T-lastHit.t; if(a>5.2) lastHit=null; else if(a>.5){ const D=lastHit.bs.filter(b=>b.state==='down'); if(D.length){ let n=0,k=0; for(const b of D){ n+=b.total; k+=b.kids; } const q=proj(lastHit.x,9,lastHit.z); g.globalAlpha=clamp((5.2-a)*2,0,1)*clamp((a-.5)*3,0,1); label([[D.length===1?`${n} ${n===1?'person':'people'} no longer live${n===1?'s':''} there.`:`${n} people no longer live in those ${D.length} ${D[0].tent?'rows of tents':'buildings'}.`,1],[`${k} children.${D.some(b=>b.out)?` ${D.reduce((s,b)=>s+(b.out||0),0)} people got out.`:''}${D.some(awayN)?` ${D.reduce((s,b)=>s+awayN(b),0)} were not at home.`:''}`,0]],q[0],Math.max(q[1]-96,112),'center'); g.globalAlpha=1; } } }
  floats=floats.filter(f=>T-f.t<4.5); for(const f of floats){ const q=proj(f.x,f.y,f.z), a=T-f.t; g.globalAlpha=clamp((4.5-a)*2,0,1); label([[f.s,1]],q[0],q[1]-40-a*5,'center'); g.globalAlpha=1; }
  drawDrop(); drawGifts(); drawAlone(); drawRamp(); if(pendingLock) drawLock(); drawEyeFx();
  if(state==='play'&&!phone_&&mx>-900&&!down?.drag&&!pendingLock){ g.strokeStyle='#fff'; g.lineWidth=1.5; g.beginPath(); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ g.moveTo(mx+a*6,my+b*6); g.lineTo(mx+a*15,my+b*15); } g.stroke(); g.fillStyle='#fff'; g.fillRect(mx-1,my-1,2,2);
    if(aim?.ambulance&&!brokeT){
      const note=!U.sel.value[AMB_ID]?`${WEAP[wi].name} needs a building`:`${amb.crew} paramedics`, p=plan;
      label([['Ambulance',1],[note,0],...(p?[[`The blast also hits ${p.set.length===1?low1(p.one.label):p.set.length+' buildings'}`,0],[`Naza: ${p.naza+amb.crew} expected dead`,0,'#ff8f86']]:[])],mx+26,my+20);
    } else if(aim?.thing&&!brokeT&&!(plan&&WEAP[wi].len)){ // a strip is about the whole strip, not about the one thing under the mouse
      const p=aim.thing, L=thingHits(p), also=plan?plan.set.filter(b=>!L.includes(b)):[], n=Math.round(thingNaza(p)+(plan?plan.naza:0));
      if(p.box){ const q=proj(p.x,p.h/2,p.z), e=proj(p.x,p.h,p.z), s=clamp(Math.abs(e[1]-q[1])+8,16,120); g.strokeStyle='#ffd23a'; g.lineWidth=2; for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ g.beginPath(); g.moveTo(q[0]+a*s,q[1]+b*(s-9)); g.lineTo(q[0]+a*s,q[1]+b*s); g.lineTo(q[0]+a*(s-9),q[1]+b*s); g.stroke(); } }
      label([[p.n||THING[p.k].n,1],[thingSays(p),0,L.length?'#ffb27a':undefined],...(also.length?[[`The blast also hits ${also.length===1?low1(also[0].label):also.length+' buildings'}`,0]]:[]),...(n?[[`Naza: ${n} expected dead`,0,'#ff8f86']]:[])],mx+26,my+20);
    } else if(aim&&!plan&&!watching()){ const C=crowd.filter(c=>c.go&&Math.hypot(c.x-aim.pt.x,c.z-aim.pt.z)<9); if(C.length) label([[`${num(C.length,'person').replace('persons','people')} here`,1],...(expose?C.slice(0,5).map(c=>[`${who(c.p)} — ${c.p.act}`,0,c.p.child?'#fff':'#ffd9a0']):[[C.some(c=>c.kind==='wed')?'Dancing at a wedding. Bonus: 500 points':C.some(c=>c.kind==='aid')?'Waiting for flour':C.some(c=>c.kind==='clear')?'Clearing the road with their hands':'Running away',0],...openAim(aim.pt)])],mx+26,my+20); }
    if(aim&&plan&&(!aim.thing||WEAP[wi].len)&&!brokeT){ const p=plan,o=p.one,w=p.w,L=[]; if(expose&&p.set.length===1){ L.push([o.label,1],[p.n===1?'1 person is inside':`${p.n} people are inside`,0]); o.res.filter(p=>p.alive).slice(0,6).forEach(p=>L.push([`${who(p)} — ${p.act}`,0,p.child?'#fff':'#ffd9a0'])); }
      else { const m1=w.id==='missile'||p.set.length===1; L.push([m1?`${o.label}${o.tent?'':`, ${num(o.fl,'floor')}`}`:`${p.set.length} buildings`,1],[`${p.n} inside, ${p.kids===1?'1 of them a child':p.kids+' of them children'}`,0],[`Naza: ${p.naza} expected dead`,0,'#ff8f86']); { const a=p.set.reduce((n,b)=>n+awayN(b),0); if(a) L.push([`${a} more ${a===1?'is':'are'} sleeping ${nightPlace()}`,0]); } if(p.donkey&&beeKnown) L.push([tooClose(),0,'#ff8f86']); { const f=m1&&o.res?o.res.filter(q=>q.runs&&q.alive).length:0; if(f) L.push([`${f} of them ran here from another area`,0]); } if(m1&&o.warned) L.push([`${o.out||0} got out`,0]); if(w.id==='carpet') L.push(['One news story for the whole run.',0]); if(p.w.clean) L.push(['No trace. Not added to the count.',0,'#f2b90f']); if(p.tons>=1) L.push([`Scrap: ${Math.round(p.tons)} tonnes, ${usd(p.tons*PRICE)}`,0,'rgba(243,239,233,.7)']); { const q=p.set.reduce((n,b)=>n+awayQ(b),0); if(q) L.push([`${q} more ${q===1?'is':'are'} queueing for food`,0]); } if(p.inQueue||p.trucks) L.push([`It hits the food convoy: ${num(p.inQueue,'person').replace('persons','people')} in the queue`,0,'#ffb27a']); if(p.out>p.inQueue) L.push([`${num(p.out-p.inQueue,'person').replace('persons','people')} outside, in the open`,0]); const nd=o._need; if(m1&&p.set.length>1) L.push([`Damages ${num(p.set.length-1,'neighbour')} too`,0,'rgba(243,239,233,.7)']); if(p.pk>=0) L.push([`${PART[p.pk]}: ${PSAY[p.pk]}`,0]); if(p.falls.length) L.push([p.falls.length>2?`Dominoes: ${p.falls.length+1} buildings in a row`:`It will fall on ${p.falls.map(b=>low1(b.label)).join(', then ')}`,0,'#fff']); if(p.ambulance) L.push([FATE[p.ambulance],0,p.ambulance==='aimed'?'#ffb27a':'#f2b90f']); if(m1&&p.fire) L.push([`${p.one._need<=1?'Debris sets':'When it falls, debris sets'} ${low1(p.fire.label)} on fire`,0,'#ffb27a']); if(p.wed) L.push(['There is a wedding next to it',0,'#fff']); L.push([!m1?`${p.down} of ${p.set.length} come down`:nd<=1?'One hit brings it down':`Needs ${nd} hits, ${usd(nd*w.cost)}`]); L.push(p.unseen?UNSEEN():heatSays(p.heat)); if(p.sup>=.5) L.push([`Support at home +${Math.round(p.sup)}%`,0,'#77e3a6']); if(w.len) L.push(['Turn the map to turn the run',0,'rgba(243,239,233,.7)']); else if(!o.warned) L.push([`W warns them, ${usd(WARN)}`,0,'rgba(243,239,233,.7)']); }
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
    if(down.drag){ if(down.pan){ panBy(mx-down.lx,my-down.ly); down.lx=mx; down.ly=my; } else { camAt=down.a-dx*.006; tiltTo(down.p+dy*.004); } }
  }
});
// Hold Shift and move the mouse: the view turns, without a button. What you pointed at stays marked, so you can look at it from every side.
// Shift with a number buys. Until Shift is let go, the mouse does not turn the view then.
let turn=null, turnOff=false; const turning=()=>!!turn?.on;
addEventListener('pointermove',e=>{
  if(!e.shiftKey||down||turnOff||about_||state!=='play'){ turn=null; if(!e.shiftKey) turnOff=false; return; }
  if(!turn){ turn={x:e.clientX,y:e.clientY,a:camAt,p:camPt,on:false,aim:aim?.b?aim:null}; return; }
  const dx=e.clientX-turn.x, dy=e.clientY-turn.y;
  if(!turn.on){ if(Math.hypot(dx,dy)<8) return; Object.assign(turn,{on:true,x:e.clientX,y:e.clientY}); return; }
  camAt=turn.a-dx*.006; tiltTo(turn.p+dy*.004);
});
addEventListener('keyup',e=>{ if(e.key==='Shift'){ turn=null; turnOff=false; } });
cv.addEventListener('pointerdown',e=>{
  if(e.button!==0||down||proNear(e.clientX,e.clientY)) return;
  mx=e.clientX; my=e.clientY;
  down={x:mx,y:my,lx:mx,ly:my,id:e.pointerId,a:camAt,p:camPt,pan:e.shiftKey&&state==='play',t:performance.now()}; // with Shift the map moves, without it the view turns
  if(e.isTrusted) cv.setPointerCapture(e.pointerId);
});
addEventListener('pointercancel',e=>{ if(down?.id===e.pointerId) down=null; });
addEventListener('blur',()=>{ down=turn=null; });
addEventListener('pointerup',e=>{
  const d=down;
  if(!d||d.id!==e.pointerId) return;
  down=null;
  if(d.drag||e.button!==0||Math.hypot(e.clientX-d.x,e.clientY-d.y)>7) return;
  if(state==='end'||state==='last'){ advance(); return; }
  if(state!=='play') return; if(phone_){ nope(...CONF.phone_says.tap); return; }
  const point=lockPoint();
  if(point&&point[2]&&onFireMark(point,d.x,d.y)){
    if(!empty(wi)&&loadIn(wi)>0){ noLoad(); return; }
    const a=pendingLock, eye=eyeHit(a,d.t); pendingLock=null;
    if(fire(a.pt,a.ambulance,null,eye)){
      if(eye) eyeDone(a,point[0],point[1]);
      mark={id:fired,pt:a.pt,b:a.b,t:T,chase:a.ambulance};
      hinted=Math.max(hinted,1);
    }
    return;
  }
  if(overDrop(d.x,d.y)){ openDrop(); return; }
  if(overLine(d.x,d.y)){ pendingLock=null; moveLine(); return; }
  pendingLock=null;
  const a=castAt(d.x,d.y);
  if(!a) return; // the sky
  { const no=refuse(a.pt.x,a.pt.z); if(no){ nope(...no); return; } }
  if(needsTarget(WEAP[wi],a.pt,a.ambulance)){ nope(...NO_TARGET); return; }
  if(ammo[wi]<1||(!a.b&&!airborne(WEAP[wi]))){ fire(a.pt,a.ambulance); return; }
  pendingLock={...a,weapon:wi,t0:performance.now()}; mark=null; brokeT=0;
});
cv.addEventListener('pointerleave',()=>{ if(!down) mx=my=-999; }); addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{ if(onUI(e)) return; camZt=clamp(camZt*Math.exp(-(e.deltaY||e.deltaX)*.0012),.6,3.2); },{passive:true});
const TR=9600, TE=22500; function advance(){ if(state==='stop') stopGo(); else if(state==='last') flyAway(); else if(state==='intro'){ if(wiping||begun&&loading_) return; const go=()=>{ document.body.classList.remove('done'); $('black').style.opacity=0; startGame(); }; if(begun) loadMode(go); else go(); } else if(state==='halt'||state==='end'){ if(state==='end'){ const t=performance.now()-over; if(t<TE){ if(t>1500&&(t<TR||t>TR+1200)) over=performance.now()-(t<TR?TR:TE); return; } if(!last){ lastLook(); return; } if(performance.now()-last<900) return; last=0; } document.body.classList.remove('done'); clearAir(); buildZone(0); lineReset(); state='intro'; syncMode(null); introCard(); } else if(state==='between') nextZone(); }
function pauseToggle(){ if(state!=='play') return; paused=!paused; uiTools(); sfx.ok(); }
let picked=false; const picking=()=>!!String(getSelection()); addEventListener('pointerdown',()=>{ picked=picking(); },true);
$('card').addEventListener('click',e=>{ if(leaveSong&&!e.target.closest('.go')) return; if(state!=='intro'&&(e.target.closest('button,.go')||!picked&&!picking())) advance(); });
function toggleExpose(){ expose=!expose; uiTools(); if(expose&&lastTruth&&capT>T-4){ $('cap').children[1].textContent=lastTruth; $('cap').style.opacity=1; capT=Math.max(capT,T+6); } else if(!expose) $('cap').children[1].textContent=''; }
// a button that was clicked keeps no frame around it. Reached with the keyboard, it does.
addEventListener('click',e=>{ if(e.detail>0) e.target.closest?.('button')?.blur(); });
$('bE').title='What is true behind each statement, and the deaths that are not counted.';
$('bE').onclick=toggleExpose; $('bS').onclick=toggleSound; $('bP').onclick=pauseToggle; $('bX').onclick=()=>devToggle(); let about_=false; function aboutShow(v){ about_=v; $('about').style.display=v?'block':'none'; trailer(v); if(v) $('about').scrollTop=0; briefAbout(v); } $('bA').onclick=()=>aboutShow(!about_); $('aboutX').onclick=()=>aboutShow(false);
// The number of the weapon you already hold buys one more of it.
addEventListener('keydown',e=>{ if(e.metaKey||e.ctrlKey||e.altKey) return; const k=e.key.toLowerCase(); if(phone_&&state==='play'&&!['m','v','u',' ','escape','arrowleft','arrowright'].includes(k)) return; if(scope){ if(k==='escape') return closeScope(); if(k==='enter') return void scopeFire(); } if(look_&&satireKey(k)) return; if((about_||look_)&&k!=='escape'||state==='stop'&&!['m','escape','enter',' '].includes(k)) return; if(k==='m') toggleSound(); if(k==='t') toggleExpose(); if(/^Digit[1-8]$/.test(e.code)&&e.shiftKey){ turn=null; turnOff=true; buy(e.code[5]-1); } else if(k>='1'&&k<='8'){ if(k-1!==wi||state!=='play'||mode.rich) pickWeap(k-1); else if(!e.repeat) buy(wi); } if(k==='e') buy(wi); if(k==='x') devToggle(); const ci='asdfg'.indexOf(k); if(ci>=0) drawer(ci); if(k==='w') sendWarning(); if(k==='b') takeOffer(); if(k==='v') lookAt(); if(k==='j') treatDriver(); if(k==='u') satire(); if(k==='escape'){ if(look_) lookAway(); else if(about_) aboutShow(false); else if($('dev').style.display==='block') devToggle(); else if(medals_) medals(false); else if(open_>=0) shut(); else { pendingLock=null; mark=null; down=null; } } if(k==='l') moveLine(); if(k==='p'&&state==='play') openDrop(); if(k==='n') nightVision(); if(k==='h') medals(); if(k==='c'&&state==='play') cutNet(); const go={arrowleft:[1,0],arrowright:[-1,0],arrowup:[0,1],arrowdown:[0,-1]}[k]; if(go&&e.shiftKey){ if(state==='play') panBy(go[0]*120,go[1]*120); } else if(k==='arrowup'||k==='arrowdown') tiltTo(camPt+(k==='arrowup'?.12:-.12)); else if(k==='arrowleft'||k==='arrowright'){ const s=k==='arrowleft'?-1:1; if(open_>=0&&!$('tray').querySelector('nav').hidden) flip(s); else camAt+=.2*s; } if(k===' '&&state==='play'){ e.preventDefault(); if(!e.repeat) pauseToggle(); if(document.activeElement.blur) document.activeElement.blur(); } else if((k==='enter'||k===' ')&&document.activeElement.tagName!=='BUTTON'){ e.preventDefault(); advance(); } });
addEventListener('resize',resize);

// ---------- frame ----------
let lt=0, slow=0, slowT=1;
function view(dt){ if(phone_&&!down) mx=my=-999; exT+=((expose?1:0)-exT)*(1-Math.exp(-6*dt)); U.ex.value=exT; nightView(dt); for(const m of FAC) m.emissiveIntensity=exT*1.5+(zone.camp?.5:zone.lamps||0)+(1-dayLight)*.42; if(state==='intro') drift+=dt*.03; if(state==='clear') drift+=dt*.05; updateCam(dt);
  const point=lockPoint();
  lineHot=!down?.drag&&!turning()&&!onFireMark(point,mx,my)&&overLine(mx,my);
  dropHot=!down?.drag&&!turning()&&!onFireMark(point,mx,my)&&overDrop(mx,my); if(dropHot) lineHot=false;
  const cursor=down?.drag||turning()?'grabbing':lineHot||dropHot?'pointer':point?(onFireMark(point,mx,my)?'pointer':'crosshair'):'';
  if(cv.style.cursor!==cursor) cv.style.cursor=cursor;
  aim=point?pendingLock:lineHot||dropHot?null:turning()?turn.aim?.b.state==='up'?turn.aim:null:state==='play'&&mx>-900&&!down?.drag?castAt(mx,my):null;
  if(phone_) aim=null;
  if(mark&&!lockText()) mark=null;
  const src=aim;
  eyeLook(src); plan=src?.ambulance?ambPlan():src?planAt(src):null;
  const on=state==='play'&&!phone_&&mx>-900&&(!watching()||aim?.ambulance);
  U.cyb.value=on?Math.min(1,U.cyb.value+.12):state==='play'&&mx>-900?Math.max(0,U.cyb.value-.08):0;
  U.cur.value.set((point?point[0]:mx)*U.k,(H-(point?point[1]:my))*U.k);
  U.lens.value=clamp(Math.min(W,H)*.2,80,190)*U.k;
  U.sel.value.fill(0); U.sec.value.w=0;
  if(aim?.ambulance&&airborne(WEAP[wi])){
    U.sel.value[AMB_ID]=1;
    U.scan.value[AMB_ID].set(amb.x,amb.z,0,0);
  }
  const near=on&&src&&!src.ambulance&&WEAP[wi].id!=='demo'&&(plan||src.thing)?thingsIn(plan?plan.drops:[src.thing],WEAP[wi],src.thing):[]; showThings(near);
  for(const p of near) for(const b of thingHits(p)) U.sel.value[b.n]=1;
  if(plan){
    if(plan.w.id==='missile'&&src.b&&!pendingLock) U.sel.value[src.b.n]=1;
    else for(const b of plan.set) U.sel.value[b.n]=1;
    for(const o of plan.set) if(U.sel.value[o.n])
      U.scan.value[o.n].set(o.x,o.z,o.tent?0:o.w/2,o.d/2);
    const k=plan.pk, b=src.b;
    if(k>=0) U.sec.value.set(b.n,b.h*k/3,k===2?b.h+6:b.h*(k+1)/3,1);
  }
}
function frame(ts){ requestAnimationFrame(frame); let dt=Math.min(.05,(ts-lt)/1000||.016); const real=ts-lt; lt=ts; if(document.hidden||loading_||pressDesk.busy) return; if(real>30&&real<400) slow++; else slow=Math.max(0,slow-1.5); if(slow>70&&quality>.55){ quality-=.15; slow=0; resize(); }
  // reading in a drawer slows time, but never while something you launched is under way
  const real_=dt; if(about_||look_||state==='stop'||paused&&state==='play') dt=0; { const want=!mode.clock&&open_>=0&&overTray&&!shots.length&&!jets.length&&!falling.length?.3:1; slowT+=(want-slowT)*(1-Math.exp(-7*dt)); } update(dt*slowT); view(about_||look_?0:real_); syncCrowd(); rageView(real_); glitchView(real_); render(); tvRender(); scopeStep(real_); overlay(); tvHole(); uiTick(); proStep(real_); tickCard();
  if(phone_) return;
  if(state==='play'&&hinted===1&&T>capT+1){ hinted=2; hint('Outrage overseas rises with every death. Open a drawer and explain it. But every step back costs support at home.'); hintAt=T; } if(state==='play'&&hinted===2&&!paused&&T>hintAt+14&&!mode.clock&&!spTold){ spTold=1; hint('Press Space to stop the world and think. Hold Shift and move the mouse to turn the map. Hold Shift and drag to move it.'); } if(state==='play'&&hinted===2&&wi===2){ hinted=3; hint('Turn the map to turn the bombing run. Hold Shift and move the mouse, or use the arrow keys.'); } }
let hintAt=0, spTold=0;
/*G4*/
// everything that takes long. The page does it once the loader is on the screen; the tests do it at once.
const setUp=()=>{ buildZone(0); resize(); uiTools(); uiWeap(); uiTray(); $('land').innerHTML=strip(); $('lv').innerHTML='<i></i>'.repeat(LIVES); lineReset(); openingScreen(); updateCam(0); warmUp(); };
/*BOOT*/opening();
