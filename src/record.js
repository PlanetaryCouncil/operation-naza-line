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
  return crushes(b,k,p);
}
// Only the part of it that goes over sideways.
function crushes(b,k,p){
  if(!k) return false;
  const dx=p.x-b.x, dz=p.z-b.z, gap=(q,half)=>q.x*k.nx+q.z*k.nz-half, o=landsOn(b,k), half=(k.nx?b.w:b.d)/2;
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
const RECORD=CONF.accomplishments.map(r=>({id:r.id,n:r.name,t:r.text,h:r.how}));
let got=[], told=[], used={excuse:new Set(),arms:new Set()}, areaPeak=0;
function recordReset(){ struck={}; toldT=-99; got=[]; told=[]; award=null; used={excuse:new Set(),arms:new Set()}; areaPeak=0; }
function done(id){ if(got.includes(id)||phone_) return; got.push(id); if(!sim) told.push(id); }
function cardDone(c){ // before the card counts as played
  if(c===regrets){ if(c.u>=4) done('sorry'); return; }
  if(c.cat===0){ used.excuse.add(c.n); if(used.excuse.size>=5) done('five'); if(activeCount(0)>=2) done('three'); }
  if(c.own) done('scrap');
  if(c.fx==='eric') done('plane');
}
function armsDone(id){ if(phone_) return; used.arms.add(id); if(used.arms.size>=5) done('arms'); }
// The moment the last building is down, not later: the author wants each achievement when it is earned.
let flat_=false; const MANY=CONF.accomplishments.find(r=>r.id==='many').times;
function flatNow(){ if(flat_||!allDown()) return; flat_=true; if(Math.max(areaPeak,outrage)<mode.lim/2) done('calm'); if(!eric.sent&&eric.ht<0&&eric.hit===null) done('tame'); }
// Each one gets a banner of its own, with a medal. Bonus missions use it too. At once, also with a drawer open. One after the other, and faster while the next one waits.
const MEDAL='<svg viewBox="0 0 64 78" aria-hidden="true"><path class="r1" d="M14 0h14l10 34H24z"/><path class="r2" d="M50 0H36L26 34h14z"/><circle cx="32" cy="52" r="24"/><circle class="in" cx="32" cy="52" r="18.5"/><path class="st" d="M32 38.5l4 8.4 9.2 1.2-6.7 6.4 1.7 9.1L32 59.1l-8.2 4.5 1.7-9.1-6.7-6.4 9.2-1.2z"/></svg>';
const AWARD_TIME=5.5, AWARD_SHORT=2.4; let award=null, awardT=0;
// Always at the right edge, under the television and the offers, so it never lies on the text in the middle. With little room above a drawer it is one low line
function placeAward(e){
  e.classList.remove('slim'); e.style.top=e.style.right=''; if(innerWidth<=760) return;
  const box=id=>{ const r=$(id).getBoundingClientRect(); return r.width>2&&r.height>2?r:null; }, up=['tv','offer'].map(box).filter(Boolean), top=up.length?Math.max(...up.map(r=>r.bottom)):0;
  const x=innerWidth-24, down=['tray','moves'].map(box).filter(r=>r&&r.right>x-e.offsetWidth&&r.left<x), floor=Math.min(innerHeight,...down.map(r=>r.top));
  let y=top?top+10:e.offsetTop; if(y+e.offsetHeight>floor-6){ e.classList.add('slim'); y=top?top+5:e.offsetTop; } const w=e.offsetWidth, h=e.offsetHeight;
  if(y+h>floor-2){ y=floor-2-h; if(up.length&&!box('tray')){ y=up[up.length-1].top; e.style.right=innerWidth-Math.min(...up.map(r=>r.left))+8+'px'; } } // a very low window: beside the television
  const c=+$('cap').style.opacity>0&&box('cap'); if(c&&c.right>x-w&&y<c.bottom&&y+h>c.top&&c.bottom+4+h<=floor-2) y=c.bottom+4;
  e.style.top=y+'px';
}
function recordTick(){
  const e=$('award'), dt=clamp(T-awardT,0,.2), free=(state==='play'||state==='clear')&&!medals_&&!brokeT; awardT=T; medalTick();
  if(!award&&told.length&&free){
    const q=told.shift(), r=typeof q==='string'?RECORD.find(r=>r.id===q):null; award={left:AWARD_TIME,short:AWARD_SHORT};
    e.innerHTML=`${MEDAL}<div><small>${r?`Achievement unlocked · ${got.length-told.filter(q=>typeof q==='string').length} of ${RECORD.length}`:q.k}</small><b>${esc(r?r.n:q.n)}</b><span>${esc(r?r.t:q.t)}</span></div>`;
    e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); sfx.win();
  }
  if(award&&told.length) award.left=Math.min(award.left,award.short); if(award&&free){ award.short-=dt; if((award.left-=dt)<=0) award=null; }
  const on=award&&free?'flex':'none'; if(e.style.display!==on) e.style.display=on; if(on==='flex') placeAward(e);
}
function recordLine(){ const L=got.map(id=>RECORD.find(r=>r.id===id).n), r=RECORD.find(r=>!got.includes(r.id)); return `<p class="new"><b>Achievements, ${L.length} of ${RECORD.length}:</b> ${L.length?L.join(', '):'nothing yet'}.${r?` <b>Not yet:</b> ${r.h}.`:''}</p>`; }
// The drawer with all of them (H, or the small medal at the top). What is missing is blurred, like everything that is not open yet, but it says how to get it.
let medals_=false, medalK='';
function medals(v=!medals_){
  if(v&&state!=='play') return; if(v&&open_>=0) shut(); medals_=v; $('medals').style.display=v?'block':'none'; $('bM').classList.toggle('on',v); document.body.classList.toggle('tray',v||open_>=0); if(!v) return;
  $('medals').innerHTML=`<header><b>Achievements</b><span>${got.length} of ${RECORD.length}</span><button aria-label="Close">Close</button></header><div class="grid">${RECORD.map(r=>{ const has=got.includes(r.id), how=r.h[0].toUpperCase()+r.h.slice(1); return `<div class="one${has?'':' not'}">${MEDAL}<span><b${has?'':' aria-hidden="true"'}>${esc(r.n)}</b>${esc(has?r.t:how)}</span></div>`; }).join('')}</div>`;
  $('medals').querySelector('button').onclick=()=>medals(false);
}
function medalTick(){ if(medals_&&(state!=='play'||open_>=0)) medals(false); const k=got.length+'|'+RECORD.length; if(k===medalK) return; medalK=k; const b=$('bM'); b.innerHTML=`${MEDAL}<b>${got.length}/${RECORD.length}</b>`; b.title=`Achievements (H)\n${got.length} of ${RECORD.length}`; if(medals_) medals(true); }
$('bM').onclick=()=>medals();
