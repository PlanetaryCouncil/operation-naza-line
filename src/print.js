// ---------- prints: every screen where you lose something can be printed, saved or ordered ----------
// PRINT_SHOP is the address of a print shop service. While it is empty there is no "Order a print" button.
// The page sends the picture (POST, image/png or image/jpeg) and gets back {"checkout":"https://..."}: the page where the buyer pays.
let PRINT_SHOP='';
const POSTER={
  loud:()=>['TOO MUCH OUTRAGE.','Please continue. Just make the Western world care less.'],
  soft:()=>['TOO SOFT.','You do not have to be right. You only have to look harder.'],
  vote:()=>['VETOED.','Fourteen in favour. One against. Please continue.'],
  bull:()=>['BULLSHIT LEVEL EXCEEDED.','Even you stopped believing it.'],
  eric:()=>['YOU HIT THE DONKEY.','Fourteen countries voted within the hour. He is a donkey.'],
};
// The poster shows the area as it was at that moment. 2400 x 3200 is 20 x 27 cm at 300 dpi, and fine up to 40 x 53 cm.
function lossPoster(kind){
  const c=document.createElement('canvas'), w=c.width=2400, h=c.height=3200, x=c.getContext('2d'), P=130, mono='ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  const [head,line]=POSTER[kind](), L=ledger.slice(-54), kids=ledger.filter(l=>l.child).length;
  x.fillStyle='#0b0909'; x.fillRect(0,0,w,h);
  const pic=1750; if(kind==='bull') bullPicture(x,w,1600); else{ render(); // the picture of the scene is only there until this function ends
  const s=R3.domElement, k=Math.max(w/s.width,pic/s.height); x.save(); x.beginPath(); x.rect(0,0,w,pic); x.clip(); x.drawImage(s,(w-s.width*k)/2,(pic-s.height*k)/2,s.width*k,s.height*k);
  x.globalCompositeOperation='color'; x.fillStyle='#6b1a14'; x.fillRect(0,0,w,pic); x.globalCompositeOperation='multiply'; x.fillStyle='#c8564a'; x.fillRect(0,0,w,pic); x.globalCompositeOperation='source-over';
  const f=x.createLinearGradient(0,pic*.55,0,pic); f.addColorStop(0,'rgba(11,9,9,0)'); f.addColorStop(1,'#0b0909'); x.fillStyle=f; x.fillRect(0,0,w,pic); x.restore(); }
  const put=(s,y,z,col,weight=600)=>{ x.font=`${weight} ${z}px ${mono}`; x.fillStyle=col; x.fillText(s,P,y); };
  let z=330; do{ z-=6; x.font=`800 ${z}px ${mono}`; }while(x.measureText(head).width>w-2*P); put(head,1800,z,'#ff3b30',800);
  z=74; do{ z-=2; x.font=`600 ${z}px ${mono}`; }while(x.measureText(line).width>w-2*P); put(line,1930,z,'#f3efe9');
  put(`${zone.name}. ${num(ledger.length,'person').replace('persons','people')} killed, ${kids} of them children.`,2060,46,'#f3efe9');
  x.font=`500 32px ${mono}`; L.forEach((l,i)=>{ x.fillStyle=l.child?'#f3efe9':'rgba(243,239,233,.6)'; x.fillText(`${l.name}, ${l.ageStr}`.slice(0,33),P+(i%3)*720,2170+(i/3|0)*46); });
  put(CONF.title.toUpperCase(),h-P,46,'#ff3b30',800); x.font=`500 32px ${mono}`; x.textAlign='right'; x.fillStyle='rgba(243,239,233,.6)'; x.fillText('A satire. The people are invented. The district is real.',w-P,h-P);
  return c;
}
const saveAs=(url,name)=>{ const a=document.createElement('a'); a.href=url; a.download=name; a.click(); };
async function orderPrint(img,button){
  const w=window.open('','_blank'); button.disabled=true; button.textContent='Opening the shop…';
  try{ const b=await (await fetch(img.src)).blob(), r=await fetch(PRINT_SHOP,{method:'POST',headers:{'Content-Type':b.type},body:b}); if(!r.ok) throw new Error(r.status); const to=new URL((await r.json()).checkout); if(to.protocol!=='https:') throw new Error('address'); w.opener=null; w.location=to.href; button.textContent='Order a print'; }
  catch(e){ if(w) w.close(); button.textContent='The shop did not answer. Try again'; }
  button.disabled=false;
}
// kind: a loss gets its own poster. Without one it is the poster of the ending.
function addPoster(kind){
  const f=$('posterTemplate').content.firstElementChild.cloneNode(true), img=f.querySelector('img'), [order,print,save]=f.querySelectorAll('button');
  if(kind){ const put=()=>{ img.src=lossPoster(kind).toDataURL('image/jpeg',.9); }; put(); if(kind==='bull'&&!bullImg.complete) bullImg.addEventListener('load',put,{once:true}); img.alt='Poster: '+POSTER[kind]()[0]; }
  if(kind==='bull'){ f.classList.add('bullish'); f.prepend(bullShow()); } // on the page the bull moves, the poster is what you print or save
  order.hidden=!PRINT_SHOP;
  order.onclick=()=>orderPrint(img,order); print.onclick=()=>window.print(); save.onclick=()=>saveAs(img.src,`${CONF.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${kind||'ending'}.${kind?'jpg':'png'}`);
  f.onclick=f.onkeydown=e=>e.stopPropagation(); $('card').append(f);
}
