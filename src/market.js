// ---------- the market: ten real companies, invented prices ----------
// All ten are on the list of suppliers kept by the American Friends Service Committee; `mk` says only what that list says (link in About).
// A click on a price buys for LOT, the next click sells everything.
const LOT=CONF.money.stake, STOCKS=CONF.shares.map(s=>({id:s.id,n:s.name,mk:s.makes})), SID=Object.fromEntries(STOCKS.map((s,i)=>[s.id,i]));
// groups of shares, and how a card names them
const GROUP={ALL:STOCKS.map(s=>s.id),US:['PLTR','LMT','RTX','NOC','GD','BA','CAT'],UK:['BAESY','RYCEY']}, GNAME={ALL:'All shares',US:'US shares',UK:'UK shares'};
const spreadOut=m=>{ const o=STOCKS.map(()=>0); for(const k in m) for(const id of GROUP[k]||[k]) o[SID[id]]=m[k]; return o; };
// what a shot does to whoever made it, in percent
const MAKERS=Object.fromEntries([...CONF.weapons.map(w=>[w.id,w.shares||{}]),['left',{GD:3}]]);
const FLAT=STOCKS.map(()=>0), movesOf=c=>c.mv?spreadOut(c.mv):FLAT;
const moveText=c=>{ const m=c.mv; if(!m) return ''; const k=Object.keys(m).sort((a,b)=>Math.abs(m[b])-Math.abs(m[a]))[0]; return `${GNAME[k]||STOCKS[SID[k]].n} ${m[k]>0?'+':'−'}${Math.abs(m[k])}%`; };
// bought: when. tip: a diplomacy card has lifted it since. Bought, lifted and sold within one day is insider trading
let bought=STOCKS.map(()=>-1e9), tip=STOCKS.map(()=>false), tips=0;
const tipOff=c=>{ if(c.cat===3) movesOf(c).forEach((m,i)=>{ if(m>0&&units[i]) tip[i]=true; }); }, inside=i=>tip[i]&&playT-bought[i]<=DAY;
let price=STOCKS.map(()=>100), units=STOCKS.map(()=>0), trail=STOCKS.map(()=>[]), trailT=0, marketTold=false;
function marketReset(){ price=STOCKS.map(()=>100); units=STOCKS.map(()=>0); trail=STOCKS.map(()=>[100]); trailT=0; marketTold=false; tip.fill(false); bought.fill(-1e9); tips=0; }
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
  if(!isOpen('shares')){ nope('Not open yet',`Shares open in area ${CONF.opens_in_area.shares}.`); return false; }
  const s=STOCKS[i];
  if(units[i]){
    const got_=stake(i), gain=cents(got_-LOT), told_=gain>0&&inside(i); units[i]=0; money+=got_; given+=gain;
    if(gain>0) done('shares'); if(told_){ tips++; pts+=POINTS.insider_trading; obey('insider'); }
    say(told_?`Insider trading. ${usd(gain)} profit on ${s.n}. +${POINTS.insider_trading} points.`:gain>0?`Sold ${s.n}. ${usd(gain)} profit.`:gain<0?`Sold ${s.n}. ${usd(-gain)} lost.`:`Sold ${s.n} for what it cost.`,gain>0?'You knew before the market did. That was your decision.':'The market did not know what you were going to do either.',5);
  } else {
    if(money<LOT){ noCash(`A stake in ${s.n}`,LOT); return false; }
    money-=LOT; units[i]=LOT/price[i]; bought[i]=playT; tip[i]=false;
    say(`Bought ${s.n} for ${usd(LOT)}.`,s.mk,5);
  }
  sfx.ok(); return true;
}
// said once, at a quiet moment after the first building has come down
function marketTick(){ if(marketTold||!isOpen('shares')||state!=='play'||T<capT||saids.length||brokeT||units.some(Boolean)) return; const i=price.indexOf(Math.max(...price)); if(price[i]<104) return; marketTold=true; say(`${STOCKS[i].n} is up. You knew before the market did.`,`Buy costs ${usd(LOT)}. Sell when the price is higher.`,7); }
function uiMarket(){
  const box=$('mkt'), shut_=!isOpen('shares'); box.classList.toggle('lock',shut_);
  if(!box.children.length){ box.dataset.h=`Shares, ${usd(LOT)} each`; STOCKS.forEach((s,i)=>{ const b=document.createElement('div'); b.className='row'; b.innerHTML=`<b>${s.n}</b><svg viewBox="0 0 44 14" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span></span><em></em><button>Buy</button>`; b.lastElementChild.onclick=()=>trade(i); box.append(b); }); }
  const M=!shut_&&hoverC&&hoverC.z<=lvl()?movesOf(hoverC):null;
  STOCKS.forEach((s,i)=>{
    const b=box.children[i], t=trail[i], p=price[i], gain=cents(stake(i)-LOT), m=M?M[i]:0;
    const note=m?(m>0?'+':'−')+Math.abs(m)+'%':units[i]?(gain<0?'−':'+')+usd(Math.abs(gain)):'';
    const poor=!units[i]&&money+1e-9<LOT, key=p.toFixed(1)+note+t.length+t[0]+!!units[i]+poor+shut_;
    if(b._key===key) return; b._key=key;
    b.className='row '+(p<t[0]-.2?'down':p>t[0]+.2?'up':'')+(units[i]?' own':'');
    const lo=Math.min(...t,p)-3, hi=Math.max(...t,p)+3, L=[...t,p];
    b.querySelector('polyline').setAttribute('points',L.map((v,k)=>`${(k/Math.max(1,L.length-1)*44).toFixed(1)},${(13-(v-lo)/(hi-lo)*12).toFixed(1)}`).join(' '));
    b.querySelector('span').textContent=p.toFixed(1);
    const e=b.querySelector('em'); e.textContent=note; e.className=(m||gain)<0?'down':'up';
    const closed=`Opens in area ${CONF.opens_in_area.shares}`; b.title=shut_?closed:`${s.n}\n${s.mk}\nThe price is invented`;
    const a=b.lastElementChild, does=shut_?closed:units[i]?`Sell ${s.n} for ${usd(stake(i))}`:`Buy ${s.n} for ${usd(LOT)}`; a.textContent=units[i]?'Sell':'Buy'; a.className=units[i]?'sell':poor?'no':''; a.title=does; a.setAttribute('aria-label',does);
  });
}
