// ---------- support at home: the second slider. It pulls against the first one ----------
// It drifts towards a level set by the outrage overseas: too calm out there looks too soft in here.
// Drift alone never reaches zero, so thinking is free. Only a soft decision can finish it.
const HOME0=60, SOFT=26; let home=HOME0, homeLost=0, softTold=false, homeFell=false;
const homeTo=()=>18+72*Math.min(1,outrage/mode.lim), homeAdd=(n,scaled=false)=>{ home=clamp(home+n*(scaled?1:pollMul()),0,100); if(home<=0) homeFell=true; };
const HM={'Send regrets':-3,'Cite the polio vaccinations':-2,'Blame Hamas.':1,'They are the terrorists.':2,'It was a tragic mishap.':-3,'We will look into it.':-2,'The court is waging war on us.':3,'They voted for this.':2,'War is hell.':1,
  'Airdrop aid':-6,'Hire influencers to debate':-2,'Investigate ourselves':-4,'Invite journalists on a press tour':-2,'Dancing soldiers':4,'Show the beach resort':3,'Deplatform critics':2,'Ban foreign reporters':3,'Hold a document up':0,'Post as Eric':-2,'Make Eric an influencer':-2,'Release the Eric documentary':-5,'Syndicate the bulldozer story':5,
  'Emergency funds':-2,'Weapons as a gift':2,'Pre-sell the beach':3,'War bonds':2,'Order a veto':0,'Accept the ceasefire':-15,'Speak in Washington':4,'Send in the arms lobbyists':2,'Phone London':-1,'Phone Washington':1,'Phone Brussels':-1,'Board of Peace':-4,'Nominate a friend':2,'Shred the charter':8,'Sanction the judges':5,'Call it antisemitism':2,'Use Holocaust guilt':2,'Summon the ambassador':4,'Map without Gaza':7,'Call Francesca a witch':5,'Attack another country':12,'Defund the refugee agency':6,
  'Pay an anti-Hamas militia':-2,'Let four trucks in':-8,'Drop flyers':-2,'Numbered map with a QR code':-2,'Humanitarian zone':-4,'Airlift the donkeys':-1,'Count the calories':2,'Ban dangerous goods':4,'Loudspeakers at the fence':3,'Turn off the internet':1,'Send in the bulldozers':4,'Return the bodies':-4};
// any other story or diplomacy card costs a little support for the calm it buys
const homeOf=c=>pollMul()*(HM[c.n]??(c.cat===1||c.cat===3?-Math.round(Math.min(worth(c),outrage)*.4):0));
function updateHome(dt){ home+=clamp((homeTo()-home)*.02,-.5,.4)*dt; if(home<SOFT&&!softTold){ softTold=true; say('At home they say you are too soft.','Many thousands of Israelis have marched for a ceasefire. This poll did not ask them.',7); } if(home>SOFT+12) softTold=false; if(home>0&&!homeFell) return true; homeFell=false; return mandate(); }
function mandate(){ vetoes--; homeLost++; if(vetoes>0){ home=100; softTold=false; if(!sim){ stopCard('soft'); return true; } say('You are seen as too soft. You have lost your mandate.','The new coalition is the old coalition, with one more general in it.',8); return true; } vetoes=0; state='halt'; doneT=T; endCard('soft'); return false; }

// ---------- points: the machine hands them out. They cannot be used for anything ----------
let pts=0, quota={n:0,of:2,up:0}; const TAPS=['','','Double','Triple','Quadruple','Quintuple'], NOUSE='Points cannot be used for anything.';
const addPts=(n,x,z)=>{ pts+=n; if(!sim) floatT(`+${n} points`,x,9,z); };

// ---------- a wedding: one in most areas. It stays until it is bombed or frightened away ----------
let wed=null, wedT=0; const mkWed=()=>body(B=>{ B.box(2,0,.06,0,9,.08,6.4,[.62,.14,.13]); for(const sx of [-1,1]) for(const sz of [-1,1]) B.cyl(2,sx*5,0,sz*3.4,.08,.07,4.6,[.45,.36,.26],5); for(const sz of [-1,1]) for(let i=0;i<13;i++){ const u=i/12, y=4.5-1.1*4*u*(1-u)*.7; B.ball(2,-5+10*u,y,sz*3.4,.17,[[3,2.3,.8],[2.8,.7,.5],[.8,2.2,2.6]][i%3]); } for(const sx of [-1,1]) for(let i=1;i<8;i++){ const u=i/8; B.ball(2,sx*5,4.5-.7*4*u*(1-u),-3.4+6.8*u,.17,[3,2.3,.8]); } B.box(2,0,.6,-2.5,3.4,1,.9,[.9,.87,.8]); for(let i=0;i<6;i++) B.ball(2,-1.4+i*.56,1.25,-2.5,.22,[[.95,.6,.7],[.95,.95,.9]][i%2]); });
function wedReset(){ if(wed&&wed.m) wed.m.visible=false; wed=null; wedT=zi>0&&!zone.aid&&!zone.site?T+16:Infinity; }
// where you can see it from the usual side of the map: the football pitch, the main street or the front edge
function wedSpot(){ const L=[], d=V(Math.sin(.5)*Math.cos(.68),Math.sin(.68),Math.cos(.5)*Math.cos(.68)), r=new T3.Ray(), up=builds.filter(b=>b.state==='up'); if(YARD&&!YARD.full) L.push([YARD.x,YARD.z]); for(const z of zone.camp?[0,HZ-4]:[MAIN,HZ-4]) for(const u of [.1,-.1,.3,-.3,.5,-.5]) L.push([u*HX,z]); let best=L[0], q=-1; for(const [x,z] of L){ if(up.some(b=>Math.abs(x-b.x)<b.w/2+4.5&&Math.abs(z-b.z)<b.d/2+2.4)) continue; let n=0; for(const [a,b] of [[0,0],[-4,0],[4,0],[0,-3],[0,3]]){ r.set(V(x+a,1.5,z+b),d); if(!up.some(b=>r.intersectBox(b.box,_v))) n++; } if(n>q){ q=n; best=[x,z]; } } return best; }
function wedStart(){ const [x,z]=wedSpot(), sd=x<0?-1:1, pr=(L,act)=>({name:pick(L),age:21+(rnd()*9|0),ageStr:'',child:false,act,alive:true}), bride=pr(WOMEN,'the bride'), groom=pr(MEN,'the groom'); for(const p of [bride,groom]) p.ageStr=String(p.age); wedT=Infinity; wed={x,z,bride,groom,m:sim?null:take('wed',mkWed),t:T}; if(wed.m) wed.m.position.set(x,0,z);
  const put=(p,px,pz,c)=>{ if(!p.child||p.age>3) p.act=p.act.startsWith('the ')?p.act:'dancing at a wedding'; outer(p,{kind:'wed',path:[[px,pz],[sd*(HX+13),z+rr(-2,2)]],wait:1e9,c}); }; put(bride,x-.6,z,[1.9,1.9,1.85]); put(groom,x+.6,z,[.05,.05,.07]); for(let i=0;i<20;i++){ const a=i/20*6.283, r=i%2?2.6:3.7; put(person(rnd),x+Math.cos(a)*r*1.25,z+Math.sin(a)*r*.8,pick(CLOTH)); }
  if(!sim) say('A large gathering has been detected.',`${bride.name} and ${groom.name} are getting married.`,7); }
const guests=()=>crowd.reduce((n,c)=>n+(c.kind==='wed'&&c.wait>T),0);
function updateWed(){ if(!wed){ if(T>wedT) wedStart(); return; } if(!wed.over&&T-wed.t>1&&!guests()){ wed.over=1; if(!wed.hit) say('The large gathering has left.','The wedding is over. The food is still on the table.',5); } }
function wedHit(n){ if(!wed||wed.hit) return; wed.hit=1; startCoverage('Wedding'); if(wed.m) wed.m.visible=false; addPts(500,wed.x,wed.z); say('Wedding bonus: +500 points.',`${n} people were dancing for ${wed.bride.name} and ${wed.groom.name}. ${NOUSE}`,8); }

// ---------- which part of the building: base, middle or top. Only tall buildings have parts ----------
const TALL=6, tall=b=>!!b&&!b.tent&&b.fl>=TALL;
const PART=['Base','Middle','Top'], LAUNCH=2, PSAY=['hits harder, and it falls sideways','debris flies wide, and can start a fire next door','it falls straight down, next door is safe'];
const partOf=(b,y)=>!tall(b)||!['missile','bomb'].includes(WEAP[wi].id)?-1:y<b.h/3?0:y<b.h*2/3?1:2;
const partDmg=k=>k===0?1:0; // the outrage is the same wherever it hits
const faceOf=(b,x,z)=>{ const dx=(x-b.x)/b.w,dz=(z-b.z)/b.d; return Math.abs(dx)>Math.abs(dz)?{nx:Math.sign(dx)||1,nz:0}:{nx:0,nz:Math.sign(dz)||1}; };

// ---------- a missile in the base throws a tall building over, away from the missile. The player chooses where the missile comes from ----------
const awayFrom=(b,x,z)=>{ const k=faceOf(b,x,z); return {nx:-k.nx,nz:-k.nz}; };
const WAYS=[{nx:0,nz:-1,n:'back'},{nx:1,nz:0,n:'right'},{nx:0,nz:1,n:'front'},{nx:-1,nz:0,n:'left'}];
const canPush=(w,b,y)=>w.id==='missile'&&tall(b)&&b.state==='up'&&y<b.h/3;
// everything it takes with it: a tall neighbour that is brought down falls on in the same direction
function fallsOn(b,k){ const L=[]; let o=b; while(L.length<4&&(o=landsOn(o,k))){ L.push(o); if(o.hp>3||!tall(o)) break; } return L; }
// the missile hits the side it comes from
const pushPoint=(b,k,pt)=>k.nx?V(b.x-k.nx*b.w/2,pt.y,clamp(pt.z,b.z-b.d/2,b.z+b.d/2)):V(clamp(pt.x,b.x-b.w/2,b.x+b.w/2),pt.y,b.z-k.nz*b.d/2);
