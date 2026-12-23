// Run: node tests/player-realism.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const result=vm.runInContext(`(function(){
function check(v,m){if(!v)throw Error(m)}
settings.sound=false;settings.presentation=false;settings.minutes=10;settings.gameplay=1;mode='friendly';startMatch();seed=7521;
let rec=kickoff.receiver;queued.push('j');physics(1/60);let received=false;for(let i=0;i<90;i++){physics(1/60);if(ball.owner===rec){received=true;break}}check(received,'kickoff');
for(let i=0;i<3600;i++){physics(1/60);check(Number.isFinite(ball.x)&&Number.isFinite(ball.y)&&ball.y>=.22-1e-7,'ball finite')}
startMatch();kickoff=null;let p=players[9];selected=p.id;ball.owner=p.id;for(let [dir,kind] of [[[0,0],'stepover'],[[1,0],'burst'],[[-1,0],'cutback'],[[0,1],'elastic']]){p.cd=0;p.stamina=100;p.fx=1;p.fz=0;stick={x:dir[0],z:dir[1]};check(shortDribble(p)&&p.pose.type===kind,'dribble '+kind)}
let a={...p,rating:{uid:'a',speed:90,pass:90,def:90,shot:90},traits:null,x:0,z:0,vx:0,vz:0,pose:null},b={...a,id:22,rating:{uid:'b',speed:50,pass:50,def:50,shot:50},traits:null};move(a,1,0,7,1/60);move(b,1,0,7,1/60);check(a.vx>b.vx,'accel');check(new Set(Array.from({length:100},(_,i)=>athleteTraits({uid:'p'+i}).foot)).size===2,'feet');a.x=b.x=0;a.z=b.z=0;a.id=8;b.id=18;a.vx=b.vx=0;ball.owner=-1;solveBodyContact(a,b);check(Math.abs(a.x)<Math.abs(b.x)&&dist(a,b)>.71,'strength');check(keeperReach({rating:{keep:95},diveUntil:simTime+1}).radius>keeperReach({rating:{keep:45},diveUntil:simTime+1}).radius,'keeper');
p.x=p.z=0;p.fx=1;p.fz=0;p.cd=0;p.pose=null;p.vx=p.vz=0;tackle(p,true);check(p.x===0&&p.vx>0,'no teleport');move(p,0,0,0,1/60);check(p.x>0&&p.x<.12,'slide');
p.pose=null;p.x=20;p.z=0;p.fx=1;p.fz=0;ball={x:20.6,z:0,y:.22,owner:p.id,last:0,lock:0};stick={x:0,z:0};shoot(p,.3,'k');check(ball.vy<.7,'low shot');ball.owner=p.id;shoot(p,.75,'f');check(ball.vy>5,'chip');ball.owner=p.id;shoot(p,.65,'r');check(Math.abs(ball.curve)>2,'curve');
mode='local';startMatch();resetPositions(1);check(second.id===kickoff.id,'P2 kickoff');secondAction('j',true);check(!kickoff&&stats.passes[1]===1,'P2 release');localPads.coop=true;startMatch();check(second.id===kickoff.receiver&&selected!==second.id,'coop');action('j');check(!kickoff&&ball.receiver===second.id,'coop pass');return true
})()`,context);assert.equal(result,true);console.log('PASS: athlete traits, dribbles, slides, shots, keeper, kickoff and coop.');
