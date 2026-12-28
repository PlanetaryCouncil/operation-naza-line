// ---------- the bull asks: real photographs and films from the war, each behind a warning. Looking at one takes some of the propaganda away ----------
// The author's idea. The texts and the names of the files are in rules.json ("photos"), the files in src/bloody-gore-ultra-sensitive-warning, the signs in src/unhinged-satire. The bull and the signs are satire, the photographs are not:
// nothing is written on them, no joke stands beside them, no sound plays, and nobody sees one without saying yes first. Each one takes propaganda away once in a game.
// The author's general sign ("photos_in_general") stands on the page "Bullshit level exceeded", as Marsita does on the page of the donkey. A photograph seen from there pays nothing and uses nothing up.
const PHOTO_FILES=/*PHOTOS*/{}, PHOTO_SIGN=CONF.photos_in_general, PHOTOS=CONF.photos.map(p=>({...p,sign:p.sign||PHOTO_SIGN.sign,sign_says:p.sign_says||PHOTO_SIGN.sign_says})), PHOTO_TAKES=CONF.propaganda.a_photo_takes; let look_=null, looked=0, peeked=0, pays_=false;
const bullAsks=()=>state==='play'&&!look_&&looked<PHOTOS.length&&bull>=CONF.propaganda.bull_asks_from;
const BULL_HEAD=BULLMAN.split('<text')[0].replace(/viewBox.*?>/,'viewBox="66 134 228 168" aria-hidden="true">')+'</svg>';
const ASK=()=>`<button class="ask">${BULL_HEAD}<span><kbd>V</kbd>Would you like to see some brutality of war?<small>(⚠ Real photographs and footage of people who no longer live there)</small><small class="less">Propaganda −${PHOTO_TAKES}%</small></span></button>`;
// ---------- the gallery of unhinged satire: all the signs of the author, one page, U or the bull or About. A sign takes one percent, once in a game. The footage is what counts, so its button stands there, too ----------
const SATIRE=[...CONF.satire,PHOTO_SIGN,...CONF.photos.filter(p=>p.sign)], SATIRE_SAYS=CONF.satire_gallery, SATIRE_TAKES=CONF.propaganda.a_satire_takes, satSeen=new Set(); let satAt=0, satPaid=0;
const satireAsks=()=>state==='play'&&!look_&&satSeen.size<SATIRE.length&&bull>=CONF.propaganda.bull_asks_from;
const ASK_SATIRE=()=>`<button class="sat"><kbd>U</kbd>${SATIRE_SAYS.offer}<small class="less">Propaganda −${SATIRE_TAKES}%</small></button>`;
function seeSatire(i){ if(state!=='play'||about_||bull<=0||satSeen.has(i)) return 0; satSeen.add(i); bull=Math.max(0,bull-SATIRE_TAKES); satPaid++; return SATIRE_TAKES; }
function satire(){ if(look_) return; const first=SATIRE.findIndex((s,i)=>!satSeen.has(i)); pays_=!about_&&bullAsks(); pendingLock=null; mark=null; down=null; const e=$('look'); look_=SATIRE; e.style.display='flex'; e.className='satire';
  e.innerHTML=`<h2>${SATIRE_SAYS.title}</h2><div class="big"><button class="turn" aria-label="Previous sign">‹</button><img class="sign"><button class="turn" aria-label="Next sign">›</button></div><nav>${SATIRE.map(s=>`<button aria-label="${s.sign_says}"><img src="${PHOTO_FILES[s.sign]}" alt=""></button>`).join('')}</nav><p></p><div><button class="see">${SATIRE_SAYS.button}${pays_?` <span class="less">Propaganda −${PHOTO_TAKES}%</span>`:''}</button><button class="no">Close</button></div>`;
  const [a,b]=e.querySelectorAll('.turn'); a.onclick=()=>satireAt(satAt-1); b.onclick=()=>satireAt(satAt+1); [...e.querySelector('nav').children].forEach((t,i)=>t.onclick=()=>satireAt(i));
  e.querySelector('.see').onclick=()=>lookPage('warn',pays_?PHOTOS[looked]:PHOTOS[(looked+peeked++)%PHOTOS.length]); e.querySelector('.no').onclick=lookAway; satireAt(Math.max(0,first)); e.querySelector('.no').focus({preventScroll:true}); }
function satireAt(i){ satAt=(i+SATIRE.length)%SATIRE.length; const e=$('look'), s=SATIRE[satAt], im=e.querySelector('.sign'), took=seeSatire(satAt); im.src=PHOTO_FILES[s.sign]; im.alt=s.sign_says; [...e.querySelector('nav').children].forEach((t,k)=>t.classList.toggle('on',k===satAt)); e.querySelector('p').innerHTML=`${satAt+1} of ${SATIRE.length}${took?` · <span class="less">Propaganda −${took}%</span>`:''}`; }
function satireKey(k){ if($('look').className!=='satire'||k!=='arrowleft'&&k!=='arrowright') return false; satireAt(satAt+(k==='arrowleft'?-1:1)); return true; }
function sawIt(){ looked++; bull=Math.max(0,bull-PHOTO_TAKES); say(`Propaganda is down to ${Math.round(bull)}%.`,'Nothing explains a photograph away.',6); }
function lookPage(step,p=null){ const e=$('look'); look_=p; e.querySelector('video')?.pause(); e.style.display=p?'flex':'none'; e.className=step||''; e.innerHTML=''; if(!p) return;
  if(step==='warn') e.innerHTML=`<img class="sign" src="${PHOTO_FILES[p.sign]}" alt="${p.sign_says}"><div><h2>⚠ The next ${p.film?'film':'picture'} is real.</h2><p>${p.warning}</p><button class="see">Show me</button><button class="no">Not now</button></div>`;
  else e.innerHTML=`${p.film?`<video controls muted playsinline aria-label="${p.warning}"></video>`:`<img src="${PHOTO_FILES[p.photo]}" alt="${p.warning}">`}<p>This is a ${p.film?'film':'photograph'}. Nobody in it is invented.${p.credit?' '+p.credit:''}</p><button class="no">Close</button>`;
  if(p.film&&step==='photo') playFilm(e.querySelector('video'),p);
  const see=e.querySelector('.see'), no=e.querySelector('.no'); if(see) see.onclick=()=>lookPage('photo',p); no.onclick=lookAway; (see?e.querySelector('.no'):no).focus({preventScroll:true}); }
// A film is uncut and unchanged, starts without sound and has the browser's own buttons. The films are at the end of the page, before the music video: whoever is faster than the download waits a moment
function playFilm(v,p){ if(!v.isConnected) return; if(!$('songMp4')) return void setTimeout(()=>playFilm(v,p),300); v.muted=true; v.src='data:video/mp4;base64,'+$('film-'+p.id).textContent; v.play().catch(()=>{}); }
// from the warning you go back with nothing changed. Only who has seen the picture has less propaganda
function lookAway(){ const seen=$('look').className==='photo', signs=satPaid; lookPage(null); satPaid=0; if(seen&&pays_&&state==='play') sawIt(); else if(signs) say(`Propaganda is down to ${Math.round(bull)}%.`,'Satire does not take much away. Real footage does.',5); }
function lookAt(){ if(!bullAsks()) return false; pendingLock=null; mark=null; down=null; pays_=true; if(sim) sawIt(); else lookPage('warn',PHOTOS[looked]); return true; }
// on the page of the lost life: one of them after the other, first the one that has not been seen yet
function offerPhoto(){ const box=document.createElement('section'); box.className='witness'; box.innerHTML=`<img src="${PHOTO_FILES[PHOTO_SIGN.sign]}" alt="${PHOTO_SIGN.sign_says}"><button>${PHOTO_SIGN.button}</button>`;
  $('card').querySelector('.stop ul').replaceWith(box); box.onclick=e=>{ e.stopPropagation(); pays_=false; if(e.target.closest('button,img')) lookPage('warn',PHOTOS[(looked+peeked++)%PHOTOS.length]); }; }
// in About: what is known about each one. Without a credit it says so
if(!sim) $('satB').onclick=satire;
if(!sim) $('photoBy').innerHTML=PHOTOS.map((p,i)=>`${i+1}. ${p.credit||'Where it comes from is not confirmed yet.'}${p.source?` <a href="${p.source}" target="_blank" rel="noopener noreferrer">Archive Genocide</a>`:''}`).join(' ');
