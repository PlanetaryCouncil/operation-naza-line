// A link starts a fresh run. Local files can change their fragment without reloading.
const modeSlug=m=>m.id==='rich'?'infinite-money':m.n.toLowerCase().replaceAll(' ','-');
function modeFromURL(url){
  const slug=new URLSearchParams(url.hash.slice(1)).get('gameMode')||url.searchParams.get('gameMode');
  return MODES.find(m=>[m.id,modeSlug(m),m.n.toLowerCase().replaceAll(' ','-')].includes(slug));
}
function modeURL(m,url){
  if(url.protocol==='file:'){
    url.hash=m?'gameMode='+modeSlug(m):'';
  }else{
    if(m) url.searchParams.set('gameMode',modeSlug(m));
    else url.searchParams.delete('gameMode');
  }
  return url;
}
function syncMode(m){
  if(sim) return;
  try { history.replaceState(history.state,'',modeURL(m,new URL(location.href))); }
  catch { /* Embedded previews may disallow history changes. */ }
}
function openingScreen(){
  const linked=modeFromURL(new URL(location.href));
  if(linked){ mode=linked; advance(); }
  else introCard();
}
