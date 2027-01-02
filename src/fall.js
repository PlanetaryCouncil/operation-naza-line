// ---------- how a building comes down. The graphics card does the work ----------
// A building is about a thousand pieces: quarters of wall panels, plates of floor, balconies, furniture, tanks on the roof.
// Each piece has a position, a turn, a speed and a spin. They live in textures (one pixel for each piece), and a shader moves
// all of them at once: gravity, contact with the ground, the pile, other houses, friction, sleep.
// JavaScript only does the storeys: a dozen numbers for each building, one falling onto the next with its momentum.
// When everything lies still the result is read back once and the ruin is an ordinary model again.
// A piece meets a house with 26 points of its own surface, so it tips over the edge of a roof, turns when a corner catches, and never
// ends inside a wall. What lies on a roof wakes up and comes down when that house falls (ride, loosen).
// None of this may decide anything in the game: in sim it does not run.
const AW=512, AH=192, FHT=3.2, HC=.5, GR=11, NB=14, SN=18;
let SA=null, SB=null, SK=null; const rowsUsed=new Uint8Array(AH), falling=[];
const GU={tP:{value:null},tQ:{value:null}};
const GLROT='vec3 rotq(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }';
// every material that draws a building follows its piece. aP: number of the piece (0: none), and its centre
const GPUV=`attribute vec4 aP; uniform highp sampler2D tP,tQ; varying float vDu; ${GLROT}
vec4 pcP=vec4(0.),pcQ=vec4(0.,0.,0.,1.); void piece(){ vDu=0.; if(aP.x<.5) return; int i=int(aP.x-.5); ivec2 k=ivec2(i%${AW},i/${AW}); pcP=texelFetch(tP,k,0); pcQ=texelFetch(tQ,k,0); vDu=smoothstep(.1,2.4,abs(pcP.w))*(.3+.45*fract(aP.x*.618)); }`;
const PIECE_P='if(aP.x>.5){ transformed=pcP.xyz+rotq(pcQ,transformed-aP.yzw); }', PIECE_N='piece(); if(aP.x>.5) objectNormal=rotq(pcQ,objectNormal);', DUSTC=[.62,.60,.57];
for(const m of [...FAC,CON,PLAIN]) m.onBeforeCompile=s=>{ s.uniforms.tP=GU.tP; s.uniforms.tQ=GU.tQ;
  s.vertexShader=GPUV+'\nattribute float dead; varying float vDead;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+PIECE_N).replace('#include <begin_vertex>','#include <begin_vertex>\n vDead=dead; '+PIECE_P);
  s.fragmentShader='varying float vDead,vDu;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${DUSTC.join()})*(.3+.7*dot(diffuseColor.rgb,vec3(.33))),vDu);`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=1.-max(vDead,vDu);'); };
const DEPTHM=new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:GU,vertexShader:GPUV+'\nvoid main(){ piece(); vec3 transformed=position; '+PIECE_P+' gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }',fragmentShader:'#include <packing>\nvarying float vDu; void main(){ gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }'});

const vec4s=n=>Array.from({length:n},()=>new T3.Vector4());
const SU={tP:{value:null},tQ:{value:null},tV:{value:null},tO:{value:null},tA:{value:null},tB:{value:null},h:{value:0},pr:{value:0},front:{value:0},th:{value:0},om:{value:0},over:{value:0},kill:{value:0},top:{value:1},F:{value:1},kb:{value:0},topple:{value:0},nN:{value:0},bx:{value:new T3.Vector4()},dir:{value:new T3.Vector2()},piv:{value:V()},sy:{value:new Float32Array(SN)},sv:{value:new Float32Array(SN)},nb:{value:vec4s(NB)},nh:{value:vec4s(NB)},im:{value:vec4s(3)},iv:{value:new Float32Array(3)}};
const SIMM=new T3.ShaderMaterial({glslVersion:'300 es',uniforms:SU,depthTest:false,depthWrite:false,vertexShader:'void main(){ gl_Position=vec4(position.xy,0.,1.); }',fragmentShader:`
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D tP,tQ,tV,tO,tA,tB; uniform float h,pr,front,th,om,over,kill,top; uniform int F,kb,topple,nN; uniform vec4 bx; uniform vec2 dir; uniform vec3 piv; uniform float sy[${SN}],sv[${SN}]; uniform vec4 nb[${NB}],nh[${NB}],im[3]; uniform float iv[3];
layout(location=0) out vec4 oP; layout(location=1) out vec4 oQ; layout(location=2) out vec4 oV; layout(location=3) out vec4 oO;
${GLROT}
vec4 qmul(vec4 a,vec4 b){ return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz)); }
float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 h3(float s){ return fract(sin(vec3(s*91.7,s*217.3,s*517.9))*vec3(43758.5,22578.1,19642.3))*2.-1.; }
float vn2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
float heap(vec2 p,vec4 b,float t){ vec2 e=abs(p-b.xy)/b.zw; float k=max(e.x,e.y); if(k>1.25) return 0.; return t*(1.-smoothstep(.35,1.2,k))*(.62+.75*vn2(p*.55)); }
float pile(vec2 p){ float H=heap(p,bx,top*pr); for(int i=0;i<nN;i++) if(nh[i].y>0.) H=max(H,heap(p,nb[i],nh[i].y)); return H; }
// the house that holds this point up is falling: whatever lies there has to move again
bool ride(vec3 p,float r){ for(int i=0;i<nN;i++) if(nh[i].z>0.){ vec2 e=abs(p.xz-nb[i].xy)-nb[i].zw; if(max(e.x,e.y)<r+1.2&&p.y>pile(p.xz)*1.15+r+.3) return true; } return false; }
void main(){ ivec2 k=ivec2(gl_FragCoord.xy); vec4 P=texelFetch(tP,k,0),Q=texelFetch(tQ,k,0),Ve=texelFetch(tV,k,0),O=texelFetch(tO,k,0),A=texelFetch(tA,k,0),B=texelFetch(tB,k,0);
  oP=P; oQ=Q; oV=Ve; oO=O; if(B.x<=0.||h<=0.) return; float size=length(B.xyz); if(P.w<0.){ if(kill>.5||!ride(P.xyz,min(size,.8))) return; P.w=-P.w; Ve=vec4(0.); O=vec4(0.); }
  vec3 p=P.xyz,v=Ve.xyz,w=O.xyz; vec4 q=Q; float age=P.w,calm=Ve.w,s=B.w; vec3 R=h3(s+.13);
  if(P.w==0.){ // still part of the building: it goes where its storey goes
    int f=min(int(mod(A.w,32.)+.5),F-1), kind=int(A.w/32.+.01); float gap=f<F-1?(sy[f+1]-sy[f])/${FHT}:1., below=f>0?(sy[f]-sy[f-1])/${FHT}:1.;
    vec2 e=(A.xz-bx.xy)/bx.zw; vec3 nr=abs(e.x)>abs(e.y)?vec3(sign(e.x),0.,0.):vec3(0.,0.,sign(e.y)); float ed=smoothstep(.45,1.,max(abs(e.x),abs(e.y)));
    p=A.xyz; p.y+=sy[f]-float(f)*${FHT}; if(kind==0) p+=nr*(1.-gap)*1.1*ed; v=vec3(0.,sv[f],0.); w=vec3(0.); q=vec4(0.,0.,0.,1.);
    if(abs(th)>1e-5&&f>=kb){ vec3 ax=vec3(dir.y,0.,-dir.x); q=vec4(ax*sin(th*.5),cos(th*.5)); vec3 r=rotq(q,p-piv); p=piv+r; w=ax*om; v+=cross(w,r); }
    bool go=false; float vi=abs(sv[min(f+1,F-1)]);
    if(kind==0&&gap<.95-.42*s){ go=true; v+=nr*ed*(.8+vi*(.18+.42*fract(s*7.3)))+vec3(R.x,.7*R.y,R.z)*(.6+vi*.12); w+=cross(vec3(0.,1.,0.),nr)*(.5+vi*.16)*sign(R.x+.4)+R*(.5+vi*.1); }
    if(kind==1&&below<.4&&s<.86){ go=true; v+=nr*ed*(.4+vi*.28*fract(s*5.1))+R*.5; w+=R*vec3(.7,.25,.7)*(.4+ed*(.5+vi*.08)); }
    if(abs(th)>.02&&f>=kb) for(int i=0;i<nN;i++) if(nh[i].x>0.){ vec2 e=abs(p.xz-nb[i].xy)-nb[i].zw; if(max(e.x,e.y)<min(size,1.)*.7&&p.y<nh[i].x+.5){ go=true; v=v*.45+R*(.6+.12*length(v)); w=w*.6+R*(.6+.1*length(v)); } }
    if(topple==1&&f>=kb&&age==0.){ go=true; v+=R*.8; w+=R*.35; }
    // a lower house that still stands is right next to it: what breaks off goes down between the two and not onto its roof
    if(go&&abs(th)<.3) for(int i=0;i<nN;i++) if(nh[i].x>0.&&nh[i].x<p.y+1.){ vec2 e=abs(p.xz-nb[i].xy)-nb[i].zw, t=abs(p.xz+normalize(v.xz+1e-4)*9.-nb[i].xy)-nb[i].zw; if(max(t.x,t.y)<1.5&&max(e.x,e.y)>0.) v.xz*=.12; }
    if(over>s*.45&&f>0||over>0.&&F==1){ go=true; v+=nr*ed*1.6*fract(s*3.7)+R*vec3(1.1,.6,1.1); w+=R*1.1; }
    for(int i=0;i<3;i++) if(im[i].w>0.){ vec3 d=p-im[i].xyz; float l=length(d*vec3(1.,.85,1.)); if(l<im[i].w*(.45+.55*fract(s*11.7))){ go=true; float u=1.15-l/im[i].w; v+=(normalize(d+.01)*.35+nr*(.35+.65*ed)+vec3(0.,.35,0.))*iv[i]*u*(.4+.9*fract(s*9.1)); w+=R*(1.5+iv[i]*.35*u); } }
    if(!go){ oP=vec4(p,0.); oQ=q; oV=vec4(v,0.); oO=vec4(w,0.); return; }
    age=.001; calm=0.; }
  age+=h; v.y-=9.81*h; { float thin=min(B.x,min(B.y,B.z)); v*=1.-min(.4,h*length(v)*.0035/max(thin,.06)); }
  p+=v*h; float wl=length(w); if(wl>11.){ w*=11./wl; } q=normalize(q+.5*h*qmul(vec4(w,0.),q));
  vec3 X=rotq(q,vec3(1.,0.,0.)),Y=rotq(q,vec3(0.,1.,0.)),Z=rotq(q,vec3(0.,0.,1.)); vec3 I=1./max(vec3(B.y*B.y+B.z*B.z,B.x*B.x+B.z*B.z,B.x*B.x+B.y*B.y)/3.,vec3(.03));
  #define INV(a) (X*dot(X,a)*I.x+Y*dot(Y,a)*I.y+Z*dot(Z,a)*I.z)
  float he=abs(X.y)*B.x+abs(Y.y)*B.y+abs(Z.y)*B.z, hx=abs(X.x)*B.x+abs(Y.x)*B.y+abs(Z.x)*B.z, hz=abs(X.z)*B.x+abs(Y.z)*B.y+abs(Z.z)*B.z;
  float bury=mix(.45,1.12,fract(s*13.1)), g=pile(p.xz)*bury; bool roof=false;
  if(over<=0.&&front>g&&abs(p.x-bx.x)<bx.z&&abs(p.z-bx.y)<bx.w&&p.y>front-1.6){ g=front; roof=true; }
  bool held=false, moving=false;
  for(int i=0;i<nN;i++) if(nh[i].x>0.&&p.y-he<nh[i].x&&all(lessThan(abs(p.xz-nb[i].xy),nb[i].zw+vec2(hx,hz)))){ vec3 sn=vec3(0.),sr=vec3(0.); float W=0.,dep=0.;
    for(int a=-1;a<2;a++) for(int b=-1;b<2;b++) for(int c=-1;c<2;c++){ if(a==0&&b==0&&c==0) continue; vec3 r=X*(B.x*float(a))+Y*(B.y*float(b))+Z*(B.z*float(c)), u=p+r; vec2 d=u.xz-nb[i].xy, e=nb[i].zw-abs(d); float up=nh[i].x-u.y, m=min(up,min(e.x,e.y)); if(m<=0.) continue;
      sn+=(up<=min(e.x,e.y)||up<.35?vec3(0.,1.,0.):e.x<e.y?vec3(d.x<0.?-1.:1.,0.,0.):vec3(0.,0.,d.y<0.?-1.:1.))*m; sr+=r*m; W+=m; dep=max(dep,m); }
    if(W>0.){ vec3 n=length(sn)>1e-4?normalize(sn):vec3(0.,1.,0.), r=sr/W; p+=n*min(dep,10.*h)*.7; vec3 c=v+cross(w,r); float vn=dot(c,n);
      if(vn<0.){ float j=-(1.+(vn<-2.?.22:0.))*vn/(1.+dot(n,cross(INV(cross(r,n)),r))); v+=n*j; w+=INV(cross(r,n*j)); c=v+cross(w,r); vec3 t=c-n*dot(c,n); float l=length(t); if(l>1e-3){ t/=l; float jt=min(l/(1.+dot(t,cross(INV(cross(r,t)),r))),.5*j); v-=t*jt; w-=INV(cross(r,t*jt)); } }
      bool mid=all(lessThan(abs(p.xz-nb[i].xy),nb[i].zw)); if(n.y>.6&&mid){ held=true; w*=exp(-2.6*h); v.xz*=exp(-1.4*h); } if(nh[i].z>0.) moving=true; } }
  bool rest=false;
  if(held&&!moving){ bool quiet=dot(v,v)<.3&&dot(w,w)<.4; calm+=h*(quiet?1.:.05); rest=calm>.3||kill>.5; }
  if(p.y-he<g){ vec3 n=vec3(0.,1.,0.); if(!roof&&g>.05){ float a=.5; n=normalize(vec3(pile(p.xz-vec2(a,0.))-pile(p.xz+vec2(a,0.)),2.*a/bury,pile(p.xz-vec2(0.,a))-pile(p.xz+vec2(0.,a)))); }
    // the corner that touches. When a side lies flat the point moves to the middle of it, so nothing rattles
    #define SM(a) clamp(dot(a,n)*4.,-1.,1.)
    vec3 r=-(X*B.x*SM(X)+Y*B.y*SM(Y)+Z*B.z*SM(Z)), c=v+cross(w,r); float vn=dot(c,n);
    if(vn<0.){ float j=-(1.+(vn<-2.5?.16:0.))*vn/(1.+dot(n,cross(INV(cross(r,n)),r))); v+=n*j; w+=INV(cross(r,n*j)); c=v+cross(w,r); vec3 t=c-n*dot(c,n); float l=length(t); if(l>1e-3){ t/=l; float jt=min(l/(1.+dot(t,cross(INV(cross(r,t)),r))),.62*j); v-=t*jt; w-=INV(cross(r,t*jt)); } }
    p.y+=min(g-(p.y-he),7.*h)*.55; w*=exp(-3.2*h); v.xz*=exp(-1.8*h); bool quiet=dot(v,v)<.3&&dot(w,w)<.4; calm+=h*(quiet?1.:.05); rest=calm>.3||kill>.5; if(roof&&over<=0.&&front>=g) { rest=false; calm=0.; } }
  if(rest&&nN>0&&ride(p,min(size,.8))) { rest=false; calm=0.; }
  if(p.y<-12.) rest=true;
  oP=vec4(p,rest?-age:age); oQ=q; oV=vec4(rest?vec3(0.):v,calm); oO=vec4(rest?vec3(0.):w,0.); }`});
const simQ=new T3.Mesh(new T3.PlaneGeometry(2,2),SIMM), simS=new T3.Scene(), simC=new T3.OrthographicCamera(-1,1,1,-1,0,1); simQ.frustumCulled=false; simS.add(simQ);

const gpuTarget=n=>{ const t=new T3.WebGLRenderTarget(AW,AH,{count:n,type:T3.FloatType,minFilter:T3.NearestFilter,magFilter:T3.NearestFilter,depthBuffer:false}); t.scissorTest=true; R3.initRenderTarget(t); return t; };
function upload(list,y,rows){ const gl=R3.getContext(), st=R3.state; st.activeTexture(gl.TEXTURE0); for(const [rt,i,data] of list){ st.bindTexture(gl.TEXTURE_2D,R3.properties.get(rt.textures[i]).__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.pixelStorei(gl.UNPACK_ALIGNMENT,4); gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,AW,rows,gl.RGBA,gl.FLOAT,data); } R3.resetState(); }
// hands a building to the graphics card
let gpuOK=!!R3.getContext().getExtension('EXT_color_buffer_float'); // without it (some phones) a building simply becomes its pile of rubble
function wake(b){ if(sim||b.tent||!gpuOK) return false; if(b.g){ b.g.till=Math.max(b.g.till,T+6); b.g.tok++; b.g.busy=false; return true; } if(!SA){ SA=gpuTarget(4); SB=gpuTarget(4); SK=gpuTarget(2); }
  const C=b.pcs, n=C.length, rows=Math.ceil(n/AW); let y=-1; for(let i=0,k=0;i<AH;i++){ k=rowsUsed[i]?0:k+1; if(k===rows){ y=i-rows+1; break; } } if(y<0) return false; rowsUsed.fill(1,y,y+rows);
  const L=rows*AW*4, P=new Float32Array(L),Q=new Float32Array(L),Z=new Float32Array(L),A=new Float32Array(L),B=new Float32Array(L), vn=b.p0.length/3, aP=new Float32Array(vn*4), p=b.p0;
  for(let i=0;i<n;i++){ const s=C[i].s, e=i+1<n?C[i+1].s:vn, lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(let j=s;j<e;j++) for(let q=0;q<3;q++){ const t=p[j*3+q]; if(t<lo[q]) lo[q]=t; if(t>hi[q]) hi[q]=t; } const o=i*4, c=[0,1,2].map(q=>(lo[q]+hi[q])/2), id=y*AW+i+1;
    A[o]=c[0];A[o+1]=c[1];A[o+2]=c[2];A[o+3]=C[i].f+32*C[i].k; for(let q=0;q<3;q++) B[o+q]=Math.max(.07,(hi[q]-lo[q])/2); B[o+3]=rnd(); P[o]=c[0];P[o+1]=c[1];P[o+2]=c[2]; Q[o+3]=1; for(let j=s;j<e;j++){ aP[j*4]=id; aP[j*4+1]=c[0]; aP[j*4+2]=c[1]; aP[j*4+3]=c[2]; } }
  if(b.asleep) for(let i=0;i<n;i++) P[i*4+3]=-.05;
  if(b.kept){ P.set(b.kept[0]); Q.set(b.kept[1]); } // pieces an earlier strike has already knocked out
  upload([[SA,0,P],[SA,1,Q],[SA,2,Z],[SA,3,Z],[SB,0,P],[SB,1,Q],[SB,2,Z],[SB,3,Z],[SK,0,A],[SK,1,B]],y,rows); GU.tP.value=SA.textures[0]; GU.tQ.value=SA.textures[1];
  const G=b.mesh.geometry; if(b.kept){ G.attributes.position.array.set(b.p0); G.attributes.normal.array.set(b.n0); G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=true; } G.setAttribute('aP',new T3.BufferAttribute(aP,4)); b.mesh.customDepthMaterial=DEPTHM;
  const near=builds.filter(o=>o!==b&&!o.tent).sort((o,q)=>Math.hypot(o.x-b.x,o.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z)).slice(0,NB); b.g={y,rows,n,till:T+6,near,im:[],tok:0,busy:false}; falling.push(b); return true; }
// a house falls: ruins beside it whose pieces may lie on its roof go back to the card, asleep. The shader wakes only what hangs in the air
function loosen(o){ if(sim||!gpuOK) return; for(const b of builds){ if(b===o||b.tent||!b.mesh||!b.mesh.visible||b.g||!(b.S||b.kept)) continue; if(Math.hypot(b.x-o.x,b.z-o.z)>b.h+22) continue;
    if(b.kept){ wake(b); continue; } const A=b.mesh.geometry.attributes.position.array, N=b.mesh.geometry.attributes.normal.array, lim=heapTop(o)+1; let up=false; for(let j=0;j<A.length&&!up;j+=9) up=A[j+1]>lim&&Math.abs(A[j]-o.x)<o.w/2+1.5&&Math.abs(A[j+2]-o.z)<o.d/2+1.5;
    if(up){ b.p0=A.slice(); b.n0=N.slice(); b.asleep=true; if(!wake(b)) b.p0=b.n0=null; b.asleep=false; } } }
// something hits it: the pieces around that point fly
function punch(b,x,y,z,r,pow){ if(sim||b.tent||!wake(b)) return; if(b.g.im.length<3) b.g.im.push([x,y,z,r,pow]); }
const heapTop=b=>Math.min(4.6,.9+b.fl*.42);
function gpuStep(h,first){ const auto=R3.autoClear, old=R3.getRenderTarget(); R3.autoClear=false; SA.textures.forEach((t,i)=>{ SU[['tP','tQ','tV','tO'][i]].value=t; }); SU.tA.value=SK.textures[0]; SU.tB.value=SK.textures[1];
  for(const b of falling){ const g=b.g,S=b.S,F=b.fl; SU.h.value=h; SU.F.value=F; SU.bx.value.set(b.x,b.z,b.w/2,b.d/2); SU.top.value=heapTop(b); SU.pr.value=b.pr||0; SU.kill.value=T>g.till-.6?1:0;
    for(let k=0;k<SN;k++){ SU.sy.value[k]=S?S.y[Math.min(k,F-1)]:k*FHT; SU.sv.value[k]=S?S.v[Math.min(k,F-1)]:0; }
    if(S){ SU.th.value=S.th; SU.om.value=S.om; SU.kb.value=S.kb; SU.topple.value=S.fell?1:0; SU.over.value=S.over?T-S.overT+.001:0; SU.front.value=S.over?0:S.y[Math.max(0,S.kb-1)]+HC; SU.dir.value.set(S.d.x,S.d.z); SU.piv.value.set(b.x+S.d.x*b.w*.28,S.y[Math.min(S.kb,F-1)],b.z+S.d.z*b.d*.28); } else { SU.th.value=SU.om.value=SU.over.value=SU.topple.value=0; SU.kb.value=99; SU.front.value=0; }
    g.near.forEach((o,i)=>{ SU.nb.value[i].set(o.x,o.z,o.w/2,o.d/2); SU.nh.value[i].set(o.state==='up'?o.h:o.S&&!o.S.over?o.S.y[o.S.kb]||0:0,o.state==='up'?0:heapTop(o)*(o.pr||0),o.S&&o.g&&T<(o.S.over?o.S.overT+5:1e9)?1:0,0); }); SU.nN.value=g.near.length;
    for(let i=0;i<3;i++){ const m=first&&g.im[i]; if(m){ SU.im.value[i].set(m[0],m[1],m[2],m[3]); SU.iv.value[i]=m[4]; } else SU.im.value[i].w=0; } if(first) g.im.length=0;
    SB.viewport.set(0,g.y,AW,g.rows); SB.scissor.set(0,g.y,AW,g.rows); R3.setRenderTarget(SB); R3.render(simS,simC); }
  R3.setRenderTarget(old); R3.autoClear=auto; [SA,SB]=[SB,SA]; GU.tP.value=SA.textures[0]; GU.tQ.value=SA.textures[1]; }
// the ruin becomes an ordinary model
function bake(b,P,Q){ const g=b.g, G=b.mesh.geometry, po=G.attributes.position,no=G.attributes.normal,co=G.attributes.color, A=po.array,N=no.array,D=co.array,a=G.attributes.aP.array,p=b.p0,n=b.n0,m=p.length/3; let i=-1,o=0,k=0,l=0;
  for(let j=0;j<m;j++){ if(a[j*4]!==i){ i=a[j*4]; o=(i-1-g.y*AW)*4; k=P[o+3]?ss(.1,2.4,Math.abs(P[o+3]))*(.3+.45*(i*.618%1)):0; } const J=j*3; if(!P[o+3]&&!b.S){ A[J]=p[J];A[J+1]=p[J+1];A[J+2]=p[J+2];N[J]=n[J];N[J+1]=n[J+1];N[J+2]=n[J+2]; continue; }
    const qx=Q[o],qy=Q[o+1],qz=Q[o+2],qw=Q[o+3]; for(let t=0;t<2;t++){ const x=t?n[J]:p[J]-a[j*4+1],y=t?n[J+1]:p[J+1]-a[j*4+2],z=t?n[J+2]:p[J+2]-a[j*4+3], cx=qy*z-qz*y+qw*x,cy=qz*x-qx*z+qw*y,cz=qx*y-qy*x+qw*z, X=x+2*(qy*cz-qz*cy),Y=y+2*(qz*cx-qx*cz),Z=z+2*(qx*cy-qy*cx); if(t){ N[J]=X;N[J+1]=Y;N[J+2]=Z; } else { A[J]=P[o]+X;A[J+1]=P[o+1]+Y;A[J+2]=P[o+2]+Z; } }
    if(k&&b.S){ l=.3+.23*(D[J]+D[J+1]+D[J+2]); for(let t=0;t<3;t++) D[J+t]=lerp(D[J+t],DUSTC[t]*l,k); } }
  po.needsUpdate=no.needsUpdate=co.needsUpdate=true; G.deleteAttribute('aP'); b.mesh.customDepthMaterial=undefined; rowsUsed.fill(0,g.y,g.y+g.rows); falling.splice(falling.indexOf(b),1); b.g=null; b.kept=b.S?null:[P,Q]; if(b.S) b.p0=b.n0=null; }
function settleDown(b,now){ const g=b.g; if(g.busy&&!now) return; const L=AW*g.rows*4, P=new Float32Array(L),Q=new Float32Array(L);
  if(now||!R3.readRenderTargetPixelsAsync){ R3.readRenderTargetPixels(SA,0,g.y,AW,g.rows,P,undefined,0); R3.readRenderTargetPixels(SA,0,g.y,AW,g.rows,Q,undefined,1); bake(b,P,Q); return; }
  g.busy=true; const t=++g.tok; Promise.all([R3.readRenderTargetPixelsAsync(SA,0,g.y,AW,g.rows,P,undefined,0),R3.readRenderTargetPixelsAsync(SA,0,g.y,AW,g.rows,Q,undefined,1)]).then(()=>{ if(b.g===g&&g.tok===t) bake(b,P,Q); },()=>{ g.busy=false; g.till=T+2; }); }
const settleAll=()=>{ for(const b of falling.slice()) settleDown(b,true); }, dropAll=()=>{ falling.length=0; rowsUsed.fill(0); };

// the first fall must not wait for the card to prepare its programs: one house is woken and put back before the game starts
function warmUp(){ const b=[...builds,...(nxt?nxt.builds:[])].find(b=>!b.tent); // the first area has only tents: take a house of the next one
  if(!b||!wake(b)) return; gpuStep(.001,true); render(); settleDown(b,true); b.kept=null; }

// ---------- the storeys: momentum, one floor onto the next ----------
// It leans towards the free side. Where houses stand all around it comes straight down: a house that the rules leave untouched must not get half a house onto its roof
function leanTo(b,want){ const reach=b.h*1.1, free=a=>{ const dx=Math.cos(a),dz=Math.sin(a); return !builds.some(o=>{ if(o===b||o.state!=='up'||o.tent) return false; const X=Math.max(0,Math.abs(o.x-b.x)-(o.w+b.w)/2)*Math.sign(o.x-b.x), Z=Math.max(0,Math.abs(o.z-b.z)-(o.d+b.d)/2)*Math.sign(o.z-b.z), l=Math.hypot(X,Z); return l<reach&&(l<.01||(X*dx+Z*dz)/l>.55); }); };
  for(const t of [0,.5,-.5,1,-1,1.57,-1.57]) if(free(want+t)) return [want+t,1]; return [want,0]; }
function startFall(b,x,z,y,kind){ // which storey gives way first, and which way it leans
  const F=b.fl, low=kind==='weak'||kind==='bunker'||kind==='fire'||kind==='demo', f0=low?0:y>0?clamp((y/FHT)|0,0,Math.max(0,F-2)):(rnd()*F*.4)|0, dx=x-b.x,dz=z-b.z,L=Math.hypot(dx/b.w,dz/b.d), want=L>.12?Math.atan2(dz,dx):rnd()*6.283, [a,room]=kind==='weak'?[want,1]:leanTo(b,want);
  b.S={F,f0,y:Array.from({length:F},(_,k)=>k*FHT),v:Array(F).fill(0),s:Array(F).fill(0),d:V(Math.cos(a),0,Math.sin(a)),th:0,om:kind==='weak'?.4:kind==='fire'||kind==='demo'?.004:!room?0:.02+.05*Math.min(1,L*2)*rr(.6,1.4),kb:f0+1,t0:T+.1,n:0,over:0,overT:0};
  // thrown over: it turns as one piece until it leans on its neighbour or is too far over to hold together
  if(kind==='weak'){ const k={nx:Math.round(Math.cos(a)),nz:Math.round(Math.sin(a))}, o=landsOn(b,k), gap=o?Math.abs(k.nx?o.x-b.x:o.z-b.z)-(k.nx?o.w+b.w:o.d+b.d)/2:b.h; b.S.tip=clamp(Math.atan2(gap+2.5,b.h*.7),.42,.95); }
  loosen(b); if(!wake(b)){ b.mesh.visible=false; b.pr=1; b.S.over=1; return; } b.g.till=T+30; if(F===1) land_(b); else b.S.s[f0]=1; }
function land_(b){ const S=b.S; S.over=1; S.overT=T; b.pr=1; b.g.till=T+8.5; for(const o of falling) if(o!==b&&Math.hypot(o.x-b.x,o.z-b.z)<o.h+22) o.g.till=Math.max(o.g.till,T+6); shake=Math.max(shake,.12+.02*S.F); const w=b.w/2,d=b.d/2; // the cloud rolls out over the street
  for(let i=0;i<40+S.F*9;i++){ const sd=rnd()*4|0,u=rr(-1,1), px=sd<2?(sd?1:-1)*w:u*w, pz=sd<2?u*d:(sd===2?1:-1)*d, sp=rr(5,10+S.F*1.5); puffs(b.x+px,rr(.4,2.6),b.z+pz,sd<2?Math.sign(px)*sp:rr(-3,3),rr(-.1,1.6),sd<2?rr(-3,3):Math.sign(pz)*sp,rr(4,9.5),1.6,rr(5,10),DUST,rr(.22,.46),{k:1.15}); }
  for(let i=0;i<14+S.F*2;i++) puffs(b.x+rr(-w,w),rr(1,4),b.z+rr(-d,d),rr(-1,1),rr(1.5,5),rr(-1,1),rr(6,11),2.4,rr(7,12),DUST,rr(.2,.36),{k:.5}); }
function crush(b,k,v){ const S=b.S; S.s[k]=2; S.n++; const e=Math.min(1,Math.abs(v)/16); shake=Math.max(shake,.05+e*.16);
  const y=S.y[k]+.8, w=b.w/2,d=b.d/2, N=12+e*26; for(let i=0;i<N;i++){ const sd=rnd()*4|0, u=rr(-1,1), px=sd<2?(sd?1:-1)*w:u*w, pz=sd<2?u*d:(sd===2?1:-1)*d, sp=4+e*17; puffs(b.x+px,y+rr(0,1.8),b.z+pz,sd<2?Math.sign(px)*sp*rr(.5,1.1):rr(-2,2),rr(-1,2),sd<2?rr(-2,2):Math.sign(pz)*sp*rr(.5,1.1),rr(2.6,6.5),1,rr(3.6,7.5),DUST,rr(.3,.55),{k:1.8}); }
  for(let i=0;i<2+e*4;i++) lump(b.x+rr(-w,w),y,b.z+rr(-d,d),rr(-1,1)*(4+9*e),rr(0,5),rr(-1,1)*(4+9*e),rr(.15,.5)); }
function stepStoreys(b,dt){ const S=b.S; if(!S||S.over||T<S.t0) return; const F=S.F; let fall=0, top=-1;
  for(let k=0;k<F-1;k++){ // floor k+1 stands on storey k
    if(S.s[k]===1){ fall=1; top=k+1; S.v[k+1]-=GR*(.62+.38*Math.min(1,Math.abs(S.v[k+1])/5))*dt; S.y[k+1]+=S.v[k+1]*dt;
      if(S.y[k+1]<=S.y[k]+HC){ S.y[k+1]=S.y[k]+HC; const v=S.v[k+1], M=F-k-1; crush(b,k,v);
        if(k>0&&S.s[k-1]===0){ S.s[k-1]=1; S.v[k]=v*M/(M+1); S.v[k+1]=S.v[k]; } // the load takes the next floor with it
        else if(k===0||S.v[k]===0){ S.v[k+1]=0; let j=k+1; while(j<F-1&&S.s[j]===2){ j++; S.v[j]=0; } if(j<F-1&&S.s[j]===0&&!S.tip){ S.s[j]=1; S.v[j+1]=v*.9; } S.om*=.6; }
        else S.v[k+1]=S.v[k]; } }
    else { S.y[k+1]=S.y[k]+(S.s[k]===2?HC:FHT); S.v[k+1]=S.v[k]; } }
  if(!fall&&S.tip&&!S.fell){ fall=1; top=S.kb; }
  if(fall){ S.kb=top; const n=F-top; if(n>=2&&S.om){ S.om+=(GR*Math.sin(S.th)*1.5/(n*FHT)+.03*(S.om>.01))*dt; S.th+=S.om*dt; } if(S.th>(S.tip||.32)&&n>=3){ S.fell=1; for(let k=top;k<F;k++) S.s[k]=2; S.s[top-1]=2; } } // past the point of no return: the top comes off in one piece and breaks
  else land_(b); b.pr=S.over?1:S.n/Math.max(1,F-1); }
function stepPhysics(dt){ if(sim||dt<=0) return; for(const b of builds) if(b.flatT) flatTent(b);
  for(const r of rubble){ if(r.k>=1) continue; const k=r.b.pr||0; r.k=Math.min(1,r.k+(k-r.k)*(1-Math.exp(-5*dt))+(k>=1?.25*dt:0)); r.m.scale.y=Math.max(.01,r.k); }
  if(!falling.length) return; const N=Math.min(5,Math.max(1,Math.ceil(dt*110))), h=dt/N; for(let i=0;i<N;i++){ for(const b of falling) stepStoreys(b,h); gpuStep(h,i===0); } for(const b of falling.slice()) if(T>b.g.till) settleDown(b); }
// tents have no storeys: the canvas comes down
function dropTent(b){ b.flatT=T; for(const c of b.chunks){ c.t0=T+rr(0,.15); c.x1=rr(-.6,.6); c.z1=rr(-.6,.6); c.r=rr(-.3,.3); } }
function flatTent(b){ const G=b.mesh.geometry,A=G.attributes.position.array,p=b.p0; for(const c of b.chunks){ const u=ss(0,1,(T-c.t0)/.7), sy=lerp(1,.1,u), a=c.r*u, co=Math.cos(a),si=Math.sin(a); for(let j=c.s*3;j<c.e*3;j+=3){ const x=p[j]-c.x,z=p[j+2]-c.z; A[j]=c.x+c.x1*u+x*co+z*si; A[j+1]=p[j+1]*sy; A[j+2]=c.z+c.z1*u-x*si+z*co; } } G.attributes.position.needsUpdate=true; if(T-b.flatT>1) b.flatT=0; }

// a tower lands on its neighbour: dust along the whole length, and stones
function slam(b,o,k){ const n=26+b.fl*3, l=Math.abs(k.nx?o.x-b.x:o.z-b.z); shake=Math.max(shake,.55+b.fl*.05); sfx.boom(1.1);
  for(let i=0;i<n;i++){ const u=rr(.3,1.15)*l, s=rr(-1,1)*(k.nx?b.d:b.w)/2, x=b.x+k.nx*u+k.nz*s, z=b.z+k.nz*u+k.nx*s; puffs(x,rr(1,o.h*.7),z,k.nx*rr(2,9)+rr(-5,5),rr(0,6),k.nz*rr(2,9)+rr(-5,5),rr(3,8),1.3,rr(4,9),DUST,rr(.3,.55),{k:1.5}); if(i%2) lump(x,rr(2,o.h*.7),z,k.nx*rr(2,13)+rr(-5,5),rr(1,9),k.nz*rr(2,13)+rr(-5,5),rr(.2,.75)); } }
