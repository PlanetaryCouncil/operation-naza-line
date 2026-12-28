// The first time BeeBee himself costs a life in a run. Each successive
// square takes phi times as long. Round each interval from the original.
let songOffered=false;
const goldenRatio=(1+Math.sqrt(5))/2;
const songSteps=Array.from({length:BEE.song_max_lives},(_,i)=>Math.round(BEE.song_listening_seconds*goldenRatio**i));
const soundOn=v=>!v.muted&&v.volume>0;

// Count in seconds at full credit. Cap each sample by both the clock and
// the actual playback time so neither buffering nor fast playback pays.
function songClock(video){
  let last, heard=0;
  return (now=performance.now(),hidden=document.hidden)=>{
    const at=video.currentTime;
    if(last?.playing&&!video.seeking){
      const elapsed=(now-last.now)/1000, played=(at-last.at)/last.rate;
      heard+=Math.max(0,Math.min(elapsed,played))/last.divisor;
    }
    last={now,at,rate:video.playbackRate,divisor:soundOn(video)?1:BEE.song_sound_multiplier,
      playing:!hidden&&!video.paused&&!video.seeking&&!video.ended&&video.playbackRate>0};
    return heard;
  };
}

// Each quarter turn leaves another golden rectangle. The inner tiles
// light up first, then the spiral traces its way outwards.
function songSpiral(){
  const w=100*goldenRatio;
  const petals=Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 50 50)" d="M50 50 Q18 21 50 3 Q82 21 50 50"/>`).join('');
  const tiles=songSteps.map((_,i)=>`<g transform="${`translate(${w} 0) rotate(90) scale(${1/goldenRatio}) `.repeat(songSteps.length-i-1)}">
    <rect width="100" height="100"/><g>${petals}<circle cx="50" cy="50" r="31"/></g>
    <path class="arc" pathLength="1" d="M100 0 A100 100 0 0 0 0 100"/></g>`);
  return `<svg class="spiral" viewBox="-2 -2 ${w+4} 104" aria-hidden="true">${tiles.join('')}</svg>`;
}

function offerSong(){
  const panel=$('card').querySelector('.stop'), go=panel.querySelector('.go');
  if(!vetoes) panel.querySelector('.lv span').textContent='You lost your last life.';
  const notice=document.createElement('section');
  notice.className='appeal';
  notice.innerHTML=`<strong>Department of Second Chances</strong>
    <button id="watchSong">▶ Watch Marsita · Earn up to ${songSteps.length} lives</button>
    <small>First life in ${songSteps[0]}s with sound · ${songSteps[0]*BEE.song_sound_multiplier}s muted. Each takes longer.</small>
    <small>Is It Real Self Defence Force · 5:19 · Real war footage, may be distressing</small>`;
  panel.querySelector('ul').replaceWith(notice);
  go.textContent=vetoes?'Skip and go on':'Skip and end the game';
  notice.onclick=e=>e.stopPropagation();
  $('watchSong').onclick=()=>screenSong(notice);
}

function screenSong(notice){
  if($('songPlayer')||!notice.isConnected) return;
  const box=document.createElement('dialog');
  box.className='screening';
  box.setAttribute('aria-label','Marsita the Ultra · Is It Real Self Defence Force');
  box.innerHTML=`<header>Marsita the Ultra · Is It Real Self Defence Force
    <button id="closeSong">Back</button></header>
    <video id="songPlayer" controls playsinline></video>
    <footer>${songSpiral()}<section><strong role="status"></strong>
      <div id="songTrack">${songSteps.map(()=>'<i></i>').join('')}</div>
      <div id="songTime"></div></section></footer>`;
  document.body.append(box);
  const video=$('songPlayer'), status=box.querySelector('[role="status"]'), counter=$('songTime'), back=$('closeSong');
  const tiles=box.querySelectorAll('.spiral>g'), bars=$('songTrack').children;
  const sample=songClock(video), events=new AbortController();
  let earned=0, spent=0;
  function progress(){
    if(!box.open||!notice.isConnected||state!=='stop'||stopK!=='eric'||video.error) return;
    const heard=sample();
    while(earned<songSteps.length&&heard-spent>=songSteps[earned]){
      spent+=songSteps[earned];
      tiles[earned].classList.add('earned');
      earned++; vetoes++;
      back.textContent='Back to game';
      status.textContent=`+${earned} ${earned===1?'life':'lives'} unlocked · ${vetoes} in the game`;
    }
    const left=songSteps[earned]-(heard-spent), loud=soundOn(video);
    for(let i=0;i<tiles.length;i++){
      const part=i<earned?1:i>earned?0:1-left/songSteps[i];
      tiles[i].style.setProperty('--offset',1-part);
      bars[i].style.setProperty('--progress',part*100+'%');
    }
    const rate=loud?`Sound ×${BEE.song_sound_multiplier}`:'Muted ×1';
    const next=mmss(left*(loud?1:BEE.song_sound_multiplier));
    const label=earned===songSteps.length?'All lives granted. No further appeals.':
      `${rate} · ${earned?'Next':'First'} life in ${next}${video.ended?' · Replay to keep earning':''}`;
    if(counter.textContent!==label) counter.textContent=label;
  }
  for(const name of ['playing','timeupdate','pause','seeking','seeked','ratechange','volumechange','ended'])
    video.addEventListener(name,progress,{signal:events.signal});
  document.addEventListener('visibilitychange',progress,{signal:events.signal});
  function close(){
    progress();
    events.abort();
    video.onerror=null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    box.close();
    box.remove();
    if(earned) stopGo();
  }
  box.onkeydown=e=>e.stopPropagation();
  box.oncancel=e=>{ e.preventDefault(); close(); };
  back.onclick=close;
  video.onerror=()=>{ status.textContent='Video unavailable. Go back to continue.'; };
  box.showModal();
  progress();
  function play(){
    status.textContent='The game is paused. Keep listening for extra lives.';
    video.src='data:video/mp4;base64,'+$('songMp4').textContent;
    video.play().catch(()=>{ if(box.open&&!video.error) status.textContent='Press play to start the video.'; });
  }
  if(document.readyState==='loading'){
    status.textContent='Loading the video. The game is paused.';
    document.addEventListener('DOMContentLoaded',play,{once:true,signal:events.signal});
  } else play();
}
