// ---------- a protester in the way: the first click raises the scope, the second one fires ----------
// The author's idea, and the author's words: "No head, no food." The protesters are invented adults. What the truth line says about children is reported (About).
// The picture in the lens is the scene itself, enlarged, and the people are drawn once more in it. It stays on the one who was clicked. Texts in rules.json ("sniper_says").
let scope=null, heads=0; const LENS=320, SNIPE=CONF.sniper, FACTS=['first','second','third'];
const RETICLE=`<svg viewBox="-160 -160 320 320" aria-hidden="true"><g class="hair"><path d="M-160 0H-52M52 0H160M0-160V-52M0 52V160"/>${[-3,-2,2,3].map(i=>`<path class="fine" d="M${i*34}-5v10M-5 ${i*34}h10"/>`).join('')}</g><g class="eye"><circle r="38"/><circle class="w" r="27"/><circle r="16"/></g><circle class="dot" r="2.2"/></svg>`;
// where the head is on the screen. The drawing is 34 wide and 58 high, and turned round when somebody walks to the left
const headOf=p=>{ const r=p.e.querySelector('svg').getBoundingClientRect(); return [r.left+r.width*(p.e.classList.contains('back')?18:16)/34,r.top+r.height*11/58]; };
// Whoever is pointed at stops walking (marchStep), so the first click always finds them, also above an open drawer
function openScope(p){
  if(state!=='play'||paused||scope||!march.includes(p)||home>=PRO0) return;
  const e=$('scope'), [x,y]=headOf(p); if(document.activeElement.blur) document.activeElement.blur(); pendingLock=null; mark=null; down=null;
  e.innerHTML=`<div class="lens"><canvas width="${LENS}" height="${LENS}"></canvas><div class="folk"></div>${RETICLE}<strong></strong><small></small></div>`; e.style.display='block';
  scope={e,p,lens:e.firstChild,eye:e.querySelector('.eye'),c:e.querySelector('canvas').getContext('2d'),folk:e.querySelector('.folk'),ax:x,ay:y,t0:performance.now(),tray:open_,kick:0,done:0,twins:new Map()}; sfx.ok(); scopeStep(0); }
function closeScope(){ if(!scope) return; scope=null; const e=$('scope'); e.style.display='none'; e.innerHTML=''; }
// The second click always fires. While the bullseye on the head is small and bright it is a headshot, at any other moment an ordinary one
function scopeFire(now=performance.now()){
  const s=scope; if(!s||s.done) return false; s.kick=1; const head=eyeAt(s,now).on, gain=CONF.support.protester_shot*pollMul();
  s.done=head?1.9:.7; s.twins.get(s.p)?.classList.add('gone'); shootProtester(s.p,head);
  s.lens.classList.add('hit'); s.lens.querySelector('strong').textContent=head?SAYS_HEAD(0)[0]:''; s.lens.querySelector('small').textContent=head?`Headshot · +${POINTS.headshot} points`:`Support +${gain}%`; return true; }
const SAYS_HEAD=n=>CONF.sniper_says[FACTS[n%FACTS.length]];
function scopeStep(dt){
  const s=scope; if(!s) return; if(state!=='play'||paused||about_||look_||open_>=0&&open_!==s.tray||!s.done&&(!march.includes(s.p)||home>=PRO0)) return closeScope();
  if(s.done&&(s.done-=dt)<=0) return closeScope();
  s.kick=Math.max(0,s.kick-dt*4); const Z=SNIPE.zoom; if(!s.done){ [s.ax,s.ay]=headOf(s.p); const q=eyeAt(s); s.eye.setAttribute('transform',`scale(${CALM?1:(1+q.far*1.9).toFixed(3)})`); s.eye.classList.toggle('on',q.on); }
  const ay=s.ay-s.kick*s.kick*7; s.lens.style.transform=`translate(${s.ax-LENS/2}px,${s.ay-LENS/2}px)`;
  const k=cv.width/innerWidth, n=LENS/Z; s.c.fillStyle='#0b0d0c'; s.c.fillRect(0,0,LENS,LENS); s.c.drawImage(cv,(s.ax-n/2)*k,(ay-n/2)*k,n*k,n*k,0,0,LENS,LENS);
  for(const [p,e] of s.twins) if(!march.includes(p)&&!e.classList.contains('gone')){ e.remove(); s.twins.delete(p); }
  for(const p of march){ let e=s.twins.get(p); if(!e){ e=document.createElement('div'); e.innerHTML=p.e.innerHTML; s.twins.set(p,e); s.folk.append(e); } e.className=p.e.className; e.style.zIndex=p===s.p?1:0; e.style.transform=`translate(${(p.px-s.ax)*Z+LENS/2}px,${(p.py-ay)*Z+LENS/2}px) scale(${Z})`; } }
// a click beside the lens puts it away. The click that opened it cannot fire
{ const e=$('scope'); if(e){ e.addEventListener('pointerdown',q=>{ q.preventDefault(); const s=scope; if(!s||performance.now()-s.t0<120) return; if(q.button===2||Math.hypot(q.clientX-s.ax,q.clientY-s.ay)>LENS/2) closeScope(); else if(q.button===0) scopeFire(); }); e.addEventListener('contextmenu',q=>q.preventDefault()); } }
