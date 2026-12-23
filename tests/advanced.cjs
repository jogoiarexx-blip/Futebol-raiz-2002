// Run: node tests/advanced.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const result=vm.runInContext(`(function(){
function check(x,m){if(!x)throw Error(m)}
settings.sound=false;settings.presentation=false;settings.minutes=10;mode='friendly';startMatch();kickoff=null;seed=7521;let p=byId(ball.owner);check(protectBall(p)&&shielded(p),'shield');let o=players[12];o.x=p.x;o.z=p.z;solveBodyContact(p,o);check(dist(p,o)>.8,'contact');simTime+=2;check(!shielded(p),'expiry');check(beginOneTwo(p),'one-two');let q=byId(oneTwo[0].receiver);q.x=p.x+5;q.z=p.z;ball.owner=q.id;ball.x=q.x;ball.z=q.z;check(beginOneTwo(q)&&ball.receiver===p.id,'return');cycleTactic(0);check(tacticalShape(0).shift<0,'tactic');
setupRestart(0,'FALTA',30,0);performRestart();let e=elapsed;physics(1/60);check(deadBall&&elapsed===e,'free kick hold');shoot(byId(ball.owner),.6,'r');check(!deadBall&&ball.owner===-1,'kick');setupRestart(1,'ESCANTEIO',51.9,33.2);performRestart();simTime+=4;check(!tickDeadBall()&&!deadBall,'cpu corner');
startMatch();kickoff=null;p=players[0];keeperDive(p,p.z+2);check(p.pose.type==='dive'&&keeperReach(p).radius>2,'keeper');let a=players[8],b=players[18];a.x=b.x=ball.x=0;a.z=b.z=ball.z=0;ball.owner=-1;ball.y=1.8;a.cd=b.cd=0;check(aerialRank(a)>0&&aerialRank(b)>0,'aerial');
mode='local';startMatch();kickoff=null;p=byId(second.id);ball.owner=p.id;secondAction('h');check(shielded(p),'second shield');secondAction('b');check(tactics[1]===1,'second tactic');return true
})()`,context);
assert.equal(result,true);console.log('PASS: shield, contact, one-two, tactics, set pieces, dive, aerial, local second.');
