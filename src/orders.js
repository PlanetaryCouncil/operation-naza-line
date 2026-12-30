// ---------- bonus missions: a few in every area, one after the other. They can be ignored ----------
// Texts and rewards are in rules.json. The code only says when a goal is reached: obey('topple').
// They are about how, never about how many people. times: how often, or how many buildings in one chain.
const MISSIONS=ZONES.map((z,i)=>CONF.missions.filter(m=>m.area===i+1));
let missionI=0, missionN=0, missionsUp=0;
function missionReset(){ missionI=missionN=0; }
const mission=()=>MISSIONS[zi][missionI];
// size: how long the chain was. Without it every call counts as one time
function obey(goal,size){
  const m=mission(); if(!m||phone_||state!=='play'||m.goal!==goal) return;
  if(size===undefined) missionN++; else missionN=size>=(m.times||1)?m.times||1:0;
  if(missionN<(m.times||1)) return;
  const got_=crateText(m.sends); deliver(m.sends); missionI++; missionN=0; missionsUp++;
  if(!sim) later(.6,()=>{ if(state==='play'||state==='clear') told.push({k:'Mission accomplished',n:got_,t:'Nobody signed the order. The delivery note was signed.'}); });
}
function uiMission(){
  const e=$('mission'), m=mission(), n=MISSIONS[zi].length, k=[zi,missionI,missionN,state==='play'].join(); if(e._k===k) return; e._k=k;
  e.innerHTML=m?`<b>Bonus mission${n>1?` ${missionI+1} of ${n}`:''}</b>${m.text}${missionN?` (${missionN} of ${m.times})`:''} <i>${crateText(m.sends)}</i>`:'';
}
