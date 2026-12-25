// ---------- the barrier along the land side and at both ends. Only scenery ----------
// From the houses outwards: a steel fence with razor wire, light masts, a concrete wall with towers, the desert.
const WALL={fence:18,mast:22,wall:25};
const wireTex=(w,h,f)=>{ const c=mk(w,h), x=c.getContext('2d'); f(x,w,h); const t=tex(c,1); t.wrapS=t.wrapT=T3.RepeatWrapping; t.anisotropy=8; return t; };
const MESHT=wireTex(256,512,(x,w,h)=>{ x.strokeStyle='rgba(158,160,158,.8)'; x.lineWidth=2.2; for(let i=4;i<w;i+=16){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,h); x.stroke(); } for(let j=6;j<h;j+=32){ x.strokeStyle='rgba(176,176,172,.95)'; x.lineWidth=j>h*.62?6.5:3.4; x.beginPath(); x.moveTo(0,j); x.lineTo(w,j); x.stroke(); } });
const COILT=wireTex(512,128,(x,w,h)=>{ for(let q=0;q<2;q++) for(let i=-3;i<20;i++){ const a=i*w/16+q*9, k=((i+16)%16*37%11)/11; x.strokeStyle=q?`rgba(120,118,114,.9)`:`rgba(${205+k*40|0},${206+k*40|0},${204+k*40|0},.95)`; x.lineWidth=q?2.6:2.2; x.beginPath(); x.ellipse(a,h/2+k*4,34+k*6,h*.44-k*5,.22,0,7); x.stroke(); x.fillStyle='rgba(235,235,230,.95)'; for(let b=0;b<9;b++){ const t=b/9*6.283+k; x.fillRect(a+Math.cos(t)*(34+k*6)-2.4,h/2+k*4+Math.sin(t)*(h*.44-k*5)-1.2,4.8,2.4); } } });
// four concrete slabs side by side, as they are cast: smooth, a chamfer along each edge, two lifting holes, rain marks from the top, dust at the foot
const SLABT=wireTex(1024,1024,(x,w,h)=>{ const s=w/4; for(let i=0;i<4;i++){ const X=i*s, g=x.createLinearGradient(0,0,0,h), k=[214,204,219,208][i]; g.addColorStop(0,`rgb(${k-22},${k-23},${k-25})`); g.addColorStop(.12,`rgb(${k},${k-1},${k-4})`); g.addColorStop(.8,`rgb(${k-6},${k-9},${k-15})`); g.addColorStop(1,`rgb(${k-44},${k-56},${k-74})`); x.fillStyle=g; x.fillRect(X,0,s,h);
    for(let q=0;q<17;q++){ const a=X+rnd()*s, l=h*rr(.1,.62), v=rr(4,20), G=x.createLinearGradient(0,0,0,l); G.addColorStop(0,`rgba(52,48,42,${rr(.1,.3)})`); G.addColorStop(1,'rgba(52,48,42,0)'); x.fillStyle=G; x.fillRect(a,0,v,l); }
    for(const y of [.34,.67]){ x.fillStyle='rgba(60,56,50,.16)'; x.fillRect(X,h*y,s,2); } for(const a of [.27,.73]){ x.fillStyle='rgba(38,35,31,.85)'; x.beginPath(); x.arc(X+s*a,h*.17,5,0,7); x.fill(); x.fillStyle='rgba(60,52,44,.22)'; x.fillRect(X+s*a-2,h*.175,4,h*.12); }
    x.fillStyle='rgba(28,26,23,.8)'; x.fillRect(X,0,3,h); x.fillRect(X+s-3,0,3,h); x.fillStyle='rgba(255,252,244,.3)'; x.fillRect(X+3,0,4,h); x.fillRect(X,0,s,6); }
  grain(x.canvas,(a,b)=>.955+.05*nz(a*.6,b*.35)+.05*rnd()); });
const CASTT=wireTex(512,512,(x,w,h)=>{ x.fillStyle='#cfcbc2'; x.fillRect(0,0,w,h); for(let i=0;i<4;i++){ x.fillStyle='rgba(50,46,40,.34)'; x.fillRect(0,i*h/4,w,3); x.fillStyle='rgba(255,250,240,.2)'; x.fillRect(0,i*h/4+3,w,3); } for(let q=0;q<26;q++){ x.fillStyle=`rgba(56,50,44,${rr(.04,.13)})`; x.fillRect(rnd()*w,0,rr(4,18),h); } grain(x.canvas,(a,b)=>.95+.05*nz(a*.6,b*.6)+.05*rnd()); });
const castMat=t=>new T3.MeshStandardMaterial({map:t,vertexColors:true,roughness:.95,envMapIntensity:.55});
const wireMat=t=>new T3.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:T3.DoubleSide,roughness:.45,metalness:.25,envMapIntensity:1.1});
// a ribbon along a line of points; tilt turns it around the line, for the coils
function ribbon(L,pts,y0,y1,m,scale,tilt=0){ const P=[],UV=[],I=[]; let s=0; const mid=(y0+y1)/2, r=(y1-y0)/2, co=Math.cos(tilt)*r, si=Math.sin(tilt)*r; pts.forEach(([x,z],i)=>{ const p=pts[Math.max(0,i-1)], q=pts[Math.min(pts.length-1,i+1)], l=Math.hypot(q[0]-p[0],q[1]-p[1])||1, nx=-(q[1]-p[1])/l, nzz=(q[0]-p[0])/l; if(i) s+=Math.hypot(x-pts[i-1][0],z-pts[i-1][1]); P.push(x-nx*si,mid-co,z-nzz*si,x+nx*si,mid+co,z+nzz*si); UV.push(s/scale,0,s/scale,1); if(i){ const k=i*2; I.push(k-2,k,k-1,k-1,k,k+1); } });
  const G=new T3.BufferGeometry(); G.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3)); G.setAttribute('uv',new T3.BufferAttribute(new Float32Array(UV),2)); G.setIndex(new T3.BufferAttribute(new Uint32Array(I),1)); G.computeVertexNormals(); const M=new T3.Mesh(G,m); M.layers.set(1); M.frustumCulled=false; M.receiveShadow=true; M.renderOrder=2; L.add(M); }
function coil(L,pts,y,r,m){ for(const t of [0,1.05,2.1]) ribbon(L,pts,y-r,y+r,m,r*8,t); }
function mkWall(L,B){ const tone=(c,a,b)=>{ const k=rr(a,b); return c.map(v=>v*k); }, STEEL=[.34,.36,.38], CONC=[.86,.85,.83], fm=wireMat(MESHT), cm=wireMat(COILT), D=new GB(); // D: everything that is cast in concrete
  const line=(off,step=3)=>{ const o=[]; for(let x=X0;x<X1+step;x+=step){ const u=Math.min(x,X1); o.push([u,widthAt(u)+off]); if(u===X1) break; } return o; }, dir=(a,b)=>-Math.atan2(b[1]-a[1],b[0]-a[0]);
  // the steel fence
  const F=line(WALL.fence,2.5), H=5.6; F.forEach((p,i)=>{ const q=F[i+1]||F[i-1], a=F[i+1]?dir(p,q):dir(q,p); B.box(2,p[0],H/2,p[1],.34,H,.3,tone(STEEL,.85,1.12),0,a); if(i%2===0) B.box(2,p[0],1.35,p[1]+1,.14,3.3,.14,STEEL,-.72,0); if(F[i+1]) B.box(1,(p[0]+q[0])/2,.2,(p[1]+q[1])/2,2.62,.55,.95,tone(CONC,.88,1.05),0,a); });
  ribbon(L,F,.4,H-.1,fm,3); coil(L,F,H+.42,.62,cm); coil(L,F.map(([x,z])=>[x,z+.75]),H-.5,.55,cm); coil(L,F.map(([x,z])=>[x,z+1.5]),.6,.6,cm);
  // light masts
  { const M=line(WALL.mast,24); for(let i=1;i<M.length-1;i++){ const [x,z]=M[i]; B.cyl(2,x,0,z,.17,.1,11.5,[.55,.56,.57],7); B.box(2,x,11.3,z-1.1,.12,.12,2.4,[.55,.56,.57],-.12); for(const s of [-1,1]) B.box(2,x+s*.45,11.2,z-2.3,.7,.22,.8,[1.5,1.45,1.3]); } }
  // the concrete wall: slabs, some a little out of line
  const slab=(a,b,l,h,g,j,k,i)=>{ const co=Math.cos(g), si=-Math.sin(g), nx=-si, nzz=co, cx=(a[0]+b[0])/2+nx*j, cz=(a[1]+b[1])/2+nzz*j, r=l/2-.012, t=.21, c=[k,k,k], u=(i%4)/4+.0015, v=.247, P=(s,y,f)=>[cx+co*r*s+nx*t*f,y,cz+si*r*s+nzz*t*f], Q=(p,n,U)=>D.quad(0,p.flat(),n,U,c);
    Q([P(-1,0,1),P(1,0,1),P(1,h,1),P(-1,h,1)],[nx,0,nzz],[u,0,u+v,0,u+v,1,u,1]); Q([P(1,0,-1),P(-1,0,-1),P(-1,h,-1),P(1,h,-1)],[-nx,0,-nzz],[u,0,u+v,0,u+v,1,u,1]); const f=[u+.1,.6,u+.11,.6,u+.11,.62,u+.1,.62];
    Q([P(-1,h,1),P(1,h,1),P(1,h,-1),P(-1,h,-1)],[0,1,0],f); Q([P(1,0,1),P(1,0,-1),P(1,h,-1),P(1,h,1)],[co,0,si],f); Q([P(-1,0,-1),P(-1,0,1),P(-1,h,1),P(-1,h,-1)],[-co,0,-si],f); };
  const slabs=(pts,h)=>{ for(let i=1;i<pts.length;i++){ const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]), k=rr(.86,1.08), g=dir(a,b), j=rr(-.05,.05); slab(a,b,l,h+rr(-.06,.06),g,j,k,i); D.box(1,(a[0]+b[0])/2,.3,(a[1]+b[1])/2,l+.02,.6,1.3,CONC.map(v=>v*k),0,g); } };
  const W_=line(WALL.wall,3); slabs(W_,6.8); coil(L,W_,7.35,.6,cm);
  for(const x of [X0,X1]){ const h=widthAt(x), E=[]; for(let z=-h-shoreDistance(x)-5;z<h+WALL.wall;z+=3) E.push([x,z]); E.push([x,h+WALL.wall]); slabs(E,6.8); coil(L,E,7.35,.6,cm); }
  // round towers: a shaft, a wider room with dark glass, a roof, an aerial
  const tower=(x,z)=>{ D.cyl(1,x,0,z,2,1.8,11.5,CONC,14); D.cyl(1,x,11.5,z,1.8,2.7,.9,CONC,14); D.cyl(1,x,12.4,z,2.7,2.7,.9,CONC,14); B.cyl(2,x,13.3,z,2.6,2.6,1.1,[.05,.07,.09],14); D.cyl(1,x,14.4,z,3,2.9,.45,CONC,14); B.cyl(2,x+.8,14.8,z,.05,.03,3.4,[.3,.3,.3],5); B.box(2,x-.9,15.2,z,.7,.7,.5,[.2,.21,.2],0,.6); };
  { const M=line(WALL.wall+1.2,74); for(let i=0;i<M.length;i++) tower(clamp(M[i][0]+(i?14:0),X0,X1),widthAt(clamp(M[i][0]+(i?14:0),X0,X1))+WALL.wall+1.2); for(const x of [X0,X1]) tower(x,-widthAt(x)-shoreDistance(x)+1); }
  L.add(D.mesh([castMat(SLABT),castMat(CASTT),PLAIN],0));
}
