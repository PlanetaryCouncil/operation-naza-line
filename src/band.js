// ---------- the flamingo mariachi band on the button "Listen to the briefing with audio" ----------
// The author's idea: everything in the film is red and big, nobody saw the button. Five of them walk along its upper edge, never on his face or his words.
// They make no sound. While he speaks aloud they are gone (.start.on), and a white rabbit stands there with a sign (mountBunny). Afterwards they come back. With less movement asked for they stand still.
const FLAMINGO=(play,wing='M34 60Q46 50 62 60Q54 74 38 70Z')=>`<svg viewBox="0 0 100 112" aria-hidden="true"><g class="dance" stroke="#3b0a22" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<g fill="none" stroke-width="7">
<path class="step" d="M42 74L40 92 43 109H53"/><path class="step" d="M42 74L40 92 43 109H53" stroke="#ff9cc8" stroke-width="3"/>
<path class="step kick" d="M52 74L65 85 54 97H62"/><path class="step kick" d="M52 74L65 85 54 97H62" stroke="#ff9cc8" stroke-width="3"/>
</g>
<path d="M24 56Q12 50 8 58Q12 66 24 68Z" fill="#ff4f9a"/><path d="M58 60C82 52 50 38 64 25" fill="none" stroke-width="14"/><ellipse cx="44" cy="63" rx="23" ry="15" fill="#ff7db6"/><path d="M58 60C82 52 50 38 64 25" fill="none" stroke="#ff7db6" stroke-width="8.5"/>
<g class="nod"><path d="M73 20Q88 19 88 35L82 38Q79 29 71 30Z" fill="#fff3e4"/><path d="M87 28Q89 32 88 35L82 38Q81 34 80 32Z" fill="#17100c"/><circle cx="67" cy="24" r="9" fill="#ff7db6"/><circle cx="70" cy="23" r="2.6" fill="#17100c" stroke="none"/>
<ellipse cx="65" cy="15" rx="26" ry="6" fill="#1d1a33"/><path d="M41 15Q65 23 89 15" fill="none" stroke="#ffd23a" stroke-width="2.4"/><path d="M54 14Q58 1 65 1Q72 1 76 14Q65 18 54 14Z" fill="#1d1a33"/><path d="M55 11Q65 15 75 11" fill="none" stroke="#ffd23a" stroke-width="3"/></g>
${play}<path class="strum" d="${wing}" fill="#ff4f9a"/></g></svg>`;
const GUITAR=k=>`<g transform="translate(50 64) rotate(-24) scale(${k})"><path d="M10 -3H40V3H10Z" fill="#5b2c12"/><path d="M38 -5H47V5H38Z" fill="#17100c"/><path d="M-20 0C-20 -15 -4 -15 0 -9C5 -13 14 -10 14 0C14 10 5 13 0 9C-4 15 -20 15 -20 0Z" fill="#f0a030"/><circle cx="0" cy="0" r="4" fill="#3b1a08"/></g>`;
const BAND=[ // from left to right: trumpet, guitar, the singer with maracas, the big guitarrón, violin. The last two look the other way, so all of them look at the singer
 FLAMINGO('<path d="M83 37L58 50 61 56 86 43 98 47 90 27Z" fill="#ffd23a"/>','M36 60Q50 46 68 52Q58 72 40 70Z'), FLAMINGO(GUITAR(.85),'M30 58Q38 52 48 60Q44 70 34 68Z'),
 FLAMINGO('<g class="shake"><path d="M24 58L14 40M66 62L84 50" fill="none" stroke-width="4"/><ellipse cx="11" cy="33" rx="8" ry="10" fill="#2fd675"/><ellipse cx="89" cy="47" rx="8" ry="9" fill="#ffd23a"/></g>'),
 FLAMINGO(GUITAR(1.05),'M30 58Q38 52 48 60Q44 70 34 68Z'), FLAMINGO('<g transform="translate(66 48) rotate(-14)"><path d="M-14 0C-14 -9 -4 -9 -1 -5C3 -9 11 -7 11 0C11 7 3 9 -1 5C-4 9 -14 9 -14 0Z" fill="#a8481c"/><path d="M10 0H27" stroke-width="5"/></g><path class="bow" d="M56 68L78 34" stroke="#fff3e4" stroke-width="3"/>')];
// The author's answer to "It's an entire nation out there that is responsible". Where the flamingos were, a white rabbit holds up a sign. It is there only while his voice is on.
// He is modelled like the flamingos (mountBunny). This drawing stands in for him where there is no 3D
const SIGN=['COLLECTIVE PUNISHMENT','IS A WAR CRIME'];
const BUNNY=`<svg viewBox="0 0 690 112" aria-hidden="true"><g stroke="#2a1d24" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M150 78V110M640 78V110" stroke="#8a5a2c" stroke-width="8"/><rect x="104" y="3" width="582" height="86" rx="5" fill="#fff"/>
<g class="hop"><path class="ear" d="M38 40C22 22 24 2 33 2C43 3 46 22 46 38Z" fill="#fff"/><path d="M36 30C31 20 31 10 34 9C38 11 40 22 40 32Z" fill="#ff9cc8" stroke="none"/><path class="ear e2" d="M54 38C54 18 62 1 70 4C78 8 70 30 62 42Z" fill="#fff"/><path d="M60 32C60 20 65 10 68 11C71 14 67 26 63 33Z" fill="#ff9cc8" stroke="none"/>
<circle cx="18" cy="90" r="8" fill="#fff"/><ellipse cx="46" cy="87" rx="24" ry="21" fill="#fff"/><ellipse cx="34" cy="107" rx="13" ry="4.500" fill="#fff"/><ellipse cx="62" cy="107" rx="13" ry="4.500" fill="#fff"/><circle cx="52" cy="53" r="20" fill="#fff"/><circle cx="47" cy="50" r="3.200" fill="#2a1d24" stroke="none"/><circle cx="62" cy="50" r="3.200" fill="#2a1d24" stroke="none"/><path d="M53 57H59L56 60Z" fill="#ff5f9f" stroke="#ff5f9f" stroke-width="2"/><path d="M56 61V65M56 65Q52 68 49 65M56 65Q60 68 63 65" fill="none" stroke-width="2"/><path d="M42 59L28 56M42 62L29 65M69 59L83 56M69 62L82 65" stroke-width="1.300"/>
<path d="M60 80Q84 74 108 66" stroke-width="15"/><path d="M60 80Q84 74 108 66" stroke="#fff" stroke-width="10" fill="none"/></g></g>
<g fill="#17100c" font-family="system-ui,-apple-system,'Segoe UI',Arial,sans-serif" font-weight="800" font-size="38"><text x="122" y="42" textLength="546" lengthAdjust="spacingAndGlyphs">${SIGN[0]}</text><text x="395" y="79" text-anchor="middle" fill="#d3120b">${SIGN[1]}</text></g></svg>`;
// Positions in the spare space between five body widths. Each row is one player.
// Hold a note, start late, or take a shorter walk while a neighbour catches up.
const bandRoutes=[
 [0,.04,.51,.20,0,0,.36,.05],
 [.06,.41,.60,.22,.18,.48,.48,.19],
 [.27,.52,.68,.64,.25,.58,.77,.26],
 [.61,.62,.77,.96,.39,.66,.90,.84],
 [.99,.76,1,.99,.59,.98,.98,.86]
];
function bandPose(i,t,room){
 const route=bandRoutes[i], n=route.length, slot=3.4;
 const u=t/slot, j=Math.floor(u)%n, local=(u%1)*slot;
 const delta=k=>route[(k+1+n)%n]-route[(k+n)%n];
 const d=delta(j), duration=1.08+Math.abs(d)*2.9, start=.67+((i*3+j*2)%5)*Math.min(.22,(2.68-duration)/4);
 const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>x*x*(3-2*x);
 const p=clamp((local-start)/duration);
 const distance=Math.abs(d)*room, steps=Math.max(2,2*Math.round(distance/50));
 const progress=p-Math.sin(2*Math.PI*p)*.09;
 const phase=progress*steps;
 const heading=k=>Math.tanh(delta(k)*16)*1.13;
 // Turn through a front view with both feet down.
 const turn=smooth(clamp((local-start+.64)/.64));
 const yaw=heading(j-1)+(heading(j)-heading(j-1))*turn;
 return {x:room*(route[j]+d*progress),yaw,phase,step:distance/steps,
         lift:Math.min(1,distance/24)*Math.sin(Math.PI*p)**.4};
}
const bandOn=()=>{
 queueMicrotask(()=>{ document.querySelectorAll('.listen .band:not([data-mounted])').forEach(mountBand); document.querySelectorAll('.listen .bunny:not([data-mounted])').forEach(mountBunny); });
 return `<span class="band" aria-hidden="true">${BAND.join('')}</span>`;
};
function mountBand(el){
 if(typeof THREE==='undefined') return;
 el.dataset.mounted='1';
 const T=THREE, canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl) return; // SVG fallback
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 const scene=new T.Scene(), camera=new T.OrthographicCamera(0,1,112,0,.1,800);
 camera.position.z=400;
 scene.add(new T.HemisphereLight(0xfffaff,0xffbcc8,2.1));
 const key=new T.DirectionalLight(0xfff6de,2.45);
 key.position.set(-3,6,5); scene.add(key);
 // One draw call for all five articulated figures. Local +Z faces the audience.
 const parts=new T.InstancedMesh(new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({roughness:.64}),400);
 parts.frustumCulled=false; scene.add(parts);
 const matrix=new T.Matrix4(), size=new T.Vector3(), up=new T.Vector3(0,1,0), tint=new T.Color();
 let count=0;
 function put(center,q,w,h,r,color){
  matrix.compose(center,q,size.set(w,h,r));
  parts.setMatrixAt(count,matrix); parts.setColorAt(count++,tint.set(color));
 }
 function player(i,t,X,pose){
  const {yaw,phase,step,lift}=pose;
  const pink=0xff599e, rose=0xe72775, light=0xff92ba, black=0x20152b, gold=0xffb714;
  const rot=new T.Quaternion().setFromAxisAngle(up,yaw);
  const at=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(rot).add(new T.Vector3(X,yOffset,0));
  let yOffset=0;
  const ball=(x,y,z,w,h,r,color)=>put(at(x,y,z),rot,w,h,r,color);
  function rod(a,b,r,color){
   const A=at(...a), B=at(...b), diff=B.clone().sub(A), len=diff.length();
   put(A.lerp(B,.5),new T.Quaternion().setFromUnitVectors(up,diff.normalize()),r,len/2+r*.68,r,color);
  }
  const beat=Math.sin(t*(6+i*.37)+i*1.71), swing=Math.sin(t*12+i);
  const bob=1.6*lift*Math.sin(phase*Math.PI)**2+.55*beat;
  for(const side of [-1,1]){
   const f=(phase/2+(side===1?.5:0))%1;
   const forward=f<.5?.5-2*f:-.5+(1-Math.cos((f-.5)*2*Math.PI))*.5;
   const z=forward*step*lift, foot=2.1+(f<.5?0:9*lift*Math.sin((f-.5)*2*Math.PI));
   const x=side*6, joint=[x,19+foot*.4,z*.48-5-foot*.42];
   rod([x,41+bob,0],joint,2.15,light); rod(joint,[x,foot,z],1.85,pink);
   ball(x,foot,z+4,2.7,2,6.5,light);
  }
  yOffset=bob;
  ball(0,46,-17,8,6,12,rose); ball(0,46,0,15,14,21,pink);
  for(const side of [-1,1])ball(side*12,46,-4,5,9,15,rose);
  // An S curve in the neck, a hooked bill, and a double gold hat band.
  const nod=beat*1.5;
  for(let k=0;k<=14;k++){
   const f=k/14;
   ball(0,53+f*(30+nod),10+6*Math.sin(f*6)+5*f,4.45,4.5,4.45,light);
  }
  yOffset+=nod;
  ball(0,84,15,10.6,10.5,10.6,pink);
  for(const sign of [-1,1]){
   ball(sign*7,85,21,4,4.4,3.2,0xfff6df);
   ball(sign*7.8,85,23,2.35,3,2,black);
  }
  ball(0,82,27,5.8,4.5,8,0xffdba6); rod([0,82,32],[0,75,35],3.8,black);
  ball(0,94,14,25,3.5,24,black);ball(0,94,14,25.7,1.65,24.7,gold);
  ball(0,98,14,12,10,12,black);ball(0,98,14,12.6,1.9,12.6,gold);
  yOffset-=nod;
  const arm=(s,to)=>rod([s*13,49,2],to,4.3,pink);
  if(i===2){
   for(const s of [-1,1]){
    const y=57+s*7*swing;
    arm(s,[s*21,y,10]);rod([s*21,y,10],[s*27,y+10,12],2,black);
    ball(s*27,y+12,12,5.6,7,5.6,s===1?gold:0x21d88b);
   }
  }else if(i===0){
   rod([0,76,34],[0,67,44],2.6,gold);ball(0,68,37,5,5,7,gold);
   ball(0,67,44,9,9,3,gold);ball(0,67,46,6.6,6.6,1.6,0xa74b08);
   for(const s of [-1,1])arm(s,[s*3,65,34]);
  }else{
   const violin=i===4, r=violin?7:i===3?14:11;
   const y=violin?61:45;
   rod([-7,y,21],[26,y+18,21],3.2,0x6e291c);
   ball(27,y+19,21,4,5,4,black);
   ball(-8,y,22,r,r,5,0xc15a16);ball(3,y+5,22,r*.77,r*.77,5,0xf79c20);
   ball(-2,y+3,27,r*.36,r*.36,1,black);
   arm(1,[18,y+13,21]); arm(-1,[-8,y+4*swing,28]);
   if(violin)rod([-15+swing*5,46+swing*8,30],[7+swing*5,79+swing*8,30],1.4,0xffefce);
  }
 }
 el.append(canvas);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let last=-100, time=0, width=0,height=0,still=false;
 function draw(now){
  if(!el.isConnected||gl.isContextLost()){
   el.classList.remove('modelled');canvas.remove();
   parts.geometry.dispose();parts.material.dispose();parts.dispose();renderer.dispose();return;
  }
  requestAnimationFrame(draw);
  if(now-last<32||el.closest('.start.on'))return;
  const w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  if(width!==w||height!==h){
   width=w;height=h;still=false;
   renderer.setSize(w*2,h*2,false);camera.right=112*w/h;camera.updateProjectionMatrix();
  }
  if(reduce.matches&&still)return;
  still=reduce.matches;
  if(!still)time+=Math.min(60,now-last)/1000;
  last=now;
  const pitch=Math.min(82,(camera.right-100)/4), room=camera.right-100-4*pitch;
  count=0;
  for(let i=0;i<5;i++){
   const pose=bandPose(i,time,room);
   player(i,time,50+i*pitch+pose.x,pose);
  }
  parts.count=count;parts.instanceMatrix.needsUpdate=true;parts.instanceColor.needsUpdate=true;
  renderer.render(scene,camera);el.classList.add('modelled');
 }
 draw(performance.now());
}

// The white rabbit, made of the same round pieces as the flamingos. He holds the sign by its post, breathes, blinks, and his ears turn. Local +Z faces the audience
function mountBunny(el){
 if(typeof THREE==='undefined') return;
 el.dataset.mounted='1';
 const T=THREE, canvas=document.createElement('canvas'), gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl) return; // the drawing stays
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}), scene=new T.Scene(), camera=new T.OrthographicCamera(0,690,112,0,.1,800);
 camera.position.z=400;
 scene.add(new T.HemisphereLight(0xffffff,0x8d7f9c,1.75));
 const key=new T.DirectionalLight(0xfff4e2,1.9); key.position.set(-3,5,5); scene.add(key);
 const parts=new T.InstancedMesh(new T.SphereGeometry(1,20,14),new T.MeshStandardMaterial({roughness:.7}),80); parts.frustumCulled=false; scene.add(parts);
 // the board: the words on the front, wood behind
 const face=document.createElement('canvas'), x=face.getContext('2d'); face.width=2328; face.height=344;
 x.fillStyle='#fffdf6'; x.fillRect(0,0,2328,344); x.strokeStyle='#2a1d24'; x.lineWidth=14; x.strokeRect(7,7,2314,330); x.textAlign='center'; x.textBaseline='middle';
 SIGN.forEach((t,i)=>{ x.font="800 148px system-ui,-apple-system,'Segoe UI',Arial,sans-serif"; const k=Math.min(1.12,2200/x.measureText(t).width); x.save(); x.translate(1164,94+i*156); x.scale(k,1); x.fillStyle=i?'#d3120b':'#17100c'; x.fillText(t,0,6); x.restore(); });
 const map=new T.CanvasTexture(face); map.colorSpace=T.SRGBColorSpace; map.anisotropy=8;
 const wood=new T.MeshStandardMaterial({color:0x9a6a35,roughness:.9}), front=new T.MeshStandardMaterial({map,roughness:.9}), sign=new T.Group(), board=new T.Mesh(new T.BoxGeometry(582,86,7),[wood,wood,wood,wood,front,wood]);
 const post=x_=>{ const m=new T.Mesh(new T.BoxGeometry(8,76,8),wood); m.position.set(x_,-28,-8); return m; };
 sign.add(board,post(-246),post(246)); scene.add(sign);
 const matrix=new T.Matrix4(), size=new T.Vector3(), up=new T.Vector3(0,1,0), tint=new T.Color(), none=new T.Quaternion();
 let count=0; const put=(c,q,w,h,r,color)=>{ matrix.compose(c,q,size.set(w,h,r)); parts.setMatrixAt(count,matrix); parts.setColorAt(count++,tint.set(color)); };
 function rabbit(t){
  const fur=0xffffff, shade=0xf1ecf2, pink=0xff8fbd, dark=0x1d1420, breath=Math.sin(t*2.4)*.7, hop=Math.max(0,Math.sin(t*1.9))**6*2.5;
  const turn=new T.Quaternion().setFromAxisAngle(up,.26+.16*Math.sin(t*.7)), head=new T.Quaternion().setFromAxisAngle(up,.1+.34*Math.sin(t*.9+.8));
  const X=46, at=(q,x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(q).add(new T.Vector3(X,hop,0)), ball=(q,x,y,z,w,h,r,c)=>put(at(q,x,y,z),q,w,h,r,c);
  const rod=(A,B,w,d,c)=>{ const D=B.clone().sub(A), l=D.length(); put(A.clone().lerp(B,.5),new T.Quaternion().setFromUnitVectors(up,D.normalize()),w,l/2+w*.5,d,c); };
  ball(turn,-17,16,-15,8,8,8,fur); // the tail
  ball(turn,0,22,0,20,20+breath*.4,17,fur); ball(turn,0,22,6.500,13,15,13,shade); // body and belly
  for(const s of [-1,1]){ ball(turn,s*14,13,2,9,11,13,fur); ball(turn,s*11,4,12,7.500,4,13,fur); ball(turn,s*11,3.400,23.500,4.200,2.300,2.400,pink); } // thighs, feet, the soles
  const y=53+breath*.5, blink=(t%3.7)<.13?.15:1;
  ball(head,0,y,4,17.500,16,15.500,fur); for(const s of [-1,1]){ ball(head,s*8,y-5.500,13,8,6.500,7,fur); ball(head,s*7.500,y+2.500,17.200,3.200,4.200*blink,2,dark); if(blink===1) ball(head,s*7.500+1,y+4,18.900,1,1.200,.7,0xffffff); ball(head,s*13.500,y-4,12.500,2.600,1.800,2,0xffc4dc); }
  ball(head,0,y-2.500,20,2.600,1.900,2,0xff5f9f); ball(head,0,y-9.500,17.500,2.400,2.800,1.400,0xfffdf6); // nose and teeth
  for(const s of [-1,1]){ const flick=Math.max(0,Math.sin(t*1.3+s*1.4))**12*.5, a=s*(.2+flick)+.05*Math.sin(t*2+s), b=at(head,s*6.500,y+13,1), m=at(head,s*6.500+Math.sin(a)*19,y+13+Math.cos(a)*19,0), e=at(head,s*6.500+Math.sin(a*1.5)*36,y+13+Math.cos(a*1.5)*36,2-flick*8); const f=new T.Vector3(0,0,3).applyQuaternion(head); rod(b,m,5.600,3.600,fur); rod(m,e,5.400,3.400,fur); rod(b.clone().lerp(m,.3).add(f),m.clone().add(f),3,1.600,pink); rod(m.clone().add(f),m.clone().lerp(e,.72).add(f),2.800,1.500,pink); }
  const grip=new T.Vector3(108,34+hop*.3,16); rod(at(turn,13,33,10),grip.clone(),5.200,5.200,fur); put(grip,none,6.500,6,6,fur); rod(at(turn,-10,33,12),at(turn,2,27,21),4.800,4.800,fur); // one arm holds the sign, the other rests
 }
 el.append(canvas);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'); let last=-100, time=0, width=0, still=false;
 function draw(now){
  if(!el.isConnected||gl.isContextLost()){ el.classList.remove('modelled'); canvas.remove(); map.dispose(); parts.geometry.dispose(); parts.material.dispose(); parts.dispose(); for(const m of sign.children) m.geometry.dispose(); wood.dispose(); front.dispose(); renderer.dispose(); return; }
  requestAnimationFrame(draw);
  if(now-last<32||width&&!el.closest('.start.on:not(.more)')) return; // the first picture is made before he is needed
  const w=el.clientWidth, h=el.clientHeight; if(!w||!h) return;
  if(width!==w){ width=w; still=false; const k=Math.max(2,devicePixelRatio||1); renderer.setSize(w*k,h*k,false); }
  if(reduce.matches&&still) return; still=reduce.matches; if(!still) time+=Math.min(60,now-last)/1000; last=now;
  count=0; rabbit(time); parts.count=count; parts.instanceMatrix.needsUpdate=true; parts.instanceColor.needsUpdate=true;
  sign.position.set(395,66,0); sign.rotation.set(0,still?0:.05*Math.sin(time*.8),still?0:.006*Math.sin(time*1.7));
  renderer.render(scene,camera); el.classList.add('modelled');
 }
 draw(performance.now());
}
