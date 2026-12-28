// BeeBee's appeal belongs to the run. The discovery that a donkey costs a life
// (beeKnown) lasts across runs, and his friends never use up this offer.
let songOffered=false;
function offerSong(){
  const panel=$('card').querySelector('.stop'), go=panel.querySelector('.go');
  if(!vetoes) panel.querySelector('.lv span').textContent='You lost your last life.';
  const notice=document.createElement('section');
  notice.className='appeal';
  notice.innerHTML=`<strong>Department of Second Chances</strong>
    <button id="watchSong">▶ Watch Marsita · Get your life back</button>
    <small>Is It Real Self Defence Force · 5:19 · Real war footage, may be distressing</small>`;
  panel.querySelector('ul').replaceWith(notice);
  go.textContent=vetoes?'Skip and go on':'Skip and end the game';
  notice.onclick=e=>e.stopPropagation();
  $('watchSong').onclick=()=>screenSong(panel,notice,go);
}

// A seek to the last frame also fires "ended". Check the actual played ranges,
// allowing for the small gap between the last decoded frame and the container end.
function playedThrough(video){
  const r=video.played;
  return Number.isFinite(video.duration)&&video.duration>0&&r.length===1&&
    r.start(0)<.15&&r.end(0)>=video.duration-.15;
}

function screenSong(panel,notice,go){
  if($('songPlayer')||!notice.isConnected) return;
  const box=document.createElement('dialog');
  box.className='screening';
  box.setAttribute('aria-label','Marsita the Ultra · Is It Real Self Defence Force');
  box.innerHTML=`<header>Marsita the Ultra · Is It Real Self Defence Force
    <button id="closeSong">Back</button></header>
    <video id="songPlayer" controls playsinline></video>
    <footer role="status">Watch the whole video to recover your life. The game is paused.</footer>`;
  document.body.append(box);
  const video=$('songPlayer'), status=box.querySelector('footer');
  function close(){
    video.onerror=video.onended=null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    box.close();
    box.remove();
  }
  box.onkeydown=e=>e.stopPropagation();
  box.oncancel=e=>{ e.preventDefault(); close(); };
  $('closeSong').onclick=close;
  video.onended=()=>{
    if(!box.open||!notice.isConnected||state!=='stop'||stopK!=='eric') return;
    if(!playedThrough(video)){
      status.textContent='Part of the video was skipped. Replay it in full to recover your life.';
      return;
    }
    close();
    vetoes++;
    panel.querySelector('.lv i:not(.on)')?.classList.add('on');
    panel.querySelector('.lv span').textContent=`Life restored. ${vetoes} left.`;
    notice.textContent='Appeal granted. Yours was the only life on the agenda.';
    go.textContent='Go on';
  };
  video.onerror=()=>{ status.textContent='Video unavailable. Go back to continue without the refund.'; };
  box.showModal();
  // The game can already be running while the last part of the HTML downloads.
  function play(){
    if(!box.open) return;
    video.src='data:video/mp4;base64,'+$('songMp4').textContent;
    video.play().catch(()=>{ if(box.open&&!video.error) status.textContent='Press play to start the video.'; });
  }
  if(document.readyState==='loading'){
    status.textContent='Loading the video. The game is paused.';
    document.addEventListener('DOMContentLoaded',()=>{ status.textContent='Watch the whole video to recover your life.'; play(); },{once:true});
  } else play();
}
