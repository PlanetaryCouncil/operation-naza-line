// The first time BeeBee himself costs a life in a run, and every time the last life is gone, whatever it was (lastLife in g3.js). Each successive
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
  // the flower grows petal by petal while the song plays
  const bloom=Array.from({length:8},(_,i)=>`<path class="petal" style="--i:${i}" pathLength="1" transform="rotate(${i*45} 50 50)" d="M50 50 Q18 21 50 3 Q82 21 50 50"/>`).join('');
  const tiles=songSteps.map((_,i)=>`<g transform="${`translate(${w} 0) rotate(90) scale(${1/goldenRatio}) `.repeat(songSteps.length-i-1)}">
    <rect width="100" height="100"/><g>${petals}<circle cx="50" cy="50" r="31"/></g>${bloom}
    <path class="arc" pathLength="1" d="M100 0 A100 100 0 0 0 0 100"/></g>`);
  return `<svg class="spiral" viewBox="-2 -2 ${w+4} 104" aria-hidden="true">${tiles.join('')}</svg>`;
}

// Where the song stopped the last time, in this visit or an earlier one. It goes on there, and from the beginning once it was heard to the end
let leaveSong=null, songAt=0; const SONG_AT='naza-song-at'; try{ songAt=+localStorage.getItem(SONG_AT)||0; }catch(e){}
const songKeep=v=>{ if(!v.duration||v.error) return; songAt=v.ended||v.duration-v.currentTime<2?0:v.currentTime; try{ localStorage.setItem(SONG_AT,songAt.toFixed(1)); }catch(e){} };
function offerSong(){
  const panel=$('card').querySelector('.stop'), go=panel.querySelector('.go'), lives=panel.querySelector('.lv');
  panel.classList.add('appeal');
  panel.querySelectorAll('p,.bars').forEach(e=>e.remove());
  if(!vetoes) lives.querySelector('span').textContent='You lost your last life.';
  go.textContent=vetoes?'Skip and go on':'Skip and end the game';
  const box=document.createElement('section');
  box.className='screening';
  box.innerHTML=`<header>Play Marsita the Ultra for extra lives</header>
    <video id="songPlayer" controls playsinline preload="metadata" aria-label="Is It Real Self Defence Force"></video>
    <footer>${songSpiral()}<section><strong role="status">Real war footage · May be distressing</strong>
      <div id="songTrack">${songSteps.map(()=>'<i></i>').join('')}</div>
      <div id="songTime"></div></section></footer>`;
  panel.querySelector('ul').replaceWith(box);
  box.onclick=box.onkeydown=e=>e.stopPropagation();
  const video=$('songPlayer'), status=box.querySelector('[role="status"]'), counter=$('songTime');
  const tiles=box.querySelectorAll('.spiral>g'), bars=$('songTrack').children;
  const sample=songClock(video), events=new AbortController();
  let earned=0, spent=0;
  function progress(){
    if(!box.isConnected||state!=='stop'||video.error) return;
    const heard=sample();
    while(earned<songSteps.length&&heard-spent>=songSteps[earned]){
      spent+=songSteps[earned];
      tiles[earned].classList.add('earned');
      earned++; vetoes++;
      go.textContent='Back to game';
      lives.innerHTML=lifeMarks()+'<span>'+(vetoes===1?'1 life':vetoes+' lives')+' left.</span>';
      status.textContent=`+${earned} ${earned===1?'life':'lives'} unlocked · ${vetoes} in the game`;
    }
    const left=songSteps[earned]-(heard-spent), loud=soundOn(video);
    for(let i=0;i<tiles.length;i++){
      const part=i<earned?1:i>earned?0:1-left/songSteps[i];
      tiles[i].style.setProperty('--offset',1-part);
      tiles[i].style.setProperty('--part',part);
      tiles[i].classList.toggle('now',i===earned&&!video.paused);
      bars[i].style.setProperty('--progress',part*100+'%');
    }
    const rate=loud?`Sound ×${BEE.song_sound_multiplier}`:'Muted ×1';
    const next=mmss(left*(loud?1:BEE.song_sound_multiplier));
    const label=earned===songSteps.length?'All lives unlocked':
      `${rate} · ${earned?'Next':'First'} life in ${next}${video.ended?' · Replay to keep earning':''}`;
    if(counter.textContent!==label) counter.textContent=label;
  }
  for(const name of ['playing','timeupdate','pause','seeking','seeked','ratechange','volumechange','ended'])
    video.addEventListener(name,progress,{signal:events.signal});
  document.addEventListener('visibilitychange',progress,{signal:events.signal});
  leaveSong=()=>{
    leaveSong=null;
    progress(); songKeep(video);
    events.abort();
    video.onerror=null;
    video.pause();
    video.removeAttribute('src');
    video.load();
  };
  video.onerror=()=>{ status.textContent='Video unavailable'; counter.textContent=''; };
  function loadSong(){ video.src='data:video/mp4;base64,'+$('songMp4').textContent; }
  video.addEventListener('loadedmetadata',()=>{ if(songAt>0&&songAt<video.duration-2) video.currentTime=songAt; },{once:true,signal:events.signal});
  addEventListener('pagehide',()=>songKeep(video),{signal:events.signal});
  progress();
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',loadSong,{once:true,signal:events.signal});
  else loadSong();
}
