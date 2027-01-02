// ---------- the cards. Their texts and numbers are in excuses.json, edited by hand. Here is only what a text cannot do ----------
const TEXTS=/*TEXTS*/;
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// need: can it be played now (true or false; a string is its own reason). d: the small line on the card. m: money it brings.
// after: what else happens. says, truth: which text of a list, out of n. fx, e, own, eff, recycled: see play() in g3.js.
const scrapNeed=n=>n?'':scrapNo();
let bagN=0; // how often the bodies were returned
const RULE={
  'they-are-the-terrorists':{truth:()=>youngest()?1:0},
  'we-are-the-most-moral-army-in-the-world':{truth:()=>dtaps?1:0},
  'send-regrets':{says:()=>regrets.hit-1},
  'no-innocents-in-gaza':{recycled:true},
  'everyone-is-a-military-target':{recycled:true},
  'children-grow-up-to-be-arabs':{recycled:true},
  'it-is-a-libellous-blood-libel':{says:()=>libN++},
  'nobody-can-judge-us-after-1945':{eff:'backfires'},
  'airdrop-aid':{d:()=>zone?.coast?'Two pallets drift out to sea':'Eight pallets over land',fx:'air'},
  'pre-bunk-a-false-flag':{after:()=>{ preT=T; }},
  'stage-a-false-flag':{need:()=>T-preT<60,after:()=>{ preT=-99; }},
  'make-eric-an-influencer':{e:1,need:()=>eric.flown,d:()=>ericF?`${fol()} followers`:'More followers, stronger BeeBee',says:()=>ericU,after:()=>{ ericU=ericF?ericU+1:0; ericF=ericF?ericF*1.6:2.1+(eric.flown-1)*BEE.followers_per_friend; }},
  'post-as-eric':{e:1,need:()=>ericF,d:()=>`${fol()} followers`},
  'release-the-eric-documentary':{e:1,need:()=>ericF,after:()=>{ ericF*=2; ericDoc++; }},
  'beebee-tv':{e:1,fx:'tv',says:n=>(beeSaid-1)%n,truth:n=>(beeSaid-1)%n,after:()=>{ beeSaid++; }},
  'sell-scrap-metal':{own:1,m:()=>scrapM(),need:()=>scrapNeed(scrapM()>0),d:()=>`${Math.round(saleTons())} tonnes`,truth:n=>(nSold-1)%n,after:()=>{ sellSalvage(scrapM()); nSold++; scrapTruck(); obey('scrap'); }},
  'ship-the-scrap-to-italy':{own:1,m:()=>Math.round(saleTons()*PRICE*19)/10,need:()=>scrapNeed(saleTons()*PRICE>=.1),d:()=>`${Math.round(saleTons())} tonnes`,after:()=>{ sellSalvage(Math.round(saleTons()*PRICE*19)/10); }},
  'taxpayers':{m:c=>c.pays*mode.inc},
  'adopt-eric':{e:1,m:c=>c.pays,need:()=>eric.flown},
  'donation-from-the-arms-makers':{m:()=>micGive(),need:()=>mic>=.1,after:()=>{ mic=0; }},
  'weapons-trade-show':{m:()=>demoVal(),d:()=>{ const k=Object.keys(DEMO).length,n=demoN(); return n?`${n} live ${n===1?'demonstration':'demonstrations'}, ${k} ${k===1?'product':'products'}`:'Ruins first'; },after:()=>{ DEMO={}; }},
  'send-in-the-arms-lobbyists':{kf:()=>micTalk(),need:()=>mic>=.25,d:()=>`Uses the ${usd(mic)} they earned on your bombs`,after:()=>{ mic=0; }},
  'pay-an-anti-hamas-militia':{fx:'mil'},
  'let-four-trucks-in':{fx:'gate',need:()=>!feeds.length},
  'drop-flyers':{fx:'fly'},
  'numbered-map-with-a-qr-code':{fx:'qr'},
  'humanitarian-zone':{fx:'zone'},
  'airlift-the-donkeys':{e:1,fx:'eric',need:()=>eric.sent?'Already evacuated':true,says:()=>clamp(eric.flown-1,0,2)},
  'send-in-the-bulldozers':{fx:'doz'},
  'return-the-bodies':{says:n=>(bagN-1)%n,truth:n=>(bagN-1)%n,after:()=>{ bagN++; }},
};
// the words in { } inside the texts
let leaving='';
const FILL={dead:()=>ledger.length,people:()=>num(ledger.length,'person').replace('persons','people'),children:()=>ledger.filter(l=>l.child).length,youngest:()=>{ const y=youngest(); return y?who(y):''; },journalists:()=>nPress(),ambulances:()=>dtaps,
  followers:()=>fol(),tonnes:()=>lastTon,earned:()=>usd(micAll),leaving:()=>leaving,friend:()=>flownLast,post_truth:()=>POST[postN%POST.length][1],post:()=>POST[postN++%POST.length][0]};
const fill=s=>s.replace(/\{(\w+)\}/g,(all,k)=>FILL[k]?FILL[k]():all);
// plain texts stay strings. Lists and texts with { } are worked out at the moment they are said
function words(t,which){ if(Array.isArray(t)) return ()=>fill(t[clamp(which?which(t.length):0,0,t.length-1)]); return /\{\w+\}/.test(t)?()=>fill(t):t; }
function makeCard(q){
  const r=RULE[q.id]||{}, own=t=>typeof t==='string'?t.replace('{name}',q.name).replace('{truth}',q.truth):t, c={id:q.id,n:q.name,z:(q.area||1)-1,s:words(own(q.says??q.name),r.says),t:words(q.truth,r.truth),c:q.price||0,k:q.calms||0,cd:q.wait??40};
  if(q.automatic) c.auto=true; if(q.full_effect_again_after) c.again=q.full_effect_again_after; if(q.always) c.always=true; if(q.uses) c.uses=q.uses; if(q.angers) c.h=q.angers; if(q.support!==undefined) c.hm=q.support; if(q.propaganda!==undefined) c.bs=q.propaganda; if(q.repeat!==undefined) c.wear=q.repeat; if(q.extra_lives) c.v=q.extra_lives; if(q.half_outrage_seconds) c.damp=q.half_outrage_seconds; if(q.no_camera_seconds) c.dark=q.no_camera_seconds; if(q.vote_seconds) c.sec=q.vote_seconds; if(q.sends) c.g=q.sends; if(q.shares) c.mv=q.shares; if(q.why_not) c.w=q.why_not;
  if(r.m) c.m=()=>r.m(q); else if(q.pays) c.m=q.pays; if(r.d) c.d=r.d; else if(q.detail) c.d=()=>q.detail; for(const k of ['kf','after','fx','e','own','eff','recycled']) if(r[k]) c[k]=r[k];
  if(r.need) c.need=()=>{ const x=r.need(); return typeof x==='string'?x:x?'':q.needs||'Not possible yet'; };
  return c;
}
const POST=TEXTS.excuses.concat(TEXTS.the_story).find(q=>q.posts).posts.map(p=>[p.post,p.truth]);
// automatic: it plays by itself when its moment comes, so it is not in a drawer
const AUTO=[], drawerOf=k=>TEXTS[k].map(makeCard).filter(c=>!c.auto||!AUTO.push(c)).sort((a,b)=>a.z-b.z);
const CATS=[
  {key:'excuses',k:'A',n:'Excuses',note:'Up to 3 at once. Every one of them is propaganda.',L:drawerOf('excuses')},
  {key:'the_story',k:'S',n:'The story',note:'Most of it is free. All of it is propaganda.',L:drawerOf('the_story')},
  {key:'money',k:'D',n:'Money',note:'Nothing comes in by itself. Somebody always pays.',L:drawerOf('money')},
  {key:'diplomacy',k:'F',n:'Diplomacy',note:'Calms the world. Friends send weapons.',L:drawerOf('diplomacy')},
  {key:'on_the_ground',k:'G',n:'On the ground',note:'Changes what happens in Gaza.',L:drawerOf('on_the_ground')},
];
const cardAt=id=>{ for(const C of [...CATS,{L:AUTO}]) for(const c of C.L) if(c.id===id) return c; }, regrets=cardAt('send-regrets');
// "strong regrets", for the button on the right
const REGRETS=[].concat(TEXTS.excuses.find(q=>q.id==='send-regrets').says), regretSays=n=>REGRETS[clamp(n,0,REGRETS.length-1)];
