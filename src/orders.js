// ---------- one order in every area. It can be ignored. It is about how, never about how many people ----------
// g: the crates it pays. n: how often it has to happen.
const ORDERS=[
  {id:'one',t:'Drop one building on another',g:{missile:3}},
  {id:'warned',t:'Warn a building, then bring it down',g:{bomb:2}},
  {id:'wheel',t:'Roll the Ferris wheel into a house',g:{wp:1,missile:2}},
  {id:'chain',t:'One missile, three buildings',g:{bunker:1,bomb:2}},
  {id:'fire',t:'Set two houses on fire with one strike',g:{thermo:1}},
  {id:'shares',t:'Sell shares at a profit',g:{demo:2}},
  {id:'night',t:'Bring down three rows at night',g:{thermo:1,missile:3},n:3},
];
let orderN=0, orderUp=false;
function orderReset(){ orderN=0; orderUp=false; }
function obey(id){
  const o=ORDERS[zi]; if(orderUp||state!=='play'||o.id!==id||++orderN<(o.n||1)) return;
  orderUp=true; const got_=crateText(o.g); deliver(o.g);
  if(!sim) later(2.2,()=>{ if(state==='play'){ say(`Order carried out. ${got_}.`,'Nobody signed the order. The delivery note was signed.',5); sfx.ok(); } });
}
function uiOrder(){ const e=$('order'), o=ORDERS[zi], k=zi+'|'+orderUp+'|'+orderN+'|'+(state==='play'); if(e._k===k) return; e._k=k; e.className=orderUp?'up':''; e.innerHTML=`<b>Order</b> ${o.t}${o.n&&!orderUp&&orderN?` (${orderN} of ${o.n})`:''}<i>${orderUp?'Done':crateText(o.g)}</i>`; }
