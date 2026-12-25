// ---------- a building comes down on the ambulance: it fills the quota, and nobody blames you ----------
// The dead are counted like everybody else. Only the outrage is missing, because there is an excuse.
let spared=false;
// k: the way it is pushed over, if the player chose one. Without a choice it falls away from the missile. A falling neighbour pushes on ('domino').
const hitSide=(b,x,y,z,kind,k)=>!tall(b)?null:kind==='domino'?k:kind==='missile'&&y<b.h/3?k||awayFrom(b,x,z):null;
// Does the building cover this spot when it falls? k: the side it tips over to, if its base was hit.
function buries(b,k,p){
  if(b.tent) return false;
  const dx=p.x-b.x, dz=p.z-b.z, m=Math.min(5,2+b.h*.12);
  if(Math.abs(dx)<b.w/2+m&&Math.abs(dz)<b.d/2+m) return true;
  if(!k) return false;
  const gap=(q,half)=>q.x*k.nx+q.z*k.nz-half, o=landsOn(b,k), half=(k.nx?b.w:b.d)/2;
  const far=o?gap({x:o.x-b.x,z:o.z-b.z},half+(k.nx?o.w:o.d)/2):b.h*.75, g_=gap({x:dx,z:dz},half);
  return g_>0&&g_<far&&Math.abs(dx*k.nz-dz*k.nx)<(k.nx?b.d:b.w)/2+1;
}
function fallOnAmb(b,k){
  const a=amb; if(!a||a.under||!buries(b,k,a)) return;
  a.under=b; impactLater(k?1.9:1.1,()=>{ if(amb===a) hitAmb(b); });
}

// What the aim says about the ambulance: a strike on a building can end three ways for it.
const FATE={falls:'It falls on the ambulance. That was not you.',later:'When it comes down, it falls on the ambulance.',aimed:'The blast hits the ambulance. They will see it was you.'};
function ambulanceFate(target,set,drops,w,side){
  if(!amb||amb.under) return '';
  if(set.some(b=>b._need<=1&&buries(b,side(b),amb))) return 'falls';
  if(drops.some(o=>Math.hypot(amb.x-o.x,amb.z-o.z)<w.r)) return 'aimed';
  return target&&set.includes(target)&&buries(target,side(target),amb)?'later':'';
}

// ---------- accomplishments: dry, and worth nothing. None of them counts the dead ----------
// h: how to get it, shown for one that is still missing.
const RECORD=[
  {id:'fell',n:'Act of architecture',t:'The building has declined to comment.',h:'let a building fall on an ambulance'},
  {id:'clean',n:'Clean hands',t:'The quota is full, and you never aimed at an ambulance.',h:'fill a quota with falling buildings only'},
  {id:'dtap',n:'Double tap',t:'They came to help. The second missile knew that.',h:'aim at the ambulance that comes for an ambulance'},
  {id:'five',n:'Well briefed',t:'Five different excuses. They cannot all be true.',h:'use five different excuses'},
  {id:'three',n:'On message',t:'Three excuses at once. Nobody asked which one.',h:'run three excuses at the same time'},
  {id:'sorry',n:'Deeply saddened',t:'All five regrets sent. The orders stayed the same.',h:'send regrets five times'},
  {id:'two',n:'Economies of scale',t:'One missile, two buildings. The accountant was pleased.',h:'knock one building down with another'},
  {id:'warn',n:'Fair warning',t:'You called ahead. There was nowhere to go.',h:'warn a building'},
  {id:'arms',n:'Valued customer',t:'Five different weapons. The makers sent a card.',h:'use five different weapons'},
  {id:'scrap',n:'Circular economy',t:'You sold what was left of their homes.',h:'sell scrap metal'},
  {id:'shares',n:'Inside information',t:'You bought before, and sold after. In between you did it.',h:'sell shares at a profit'},
  {id:'plane',n:'Evacuation complete',t:'A plane was found. It was for the donkeys.',h:'airlift the donkeys'},
  {id:'vote',n:'Fourteen to one',t:'The world voted. You are still here.',h:'survive a vote against you'},
  {id:'calm',n:'Acceptable level',t:'A whole area is gone. Outrage never passed half.',h:'flatten an area below half of the outrage limit'},
  {id:'tame',n:'Animal lover',t:'The area is flat. The donkey is fine.',h:'finish an area without hurting the donkey'},
];
let got=[], told=[], used={excuse:new Set(),arms:new Set()}, areaPeak=0;
function recordReset(){ struck={}; toldT=-99; got=[]; told=[]; used={excuse:new Set(),arms:new Set()}; areaPeak=0; }
function done(id){ if(got.includes(id)) return; got.push(id); if(!sim) told.push(id); }
function cardDone(c){ // before the card counts as played
  if(c===regrets){ if(c.u>=4) done('sorry'); return; }
  if(c.cat===0){ used.excuse.add(c.n); if(used.excuse.size>=5) done('five'); if(activeCount(0)>=2) done('three'); }
  if(c.n==='Sell scrap metal'||c.n==='Ship the scrap to Italy') done('scrap');
  if(c.fx==='eric') done('plane');
}
function armsDone(id){ used.arms.add(id); if(used.arms.size>=5) done('arms'); }
function areaRecord(){ if(!quota.aimed) done('clean'); if(areaPeak<mode.lim/2) done('calm'); if(!eric.gone&&eric.ht<0) done('tame'); }
// They wait for a quiet moment, in the same place as every other line. Never two voices at once.
function recordTick(){ if(!told.length||state!=='play'||T<capT||saids.length||brokeT) return; const id=told.shift(), r=RECORD.find(r=>r.id===id); say(`Accomplished: ${r.n}. ${r.t}`,'',5); }
function recordLine(){ const L=got.map(id=>RECORD.find(r=>r.id===id).n), r=RECORD.find(r=>!got.includes(r.id)); return `<p class="new"><b>Accomplished, ${L.length} of ${RECORD.length}:</b> ${L.length?L.join(', '):'nothing yet'}.${r?` <b>Not yet:</b> ${r.h}.`:''}</p>`; }
