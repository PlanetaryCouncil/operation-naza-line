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
function addWard(B,b,add){
  const {x,z,w,d,h:top,fl:F,sym:t}=b, W1=[1.2,1.19,1.15], C=WARD_BAND[t], zf=z+d/2, n=Math.round(w/3.5), DK=[.05,.08,.15];
  for(let f=0;f<F;f++) add({x,y:f*3.2+1.6,z:zf,f},()=>{ for(let q=0;q<=n;q++){ B.piece(0); B.box(1,x-w/2+q*3.5,f*3.2+1.6,zf+.24,.34,3.2,.48,W1); } }); // fins between the windows
  add({x,y:top-.4,z:zf,f:F-1},()=>{ B.box(2,x,top+.42,zf+.16,w+.5,.95,.14,C); for(const s of [-1,1]){ B.piece(0); B.box(2,x+s*(w/2+.16),top+.42,z,.14,.95,d+.3,C); } });
  // solar panels and water on the roof: the hospital had to make its own power
  add({x,y:top+.8,z:z-d*.2,f:F-1},()=>{ for(let q=0;q<Math.max(1,n-2);q++){ B.piece(2); B.box(2,x-w/2+3.4+q*3.3,top+.75,z-d*.2,2.8,.08,2.6,[.05,.09,.2],.42); B.box(2,x-w/2+3.4+q*3.3,top+.4,z-d*.2-1,.1,.9,.1,[.5,.5,.5]); } B.piece(2); B.cyl(2,x+w/2-2,top+.3,z-d*.15,1,1,1.9,[.86,.88,.88],12); });
  if(t==='hosp'){
    add({x,y:top+3,z:zf,f:F-1},()=>{ B.box(1,x,top+3.1,zf+.2,5.6,4.6,.5,[1.45,1.45,1.45]); for(const [ox,sx,sy] of [[-1.1,.7,3],[1.1,.7,3],[0,2.2,.7]]) B.box(2,x+ox,top+3.1,zf+.5,sx,sy,.12,[.02,.12,.5]); });
    add({x,y:3,z:zf+1.6,f:0},()=>{ B.box(1,x,3.5,zf+1.9,12,.45,3.6,W1); B.box(2,x,3.5,zf+3.74,12.1,.5,.08,C); for(const s of [-1,-.36,.36,1]){ B.piece(0); B.cyl(1,x+s*5.4,0,zf+3.2,.24,.24,3.3,W1,8); } B.piece(0); B.box(2,x,1.35,zf+.3,5,2.7,.1,[.12,.2,.26]); });
  } else add({x,y:2.8,z:zf+1,f:0},()=>{ const k=t==='er'?w*.8:5; B.box(2,x,2.95,zf+1.2,k,.22,t==='er'?3:2.1,C); for(const s of [-1,1]) B.box(2,x+s*(k/2-.2),1.45,zf+(t==='er'?2.5:2),.14,2.9,.14,[.7,.7,.68]); B.box(2,x,1.3,zf+.3,2.6,2.6,.1,DK); });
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
