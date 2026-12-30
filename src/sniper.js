// ---------- a protester in the way: the first click raises the scope, the second one fires ----------
// The author's idea, and the author's words: "No head, no food." The protesters are invented adults. What the truth line says about children is reported (About).
// The picture in the lens is the scene itself, enlarged, and the people are drawn once more in it. Only the point in the middle counts. Texts in rules.json ("sniper_says").
let scope=null, heads=0; const LENS=320, SNIPE=CONF.sniper, FACTS=['first','second','third'];
const RETICLE=`<svg viewBox="-160 -160 320 320" aria-hidden="true"><g class="hair"><path d="M-160 0H-34M34 0H160M0-160V-34M0 34V160"/><path class="fine" d="M-34 0H-5M5 0H34M0-34V-5M0 5V34"/>${[-3,-2,-1,1,2,3].map(i=>`<path class="fine" d="M${i*34}-5v10M-5 ${i*34}h10"/>`).join('')}</g><circle class="dot" r="1.8"/></svg>`;
function openScope(p,x,y){
  if(state!=='play'||paused||scope||!march.includes(p)) return;
  const r=p.e.querySelector('svg').getBoundingClientRect(), e=$('scope'); if(!x&&!y){ x=r.left+r.width/2; y=r.top+r.height*.6; }
  if(document.activeElement.blur) document.activeElement.blur(); pendingLock=null; mark=null; down=null;
  e.innerHTML=`<div class="lens"><canvas width="${LENS}" height="${LENS}"></canvas><div class="folk"></div>${RETICLE}<strong></strong><small></small></div>`; e.style.display='block';
  scope={e,lens:e.firstChild,c:e.querySelector('canvas').getContext('2d'),folk:e.querySelector('.folk'),x,y,ax:x,ay:y,t:0,kick:0,done:0,last:null,twins:new Map()}; sfx.ok(); scopeStep(0); }
function closeScope(){ if(!scope) return; scope=null; const e=$('scope'); e.style.display='none'; e.innerHTML=''; }
// where a point of the screen is on a person: in the units of the drawing, 34 wide and 58 high
const onPerson=(p,x,y)=>{ const r=p.e.querySelector('svg').getBoundingClientRect(), u=(x-r.left)/r.width*34; return [p.e.classList.contains('back')?34-u:u,(y-r.top)/r.height*58]; };
const isHead=(u,v)=>Math.hypot(u-16,v-11)<=7.4, isBody=(u,v)=>u>5&&u<27&&v>16&&v<58;
function scopeFire(){
  const s=scope; if(!s||s.done) return false; s.kick=1;
  const hit=[...march].reverse().map(p=>[p,...onPerson(p,s.ax,s.ay)]).find(([,u,v])=>isHead(u,v)||isBody(u,v));
  if(!hit){ sfx.pop(); if(!march.some(p=>{ const r=p.e.getBoundingClientRect(); return Math.hypot(r.left+17-s.ax,r.top+30-s.ay)<LENS/2/SNIPE.zoom+20; })) closeScope(); return false; }
  const head=isHead(hit[1],hit[2]), gain=CONF.support.protester_shot*pollMul(); s.done=head?1.9:.7; s.twins.get(hit[0])?.classList.add('gone'); shootProtester(hit[0],head);
  s.lens.classList.add('hit'); s.lens.querySelector('strong').textContent=head?SAYS_HEAD(0)[0]:''; s.lens.querySelector('small').textContent=head?`Headshot · +${POINTS.headshot} points`:`Support +${gain}%`; return true; }
const SAYS_HEAD=n=>CONF.sniper_says[FACTS[n%FACTS.length]];
function scopeStep(dt){
  const s=scope; if(!s) return; if(state!=='play'||paused||about_||look_||open_>=0||!march.length&&!s.done) return closeScope();
  if(s.done&&(s.done-=dt)<=0) return closeScope();
  s.t+=dt; s.kick=Math.max(0,s.kick-dt*4); const w=CALM?0:SNIPE.sway, Z=SNIPE.zoom; s.x=clamp(s.x,0,innerWidth); s.y=clamp(s.y,0,innerHeight);
  if(!s.done){ s.ax=s.x+w*(Math.sin(s.t*1.3)+.4*Math.sin(s.t*3.1)); s.ay=s.y+w*(Math.cos(s.t*1.7)*.8+.35*Math.sin(s.t*4.3)); }
  const ay=s.ay-s.kick*s.kick*7; s.lens.style.transform=`translate(${s.ax-LENS/2}px,${s.ay-LENS/2}px)`;
  const k=cv.width/innerWidth, n=LENS/Z; s.c.fillStyle='#0b0d0c'; s.c.fillRect(0,0,LENS,LENS); s.c.drawImage(cv,(s.ax-n/2)*k,(ay-n/2)*k,n*k,n*k,0,0,LENS,LENS);
  for(const [p,e] of s.twins) if(!march.includes(p)&&!e.classList.contains('gone')){ e.remove(); s.twins.delete(p); }
  for(const p of march){ let e=s.twins.get(p); if(!e){ e=document.createElement('div'); e.innerHTML=p.e.innerHTML; s.twins.set(p,e); s.folk.append(e); } e.className=p.e.className; e.style.transform=`translate(${(p.px-s.ax)*Z+LENS/2}px,${(p.py-ay)*Z+LENS/2}px) scale(${Z})`; } }
// in the scope the hand is slower than outside, so a head can be hit
{ const e=$('scope'); if(e){ e.addEventListener('pointermove',q=>{ const s=scope; if(!s) return; if(s.last){ s.x+=(q.clientX-s.last[0])*SNIPE.hand; s.y+=(q.clientY-s.last[1])*SNIPE.hand; s.far=(s.far||0)+Math.hypot(q.clientX-s.last[0],q.clientY-s.last[1]); } s.last=[q.clientX,q.clientY]; });
  e.addEventListener('pointerdown',q=>{ q.preventDefault(); if(!scope) return; if(q.pointerType==='touch'){ scope.last=[q.clientX,q.clientY]; scope.far=0; return; } if(q.button===2) closeScope(); else if(q.button===0) scopeFire(); });
  e.addEventListener('pointerup',q=>{ if(scope&&q.pointerType==='touch'&&scope.last){ if((scope.far||0)<8) scopeFire(); if(scope) scope.last=null; } }); e.addEventListener('contextmenu',q=>q.preventDefault()); } }
