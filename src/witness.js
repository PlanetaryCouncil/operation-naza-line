// ---------- the bull asks: real photographs and films from the war, each behind a warning. Looking at one takes some of the propaganda away ----------
// The author's idea. The texts and the names of the files are in rules.json ("photos"), the files in src/bloody-gore-ultra-sensitive-warning. The bull and the signs are satire, the photographs are not:
// nothing is written on them, no joke stands beside them, no sound plays, and nobody sees one without saying yes first. Each one takes propaganda away once in a game.
// The author's general sign ("photos_in_general") stands on the page "Bullshit level exceeded", as Marsita does on the page of the donkey. A photograph seen from there pays nothing and uses nothing up.
const PHOTO_FILES=/*PHOTOS*/{}, PHOTO_SIGN=CONF.photos_in_general, PHOTOS=CONF.photos.map(p=>({...p,sign:p.sign||PHOTO_SIGN.sign,sign_says:p.sign_says||PHOTO_SIGN.sign_says})), PHOTO_TAKES=CONF.propaganda.a_photo_takes; let look_=null, looked=0, peeked=0;
const bullAsks=()=>state==='play'&&!look_&&looked<PHOTOS.length&&bull>=CONF.propaganda.bull_asks_from;
const BULL_HEAD=BULLMAN.split('<text')[0].replace(/viewBox.*?>/,'viewBox="66 134 228 168" aria-hidden="true">')+'</svg>';
const ASK=()=>`<button class="ask">${BULL_HEAD}<span><kbd>V</kbd>Would you like to see some brutality of war?<small>(⚠ Real photographs and footage of people who no longer live there)</small><small class="less">Propaganda −${PHOTO_TAKES}%</small></span></button>`;
function sawIt(){ looked++; bull=Math.max(0,bull-PHOTO_TAKES); say(`Propaganda is down to ${Math.round(bull)}%.`,'Nothing explains a photograph away.',6); }
function lookPage(step,p=null){ const e=$('look'); look_=p; e.querySelector('video')?.pause(); e.style.display=p?'flex':'none'; e.className=step||''; e.innerHTML=''; if(!p) return;
  if(step==='warn') e.innerHTML=`<img class="sign" src="${PHOTO_FILES[p.sign]}" alt="${p.sign_says}"><div><h2>⚠ The next ${p.film?'film':'picture'} is real.</h2><p>${p.warning}</p><button class="see">Show me</button><button class="no">Not now</button></div>`;
  else e.innerHTML=`${p.film?`<video controls muted playsinline aria-label="${p.warning}"></video>`:`<img src="${PHOTO_FILES[p.photo]}" alt="${p.warning}">`}<p>This is a ${p.film?'film':'photograph'}. Nobody in it is invented.${p.credit?' '+p.credit:''}</p><button class="no">Close</button>`;
  if(p.film&&step==='photo') playFilm(e.querySelector('video'),p);
  const see=e.querySelector('.see'), no=e.querySelector('.no'); if(see) see.onclick=()=>lookPage('photo',p); no.onclick=lookAway; (see?e.querySelector('.no'):no).focus({preventScroll:true}); }
// A film is uncut and unchanged, starts without sound and has the browser's own buttons. The films are at the end of the page, before the music video: whoever is faster than the download waits a moment
function playFilm(v,p){ if(!v.isConnected) return; if(!$('songMp4')) return void setTimeout(()=>playFilm(v,p),300); v.muted=true; v.src='data:video/mp4;base64,'+$('film-'+p.id).textContent; v.play().catch(()=>{}); }
// from the warning you go back with nothing changed. Only who has seen the picture has less propaganda
function lookAway(){ const seen=$('look').className==='photo'; lookPage(null); if(seen&&state==='play') sawIt(); }
function lookAt(){ if(!bullAsks()) return false; pendingLock=null; mark=null; down=null; if(sim) sawIt(); else lookPage('warn',PHOTOS[looked]); return true; }
// on the page of the lost life: one of them after the other, first the one that has not been seen yet
function offerPhoto(){ const box=document.createElement('section'); box.className='witness'; box.innerHTML=`<img src="${PHOTO_FILES[PHOTO_SIGN.sign]}" alt="${PHOTO_SIGN.sign_says}"><button>${PHOTO_SIGN.button}</button>`;
  $('card').querySelector('.stop ul').replaceWith(box); box.onclick=e=>{ e.stopPropagation(); if(e.target.closest('button,img')) lookPage('warn',PHOTOS[(looked+peeked++)%PHOTOS.length]); }; }
// in About: what is known about each one. Without a credit it says so
if(!sim) $('photoBy').innerHTML=PHOTOS.map((p,i)=>`${i+1}. ${p.credit||'Where it comes from is not confirmed yet.'}${p.source?` <a href="${p.source}" target="_blank" rel="noopener noreferrer">Archive Genocide</a>`:''}`).join(' ');
