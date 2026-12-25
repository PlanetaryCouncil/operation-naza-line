// ---------- the market: ten real companies, invented prices ----------
// All ten are on the list of suppliers kept by the American Friends Service Committee; `mk` says only what that list says (link in About).
// A click on a price buys for LOT, the next click sells everything.
const LOT=1, STOCKS=[
  {id:'ESLT',n:'Elbit Systems',mk:'It makes Hermes drones and 155 mm shells.'},
  {id:'PLTR',n:'Palantir',mk:'It sells data analysis to the Israeli military.'},
  {id:'LMT',n:'Lockheed Martin',mk:'It makes the F-35 and the Hellfire missile.'},
  {id:'RTX',n:'Raytheon',mk:'It makes bunker busters and missiles for the F-16.'},
  {id:'BAESY',n:'BAE Systems',mk:'It makes the M109 howitzer.'},
  {id:'NOC',n:'Northrop Grumman',mk:'It makes the missile system of the Apache helicopter.'},
  {id:'GD',n:'General Dynamics',mk:'It makes the body of the MK-84 bomb.'},
  {id:'BA',n:'Boeing',mk:'It makes the kit that turns a bomb into a guided bomb.'},
  {id:'RYCEY',n:'Rolls-Royce',mk:'Its German subsidiary developed the engine of the Merkava tank.'},
  {id:'CAT',n:'Caterpillar',mk:'It makes the D9 bulldozer.'},
], SID=Object.fromEntries(STOCKS.map((s,i)=>[s.id,i]));
// groups of shares, and how a card names them
const GROUP={ALL:STOCKS.map(s=>s.id),US:['PLTR','LMT','RTX','NOC','GD','BA','CAT'],UK:['BAESY','RYCEY']}, GNAME={ALL:'All shares',US:'US shares',UK:'UK shares'};
const spreadOut=m=>{ const o=STOCKS.map(()=>0); for(const k in m) for(const id of GROUP[k]||[k]) o[SID[id]]=m[k]; return o; };
// what a card does to the prices, in percent. The card shows the biggest one. Later entries overrule earlier ones.
const MOVES={'Phone Washington':{US:12},'Speak in Washington':{US:10},'Order a veto':{ALL:7},'Send in the arms lobbyists':{US:9},'Phone London':{UK:12},'Accept the ceasefire':{ALL:-25,CAT:10},'Board of Peace':{US:-10,UK:-10,ESLT:-10,CAT:20},'Shred the charter':{ALL:5},'Sanction the judges':{ALL:6},'Map without Gaza':{CAT:15},'Call Francesca a witch':{ALL:8},'Attack another country':{ALL:20},
  'Weapons as a gift':{US:7},'Emergency funds':{US:8},'Weapons trade show':{ESLT:14,UK:6},'Sell the target software':{PLTR:12},'Pre-sell the beach':{CAT:10},'Show the beach resort':{CAT:7},'Feed the chatbots':{PLTR:10},'The computer chose the target.':{PLTR:8}};
// what a shot does to whoever made it, in percent
const MAKERS={missile:{LMT:1.5,NOC:.6},bomb:{GD:2.5,BA:2.5},carpet:{GD:5,BA:3.5,NOC:1},wp:{BAESY:5},bunker:{RTX:7},robot:{RYCEY:6,ESLT:3},demo:{CAT:7},thermo:{GD:4,BA:4},left:{GD:3}};
const FLAT=STOCKS.map(()=>0), movesOf=c=>MOVES[c.n]?spreadOut(MOVES[c.n]):FLAT;
const moveText=c=>{ const m=MOVES[c.n]; if(!m) return ''; const k=Object.keys(m).sort((a,b)=>Math.abs(m[b])-Math.abs(m[a]))[0]; return `${GNAME[k]||STOCKS[SID[k]].n} ${m[k]>0?'+':'−'}${Math.abs(m[k])}%`; };
let price=STOCKS.map(()=>100), units=STOCKS.map(()=>0), trail=STOCKS.map(()=>[]), trailT=0, marketTold=false;
function marketReset(){ price=STOCKS.map(()=>100); units=STOCKS.map(()=>0); trail=STOCKS.map(()=>[100]); trailT=0; marketTold=false; }
const cents=x=>Math.round(x*100)/100, stake=i=>cents(units[i]*price[i]);
const pushPrice=(i,percent)=>{ price[i]=clamp(price[i]*(1+percent/100),20,400); }, pushAll=m=>spreadOut(m).forEach((v,i)=>{ if(v) pushPrice(i,v); });
const fell_=()=>pushAll({CAT:1.5,PLTR:1.5}); // a building is down: somebody clears it, and the next target is due
// where a price goes when nothing happens: a little higher with every area
const calmPrice=()=>100+held()*4;
function updateMarket(dt){
  const c=calmPrice(); for(let i=0;i<price.length;i++) price[i]+=(c-price[i])*.015*dt;
  if((trailT-=dt)<=0){ trailT=2; trail.forEach((t,i)=>{ t.push(price[i]); if(t.length>22) t.shift(); }); }
}
function trade(i){
  if(state!=='play') return false;
  const s=STOCKS[i];
  if(units[i]){
    const got_=stake(i), gain=cents(got_-LOT); units[i]=0; money+=got_; given+=gain;
    if(gain>0){ done('shares'); obey('shares'); }
    say(gain>0?`Sold ${s.n}. ${usd(gain)} profit.`:gain<0?`Sold ${s.n}. ${usd(-gain)} lost.`:`Sold ${s.n} for what it cost.`,gain>0?'You knew before the market did. That was your decision.':'The market did not know what you were going to do either.',5);
  } else {
    if(money<LOT){ noCash(`A stake in ${s.n}`,LOT); return false; }
    money-=LOT; units[i]=LOT/price[i];
    say(`Bought ${s.n} for ${usd(LOT)}.`,s.mk,5);
  }
  sfx.ok(); return true;
}
// said once, at a quiet moment after the first building has come down
function marketTick(){ if(marketTold||state!=='play'||T<capT||saids.length||brokeT||units.some(Boolean)) return; const i=price.indexOf(Math.max(...price)); if(price[i]<104) return; marketTold=true; say(`${STOCKS[i].n} is up. You knew before the market did.`,'Click a price to buy for $1M. Click it again to sell.',7); }
function uiMarket(){
  const box=$('mkt');
  if(!box.children.length) STOCKS.forEach((s,i)=>{ const b=document.createElement('button'); b.innerHTML=`<b>${s.n}</b><svg viewBox="0 0 44 14" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span></span><em></em>`; b.onclick=()=>trade(i); box.append(b); });
  const M=hoverC&&hoverC.z<=lvl()?movesOf(hoverC):null;
  STOCKS.forEach((s,i)=>{
    const b=box.children[i], t=trail[i], p=price[i], gain=cents(stake(i)-LOT), m=M?M[i]:0;
    const note=m?(m>0?'+':'−')+Math.abs(m)+'%':units[i]?(gain<0?'−':'+')+usd(Math.abs(gain)):'';
    const key=p.toFixed(1)+note+t.length+t[0];
    if(b._key===key) return; b._key=key;
    b.className=(p<t[0]-.2?'down':p>t[0]+.2?'up':'')+(units[i]?' own':'');
    const lo=Math.min(...t,p)-3, hi=Math.max(...t,p)+3, L=[...t,p];
    b.querySelector('polyline').setAttribute('points',L.map((v,k)=>`${(k/Math.max(1,L.length-1)*44).toFixed(1)},${(13-(v-lo)/(hi-lo)*12).toFixed(1)}`).join(' '));
    b.querySelector('span').textContent=p.toFixed(1);
    const e=b.querySelector('em'); e.textContent=note; e.className=(m||gain)<0?'down':'up';
    b.title=`${s.n}. ${s.mk} The price is invented. ${units[i]?`Click to sell for ${usd(stake(i))}.`:`Click to buy for ${usd(LOT)}.`}`;
  });
}
