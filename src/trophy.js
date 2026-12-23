let tro=null, stamped=false;
function shield(x,y,w,h){ g.beginPath(); g.moveTo(x+w*.5,y); g.quadraticCurveTo(x+w*.72,y,x+w*.76,y+h*.045); g.lineTo(x+w*.94,y+h*.045); g.lineTo(x+w,y+h*.1); g.quadraticCurveTo(x+w*.94,y+h*.2,x+w*.97,y+h*.5); g.lineTo(x+w,y+h*.84); g.quadraticCurveTo(x+w*.72,y+h*.88,x+w*.5,y+h); g.quadraticCurveTo(x+w*.28,y+h*.88,x,y+h*.84); g.lineTo(x+w*.03,y+h*.5); g.quadraticCurveTo(x+w*.06,y+h*.2,x,y+h*.1); g.lineTo(x+w*.06,y+h*.045); g.lineTo(x+w*.24,y+h*.045); g.quadraticCurveTo(x+w*.28,y,x+w*.5,y); g.closePath(); }
function drawTrophies(t){
  if(!tro||tro.e!==over){ stamped=false; tro={e:over,k:ledger.filter(l=>l.kind==='cold').sort((a,b)=>a.age-b.age).slice(0,3)}; }
  const SER='Georgia,"Times New Roman",serif', T=(s2,x,y,z,c,w='')=>{ g.font=`${w} ${z}px ${SER}`; g.fillStyle=c; g.textAlign='center'; g.fillText(s2,x,y); };
  g.fillStyle=`rgba(3,8,24,${Math.min(1,t/900)})`; g.fillRect(0,0,W,H); const a=clamp((t-700)/900,0,1); g.globalAlpha=a;
  const w=Math.min(210,W*.27), gap=w*.16, h=Math.min(w*1.55,H*.5), x0=W/2-(w*3+gap*2)/2, y0=H*.17;
  T('VICTORY',W/2,H*.075,clamp(W*.035,20,38),'#e8bf55','700'); T('three trophies for total flattening',W/2,H*.075+24,clamp(W*.013,10,15),'#f1e6c8');
  g.fillStyle='rgba(40,190,235,.13)'; g.fillRect(x0-26,y0-22,w*3+gap*2+52,h+44); g.strokeStyle='rgba(90,225,255,.85)'; g.lineWidth=2; g.strokeRect(x0-26,y0-22,w*3+gap*2+52,h+44); g.lineWidth=1;
  [['LONDON','לונדון','لندن'],['WASHINGTON','וושינגטון','واشنطن'],['TEL AVIV','תל אביב','تل أبيب']].forEach((c,i)=>{ const x=x0+i*(w+gap), cx=x+w/2, k=tro.k[i];
    shield(x,y0,w,h); const wd=g.createLinearGradient(x,y0,x+w,y0+h); wd.addColorStop(0,'#5a2f17'); wd.addColorStop(.5,'#3c1d0d'); wd.addColorStop(1,'#562b14'); g.fillStyle=wd; g.fill(); g.strokeStyle='#a86a35'; g.lineWidth=3; g.stroke(); g.lineWidth=1;
    const ny=y0+h*.35, rx=w*.24, ry=h*.23; g.beginPath(); g.ellipse(cx,ny,rx,ry,0,0,7); const fr=g.createRadialGradient(cx,ny,2,cx,ny,ry); fr.addColorStop(0,'#0b1420'); fr.addColorStop(.75,'#16293a'); fr.addColorStop(1,'#b9dcec'); g.fillStyle=fr; g.fill(); g.strokeStyle='#d9f2ff'; g.stroke();
    for(let q=0;q<26;q++){ const an=q*2.4, rr=.72+.26*((q*37%10)/10); g.fillStyle=`rgba(235,250,255,${.4+.4*Math.sin(performance.now()/500+q)})`; g.fillRect(cx+Math.cos(an)*rx*rr,ny+Math.sin(an)*ry*rr,2,2); }
    for(const sd of [-1,1]) for(let q=0;q<9;q++){ const an=1.25-q*.27, lx=cx+sd*Math.cos(an)*w*.35, ly=ny+Math.sin(an)*h*.3; g.fillStyle='#d9a93f'; g.beginPath(); g.ellipse(lx,ly,w*.042,w*.017,sd*(-an+.6),0,7); g.fill(); }
    if(k){ T(k.name,cx,ny-2,clamp(w*.1,11,20),'#fff','700'); T(/month/.test(k.ageStr)?k.ageStr:`aged ${k.ageStr}`,cx,ny+17,clamp(w*.066,9,13),'#cfe8f5'); } else T('reserved',cx,ny+4,clamp(w*.075,9,14),'rgba(207,232,245,.7)','italic');
    const py=y0+h*.62, ph=h*.2; const br=g.createLinearGradient(x,py,x+w,py+ph); br.addColorStop(0,'#c99a3b'); br.addColorStop(.5,'#f0cf7a'); br.addColorStop(1,'#b98a30'); g.fillStyle=br; g.fillRect(x+w*.13,py,w*.74,ph); g.strokeStyle='#6d4a12'; g.strokeRect(x+w*.13,py,w*.74,ph);
    const z=ph*.27; T(c[0],cx,py+z*1.15,z,'#1c1002','700'); T(c[1],cx,py+z*2.2,z*.95,'#1c1002','700'); T(c[2],cx,py+z*3.25,z*.95,'#1c1002','700'); });
  if(t>2600){ if(!stamped){ stamped=true; sfx.boom(.5); } const q=clamp((t-2600)/160,0,1), sw=Math.min(560,W*.8), sh=sw*.27; g.save(); g.translate(W/2,y0+h*1.02+sh*.3); g.rotate(-.075); g.scale(1.8-.8*q,1.8-.8*q); g.globalAlpha=q;
    g.fillStyle='rgba(247,214,184,.97)'; g.fillRect(-sw/2,-sh/2,sw,sh); g.strokeStyle='#a5140f'; g.lineWidth=4; g.strokeRect(-sw/2+6,-sh/2+6,sw-12,sh-12); g.lineWidth=1.5; g.strokeRect(-sw/2+13,-sh/2+13,sw-26,sh-26);
    const z=sw*.056; T('ORGANICALLY FROZEN TO DEATH',0,-sh*.13,z*.84,'#a5140f','900'); T('קפאו למוות באופן אורגני',0,sh*.12,z,'#a5140f','900'); T('تجمّدوا حتى الموت بطريقة عضوية',0,sh*.34,z*.9,'#a5140f','900'); g.restore(); g.lineWidth=1; }
  if(t>4200){ g.globalAlpha=Math.min(1,(t-4200)/800); T('And then the people of Gaza sent these to London, Washington and Tel Aviv.',W/2,H-52,clamp(W*.016,10,18),'#f1e6c8'); T('The frames arrived empty. Everybody knew what was missing.',W/2,H-28,clamp(W*.013,9,15),'rgba(241,230,200,.75)'); }
  g.globalAlpha=1;
}