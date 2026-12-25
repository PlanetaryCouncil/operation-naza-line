// How much thinking does it take to win? Not a pass-or-fail test: it prints a table. Run it before and after every change to prices, cards or outrage.
//   python3 play.py tests/balance.js
// masher: never reads, never holds fire, plays the best card of each drawer in turn (at most one card in 1.5 seconds, one shot in 2 seconds).
// no cards: the same shots, but not one card.
// waits: warns people, holds fire above 60% of the limit, plays a card only when a bar needs it.
const rows=[], go=(who,o,id,seed)=>{ SEED(seed); sim=true; mode=MODES.find(m=>m.id===id); startGame(); let n=0,turn=0,pk=0; const peaks=[], hold=o.hold?mode.lim*o.hold:1e9;
  const card=c=>{ const b=best(c); return b>=0&&play(c,b); };
  while(n++<20*60*25&&!['halt','end'].includes(state)){ update(1/20); pk=Math.max(pk,outrage); if(state==='between'){ peaks.push(pk|0); pk=0; nextZone(); } if(state!=='play') continue;
    if(n%10===0&&ammo[0]<(o.hold?3:5)) order(0);
    if(n%40===0&&outrage<hold&&ammo[0]>=1){ wi=0; const f=frontier(), at=amb&&quotaLeft()&&Math.abs(amb.x)<HX?V(amb.x,0,amb.z):f?V(f.x,f.h,f.z):null; if(at&&!ericNear(at,WEAP[0])){ if(f&&o.warn&&!f.warned) sendWarning(f); fire(at,amb&&at.x===amb.x&&at.z===amb.z?amb:null); } }
    if(n%60===0&&lineCan()) moveLine(); if(n%30===7&&o.cards){ if(o.cards==='all') card(turn++%5); else if(money<1.5) card(2); else if(outrage>mode.lim*.25) [0,1,3,4].some(card); else if(home<45) card(4); } }
  rows.push(`${who} | ${id} | seed ${seed} | ${state==='end'?'WINS':state==='halt'?`out in area ${zi+1}`:`25 minutes, still in area ${zi+1}`} | ${playT|0} s | lives ${vetoes} | ${usd(money)} left | bullshit ${Math.round(bull)} | highest outrage per area ${peaks.join(' ')}`); };
for(const seed of [1,2]) for(const id of ['strategy','quiet','poor']) go('masher',{cards:'all'},id,seed);
for(const seed of [1,2]){ go('no cards',{},'strategy',seed); go('waits',{cards:'need',hold:.6,warn:1},'strategy',seed); }
return rows;
