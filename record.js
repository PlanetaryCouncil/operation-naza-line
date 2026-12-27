// Plays a short game with a real mouse and films it: node record.js  →  gameplay.mp4 (about two minutes, needs Chrome and ffmpeg).
// It runs in real time, like a visitor: loader, briefing, then a piece of four areas. Between the pieces it is staged: it jumps ahead (goArea), makes it morning, fills the stock, has weakened one tower and sets the bars. Everything else is played by the rules.
const {spawn,spawnSync}=require('child_process'), fs=require('fs'), os=require('os'), path=require('path');
const W=1440,H=900,ROOT=__dirname,OUT=path.resolve(process.argv[2]||path.join(ROOT,'gameplay.mp4')),D=fs.mkdtempSync(path.join(os.tmpdir(),'naza-film-')),PORT=9333+process.pid%500;
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', sleep=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=spawn(CHROME,['--headless=new','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--hide-scrollbars','--no-first-run','--mute-audio','--autoplay-policy=no-user-gesture-required',`--user-data-dir=${D}/chrome`,`--window-size=${W},${H}`,`--remote-debugging-port=${PORT}`,'about:blank'],{stdio:'ignore'});
let ws,n=0; const wait={},frames=[]; const cdp=(method,params={})=>new Promise((ok,no)=>{ const id=++n; wait[id]=[ok,no]; ws.send(JSON.stringify({id,method,params})); });
const js=async s=>{ const r=await cdp('Runtime.evaluate',{expression:`(async()=>{ ${s} })()`,awaitPromise:true,returnByValue:true}); if(r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text); return r.result.value; };
// ---------- the mouse ----------
let mx=W*.62,my=H*.7; const mouse=(type,x,y,o={})=>cdp('Input.dispatchMouseEvent',{type,x,y,...o});
async function move(x,y,ms=520){ const a=mx,b=my,t0=Date.now(); for(;;){ const u=Math.min(1,(Date.now()-t0)/ms), k=u*u*(3-2*u); mx=a+(x-a)*k; my=b+(y-b)*k; await mouse('mouseMoved',mx,my); if(u>=1) return; await sleep(14); } }
async function click(x,y,ms){ if(x!==undefined) await move(x,y,ms); await mouse('mousePressed',mx,my,{button:'left',clickCount:1}); await sleep(60); await mouse('mouseReleased',mx,my,{button:'left',clickCount:1}); }
async function key(k,code){ for(const type of ['keyDown','keyUp']){ await cdp('Input.dispatchKeyEvent',{type,key:k,code:code||'Key'+k.toUpperCase(),windowsVirtualKeyCode:k.toUpperCase().charCodeAt(0),...(type==='keyDown'?{text:k}:{})}); await sleep(50); } }
const middle=async s=>js(`const e=${s}; if(!e||!e.offsetWidth) return null; const r=e.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2];`);
async function press(s,ms){ const p=await middle(s); if(!p){ console.log('not on the screen:',s); return false; } await click(p[0],p[1],ms); return true; }
// a card: opens the drawer when needed
async function card(drawer,id,hold=700){ if(await js(`return open_`)!==drawer){ await press(`$('moves').querySelectorAll('button')[${drawer}]`); await sleep(450); } const s=`$('tray').lastElementChild.children[CATS[${drawer}].L.findIndex(c=>c.id==='${id}')]`, p=await middle(s); if(!p){ console.log('no card',id); return; } await move(...p,480); await sleep(hold); await click(); console.log('card',id,await js(`return Math.round(outrage)+'% '+money.toFixed(2)`)); }
const shut=()=>js(`shut()`);
// aims like a careful player: never at a donkey, never at something that covers the point
const aimAt=(want,part)=>js(`const part={base:0,middle:1,top:2}['${part}'], want=${want}; let best=null; const spare=new Map(); for(const b of builds) spare.set(b,b._need); for(let y=150;y<innerHeight-190;y+=14) for(let x=350;x<innerWidth-60;x+=14){ if(document.elementFromPoint(x,y)!==cv) continue; const a=castAt(x,y); if(!a||!a.b||a.b.state!=='up'||!want(a.b)) continue; const k=partOf(a.b,a.pt.y); if(k>=0&&k!==part) continue; const p=planAt(a); if(!p||p.donkey) continue; const row=k===0&&p.push?fallsOn(a.b,p.push).length:0, v=(part===0?row*900:0)-Math.hypot(x-innerWidth*.55,y-innerHeight*.5); if(!best||v>best[3]) best=[x,y,a.b.n,v,row]; } return best;`);
async function strike(want='b=>true',part='middle',look=900){ const p=await aimAt(want,part); if(!p){ console.log('no target',want); return false; } await click(p[0],p[1]); if(p[4]) await js(`const b=builds.find(b=>b.n===${p[2]}); b.hp=Math.min(b.hp,2)`); await sleep(look); if(await js(`return !!(plan&&plan.donkey)`)){ console.log('a donkey is in the way'); await sleep(2500); } await click(); console.log('strike',p[2],'row of',p[4],await js(`return Math.round(outrage)+'% fired '+fired`)); return true; }
const jump=async(i,more='')=>{ await js(`goArea(${i}); offer=null; offerT=T+9e9; live=null; tvQ.length=0; playT=(Math.ceil(playT/DAY)+.06-MORNING+1)*DAY; ${more} updateCam(9);`); await sleep(1500); console.log('area',i+1); };
const until=async(s,ms)=>{ const t=Date.now(); while(Date.now()-t<ms){ if(await js(`return !!(${s})`)) return true; await sleep(100); } console.log('waited in vain for',s); return false; };
// ---------- the film ----------
async function play(){
  await until(`state==='intro'&&!loading_`,20000); await sleep(1900); await press(`$('card').querySelector('.listen')`,900); await js(`window.VOICE=performance.timeOrigin+performance.now()-briefV.currentTime*1000`); await until(`!briefOn`,16000); await sleep(700);
  await press(`$('card').querySelector('[data-m]')`,800); await sleep(500); await js(`if(!snd) toggleSound()`); await sleep(2600);
  // area 1: tents, the first excuse, the number of the weapon buys one more
  await strike(); await sleep(2300); await strike(); await sleep(1500); await card(0,'blame-hamas',1100); await sleep(500); await card(0,'it-is-self-defence'); await sleep(900); await shut(); await key('1','Digit1'); await sleep(900); await strike(); await sleep(2600);
  // area 2: the sea, the lighthouse, one donkey flies and the other one stays
  await jump(1,'money=2; ammo[0]=8; ammo[1]=4; outrage=24; home=58;'); await sleep(1500); await press(`$('ericPost')`); await sleep(4200);
  { const p=await js(`const q=things.find(q=>q.k==='light'); if(!q) return null; const a=proj(q.x,6,q.z); return document.elementFromPoint(a[0],a[1])===cv?a.slice(0,2):null;`).catch(()=>null); if(p){ await click(p[0],p[1]); await sleep(1300); await click(); await sleep(3600); } else console.log('no lighthouse'); }
  await card(1,'change-the-headline',1000); await sleep(1500); await shut();
  // area 3: bombs, the bombs from Iran with the Earth in space, shares
  await jump(2,'money=4; ammo[0]=8; ammo[1]=5; outrage=12; home=62;'); await press(`$('mkt').children[8].querySelector('button')`); await sleep(1300); await js(`wi=1`); await strike(); await sleep(3000); await strike(); await sleep(1800);
  await js(`offer=OFFERS.find(o=>o.id==='left')||OFFERS[0]; outrage=Math.min(outrage,25)`); await sleep(500); await press(`$('offer').querySelector('button')`); await sleep(6400); if(await js(`return state==='stop'`)){ await sleep(3000); await key('Enter','Enter'); await sleep(600); }
  await card(3,'phone-washington',900); await sleep(900); await shut();
  // area 5: towers. One missile at the base, and the row goes over
  await jump(4,'money=6; ammo.fill(3); ammo[0]=8; outrage=10; home=62; wi=0;'); await sleep(900);
  await strike('b=>tall(b)','base',2400); await sleep(7000); await strike('b=>tall(b)','base',1500); await sleep(3500);
  // too many explanations at once
  await js(`outrage=58; home=60; bull=Math.max(bull,64); live=null`); for(const c of ['they-are-the-terrorists','we-knocked-first','war-is-hell','the-computer-chose-the-target','what-would-you-do']){ if(await js(`return state!=='play'`)) break; await card(0,c,220); await sleep(250); }
  if(!await until(`state==='stop'`,1500)){ await js(`bull=BULL_MAX-1`); await card(0,'it-is-self-defence',200); await until(`state==='stop'`,2000); } await move(W*.5,H*.86,600); await sleep(4200); await press(`$('card').querySelector('button')`); await sleep(2600);
}
(async()=>{
  let url; for(let i=0;i<80&&!url;i++){ await sleep(150); try{ url=(await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t=>t.type==='page')?.webSocketDebuggerUrl; }catch{} } if(!url) throw new Error('Chrome did not open.');
  ws=new WebSocket(url); await new Promise(r=>ws.onopen=r); let i=0;
  ws.onmessage=e=>{ const m=JSON.parse(e.data); if(m.id){ const [ok,no]=wait[m.id]; delete wait[m.id]; m.error?no(new Error(m.error.message)):ok(m.result); } else if(m.method==='Page.screencastFrame'){ ws.send(JSON.stringify({id:++n,method:'Page.screencastFrameAck',params:{sessionId:m.params.sessionId}})); wait[n]=[()=>{},()=>{}]; const f=`${D}/f${String(i++).padStart(6,'0')}.jpg`; fs.writeFile(f,Buffer.from(m.params.data,'base64'),()=>{}); frames.push([f,m.params.metadata.timestamp]); } else if(m.method==='Runtime.exceptionThrown') console.log('error in the page:',m.params.exceptionDetails.exception?.description); };
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
  // a mouse that can be seen, and an ear for the sounds of the game
  await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`addEventListener('DOMContentLoaded',()=>{ const e=document.createElement('div'); e.style.cssText='position:fixed;left:0;top:0;z-index:99999;pointer-events:none;width:30px;height:30px'; e.innerHTML='<svg width="30" height="30" viewBox="0 0 24 24"><path d="M3 2l7 18 2.6-7.4L20 10z" fill="#fff" stroke="#000" stroke-width="1.4"/></svg><i style="position:absolute;left:-15px;top:-15px;width:36px;height:36px;border-radius:50%;border:3px solid #fff;opacity:0"></i>'; document.body.append(e); const r=e.lastChild; addEventListener('pointermove',q=>{ e.style.transform='translate('+q.clientX+'px,'+q.clientY+'px)'; },true); addEventListener('pointerdown',()=>r.animate([{opacity:1,transform:'scale(.35)'},{opacity:0,transform:'scale(1.35)'}],{duration:420}),true); });
    const C=AudioNode.prototype.connect, G=new WeakMap(); AudioNode.prototype.connect=function(d,...a){ if(d instanceof AudioDestinationNode){ const c=this.context; let s=G.get(c); if(!s){ s=c.createMediaStreamDestination(); G.set(c,s); const m=new MediaRecorder(s.stream); window.EAR=[]; m.ondataavailable=e=>EAR.push(e.data); m.onstart=()=>{ window.EAR0=performance.timeOrigin+performance.now(); }; m.start(); window.EARM=m; } C.call(this,s); } return C.call(this,d,...a); };`});
  await cdp('Page.navigate',{url:'file://'+path.join(ROOT,'naza.html')}); await sleep(250); await cdp('Page.startScreencast',{format:'jpeg',quality:88,maxWidth:W,maxHeight:H,everyNthFrame:1});
  await play(); await cdp('Page.stopScreencast');
  const voice=await js(`return window.VOICE`), ear0=await js(`return window.EAR0||0`), ear=await js(`if(!window.EARM) return ''; await new Promise(r=>{ EARM.onstop=r; EARM.stop(); }); const b=new Uint8Array(await new Blob(EAR).arrayBuffer()); let s=''; for(let i=0;i<b.length;i+=8192) s+=String.fromCharCode(...b.subarray(i,i+8192)); return btoa(s);`);
  if(ear) fs.writeFileSync(D+'/ear.webm',Buffer.from(ear,'base64')); await sleep(300);
  const t0=frames[0][1], len=frames.at(-1)[1]-t0; console.log(frames.length,'pictures in',len.toFixed(1),'s =',(frames.length/len).toFixed(1),'each second');
  fs.writeFileSync(D+'/list.txt',frames.map(([f,t],i)=>`file '${f}'\nduration ${Math.max(.001,(frames[i+1]?.[1]??t+.04)-t).toFixed(4)}`).join('\n')+`\nfile '${frames.at(-1)[0]}'\n`);
  const A=['-f','concat','-safe','0','-i',D+'/list.txt','-i',path.join(ROOT,'src/briefing.mp4')], v=Math.max(0,Math.round(voice-t0*1000)), g=Math.max(0,Math.round(ear0-t0*1000)); if(ear) A.push('-i',D+'/ear.webm');
  const mix=`[1:a]aresample=48000,adelay=${v}|${v}[a1];`+(ear?`[2:a]aresample=48000,adelay=${g}|${g}[a2];[a1][a2]amix=inputs=2:normalize=0:duration=longest,volume=.8,alimiter=limit=.9:level=0[a]`:'[a1]anull[a]');
  const r=spawnSync('ffmpeg',['-v','error','-y',...A,'-filter_complex',`[0:v]fps=30,format=yuv420p[v];${mix}`,'-map','[v]','-map','[a]','-t',len.toFixed(2),'-c:v','libx264','-preset','fast','-crf','21','-c:a','aac','-b:a','160k','-movflags','+faststart',OUT],{encoding:'utf8'}); if(r.status) throw new Error(r.stderr);
  console.log('Written:',OUT,(fs.statSync(OUT).size/1e6).toFixed(1)+' MB');
})().catch(e=>{ console.error(e.stack); process.exitCode=1; }).finally(()=>{ ws?.close(); chrome.kill(); setTimeout(()=>fs.rmSync(D,{recursive:true,force:true}),800); });
