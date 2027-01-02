// ---------- area 4: Al-Shifa Hospital. One hospital, six buildings, a courtyard with tents ----------
// Names, texts, outrage and the number of people are in rules.json ("special_buildings", "hospital", "hospital_says").
// What is new here: the buildings belong together. Whoever cannot walk is carried into the next one, so it fills up. The order decides.
const WARD_BAND={hosp:[.08,.3,.56],surg:[.1,.42,.6],mater:[.86,.5,.58],er:[.78,.12,.1],kids:[.93,.7,.18],dial:[.16,.55,.5]};
const WCONF=CONF.hospital, WSAYS=CONF.hospital_says, wards=()=>builds.filter(b=>b.ward&&b.state==='up');
const nextWard=b=>wards().filter(o=>o!==b).sort((p,q)=>gapTo(b,p)-gapTo(b,q))[0]||null;
// L: patients who are carried from b into the next building. They are on the street for a while, like everybody who walks
function carry(b,L){
  const o=nextWard(b); if(!o||!L.length) return 0;
  L.forEach((p,i)=>{ p.act='carried here from the next building'; outer(p,{kind:'come',src:b,b:o,v:rr(3.4,4.6),t0:T+.6+i*.22+rnd()*.4,path:[doorOf(b),[b.x+rr(-.3,.3)*b.w,b.lane+rr(-.5,.5)],[o.x+rr(-.3,.3)*o.w,o.lane+rr(-.5,.5)],doorOf(o)]}); });
  return L.length;
}
const inBed=b=>b.res.filter(p=>p.alive&&!p.trap&&!p.press&&!crowd.some(c=>c.p===p));
// a warning by telephone: some can walk and leave, the others are carried next door
function wardWarned(b){
  const L=inBed(b).filter(()=>rnd()<WCONF.leave_after_a_warning), walk=L.filter(()=>rnd()<WCONF.can_walk), bed=L.filter(p=>!walk.includes(p));
  walk.forEach((p,i)=>runAway(p,b,.4+i*.16+rnd()*.3)); const n=carry(b,bed); say(...(n?WSAYS.warned:WSAYS.nowhere),7);
}
// hit, and it still stands: the staff moves people away from the hole
function wardHit(b){ if(b.state==='up'&&carry(b,inBed(b).filter(()=>rnd()<WCONF.carried_after_a_hit))) tellOnce('ward',...WSAYS.carried); }
function wardLost(){ if(!wards().length) say(...WSAYS.searched,8); }

// ---------- the picture of it ----------
// Nobody lives here, and it has to look like it: white panels, one long ribbon of glass on every floor, cold light, a glass hall at the bottom. facade() in g1.js calls this. C: the size of one bay on the canvas
function wardFront(x,hx,rx,ex,C){
  const N=C*4, glass=(a,b,w,k)=>{ const q=x.createLinearGradient(0,b,0,b+k); q.addColorStop(0,'#5d7f93'); q.addColorStop(.45,'#34525f'); q.addColorStop(1,'#1c2e38'); x.fillStyle=q; x.fillRect(a,b,w,k); rx.fillStyle='#002400'; rx.fillRect(a,b,w,k); hx.fillStyle='#444'; hx.fillRect(a,b,w,k); };
  const post=(a,b,w,k)=>{ x.fillStyle='#f4f6f6'; x.fillRect(a,b,w,k); hx.fillStyle='#d8d8d8'; hx.fillRect(a,b,w,k); ex.fillStyle='#000'; ex.fillRect(a,b,w,k); rx.fillStyle='#00a000'; rx.fillRect(a,b,w,k); };
  for(let f=0;f<4;f++){ const Y=f*C, hall=f===3, y=Y+(hall?34:78), k=hall?C-34:112; glass(0,y,N,k);
    for(let q=0;q<16;q++){ const X=q*64, l=rnd(); if(l<(hall?.95:.6)){ ex.fillStyle=l<.3?'#dff1ff':'#b7d4e6'; ex.fillRect(X+3,y+4,58,k-8); } if(!hall&&rnd()<.4){ x.fillStyle='rgba(222,232,234,.82)'; x.fillRect(X+3,y+4,58,(k-8)*rr(.3,.95)); } /* blinds, all the same */ post(X-2,y,hall?6:4,k); }
    post(0,y-5,N,6); post(0,y+k-(hall?0:5),N,6); if(hall){ post(0,y+62,N,5); continue; }
    for(let q=0;q<4;q++){ x.fillStyle='rgba(60,80,90,.32)'; x.fillRect(q*C,Y,2,78); x.fillRect(q*C,y+k,2,C-78-k); } x.fillStyle='rgba(60,80,90,.3)'; x.fillRect(0,Y,N,2); }
}
const WARD_FAC=facade('#eef2f2','ward'); FAC.push(WARD_FAC);
const WARD_SIGN={hosp:['AL-SHIFA HOSPITAL','مستشفى الشفاء'],surg:['SURGERY','الجراحة'],mater:['MATERNITY','الولادة'],er:['EMERGENCY','الطوارئ'],kids:['CHILDREN','الأطفال'],dial:['DIALYSIS','غسيل الكلى']}, WARD_MAT={};
function wardSign(t){
  if(WARD_MAT[t]) return WARD_MAT[t]; const c=mk(1024,176), x=c.getContext('2d'), L=.72; x.fillStyle='rgb('+WARD_BAND[t].map(v=>Math.round(255*Math.pow(v*L,1/2.2)))+')'; x.fillRect(0,0,1024,176); x.fillStyle='#fff'; x.textBaseline='middle'; const [en,ar]=WARD_SIGN[t];
  x.font='700 84px "Geeza Pro","Noto Naskh Arabic","Segoe UI",Arial,sans-serif'; x.direction='rtl'; x.textAlign='right'; const k=x.measureText(ar).width; x.fillText(ar,990,84); x.direction='ltr'; x.textAlign='left'; x.font='700 92px Arial,sans-serif'; x.fillText(en,34,94,1024-k-104);
  return WARD_MAT[t]=new T3.MeshStandardMaterial({map:tex(c,1),roughness:.6,envMapIntensity:.5,emissive:0xffffff,emissiveMap:tex(c,1),emissiveIntensity:.18});
}
const wardBoard=b=>b.hosp?[b.x+b.w*.14,b.h+2.1,Math.min(b.w*.64,13),2.24]:[b.x,b.h+1.75,Math.min(b.w*.84,11),1.9];
function wardBoards(b){ const [x,y,w,h]=wardBoard(b), G=new T3.PlaneGeometry(w,h); G.setAttribute('aId',new T3.BufferAttribute(new Float32Array(4).fill(b.n),1)); const m=new T3.Mesh(G,wardSign(b.sym)); m.position.set(x,y,b.z+b.d/2+.33); m.castShadow=false; b.mesh.add(m); }
function addWard(B,b,add){
  const {x,z,w,d,h:top,fl:F,sym:t}=b, W1=[1.2,1.2,1.19], C=WARD_BAND[t], zf=z+d/2, DK=[.05,.08,.15], GREY=[.72,.75,.77];
  for(let f=1;f<F;f++) add({x,y:f*3.2,z:zf,f},()=>{ for(let q=0;q<4;q++){ B.piece(0); B.box(1,x-w/2+(q+.5)*w/4,f*3.2+.12,zf+.28,w/4,.62,.42,W1); } }); // a white ledge under each ribbon of glass
  add({x,y:top-.4,z:zf,f:F-1},()=>{ B.box(2,x,top+.42,zf+.16,w+.5,.95,.14,C); for(const s of [-1,1]){ B.piece(0); B.box(2,x+s*(w/2+.16),top+.42,z,.14,.95,d+.3,C); } });
  { const [X,Y,bw,bh]=wardBoard(b); add({x:X,y:Y,z:zf,f:F-1},()=>{ B.box(2,X,Y,zf+.2,bw+.3,bh+.3,.2,[.9,.92,.92]); for(const s of [-1,1]) B.box(2,X+s*bw*.36,top+.6,zf-.3,.14,1.6,.8,GREY); }); }
  // the roof, because that is what the player sees most of: an H, air handling with round fans, ducts, water, solar panels (the hospital had to make its own power)
  const s=Math.min(b.hosp?8.6:5.4,d*.62,w*.42), hx=x-w*.2, hz=z+d*.06, r=top+.3;
  add({x:hx,y:top+.6,z:hz,f:F-1},()=>{ B.piece(2); B.box(2,hx,r+.14,hz,s,.28,s,[.92,.94,.95]); B.box(2,hx,r+.3,hz,s*.9,.06,s*.9,b.hosp?[.03,.16,.5]:C); for(const q of [-1,1]) B.box(2,hx+q*s*.2,r+.36,hz,s*.13,.08,s*.62,[1.5,1.5,1.5]); B.box(2,hx,r+.36,hz,s*.34,.08,s*.13,[1.5,1.5,1.5]); });
  add({x:x+w*.22,y:top+1,z,f:F-1},()=>{ for(let q=0;q<(w>16?3:2);q++){ B.piece(2); const X=x+w*.1+q*3.1, Z=z+d*.18; if(X>x+w/2-1.6) break; B.box(2,X,r+.75,Z,2.5,1.5,2.1,GREY); B.cyl(2,X,r+1.5,Z,.8,.8,.16,[.12,.14,.15],14); B.box(2,X,r+.45,Z-d*.2,.7,.7,d*.26,[.82,.84,.85]); } B.piece(2); B.box(2,x+w*.24,r+.5,z-d*.14,w*.36,.8,.8,[.82,.84,.85]); });
  add({x,y:top+.8,z:z-d*.34,f:F-1},()=>{ for(let q=0;q<Math.max(1,Math.round(w/3.5)-2);q++){ B.piece(2); B.box(2,x-w/2+2.4+q*3.1,top+.85,z-d*.34,2.7,.08,1.9,[.05,.09,.2],.42); } B.piece(2); B.cyl(2,x+w/2-1.5,top+.3,z-d*.34,.95,.95,1.9,[.86,.88,.88],12); });
  if(b.hosp){
    add({x:x-w*.34,y:top+3,z:zf,f:F-1},()=>{ const X=x-w*.34; B.box(1,X,top+2.5,zf+.2,4.6,4,.5,[1.45,1.45,1.45]); for(const [ox,sx,sy] of [[-.95,.62,2.7],[.95,.62,2.7],[0,1.9,.62]]) B.box(2,X+ox,top+2.5,zf+.5,sx,sy,.12,[.02,.12,.5]); });
    add({x,y:3,z:zf+1.6,f:0},()=>{ B.box(1,x,3.5,zf+1.9,12,.45,3.6,W1); B.box(2,x,3.5,zf+3.74,12.1,.5,.08,C); for(const q of [-1,-.36,.36,1]){ B.piece(0); B.cyl(1,x+q*5.4,0,zf+3.2,.24,.24,3.3,W1,8); } B.piece(0); B.box(2,x,1.35,zf+.3,5,2.7,.1,[.12,.2,.26]); });
  } else add({x,y:2.8,z:zf+1,f:0},()=>{ const k=t==='er'?w*.8:5; B.box(2,x,2.95,zf+1.2,k,.22,t==='er'?3:2.1,C); for(const q of [-1,1]) B.box(2,x+q*(k/2-.2),1.45,zf+(t==='er'?2.5:2),.14,2.9,.14,[.7,.7,.68]); B.box(2,x,1.3,zf+.3,2.6,2.6,.1,DK); });
}
// the sign over the gate is scenery: nothing hits it, so it is still there when the hospital is gone
let GATE=null;
function gateSign(){
  if(GATE) return GATE; const c=mk(1024,192), x=c.getContext('2d'); x.fillStyle='#12395f'; x.fillRect(0,0,1024,192); x.fillStyle='#f4f1e8'; x.textAlign='center'; x.textBaseline='middle'; x.font='700 84px "Geeza Pro","Noto Naskh Arabic","Segoe UI",Arial,sans-serif'; x.direction='rtl'; x.fillText('مستشفى الشفاء',512,64); x.direction='ltr'; x.font='700 58px Arial,sans-serif'; x.fillText('AL-SHIFA HOSPITAL',512,144);
  return GATE=new T3.MeshStandardMaterial({map:tex(c,1),roughness:.7,envMapIntensity:.5});
}
function hospitalGround(E,Y,root){
  const z=Y.z+Y.d/2+1.5, W1=[.8,.78,.72], H=5.6, L=13; for(const s of [-1,1]){ E.box(1,Y.x+s*L/2,H/2,z,1.1,H,1.1,W1); for(let k=0;k<3;k++) E.box(1,Y.x+s*(L/2+1.9+k*2.5),.75,z,2.4,1.5,.35,W1.map(v=>v*(.86+.05*k))); } E.box(1,Y.x,H+.95,z,L+1.1,2.5,.7,W1);
  const G=new T3.PlaneGeometry(L-.6,2.3); G.setAttribute('aId',new T3.BufferAttribute(new Float32Array(4),1)); const m=new T3.Mesh(G,gateSign()); m.position.set(Y.x,H+.95,z+.38); m.castShadow=false; m.receiveShadow=true; root.add(m);
  for(let i=0;i<7;i++){ const x=Y.x+(i-3)*4.1, q=Y.z+Y.d/2-.4; if(Math.abs(x-Y.x)<4) continue; E.box(2,x,.55,q,.8,.12,2,[.8,.82,.84],0,rr(-.2,.2)); for(const a of [-.8,.8]) E.box(2,x,.28,q+a,.7,.5,.06,[.5,.52,.54]); } // beds in the open: there was no room inside
}
