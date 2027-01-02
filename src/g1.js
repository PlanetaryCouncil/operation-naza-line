// NAZA-A-MOLE. Satire. The districts are real, the houses and the people are invented, the windows are not.
'use strict';
const T3=THREE, $=id=>document.getElementById(id), V=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);
const rnd=Math.random, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}, pick=a=>a[rnd()*a.length|0], rr=(a,b)=>a+rnd()*(b-a);
let W=innerWidth,H=innerHeight,DPR=1;

// ---------- renderer ----------
const cv=$('gl'), ov=$('ov'), g=ov.getContext('2d');
const R3=new T3.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R3.toneMapping=T3.NoToneMapping; R3.shadowMap.enabled=true; R3.shadowMap.type=T3.PCFShadowMap; R3.setClearColor(0,0); R3.autoClear=true;
const scene=new T3.Scene(), cam=new T3.PerspectiveCamera(32,1,2,700);
const sun=new T3.DirectionalLight(0xffffff,3), sky=new T3.HemisphereLight(0xbfd4ee,0x6b5a45,1);
sun.castShadow=true; sun.shadow.mapSize.set(4096,4096); sun.shadow.bias=-.0006; sun.shadow.normalBias=.25; sun.shadow.radius=2.5; scene.add(sun,sun.target,sky);
const flashes=[0,1,2].map(()=>{ const l=new T3.PointLight(0xffa050,0,90,1.6); scene.add(l); return l; }); let flashN=0;

// ---------- procedural textures ----------
const NS=512, NOISE=(()=>{ const a=new Float32Array(NS*NS); let amp=.5; for(let o=0;o<6;o++){ const per=4<<o, L=new Float32Array(per*per).map(()=>rnd()), st=NS/per;
  for(let y=0;y<NS;y++){ const fy=y/st, y0=fy|0, ty=fy-y0, sy=ty*ty*(3-2*ty), y1=(y0+1)%per; for(let x=0;x<NS;x++){ const fx=x/st, x0=fx|0, tx=fx-x0, sx=tx*tx*(3-2*tx), x1=(x0+1)%per;
    a[y*NS+x]+=amp*lerp(lerp(L[y0*per+x0],L[y0*per+x1],sx),lerp(L[y1*per+x0],L[y1*per+x1],sx),sy); } } amp*=.55; }
  let mn=9,mx=-9; for(const v of a){ if(v<mn)mn=v; if(v>mx)mx=v; } return a.map(v=>(v-mn)/(mx-mn)); })();
const nz=(x,y)=>NOISE[((y|0)&511)*512+((x|0)&511)];
const mk=(w,h=w)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
function grain(c,f){ const x=c.getContext('2d'), d=x.getImageData(0,0,c.width,c.height), p=d.data; for(let j=0,i=0;j<c.height;j++) for(let k=0;k<c.width;k++,i+=4){ const m=f(k,j); p[i]*=m; p[i+1]*=m; p[i+2]*=m; } x.putImageData(d,0,0); return c; }
function normalFrom(c,k){ const w=c.width,h=c.height, s=c.getContext('2d').getImageData(0,0,w,h).data, o=mk(w,h), x=o.getContext('2d'), d=x.createImageData(w,h), p=d.data, at=(a,b)=>s[(((b+h)%h)*w+(a+w)%w)*4];
  for(let j=0,i=0;j<h;j++) for(let q=0;q<w;q++,i+=4){ const dx=(at(q-1,j)-at(q+1,j))*k, dy=(at(q,j+1)-at(q,j-1))*k, l=1/Math.hypot(dx,dy,1); p[i]=(dx*l*.5+.5)*255; p[i+1]=(dy*l*.5+.5)*255; p[i+2]=(l*.5+.5)*255; p[i+3]=255; } x.putImageData(d,0,0); return o; }
function tex(c,srgb,rep){ const t=new T3.CanvasTexture(c); t.colorSpace=srgb?T3.SRGBColorSpace:T3.NoColorSpace; if(rep) t.wrapS=t.wrapT=T3.RepeatWrapping; t.anisotropy=8; return t; }

function facade(base,kind){ // 4 bays x 4 floors; the bottom row is shops and doors
  const N=1024,C=256, c=mk(N),h=mk(N),r=mk(N),e=mk(N), x=c.getContext('2d'),hx=h.getContext('2d'),rx=r.getContext('2d'),ex=e.getContext('2d');
  x.fillStyle=base; x.fillRect(0,0,N,N); hx.fillStyle='#b4b4b4'; hx.fillRect(0,0,N,N); rx.fillStyle='#00f000'; rx.fillRect(0,0,N,N); ex.fillStyle='#000'; ex.fillRect(0,0,N,N);
  if(kind==='block'){ for(let y=0;y<N;y+=32) for(let q=-1;q<17;q++){ const ox=q*64+(y/32%2)*32, l=rr(-9,9); x.fillStyle=l>0?`rgba(255,250,235,${l/70})`:`rgba(40,30,20,${-l/70})`; x.fillRect(ox,y,63,31); hx.fillStyle='#7d7d7d'; hx.fillRect(ox,y,64,2); hx.fillRect(ox,y,2,32); x.fillStyle='rgba(50,40,30,.28)'; x.fillRect(ox,y,64,1.5); x.fillRect(ox,y,1.5,32); } }
  if(kind==='panel') for(let i=0;i<4;i++){ hx.fillStyle='#6a6a6a'; hx.fillRect(i*C-2,0,4,N); x.fillStyle='rgba(20,18,16,.35)'; x.fillRect(i*C-1,0,3,N); }
  if(kind==='ward') wardFront(x,hx,rx,ex,C); else {
  const win=(a,b,w,k,lit,style)=>{ // recess, frame, glass, sill
    hx.fillStyle='#3a3a3a'; hx.fillRect(a,b,w,k); x.fillStyle='rgba(0,0,0,.4)'; x.fillRect(a-3,b-3,w+6,k+6);
    const gl=x.createLinearGradient(a,b,a+w*.4,b+k); gl.addColorStop(0,'#1a2227'); gl.addColorStop(.5,'#313d44'); gl.addColorStop(1,'#151a1d'); x.fillStyle=gl; x.fillRect(a,b,w,k); rx.fillStyle='#003800'; rx.fillRect(a,b,w,k);
    if(lit){ const L=ex.createLinearGradient(a,b,a,b+k); L.addColorStop(0,'#ffcf86'); L.addColorStop(1,'#d98b3f'); ex.fillStyle=L; ex.fillRect(a+4,b+4,w-8,k-8); }
    if(style<.45){ const cc=pick(['#b9a58c','#8c3b33','#3f5e70','#c9c2b2','#6e7d55','#a7774b','#d6cdbd']); x.fillStyle=cc; const cw=w*rr(.18,.46); for(const [p,q] of rnd()<.5?[[a,cw],[a+w-cw,cw]]:[[a,cw]]){ x.fillRect(p,b,q,k); ex.fillStyle='rgba(60,20,8,.75)'; ex.fillRect(p,b,q,k); x.fillStyle='rgba(0,0,0,.18)'; for(let z=0;z<q;z+=8) x.fillRect(p+z,b,3,k); x.fillStyle=cc; } rx.fillStyle='#00d000'; }
    else if(style<.72){ const d=k*rr(.25,.95); x.fillStyle=pick(['#a9a397','#7c8a86','#8b7c67','#c2bcae']); x.fillRect(a,b,w,d); ex.fillStyle='#000'; ex.fillRect(a,b,w,d); rx.fillStyle='#00b000'; rx.fillRect(a,b,w,d); for(let z=0;z<d;z+=7){ x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(a,b+z,w,2.4); hx.fillStyle='#777'; hx.fillRect(a,b+z,w,4); } }
    x.fillStyle='#d8d3c8'; const fr=5; x.fillRect(a,b,w,fr); x.fillRect(a,b+k-fr,w,fr); x.fillRect(a,b,fr,k); x.fillRect(a+w-fr,b,fr,k); x.fillRect(a+w/2-2,b,4,k); hx.fillStyle='#8a8a8a'; hx.fillRect(a,b,w,fr); hx.fillRect(a,b+k-fr,w,fr); hx.fillRect(a,b,fr,k); hx.fillRect(a+w-fr,b,fr,k); ex.fillStyle='#000'; ex.fillRect(a+w/2-2,b,4,k);
    x.fillStyle='#bdb5a6'; x.fillRect(a-8,b+k,w+16,9); hx.fillStyle='#f4f4f4'; hx.fillRect(a-8,b+k,w+16,9); x.fillStyle='rgba(0,0,0,.4)'; x.fillRect(a-8,b+k+9,w+16,5);
    for(let q=0;q<4;q++){ const sx=a+rnd()*w, sl=rr(24,95), sg=x.createLinearGradient(0,b+k+10,0,b+k+10+sl); sg.addColorStop(0,'rgba(38,28,18,.32)'); sg.addColorStop(1,'rgba(38,28,18,0)'); x.fillStyle=sg; x.fillRect(sx,b+k+10,rr(3,13),sl); } };
  for(let f=0;f<4;f++) for(let b=0;b<4;b++){ const X=b*C,Y=f*C, lit=rnd()<.62;
    if(f===3){ // ground floor
      if(b%2===0){ const cc=pick(['#5b7f86','#8a3f35','#6b7259','#4b5f7a','#8d8a82']); x.fillStyle=cc; x.fillRect(X+22,Y+58,212,198); rx.fillStyle='#009000'; rx.fillRect(X+22,Y+58,212,198); for(let z=0;z<198;z+=9){ x.fillStyle='rgba(0,0,0,.24)'; x.fillRect(X+22,Y+58+z,212,3.5); hx.fillStyle='#5c5c5c'; hx.fillRect(X+22,Y+58+z,212,5); }
        x.fillStyle=pick(['#e2d6b8','#c44536','#2f6b5e','#d99a35']); x.fillRect(X+18,Y+22,220,30); hx.fillStyle='#fff'; hx.fillRect(X+18,Y+22,220,30); x.fillStyle='rgba(30,20,12,.7)'; let q=X+40; while(q<X+205){ const w=rr(6,22); x.fillRect(q,Y+32+rnd()*4,w,rr(5,10)); q+=w+rr(4,9); } }
      else { x.fillStyle=pick(['#4a3a2c','#3e5a5c','#6b2f28']); x.fillRect(X+86,Y+70,84,186); hx.fillStyle='#4a4a4a'; hx.fillRect(X+86,Y+70,84,186); x.fillStyle='rgba(0,0,0,.4)'; x.fillRect(X+126,Y+70,4,186); win(X+186,Y+92,46,64,lit,rnd()); }
    } else { const m=(b+f*3)%4; if(m===0) win(X+58,Y+56,140,122,lit,rnd()); else if(m===1){ win(X+26,Y+62,84,112,lit,rnd()); win(X+146,Y+62,84,112,rnd()<.5,rnd()); } else if(m===2){ win(X+36,Y+48,92,178,lit,rnd()); win(X+158,Y+66,64,82,rnd()<.4,rnd()); } else win(X+40,Y+64,176,104,lit,rnd()); }
  }
  for(let q=0;q<9;q++){ // plaster fallen away, block showing underneath
    const px=rnd()*N, py=rnd()*N, s=rr(14,46); x.fillStyle='rgba(118,106,94,.85)'; hx.fillStyle='#8e8e8e'; x.beginPath(); hx.beginPath(); for(let a=0;a<11;a++){ const an=a/11*6.283, d=s*rr(.55,1.15); x.lineTo(px+Math.cos(an)*d,py+Math.sin(an)*d*.7); hx.lineTo(px+Math.cos(an)*d,py+Math.sin(an)*d*.7); } x.fill(); hx.fill(); }
  x.lineWidth=1.3; for(let q=0;q<16;q++){ let a=rnd()*N,b=rnd()*N; x.strokeStyle='rgba(30,22,16,.5)'; x.beginPath(); x.moveTo(a,b); for(let z=0;z<9;z++){ a+=rr(-12,12); b+=rr(4,20); x.lineTo(a,b); } x.stroke(); } }
  grain(c,kind==='ward'?(a,b)=>.9+.14*nz(a*.55,b*.55):(a,b)=>.66+.42*nz(a*.55,b*.55)+.16*(nz(a*3.1+90,b*3.1)-.5)-.12*ss(.5,.9,nz(a*1.7+200,b*.22+60)));
  grain(h,(a,b)=>.9+.14*nz(a*3,b*3)); grain(r,(a,b)=>.86+.2*nz(a,b));
  return new T3.MeshStandardMaterial({map:tex(c,1),normalMap:tex(normalFrom(h,.022),0),roughnessMap:tex(r,0),emissiveMap:tex(e,1),emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:1,envMapIntensity:.9,side:T3.DoubleSide});
}
function concrete(){ const N=1024,c=mk(N),h=mk(N),x=c.getContext('2d'),hx=h.getContext('2d'); x.fillStyle='#c9c2b7'; x.fillRect(0,0,N,N); hx.fillStyle='#999'; hx.fillRect(0,0,N,N);
  for(let i=0;i<2600;i++){ const a=rnd()*N,b=rnd()*N,s=rr(1,4.5),l=rnd(); x.fillStyle=l<.5?`rgba(60,52,44,${rr(.1,.45)})`:`rgba(255,250,240,${rr(.1,.35)})`; x.fillRect(a,b,s,s); hx.fillStyle=l<.5?'#4a4a4a':'#ddd'; hx.fillRect(a,b,s,s); }
  for(let i=0;i<26;i++){ let a=rnd()*N,b=rnd()*N; x.strokeStyle='rgba(40,32,26,.55)'; hx.strokeStyle='#222'; x.lineWidth=hx.lineWidth=rr(1,2.6); x.beginPath(); hx.beginPath(); x.moveTo(a,b); hx.moveTo(a,b); for(let z=0;z<14;z++){ a+=rr(-26,26); b+=rr(-12,26); x.lineTo(a,b); hx.lineTo(a,b); } x.stroke(); hx.stroke(); }
  grain(c,(a,b)=>.6+.5*nz(a*.5,b*.5)+.2*(nz(a*2.3,b*2.3)-.5)); grain(h,(a,b)=>.7+.5*nz(a*2,b*2));
  return new T3.MeshStandardMaterial({map:tex(c,1,1),normalMap:tex(normalFrom(h,.018),0,1),vertexColors:true,roughness:.95,envMapIntensity:.6,side:T3.DoubleSide}); }
const FAC=[facade('#d9c7a6','plaster'),facade('#b9b4aa','panel'),facade('#cdb48c','block'),facade('#e6dfd1','plaster')], CON=concrete();
const PLAIN=new T3.MeshStandardMaterial({vertexColors:true,roughness:.8,envMapIntensity:.7,side:T3.DoubleSide,normalMap:CON.normalMap,normalScale:new T3.Vector2(.35,.35)});
const FACG=new T3.MeshStandardMaterial({color:0xffffff}); // ground material, texture swapped per zone

// sky light for reflections
{ const s=new T3.Scene(), c=mk(8,128), x=c.getContext('2d'), gr=x.createLinearGradient(0,0,0,128); gr.addColorStop(0,'#5b86b8'); gr.addColorStop(.46,'#cfdbe6'); gr.addColorStop(.54,'#8a7a64'); gr.addColorStop(1,'#3a3128'); x.fillStyle=gr; x.fillRect(0,0,8,128);
  s.add(new T3.Mesh(new T3.SphereGeometry(10,24,16),new T3.MeshBasicMaterial({map:tex(c,1),side:T3.BackSide}))); const pm=new T3.PMREMGenerator(R3); scene.environment=pm.fromScene(s,.04).texture; scene.environmentIntensity=.5; }

// ---------- geometry builder ----------
const _q=new T3.Quaternion(), _e=new T3.Euler(), _v=V(), _w=V(), _m=new T3.Matrix4();
class GB{
  constructor(){ this.p=[];this.n=[];this.u=[];this.c=[];this.i=[[],[],[]]; this.pcs=[]; this.pf=0; }
  piece(k=0){ const L=this.pcs, s=this.count; if(L.length&&L[L.length-1].s===s) L.pop(); L.push({s,f:this.pf,k}); } // what follows is one piece when the building breaks. 0 wall and furniture, 1 floor plate, 2 roof
  get count(){ return this.p.length/3; }
  quad(m,P,N,U,c){ const s=this.count; for(let k=0;k<4;k++){ this.p.push(P[k*3],P[k*3+1],P[k*3+2]); this.n.push(N[0],N[1],N[2]); this.u.push(U[k*2],U[k*2+1]); this.c.push(c[0],c[1],c[2]); } this.i[m].push(s,s+1,s+2,s,s+2,s+3); }
  box(m,x,y,z,sx,sy,sz,c=[1,1,1],rx=0,ry=0,rz=0,jit=0){ // centre, size
    const s=this.count, hx=sx/2,hy=sy/2,hz=sz/2, ou=rnd(), ow=rnd(), F=[[[0,0,1],[1,0,0],[0,1,0],hx,hy,hz],[[0,0,-1],[-1,0,0],[0,1,0],hx,hy,hz],[[1,0,0],[0,0,-1],[0,1,0],hz,hy,hx],[[-1,0,0],[0,0,1],[0,1,0],hz,hy,hx],[[0,1,0],[1,0,0],[0,0,-1],hx,hz,hy],[[0,-1,0],[1,0,0],[0,0,1],hx,hz,hy]];
    const rot=rx||ry||rz; if(rot) _q.setFromEuler(_e.set(rx,ry,rz)); const J=jit?Array.from({length:8},()=>[rr(-jit,jit),rr(-jit,jit),rr(-jit,jit)]):null;
    F.forEach(([n,a,b,p,q,o],f)=>{ [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j])=>{ _v.set(n[0]*o+a[0]*p*i+b[0]*q*j,n[1]*o+a[1]*p*i+b[1]*q*j,n[2]*o+a[2]*p*i+b[2]*q*j);
        if(J){ const k=J[(_v.x>0?1:0)|(_v.y>0?2:0)|(_v.z>0?4:0)]; _v.x+=k[0]; _v.y+=k[1]; _v.z+=k[2]; } _w.set(n[0],n[1],n[2]); if(rot){ _v.applyQuaternion(_q); _w.applyQuaternion(_q); }
        this.p.push(_v.x+x,_v.y+y,_v.z+z); this.n.push(_w.x,_w.y,_w.z); this.u.push(ou+i*p/4,ow+j*q/4); this.c.push(c[0],c[1],c[2]); });
      const k=s+f*4; this.i[m].push(k,k+1,k+2,k,k+2,k+3); }); }
  cyl(m,x,y,z,r0,r1,h,c,seg=10,axis=0,both=false){ const s=this.count, A=(a,b,d)=>axis===2?[d,a,b]:axis===3?[b,d,a]:axis?[a,d,b]:[a,b,d]; for(let i=0;i<=seg;i++){ const a=i/seg*6.2832,co=Math.cos(a),si=Math.sin(a); for(const [r,hh] of [[r0,0],[r1,h]]){ const P=A(co*r,hh,si*r),N=A(co,0,si); this.p.push(x+P[0],y+P[1],z+P[2]); this.n.push(...N); this.u.push(i/seg*2,hh/4); this.c.push(...c); } }
    for(let i=0;i<seg;i++){ const k=s+i*2; this.i[m].push(k,k+1,k+3,k,k+3,k+2); } const t=this.count; { const P=A(0,h,0),N=A(0,1,0); this.p.push(x+P[0],y+P[1],z+P[2]); this.n.push(...N); this.u.push(0,0); this.c.push(...c); } for(let i=0;i<=seg;i++){ const a=i/seg*6.2832,P=A(Math.cos(a)*r1,h,Math.sin(a)*r1),N=A(0,1,0); this.p.push(x+P[0],y+P[1],z+P[2]); this.n.push(...N); this.u.push(Math.cos(a)*r1/4,Math.sin(a)*r1/4); this.c.push(...c); } for(let i=0;i<seg;i++) this.i[m].push(t,t+2+i,t+1+i);
    if(both){ const t=this.count; for(let i=-1;i<=seg;i++){ const a=i/seg*6.2832, q=i<0?0:r0, P=A(Math.cos(a)*q,0,Math.sin(a)*q), N=A(0,-1,0); this.p.push(x+P[0],y+P[1],z+P[2]); this.n.push(...N); this.u.push(Math.cos(a)*q/4,Math.sin(a)*q/4); this.c.push(...c); } for(let i=0;i<seg;i++) this.i[m].push(t,t+1+i,t+2+i); } }
  ball(m,x,y,z,r,c,sq=1){ const s=this.count, A=8,B=6; for(let j=0;j<=B;j++) for(let i=0;i<=A;i++){ const th=j/B*Math.PI, ph=i/A*6.2832, k=1+.28*(nz((i%A)*61+x*9,j*47+z*9)-.5), nx=Math.sin(th)*Math.cos(ph), ny=Math.cos(th), nq=Math.sin(th)*Math.sin(ph); this.p.push(x+nx*r*k,y+ny*r*k*sq,z+nq*r*k); this.n.push(nx,ny,nq); this.u.push(i/3,j/3); const l=.75+.4*rnd(); this.c.push(c[0]*l,c[1]*l,c[2]*l); }
    for(let j=0;j<B;j++) for(let i=0;i<A;i++){ const a=s+j*(A+1)+i; this.i[m].push(a,a+1,a+A+2,a,a+A+2,a+A+1); } }
  mesh(mats,id=0,dyn=false){ const G=new T3.BufferGeometry(), n=this.count, P=new T3.BufferAttribute(new Float32Array(this.p),3), N=new T3.BufferAttribute(new Float32Array(this.n),3); if(dyn){ P.setUsage(T3.DynamicDrawUsage); N.setUsage(T3.DynamicDrawUsage); }
    G.setAttribute('position',P); G.setAttribute('normal',N); G.setAttribute('uv',new T3.BufferAttribute(new Float32Array(this.u),2)); G.setAttribute('color',new T3.BufferAttribute(new Float32Array(this.c),3)); G.setAttribute('aId',new T3.BufferAttribute(new Float32Array(n).fill(id),1));
    const I=[]; let o=0; this.i.forEach((a,m)=>{ if(a.length){ G.addGroup(o,a.length,m); for(const k of a) I.push(k); o+=a.length; } }); G.setIndex(new T3.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));
    const M=new T3.Mesh(G,mats); M.castShadow=M.receiveShadow=true; M.frustumCulled=false; return M; }
}

// ---------- people ----------
const GIRLS=['Noor','Mariam','Salma','Hala','Jana','Layla','Rana','Huda','Dina','Amal','Lina','Rawan','Yara','Tala','Sara','Malak','Aya','Reem','Farah','Lama','Jouri','Shahd','Hiba','Duaa','Ruba','Sama','Bisan','Leen','Mira','Joud'];
const BOYS=['Yousef','Adam','Karim','Zaid','Omar','Hamza','Ali','Sami','Tamer','Bilal','Majd','Basel','Ahmad','Rami','Mohammed','Khalil','Anas','Wassim','Yazan','Saleh','Fadi','Nasser','Amir','Iyad','Odai','Hadi','Mousa','Tareq','Adel','Qusai'];
const WOMEN=['Fatima','Samira','Nadia','Yasmin','Amira','Rasha','Hanan','Suad','Maha','Abeer','Wafa','Iman','Mona','Lubna','Ghada','Sahar'];
const MEN=['Ibrahim','Mahmoud','Khaled','Hassan','Jamal','Walid','Nabil','Ayman','Hisham','Raed','Samer','Mazen','Osama','Ziad','Issa','Jihad'];
const TOT=['asleep','asleep','being held','learning to walk','holding a hand','laughing','playing with a cat','stacking cups','hiding under a blanket','saying a first sentence'], KID=['asleep','asleep','asleep','doing homework','drawing in a notebook','learning to count','watching the sky','playing with a cat','waiting for bread','reading aloud','fixing a bicycle','brushing teeth','learning to whistle','hiding under a blanket','carrying water upstairs','counting marbles','asking what that sound is','writing a letter','kicking a ball at the wall','holding a hand','practising a song','building a tower of cups','looking out the window','teaching a brother chess','laughing','doing the dishes','charging the family phone','playing hide and seek','singing to a baby sister'];
const ADULT=['praying','making dinner','reading the news','telling a story','fixing the generator','nursing a baby','studying for an exam','sweeping the stairs','baking bread','sorting medicine','charging phones','asleep','washing clothes by hand','on the phone to a cousin','mending a shirt','counting what is left'];
const MEDIC=['paramedic, digging with bare hands','paramedic, carrying a stretcher','paramedic, calling for silence to listen','ambulance driver, keeping the engine running','paramedic, holding a torch over the gap'];
function person(r){
  const child=r()<.48, female=r()<.5, age=child?Math.max(0,Math.ceil(r()*17-1.8)):16+(r()*64|0); // about one child in ten is a baby
  const pool=child?(female?GIRLS:BOYS):(female?WOMEN:MEN);
  return {name:pool[r()*pool.length|0],age,ageStr:age===0?`${2+(r()*10|0)} months`:String(age),child,
    act:age===0?'asleep in a cot':(L=>L[r()*L.length|0])(age<4?TOT:child?KID:ADULT),alive:true,shown:false};
}
function medic(i){
  const f=rnd()<.35, pool=f?WOMEN:MEN, age=22+(rnd()*30|0);
  return {name:pool[rnd()*pool.length|0],age,ageStr:String(age),child:false,medic:true,act:i===0?MEDIC[3]:MEDIC[[0,1,2,4][rnd()*4|0]],alive:true};
}

const PRESS=['journalist, filming from the window','journalist, charging a camera','journalist, writing a caption','photographer, wearing a vest that says PRESS','journalist, live on air','camera operator, wiping dust off a lens'];
function reporter(){ const f=rnd()<.4, pool=f?WOMEN:MEN, age=23+(rnd()*22|0); return {name:pool[rnd()*pool.length|0],age,ageStr:String(age),child:false,press:true,act:pick(PRESS),alive:true}; }
const who=p=>`${p.name}, ${p.ageStr}`;

// ---------- the five areas, from tents to towers. Each one is bigger than the one before ----------
// Names, floors, special buildings and quotas are in rules.json. LOOK is only what they look like.
const SPECIAL={hospital:'hosp',school:'school',water_plant:'water',parliament:'parl',bakery:'bakery',mosque:'mosque',university:'uni',church:'church',surgery:'surg',maternity:'mater',emergency:'er',children:'kids',dialysis:'dial'}, WARDS=new Set(['hosp','surg','mater','er','kids','dial']), SYM_FLOORS={hosp:5,school:3,water:2,parl:2,bakery:2,uni:4,mosque:2,church:2,surg:6,mater:4,er:2,kids:3,dial:2}, SPECIAL_POP=Object.fromEntries(CONF.special_buildings.map(s=>[SPECIAL[s.id],s.people]));
const LOOK=[
  {cols:3,rows:3,cw:18.5,cd:17,camp:1,sun:[0xb4c6de,2.3,[-50,90,60]],sky:[0x9fb2cc,0x57524c,2],ex:1.4,tone:'#7a6d58',rain:1},
  // open: a wide place without houses in one row. paint: colours of the houses. domes, souk, lamps: see makeBuilding and around.js
  {coast:true,W:66,rows:[4,3,4],bw:[3,4],gap:3,main:1,open:'harbour',at:[0,8],gas:1,fac:[0,3],paint:[[.72,.98,1.16],[1.18,.86,.74],[1.14,1.06,.76],[.78,1.08,.92],[1.14,1.12,1.08],[1.12,.78,.8]],sun:[0xfff0d6,3.7,[-70,95,50]],sky:[0xa9d8f5,0x7a6850,1.25],ex:.98,tone:'#c3ab82'},
  {W:84,rows:[3,3,3,3],bw:[3,4],gap:1.5,main:1,open:'pitch',at:[3,8],souk:1,domes:1,tank:1,fac:[2],shops:1,paint:[[1.16,1.02,.8],[1.1,.96,.76],[1.2,1.08,.88],[1.06,.92,.74]],sun:[0xffc27e,4.2,[-88,62,66]],sky:[0xb4c2da,0x96703f,1.15],ex:1.08,tone:'#b9965f'},
  // plan: how wide each house is, row by row, so that the hospital always looks the same. Below 0: the open courtyard. The city stands behind it, the road between them
  {W:92,rows:[4,3,4,4],plan:[[4,4,4,4,4],[5,5,5,5],[5,9,5,3],[5,-9,5,3]],bw:[3,5],gap:3.2,main:1,open:'court',lamps:.3,fuel:1,fac:[3,1],paint:[[.82,.86,.92],[.9,.88,.84],[.76,.8,.86],[.92,.86,.82]],sun:[0xe4f0ff,3,[-55,92,62]],sky:[0xbdd6ea,0x7d8488,1.35],ex:1.02,tone:'#9b9a92'},
  {coast:true,W:104,rows:[6,6,6],bw:[3,4],gap:5,main:1,st:9,fuel:1,fac:[1,3],sun:[0xff9d5c,3.7,[100,42,55]],sky:[0x8ea0cc,0x6b4e42,.85],ex:1,tone:'#a48f72'},
], ZONES=LOOK.map((z,i)=>{ const a=CONF.areas[i]; return {...z,name:a.name,fl:a.floors,quota:a.ambulance_quota,crowd:a.crowded,sp:Object.fromEntries(Object.entries(a.special).map(([k,n])=>[n,SPECIAL[k]]))}; });
let zone=null, zi=0, builds=[], root=null, HX=60,HZ=55;
const zoneHX=z=>z.camp?z.cols*z.cw/2+5:z.W/2+3.5, zoneHZ=z=>z.camp?z.rows*z.cd/2+5:(z.rows.reduce((a,r)=>a+r*3.5,0)+(z.gap+.8)*(z.rows.length-2)+(z.st||8.5))/2+3.5;

let LOTS=[], MAIN=0, YARD=null;
function layout(z){ LOTS=[]; YARD=null; if(z.camp){ MAIN=0; HX=z.cols*z.cw/2+5; HZ=z.rows*z.cd/2+5; for(let j=0;j<z.rows;j++) for(let i=0;i<z.cols;i++) LOTS.push({x:(i-z.cols/2+.5)*z.cw+rr(-1.6,1.6),z:(j-z.rows/2+.5)*z.cd+rr(-1.6,1.6),lane:(j-z.rows/2+1)*z.cd}); return; }
  const R=z.rows, ST=z.st||8.5, gz=z.gap+.8, dep=R.reduce((a,r)=>a+r*3.5,0)+gz*(R.length-2)+ST; HX=z.W/2+3.5; HZ=dep/2+3.5; let y=-dep/2; const yr=rnd()*R.length|0;
  R.forEach((r,j)=>{ const w=z.plan?z.plan[j].map(Math.abs):[], open=!z.plan&&z.open&&j===z.at[0]; let sum=w.reduce((a,b)=>a+b*3.5,0); if(open){ w.push(z.at[1]); sum=z.at[1]*3.5; } while(!z.plan){ const b=z.bw[0]+(rnd()*(z.bw[1]-z.bw[0]+1)|0); if(sum+b*3.5+w.length*z.gap>z.W) break; w.push(b); sum+=b*3.5; } const hole=z.plan?z.plan[j].findIndex(v=>v<0):open?w.length>>1:-1; if(open) w.splice(hole,0,w.shift()); const free=z.W-sum, q=w.map(()=>rr(.6,1.4)), qs=q.slice(1).reduce((a,b)=>a+b,0)||1; let x=-z.W/2; const g=j===z.main?ST:gz, lane=y+r*3.5+g/2;
    w.forEach((b,i)=>{ if(i) x+=free*q[i]/qs; const cx=x+b*1.75, cz=y+r*1.75; if(i===hole) YARD={x:cx,z:cz,w:b*3.5,d:r*3.5,full:1}; else if(!z.open&&j===yr&&i===(w.length>>1)&&!YARD&&R.length>3) YARD={x:cx,z:cz,w:b*3.5,d:r*3.5}; else LOTS.push({x:cx,z:cz,bx:b,bz:r,lane:Math.min(lane,HZ-1.8),row:j,col:i}); x+=b*3.5; });
    if(j===z.main) MAIN=lane; y+=r*3.5+g; }); }
const RIM=5; // the ground reaches a little further than the area and fades out
function groundTex(z){ const w=2*(HX+RIM),d=2*(HZ+RIM), S=2048/w, c=mk(2048,Math.round(d*S)), x=c.getContext('2d'), P=(a,b)=>[(a+HX+RIM)*S,(b+HZ+RIM)*S];
  x.fillStyle=z.tone; x.fillRect(0,0,c.width,c.height);
  const blot=(n,L,a,b)=>{ for(let i=0;i<n;i++){ x.fillStyle=pick(L); x.beginPath(); x.ellipse(rnd()*c.width,rnd()*c.height,rr(a,b),rr(a*.7,b*.6),rnd()*3,0,7); x.fill(); } };
  blot(1100,['rgba(255,240,210,.08)','rgba(40,28,16,.1)','rgba(120,96,64,.12)'],8,90);
  if(!z.camp){ // packed earth between the houses, one worn street, no lanes
    for(const l of LOTS){ const [a,b]=P(l.x-l.bx*1.75-1.1,l.z-l.bz*1.75-1.1); x.fillStyle='rgba(58,46,34,.34)'; x.fillRect(a,b,(l.bx*3.5+2.2)*S,(l.bz*3.5+2.2)*S); x.fillStyle='rgba(176,164,146,.55)'; if(rnd()<.6) x.fillRect(a+.5*S,b+(l.bz*3.5+1)*S,(l.bx*3.5+1.2)*S,.9*S); }
    const [,m]=P(0,MAIN), RW=z.st?1.75:1; for(let q=0;q<c.width;q+=6){ const e=3.4*RW+.9*nz(q*.5,40)+.5*nz(q*2.2,90), f=3.4*RW+.9*nz(q*.5,240)+.5*nz(q*2.2,290); x.fillStyle=`rgba(96,90,83,${.8+.15*nz(q,9)})`; x.fillRect(q,m-e*S,7,(e+f)*S); }
    for(let i=0;i<90;i++){ x.fillStyle=pick(['rgba(178,156,122,.4)','rgba(196,172,134,.28)','rgba(52,47,42,.4)']); x.beginPath(); x.ellipse(rnd()*c.width,m+rr(-4,4)*S,rr(10,80),rr(4,22),rr(-.2,.2),0,7); x.fill(); }
    x.lineWidth=.35*S; for(const l of LOTS) if(rnd()<.5) for(const o of [-.8,.8]){ x.strokeStyle='rgba(60,46,32,.22)'; x.beginPath(); const [,b]=P(0,l.lane+o); for(let q=0;q<=14;q++){ const a=P(l.x-9+q*1.3,0)[0]; x.lineTo(a,b+Math.sin(q*.7+l.x)*4); } x.stroke(); }
    if(z.open==='pitch'){ const [a,b]=P(YARD.x-YARD.w/2,YARD.z-YARD.d/2), w=YARD.w*S, d=YARD.d*S, cx=a+w/2, cy=b+d/2; x.fillStyle='rgba(104,118,66,.8)'; x.fillRect(a,b,w,d); for(let i=0;i<60;i++){ x.fillStyle=pick(['rgba(190,164,118,.3)','rgba(74,96,48,.3)']); x.beginPath(); x.ellipse(a+rnd()*w,b+rnd()*d,rr(.4,2.2)*S,rr(.3,1.1)*S,0,0,7); x.fill(); }
      x.strokeStyle='rgba(240,236,222,.8)'; x.lineWidth=.16*S; const m=1.6*S; x.strokeRect(a+m,b+.8*S,w-2*m,d-1.6*S); x.beginPath(); x.moveTo(cx,b+.8*S); x.lineTo(cx,b+d-.8*S); x.stroke(); x.beginPath(); x.arc(cx,cy,2.2*S,0,7); x.stroke(); for(const s of [-1,1]) x.strokeRect(s<0?a+m:a+w-m-3.4*S,cy-3.4*S,3.4*S,6.8*S); }
    if(YARD&&!YARD.full){ const [a,b]=P(YARD.x-YARD.w/2,YARD.z-YARD.d/2); x.fillStyle='rgba(206,182,140,.75)'; x.fillRect(a,b,YARD.w*S,YARD.d*S); x.strokeStyle='rgba(245,238,220,.5)'; x.lineWidth=2.4; x.strokeRect(a+S,b+S,(YARD.w-2)*S,(YARD.d-2)*S); x.beginPath(); x.moveTo(a+YARD.w*S/2,b+S); x.lineTo(a+YARD.w*S/2,b+(YARD.d-1)*S); x.stroke(); x.beginPath(); x.arc(a+YARD.w*S/2,b+YARD.d*S/2,1.6*S,0,7); x.stroke(); }
    for(let i=0;i<420;i++){ x.fillStyle=pick(['rgba(230,226,214,.5)','rgba(60,90,130,.45)','rgba(150,60,46,.4)','rgba(40,36,32,.5)']); x.fillRect(rnd()*c.width,rnd()*c.height,rr(2,7),rr(2,6)); }
  } else { for(let i=0;i<=z.cols;i++){ const [a]=P((i-z.cols/2)*z.cw,0); x.strokeStyle='rgba(40,33,24,.5)'; x.lineWidth=2.6*S; x.beginPath(); for(let q=0;q<=c.height;q+=40) x.lineTo(a+Math.sin(q*.01+i)*14,q); x.stroke(); }
    for(let i=0;i<46;i++){ const a=rnd()*c.width,b=rnd()*c.height,u=rr(20,90); const s=x.createRadialGradient(a,b,2,a,b,u); s.addColorStop(0,'rgba(38,40,26,.85)'); s.addColorStop(.7,'rgba(52,50,32,.6)'); s.addColorStop(1,'rgba(52,50,32,0)'); x.fillStyle=s; x.beginPath(); x.ellipse(a,b,u,u*rr(.35,.8),rnd()*3,0,7); x.fill(); } }
  x.lineWidth=1.4; for(let i=0;i<60;i++){ let a=rnd()*c.width,b=rnd()*c.height; x.strokeStyle='rgba(28,24,20,.3)'; x.beginPath(); x.moveTo(a,b); for(let q=0;q<9;q++){ a+=rr(-20,20); b+=rr(-20,20); x.lineTo(a,b); } x.stroke(); }
  grain(c,(a,b)=>.64+.44*nz(a*.33,b*.33)+.3*(nz(a*1.9,b*1.9)-.5)+.22*(rnd()-.5));
  { const m=c.getContext('2d'); m.globalCompositeOperation='destination-out'; const hole=(a,b)=>{ const r=rr(1.6,5.2)*S, q=m.createRadialGradient(a,b,0,a,b,r); q.addColorStop(0,'rgba(0,0,0,.9)'); q.addColorStop(1,'rgba(0,0,0,0)'); m.fillStyle=q; m.fillRect(a-r,b-r,2*r,2*r); }; for(let a=0;a<c.width;a+=1.1*S) if(1){ hole(a,0); hole(a,c.height); } for(let b=0;b<c.height;b+=1.1*S){ hole(0,b); hole(c.width,b); } m.globalCompositeOperation='source-over'; }
  const t=tex(c,1); return t; }
function groundOf(z){ const G=new T3.PlaneGeometry(2*(HX+RIM),2*(HZ+RIM)); G.rotateX(-Math.PI/2); const M=FACG.clone(); M.own=1; M.map=groundTex(z); M.normalMap=GN; M.roughness=z.rain?.42:.96; M.envMapIntensity=z.rain?1.3:.6; M.transparent=true; M.depthWrite=false; const gm=new T3.Mesh(G,M); gm.receiveShadow=true; gm.renderOrder=-1; return gm; }
const GN=(()=>{ const h=mk(512),x=h.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,512,512); grain(h,(a,b)=>.2+.6*nz(a,b)+.2*rnd()); const t=tex(normalFrom(h,.02),0,1); t.repeat.set(9,9); return t; })();

function makeBuilding(z,lot,n){
  const cx=lot.x, cz=lot.z, B=new GB(), b={n,lane:lot.lane,x:cx,z:cz,state:'up',res:[],chunks:[],dead:0,smoke:0,seed:rnd()*99};
  const cut=!sim; let cs=n*7919+((z.W||1)*31|0); const cr=()=>(cs=(cs*16807)%2147483647)/2147483647; // its own random numbers, so breaking a house never changes the town
  const add=(ch,f)=>{ ch.s=B.count; B.pf=ch.f; B.piece(b.fl&&ch.f>=b.fl-1&&ch.y>b.h?2:0); f(); ch.e=B.count; b.chunks.push(ch); };
  if(z.camp){ b.w=15; b.d=14; b.h=3; b.fl=1; b.hp=1; b.tent=1; b.label=`Row ${n}`; let k=0;
    for(let q=0;q<6;q++){ const tx=cx+(q%3-1)*4.9+rr(-.5,.5), tz=cz+((q/3|0)-.5)*6.6+rr(-.5,.5), w=3.6,l=5,h=rr(2,2.5), ry=rr(-.14,.14), col=pick([[.86,.87,.86],[.9,.89,.84],[.16,.33,.62],[.82,.84,.82],[.55,.5,.42]]);
      add({x:tx,y:0,z:tz,f:0,tent:1},()=>{ const co=Math.cos(ry),si=Math.sin(ry), P=(a,y,c)=>[tx+a*co+c*si,y,tz-a*si+c*co], S=6;
        for(const sd of [-1,1]) for(let a=0;a<S;a++){ const z0=-l/2+l*a/S,z1=z0+l/S,sg=t=>-.28*Math.sin(Math.PI*((t+l/2)/l)*2)**2, A=P(sd*w/2,0,z0),Bq=P(sd*w/2,0,z1),C=P(0,h+sg(z1),z1),D=P(0,h+sg(z0),z0), e1=[Bq[0]-A[0],Bq[1]-A[1],Bq[2]-A[2]],e2=[D[0]-A[0],D[1]-A[1],D[2]-A[2]]; let N=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]]; const L=Math.hypot(...N)*(N[1]<0?-1:1), s=.82+.3*rnd(); B.quad(2,[...A,...Bq,...C,...D],N.map(v=>v/L),[0,0,1,0,1,1,0,1],col.map(v=>v*s)); }
        for(const sd of [-1,1]){ const A=P(-w/2,0,sd*l/2),Bq=P(w/2,0,sd*l/2),C=P(0,h,sd*l/2), s=sd>0?.5:.8; B.quad(2,[...A,...Bq,...C,...C],[si*sd,0,co*sd],[0,0,1,0,.5,1,.5,1],col.map(v=>v*s)); }
        B.box(2,tx+rr(-2,2),.35,tz+l/2+.6,.7,.7,.7,pick([[.08,.2,.5],[.75,.72,.65],[.6,.12,.08]]),0,rnd()); }); k++; } 
    b.box=new T3.Box3(V(cx-7.5,0,cz-6.5),V(cx+7.5,2.6,cz+6.5));
  } else {
    const sym=z.sp&&z.sp[n], hosp=sym==='hosp', ward=WARDS.has(sym), school=sym==='school', bx=lot.bx, bz=ward?lot.bz:Math.max(3,lot.bz-(sym==='parl'||sym==='bakery'||rnd()<.35?1:0)), F=sym?SYM_FLOORS[sym]:z.fl[0]+(rnd()*(z.fl[1]-z.fl[0]+1)|0), FH=3.2, w=bx*3.5,d=bz*3.5;
    Object.assign(b,{w,d,fl:F,h:F*FH,hp:hosp?5:sym==='parl'||sym==='water'||sym==='mosque'||sym==='church'?3:F<=2?1:F<=4?2:F<=6?3:F<=8?4:6,label:sym?SYM[sym].label:`Block ${n}`,sym,hosp,ward,school}); b.fac=ward?WARD_FAC:FAC[sym?3:pick(z.fac)];
    const tint=ward||sym==='parl'?[1.12,1.12,1.12]:sym==='water'?[.82,.95,1.08]:sym==='bakery'?[1.14,.96,.8]:sym==='church'?[1.12,1,.8]:sym==='mosque'?[1.2,1.12,.96]:pick(z.paint||[[1,1,1],[1.05,.98,.9],[.9,.92,.95],[1.04,.94,.86],[.95,1,.94]]).map(v=>v*rr(.9,1.06)), x0=cx-w/2,z0=cz-d/2, split=n=>{ const o=[]; let a=0; while(a<n){ const s=Math.min(n-a,rnd()<.6?2:1); o.push([a,s]); a+=s; } return o; }, SX=split(bx),SZ=split(bz);
    const bal=new Set(); for(let q=0;q<bx;q++){ if(rnd()<.36) bal.add('f'+q); if(rnd()<.3) bal.add('b'+q); } for(let q=0;q<bz;q++){ if(rnd()<.26) bal.add('r'+q); if(rnd()<.26) bal.add('l'+q); } const paint=pick([[.95,.93,.9],[.75,.83,.86],[.93,.84,.72],[.8,.86,.76]]);
    for(let f=0;f<F;f++) for(const [ax,aw] of SX) for(const [az,ad] of SZ){ const y=f*FH, X=x0+(ax+aw/2)*3.5, Z=z0+(az+ad/2)*3.5, sw=aw*3.5, sd=ad*3.5, top=f===F-1;
      add({x:X,y:y+FH/2,z:Z,f,hw:sw/2,hd:sd/2},()=>{
        const slab=(yy,th,c)=>{ if(!cut){ B.box(1,X,yy,Z,sw,th,sd,c); return; } const n=s=>s>4?3:cr()<.35?1:2, nx=n(sw), nz_=n(sd); for(let i=0;i<nx;i++) for(let j=0;j<nz_;j++){ B.piece(1); B.box(1,X+((i+.5)/nx-.5)*sw,yy,Z+((j+.5)/nz_-.5)*sd,sw/nx,th,sd/nz_,c); } }; slab(y+.14,.28,[.86,.85,.83]); if(top) slab(y+FH-.1,.24,[.98,.96,.92]);
        const wall=(side,q)=>{ const stone=sym==='church', row=f===0?0:1+(rnd()*3|0), colm=rnd()*4|0, u0=colm/4+.002,u1=(colm+1)/4-.002,v0=row/4+.002,v1=(row+1)/4-.002, y0=y,y1=y+FH, key=side+q; let a,c,N; const s=3.5*q, t=.22;
          if(side==='f'){ a=[x0+s,z0+d]; c=[x0+s+3.5,z0+d]; N=[0,0,1]; } if(side==='b'){ a=[x0+s+3.5,z0]; c=[x0+s,z0]; N=[0,0,-1]; } if(side==='r'){ a=[x0+w,z0+s+3.5]; c=[x0+w,z0+s]; N=[1,0,0]; } if(side==='l'){ a=[x0,z0+s]; c=[x0,z0+s+3.5]; N=[-1,0,0]; }
          const o=N[0]*t,p=N[2]*t, ic=pick([[.72,.55,.5],[.5,.62,.68],[.76,.7,.55],[.62,.68,.56],[.8,.78,.74]]), sx_=cut?[0,.34+.32*cr(),1]:[0,1], sy_=cut?[0,.34+.32*cr(),1]:[0,1], lx_=k=>lerp(a[0],c[0],k), lz_=k=>lerp(a[1],c[1],k), ly_=k=>lerp(y0,y1,k);
          for(let i=0;i<sx_.length-1;i++) for(let j=0;j<sy_.length-1;j++){ const p0=sx_[i],p1=sx_[i+1],r0=ly_(sy_[j]),r1=ly_(sy_[j+1]),U0=lerp(u0,u1,p0),U1=lerp(u0,u1,p1),V0=lerp(v0,v1,sy_[j]),V1=lerp(v0,v1,sy_[j+1]); B.piece(0); B.quad(stone?1:0,[lx_(p0),r0,lz_(p0),lx_(p1),r0,lz_(p1),lx_(p1),r1,lz_(p1),lx_(p0),r1,lz_(p0)],N,[U0,V0,U1,V0,U1,V1,U0,V1],tint);
            B.quad(2,[lx_(p1)-o,r0,lz_(p1)-p,lx_(p0)-o,r0,lz_(p0)-p,lx_(p0)-o,r1,lz_(p0)-p,lx_(p1)-o,r1,lz_(p1)-p],[-N[0],0,-N[2]],[0,0,1,0,1,1,0,1],ic); }
          const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2, sx=N[0]?.0:1; B.piece(0); if(stone){ // old stone: thick walls, buttresses, a few narrow windows high up
            if(f===0) B.box(1,mx+N[0]*.1,y+.5,mz+N[2]*.1,N[0]?.5:3.7,1,N[0]?3.7:.5,[1,.9,.72]); if(q%2===0||side==='f'||side==='b'){ B.box(1,mx+N[0]*.25-(N[2]?1.6:0),y+FH/2,mz+N[2]*.25-(N[0]?1.6:0),N[0]?.8-f*.25:.9,FH,N[0]?.9:.8-f*.25,[1.08,.97,.78]); }
            if(f===1){ B.box(2,mx+N[0]*.05,y+1.5,mz+N[2]*.05,N[0]?.1:.62,1.5,N[0]?.62:.1,[.05,.06,.08]); for(const e of [-1,1]) B.box(1,mx+N[0]*.1+(N[2]?e*.24:0),y+2.42,mz+N[2]*.1+(N[0]?e*.24:0),N[0]?.2:.62,.2,N[0]?.62:.2,[1.15,1.05,.86],N[0]?e*.8:0,0,N[2]?-e*.8:0); } if(top) B.box(1,mx+N[0]*.12,y1+.1,mz+N[2]*.12,N[0]?.5:3.6,.36,N[0]?3.6:.5,[1.15,1.04,.86]); return; } // ledge
          B.box(1,mx+N[0]*.09,y1-.08,mz+N[2]*.09,N[0]?.18:3.5,.17,N[0]?3.5:.18,[.92,.9,.87]);
          if(f>0&&bal.has(key)&&!ward){ B.piece(0); const D=1.35, bxx=mx+N[0]*D/2, bzz=mz+N[2]*D/2, lx=N[0]?D:3.1, lz=N[0]?3.1:D; B.box(1,bxx,y+.1,bzz,lx,.18,lz,[.9,.88,.85]); const ow=mx+N[0]*D, oz=mz+N[2]*D; B.box(1,ow,y+.62,oz,N[0]?.12:3.1,.95,N[0]?3.1:.12,paint); for(const e of [-1,1]) B.box(1,N[0]?bxx:mx+e*1.5,y+.62,N[0]?mz+e*1.5:bzz,N[0]?D:.1,.95,N[0]?.1:D,paint);
            if(rnd()<.45) for(let k=0;k<4;k++){ const oo=-1.15+k*.75, cc=pick([[.75,.12,.1],[.9,.88,.82],[.12,.25,.5],[.85,.6,.15],[.2,.42,.35],[.8,.45,.5]]); B.box(2,N[0]?ow+N[0]*.1:mx+oo,y+.72,N[0]?mz+oo:oz+N[2]*.1,N[0]?.04:.5,rr(.6,1),N[0]?.5:.04,cc,rr(-.05,.05)); } }
          else if(f>0&&rnd()<.26){ B.piece(0); B.box(2,mx+N[0]*.32+(N[0]?0:rr(-1,1)),y+.75,mz+N[2]*.32+(N[0]?rr(-1,1):0),N[0]?.5:.85,.6,N[0]?.85:.5,[.78,.78,.76]); }
          if(f===0&&z.shops&&rnd()<.7){ B.piece(0); const D=2.1; B.box(2,mx+N[0]*D/2,y1-.45,mz+N[2]*D/2,N[0]?D:3.3,.08,N[0]?3.3:D,pick([[.62,.13,.1],[.15,.34,.3],[.8,.72,.55],[.16,.25,.42]]),N[2]*.24,0,-N[0]*.24); }
          if(top) B.piece(2), B.box(1,mx-N[0]*.12,y1+.42,mz-N[2]*.12,N[0]?.24:3.5,.9,N[0]?3.5:.24,[.95,.93,.9]); };
        for(let q=ax;q<ax+aw;q++){ if(az+ad===bz) wall('f',q); if(az===0) wall('b',q); } for(let q=az;q<az+ad;q++){ if(ax+aw===bx) wall('r',q); if(ax===0) wall('l',q); }
        if(rnd()<.8) B.piece(0), B.box(2,X+rr(-.8,.8),y+FH/2,Z,.16,FH-.4,sd*.9,pick([[.74,.52,.5],[.42,.58,.66],[.8,.72,.5],[.56,.68,.54],[.82,.8,.76]]));
        if(rnd()<.6) B.piece(0), B.box(2,X+rr(-1.4,1.4),y+.62,Z+rr(-1,1),rr(1,2),.55,rr(.8,1.9),pick([[.5,.14,.12],[.2,.3,.5],[.7,.62,.5],[.35,.24,.16],[.8,.78,.72]]),0,rnd()*3);
        if(top){ B.piece(2); const R=y+FH+.02; if(sym){} else if(z.domes){ if(rnd()<.62){ const q=Math.min(sw,sd)*.44, c=pick([[1.05,.95,.78],[.98,.9,.76],[.62,.74,.68]]); B.cyl(1,X,R,Z,q,q,.55,[1,.92,.76],14); for(let k=0;k<4;k++){ const a=k/4*1.5,e=(k+1)/4*1.5; B.cyl(2,X,R+.55+q*.86*Math.sin(a),Z,q*Math.cos(a),q*Math.cos(e),q*.86*(Math.sin(e)-Math.sin(a)),c,14); } } } else if(rnd()<.5){ const c=rnd()<.5?[.07,.07,.08]:[.88,.88,.86], px=X+rr(-1,1),pz=Z+rr(-1,1); B.box(1,px,R+.3,pz,1.6,.6,1.6,[.8,.78,.75]); B.cyl(2,px,R+.6,pz,.72,.72,1.5,c,12); B.cyl(2,px,R+2.1,pz,.72,.25,.3,c,12); }
          else if(rnd()<.4) for(let k=0;k<2;k++) B.box(2,X-1+k*2.05,R+.65,Z,1.9,.07,1.2,[.04,.07,.16],.5,0,0);
          else if(rnd()<.35){ B.box(1,X,R+1.25,Z,3,2.5,3.2,[.95,.93,.9]); B.box(2,X,R+1,Z+1.62,.95,1.9,.06,[.2,.26,.28]); }
          B.piece(2); if(rnd()<.4){ const px=X+rr(-1.5,1.5),pz=Z+rr(-1.5,1.5); B.cyl(2,px,R,pz,.05,.05,1.1,[.4,.4,.4],5); B.cyl(2,px,R+1.1,pz,.1,.62,.22,[.82,.82,.8],10); } 
          if(rnd()<.4) for(let k=0;k<4;k++) B.box(2,X+rr(-.3,.3),R+.6,Z+rr(-.3,.3),.05,1.3,.05,[.28,.17,.11],rr(-.12,.12),0,rr(-.12,.12)); }
      }); }
    if(ward) addWard(B,b,add); else if(sym) addSpecial(B,b,add);
    b.box=new T3.Box3(V(cx-w/2,0,cz-d/2),V(cx+w/2,F*FH,cz+d/2));
  }
  const pop=b.tent?(rr(5,9)|0):SPECIAL_POP[b.sym]??Math.max(5,Math.round(b.fl*b.w*b.d/CONF.game.square_metres_per_person*(z.crowd??1)*rr(.7,1.2)));
  for(let k=0;k<pop;k++){ const c=pick(b.chunks), p=!b.tent&&(b.hosp?k<3:rnd()<.018)||b.tent&&rnd()<.02?reporter():person(rnd); if(b.school&&p.child&&p.age>5) p.act=pick(['doing homework','learning to count','reading aloud','writing a letter']); if(b.tent&&!p.press){ p.act=p.child?p.act.replace('upstairs','to the tent'):`living in this tent for ${2+(rnd()*20|0)} months`; } p.ch=c; p.x=c.x+rr(-1.4,1.4); p.y=b.tent?.9:c.f*3.2+1.2; p.z=c.z+rr(-1.4,1.4); b.res.push(p); }
  b.total=pop; b.kids=b.res.filter(p=>p.child).length; b.hp0=b.hp; b.pcs=B.pcs.filter((q,i,L)=>q.s<(i+1<L.length?L[i+1].s:B.count)); b.mesh=B.mesh([b.fac||FAC[0],CON,PLAIN],n,true); b.p0=new Float32Array(B.p); b.n0=new Float32Array(B.n); if(b.ward&&!sim) wardBoards(b); return b;
}
function makeZone(i){ // builds an area without entering it
  const keep=[LOTS,MAIN,YARD,HX,HZ], z=ZONES[i], root=new T3.Group(), builds=[]; layout(z);
  let n=1; for(const l of LOTS){ const b=makeBuilding(z,l,n++); builds.push(b); root.add(b.mesh); }
  if(z.open==='court') for(const s of [-1,1]){ const b=makeBuilding({...z,camp:1},{x:YARD.x+s*7.8,z:YARD.z-.4,lane:YARD.z+YARD.d/2+1.8},n++); b.label=s<0?'The tents on the left':'The tents on the right'; builds.push(b); root.add(b.mesh); } // the people who came here because it is a hospital
  root.add(groundOf(z));
  const E=new GB();
  // street furniture
  const Z=j=>(j-z.rows/2)*z.cd;
  if(!z.camp){ openGround(E,z,root);
    const SD=(z.st||8.5)/2;
    // poles, and wires sagging between them
    const N=6, px=i=>-HX+5+i*(2*HX-10)/(N-1); for(let i=0;i<N;i++){ E.cyl(2,px(i),0,MAIN-SD+.45,.12,.09,7.4,[.3,.23,.17],6); E.box(2,px(i),6.9,MAIN-SD+.45,.1,.1,1.5,[.3,.23,.17]); if(i) for(const o of [-.6,0,.6]) for(let k=0;k<6;k++){ const a=k/6,b=(k+1)/6,sg=t=>6.95-1.1*4*t*(1-t), x0=lerp(px(i-1),px(i),a),x1=lerp(px(i-1),px(i),b); E.box(2,(x0+x1)/2,(sg(a)+sg(b))/2,MAIN-SD+.45+o,Math.hypot(x1-x0,sg(b)-sg(a)),.045,.045,[.05,.05,.05],0,0,Math.atan2(sg(b)-sg(a),x1-x0)); } }
    if(YARD&&!YARD.full){ const Y=YARD; for(const s of [-1,1]){ const gx=Y.x+s*(Y.w/2-1.3); for(const o of [-1.3,1.3]) E.cyl(2,gx,0,Y.z+o,.07,.07,1.9,[.85,.85,.82],6); E.box(2,gx,1.9,Y.z,.12,.12,2.7,[.85,.85,.82]); } E.ball(2,Y.x+1.4,.28,Y.z+.6,.28,[.9,.9,.88],1); }
    for(let q=0;q<34;q++){ const l=pick(LOTS), s=rnd()<.5?1:-1; if(rnd()<.5) E.cyl(2,l.x+rr(-1,1)*l.bx*1.6,0,l.z+s*(l.bz*1.75+.7),.33,.33,.9,pick([[.1,.2,.45],[.62,.6,.54],[.5,.1,.08],[.07,.07,.07]]),9); else E.box(2,l.x+rr(-1,1)*l.bx*1.6,.4,l.z+s*(l.bz*1.75+.7),rr(.6,1.4),.8,.7,pick([[.5,.42,.3],[.4,.36,.3],[.66,.63,.57]]),0,rnd()); }
  } else for(let q=0;q<26;q++){ const x=rr(-HX+3,HX-3), zz=Z(rnd()*(z.rows+1)|0)+rr(-1.5,1.5); E.cyl(2,x,0,zz,.35,.35,.9,pick([[.1,.2,.45],[.7,.68,.62],[.5,.1,.08]]),9); }
  root.add(E.mesh([FAC[0],CON,PLAIN],0));
  const o={i,root,builds,things:placeThings(z,builds,root),LOTS,MAIN,YARD,HX,HZ}; [LOTS,MAIN,YARD,HX,HZ]=keep; return o;
}
