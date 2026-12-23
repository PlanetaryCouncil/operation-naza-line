// ---------- the barrier along the land side and at both ends. Only scenery ----------
// From the houses outwards: a steel fence with razor wire, a raked strip, a patrol road, light masts, a concrete wall with towers, a power line, the desert.
const WALL={fence:12.5,road:18.6,mast:22.6,wall:25.5,line:35};
const wireTex=(w,h,f)=>{ const c=mk(w,h), x=c.getContext('2d'); f(x,w,h); const t=tex(c,1); t.wrapS=t.wrapT=T3.RepeatWrapping; t.anisotropy=8; return t; };
const MESHT=wireTex(256,512,(x,w,h)=>{ x.strokeStyle='rgba(158,160,158,.8)'; x.lineWidth=2.2; for(let i=4;i<w;i+=16){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,h); x.stroke(); } for(let j=6;j<h;j+=32){ x.strokeStyle='rgba(176,176,172,.95)'; x.lineWidth=j>h*.62?6.5:3.4; x.beginPath(); x.moveTo(0,j); x.lineTo(w,j); x.stroke(); } });
const COILT=wireTex(512,128,(x,w,h)=>{ for(let q=0;q<2;q++) for(let i=-3;i<20;i++){ const a=i*w/16+q*9, k=((i+16)%16*37%11)/11; x.strokeStyle=q?`rgba(120,118,114,.9)`:`rgba(${205+k*40|0},${206+k*40|0},${204+k*40|0},.95)`; x.lineWidth=q?2.6:2.2; x.beginPath(); x.ellipse(a,h/2+k*4,34+k*6,h*.44-k*5,.22,0,7); x.stroke(); x.fillStyle='rgba(235,235,230,.95)'; for(let b=0;b<9;b++){ const t=b/9*6.283+k; x.fillRect(a+Math.cos(t)*(34+k*6)-2.4,h/2+k*4+Math.sin(t)*(h*.44-k*5)-1.2,4.8,2.4); } } });
const wireMat=t=>new T3.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:T3.DoubleSide,roughness:.45,metalness:.25,envMapIntensity:1.1});
// a ribbon along a line of points; tilt turns it around the line, for the coils
function ribbon(L,pts,y0,y1,m,scale,tilt=0){ const P=[],UV=[],I=[]; let s=0; const mid=(y0+y1)/2, r=(y1-y0)/2, co=Math.cos(tilt)*r, si=Math.sin(tilt)*r; pts.forEach(([x,z],i)=>{ const p=pts[Math.max(0,i-1)], q=pts[Math.min(pts.length-1,i+1)], l=Math.hypot(q[0]-p[0],q[1]-p[1])||1, nx=-(q[1]-p[1])/l, nzz=(q[0]-p[0])/l; if(i) s+=Math.hypot(x-pts[i-1][0],z-pts[i-1][1]); P.push(x-nx*si,mid-co,z-nzz*si,x+nx*si,mid+co,z+nzz*si); UV.push(s/scale,0,s/scale,1); if(i){ const k=i*2; I.push(k-2,k,k-1,k-1,k,k+1); } });
  const G=new T3.BufferGeometry(); G.setAttribute('position',new T3.BufferAttribute(new Float32Array(P),3)); G.setAttribute('uv',new T3.BufferAttribute(new Float32Array(UV),2)); G.setIndex(new T3.BufferAttribute(new Uint32Array(I),1)); G.computeVertexNormals(); const M=new T3.Mesh(G,m); M.layers.set(1); M.frustumCulled=false; M.receiveShadow=true; M.renderOrder=2; L.add(M); }
function coil(L,pts,y,r,m){ for(const t of [0,1.05,2.1]) ribbon(L,pts,y-r,y+r,m,r*8,t); }
function mkWall(L,B,Q){ const tone=(c,a,b)=>{ const k=rr(a,b); return c.map(v=>v*k); }, STEEL=[.34,.36,.38], SLAB=[.66,.72,.8], CONC=[.7,.69,.66], fm=wireMat(MESHT), cm=wireMat(COILT);
  const line=(off,step=3)=>{ const o=[]; for(let x=X0;x<X1+step;x+=step){ const u=Math.min(x,X1); o.push([u,widthAt(u)+off]); if(u===X1) break; } return o; }, dir=(a,b)=>-Math.atan2(b[1]-a[1],b[0]-a[0]);
  // the steel fence
  const F=line(WALL.fence,2.5), H=5.6; F.forEach((p,i)=>{ const q=F[i+1]||F[i-1], a=F[i+1]?dir(p,q):dir(q,p); B.box(2,p[0],H/2,p[1],.34,H,.3,tone(STEEL,.85,1.12),0,a); if(i%2===0) B.box(2,p[0],1.35,p[1]+1,.14,3.3,.14,STEEL,-.72,0); if(F[i+1]) B.box(1,(p[0]+q[0])/2,.2,(p[1]+q[1])/2,2.62,.55,.95,tone(CONC,.88,1.05),0,a); });
  ribbon(L,F,.4,H-.1,fm,3); coil(L,F,H+.42,.62,cm); coil(L,F.map(([x,z])=>[x,z+.75]),H-.5,.55,cm); coil(L,F.map(([x,z])=>[x,z+1.5]),.6,.6,cm);
  // the patrol road, with sand on its edges
  const strip=(off,w,y,c,m=1)=>{ const R=line(off,4); for(let i=1;i<R.length;i++){ const [a,b]=R[i-1],[d,e]=R[i], k=rr(.94,1.06); Q.quad(m,[a,y,b+w,d,y,e+w,d,y,e-w,a,y,b-w],[0,1,0],[a/8,0,d/8,0,d/8,1,a/8,1],c.map(v=>v*k)); } }; strip(WALL.road,4,.02,[.86,.72,.52]); strip(WALL.road,2.3,.05,[.2,.205,.215]);
  { const R=line(WALL.road,3); for(let i=1;i<R.length;i+=2){ const a=R[i-1],b=R[i]; Q.box(2,(a[0]+b[0])/2,.06,(a[1]+b[1])/2,2,.02,.16,[.88,.87,.82],0,dir(a,b)); } }
  // light masts
  { const M=line(WALL.mast,24); for(let i=1;i<M.length-1;i++){ const [x,z]=M[i]; B.cyl(2,x,0,z,.17,.1,11.5,[.55,.56,.57],7); B.box(2,x,11.3,z-1.1,.12,.12,2.4,[.55,.56,.57],-.12); for(const s of [-1,1]) B.box(2,x+s*.45,11.2,z-2.3,.7,.22,.8,[1.5,1.45,1.3]); } }
  // the concrete wall: slabs, some a little out of line
  const slabs=(pts,h)=>{ for(let i=1;i<pts.length;i++){ const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]), k=rr(.86,1.08), g=dir(a,b), j=rr(-.05,.05); B.box(1,(a[0]+b[0])/2,h/2,(a[1]+b[1])/2+j,l-.07,h+rr(-.06,.06),.42,SLAB.map(v=>v*k),0,g); B.box(1,(a[0]+b[0])/2,.3,(a[1]+b[1])/2,l-.04,.6,1.3,CONC.map(v=>v*k),0,g); } };
  const W_=line(WALL.wall,3); slabs(W_,6.8); coil(L,W_,7.35,.6,cm);
  for(const x of [X0,X1]){ const h=widthAt(x), E=[]; for(let z=-h-13;z<=h+WALL.wall+1;z+=3) E.push([x,z]); slabs(E,6.8); coil(L,E,7.35,.6,cm); }
  // round towers: a shaft, a wider room with dark glass, a roof, an aerial
  const tower=(x,z)=>{ B.cyl(1,x,0,z,2,1.8,11.5,CONC,14); B.cyl(1,x,11.5,z,1.8,2.7,.9,CONC,14); B.cyl(1,x,12.4,z,2.7,2.7,.9,CONC,14); B.cyl(2,x,13.3,z,2.6,2.6,1.1,[.05,.07,.09],14); B.cyl(1,x,14.4,z,3,2.9,.45,CONC,14); B.cyl(2,x+.8,14.8,z,.05,.03,3.4,[.3,.3,.3],5); B.box(2,x-.9,15.2,z,.7,.7,.5,[.2,.21,.2],0,.6); };
  { const M=line(WALL.wall+1.2,74); for(let i=0;i<M.length;i++) tower(clamp(M[i][0]+(i?14:0),X0,X1),widthAt(clamp(M[i][0]+(i?14:0),X0,X1))+WALL.wall+1.2); for(const x of [X0,X1]) tower(x,-widthAt(x)-14); }
  // a power line in the desert
  { const M=line(WALL.line,58), c=[.42,.45,.48], arm=[[13,3.4],[15.4,2.8],[17.6,2.2]]; const bar=(a,b,w)=>{ const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]), l=d.length(); B.box(2,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,l,w,c,Math.atan2(Math.hypot(d.z,0),d.y),0,-Math.asin(clamp(d.x/l,-1,1))); };
    for(const [x,z] of M){ const S=[[-1,-1],[1,-1],[1,1],[-1,1]], at=(s,u)=>{ const r=lerp(1.35,.28,u); return [x+s[0]*r,u*18.5,z+s[1]*r]; }; for(const s of S) bar(at(s,0),at(s,1),.17); for(let k=0;k<7;k++) for(let f=0;f<4;f++) bar(at(S[(f+k)%4],k/7),at(S[(f+k+1)%4],(k+1)/7),.09); for(const [y,w] of arm){ B.box(2,x,y,z,.16,.16,w*2,c); for(const s of [-1,1]) B.cyl(2,x,y-.9,z+s*w,.1,.1,.9,[.35,.22,.16],6); } }
    for(let i=1;i<M.length;i++) for(const [y,w] of arm) for(const s of [-1,1]){ const a=M[i-1],b=M[i],N=8,sg=t=>y-.9-3.2*4*t*(1-t); for(let k=0;k<N;k++){ const u=k/N,v=(k+1)/N,x0=lerp(a[0],b[0],u),x1=lerp(a[0],b[0],v),z0=lerp(a[1],b[1],u)+s*w,z1=lerp(a[1],b[1],v)+s*w; B.box(2,(x0+x1)/2,(sg(u)+sg(v))/2,(z0+z1)/2,Math.hypot(x1-x0,z1-z0)+.05,.05,.05,[.06,.06,.07],0,-Math.atan2(z1-z0,x1-x0),Math.atan2(sg(v)-sg(u),x1-x0)); } } }
}
