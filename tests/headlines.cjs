// node tests/headlines.cjs — exercise the production queue and play entry points with a deterministic clock.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=p=>fs.readFileSync(p,'utf8');
const data=JSON.parse(read('headlines.json')), CONF=JSON.parse(read('rules.json')), cards=JSON.parse(read('excuses.json'));
const elements={},document={hidden:false,createElement:()=>({})},window={addEventListener(){}},innerHeight=600;
const $=id=>elements[id]??={lastElementChild:{},style:{setProperty(){}},showModal(){assert(!this.open);this.open=true},close(){this.open=false},
 getBoundingClientRect(){return {top:45,bottom:100}},replaceChildren(...x){this.children=x},decode(){return Promise.resolve()}};
let jobs=[],now=0,sim=false,state='play',count=0,ready=true;
function requestAnimationFrame(f){jobs.push(f)}
function tick(ms){for(let i=0;i<ms;i+=25){now+=25;const batch=jobs;jobs=[];for(const fn of batch)fn(now)}}
const CATS=['excuses','the_story','money','diplomacy'].map(k=>({L:cards[k].map(c=>({...c,n:c.name}))}));
const cardAt=id=>CATS.flatMap(c=>c.L).find(c=>c.id===id),can=()=>ready,cardNo=()=>{},applyCard=()=>++count,applyAutomatic=()=>++count;
const game=read('src/g3.js'),between=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b));
const {pressDesk,play,byItself}=eval('(()=>{'+read('src/headlines.js').replace('/*HEADLINES*/',JSON.stringify(data))+
 between('function play(ci,i)','function applyCard(')+between('function byItself(id,bonus)','function applyAutomatic(')+'return {pressDesk,play,byItself}})()');
const send=$('pressSend'),cancel=$('pressCancel'),wait=CONF.headlines.seconds*1000;
ready=false;play(0,0);assert(!pressDesk.busy);ready=true;
for(const ci of [0,3])CATS[ci].L.forEach((card,i)=>{
 const n=count,activate=()=>card.automatic?byItself(card.id):play(ci,i);
 activate();assert(pressDesk.busy);assert.equal($('pressTitle').textContent,data[card.id].sources[0].headline);
 play(0,0);send.onclick();assert.equal(count,n);
 document.hidden=true;tick(wait+50);document.hidden=false;assert(send.disabled);
 cancel.onclick();assert(!pressDesk.busy);assert.equal(count,n);
 activate();tick(wait-25);assert(send.disabled);tick(100);assert(!send.disabled);
 send.onclick();send.onclick();assert.equal(count,n+1);assert(!pressDesk.busy);
});
assert.equal(count,Object.keys(data).length);
for(const ci of [0,3])CATS[ci].L.forEach((card,i)=>{
 const n=count;
 if(card.automatic) byItself(card.id); else play(ci,i);
 assert(!pressDesk.busy);assert.equal(count,n+1);
});
assert.equal(count,2*Object.keys(data).length);
pressDesk.reset();play(0,0);assert(pressDesk.busy);cancel.onclick();
byItself('it-was-the-building');byItself('it-was-the-building');tick(wait+100);send.onclick();
assert(!pressDesk.busy);assert.equal(count,2*Object.keys(data).length+2);
byItself('it-was-the-tunnels');byItself('it-was-the-engineering');cancel.onclick();assert(pressDesk.busy);pressDesk.reset();tick(wait+50);assert(!pressDesk.busy);
play(1,0);play(2,0);assert.equal(count,2*Object.keys(data).length+4);
console.log('All headline gates passed, including skipped, repeated, hidden, automatic and unrelated cards.');
