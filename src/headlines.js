// The story stays on the player's device until they choose to open an article.
const headlines=/*HEADLINES*/;
const pressDesk=(()=>{
  const box=$('pressDesk'), photo=$('pressCrop'), title=$('pressTitle'), send=$('pressSend'), queue=[], seen=new Set();
  let active=null, enabled=true;
  function reset(){
    seen.clear(); queue.length=0; active=null;
    if(box.open) box.close();
  }
  function finish(accept){
    if(!active || (accept && (send.disabled || document.hidden))) return;
    const item=active; active=null; box.close();
    if(accept){ seen.add(item.card.id); item.apply(); }
    showNext();
  }
  function showNext(){
    if(active || !queue.length) return;
    const item=queue.shift();
    if(seen.has(item.card.id)){ item.apply(); showNext(); return; }
    active=item;
    const entry=headlines[item.card.id], src=entry.sources[0];
    $('pressLine').textContent=item.card.n;
    $('pressKind').textContent=entry.match;
    $('pressSource').textContent=src.publisher;
    $('pressNote').textContent=entry.note;
    title.textContent=src.headline;
    $('pressText').open=false;
    $('pressText').lastElementChild.textContent=src.headline;
    photo.hidden=true; title.hidden=false;
    photo.alt=src.headline; photo.src=entry.image;
    const links=$('pressLinks');
    links.replaceChildren(...entry.sources.map((s,i)=>{
      const a=document.createElement('a');
      a.href=s.url; a.target='_blank'; a.rel='noopener noreferrer';
      a.textContent=(i?'':'Read ')+s.publisher+' ↗'; a.title=s.headline; return a;
    }));
    send.disabled=true; send.textContent=item.card.auto?'Continue':'Play card';
    box.showModal(); box.scrollTop=0;
    photo.decode().then(()=>{
      if(active===item){ photo.hidden=false; title.hidden=true; }
    }).catch(()=>{}); // The headline is already there as accessible text.
    const duration=CONF.headlines.seconds*1000;
    let elapsed=0, last=null;
    function count(now){
      if(active!==item) return;
      const h=$('pressHeadline').getBoundingClientRect();
      const viewport=box.getBoundingClientRect();
      if(document.hidden || h.bottom<=viewport.top || h.top>=viewport.bottom) last=null;
      else{
        if(last!==null) elapsed+=Math.min(now-last,100);
        last=now;
      }
      send.style.setProperty('--seen',Math.min(100,elapsed/duration*100)+'%');
      if(elapsed>=duration) send.disabled=false;
      else requestAnimationFrame(count);
    }
    send.style.setProperty('--seen','0%');
    requestAnimationFrame(count);
  }
  function defer(card,apply){
    if(sim || !enabled || seen.has(card.id) || !Object.hasOwn(headlines,card.id)) return false;
    queue.push({card,apply}); showNext(); return true;
  }
  box.oncancel=e=>{e.preventDefault();finish(false);};
  $('pressCancel').onclick=()=>finish(false);
  send.onclick=()=>finish(true);
  window.addEventListener('keydown',e=>{
    if(!active) return;
    e.stopImmediatePropagation();
    if(e.repeat && (e.key==='Enter'||e.key===' '||e.key==='Escape')) e.preventDefault();
  },true);
  return {defer,reset,get busy(){return !!active;},set testing(value){enabled=!value;}};
})();
