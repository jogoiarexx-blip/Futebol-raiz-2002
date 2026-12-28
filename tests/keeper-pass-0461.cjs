// Run: node tests/experience.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const run=code=>vm.runInContext(code,context);
run(`
settings.sound=false;settings.presentation=false;mode='friendly';startMatch();kickoff=null;phase='play';seed=12;
function check46(ok,msg){if(!ok)throw Error(msg)}
const center46=players[0];
keeperDive(center46,center46.z,2.12);simTime+=.26;
check46(keeperMotion(center46).hip>1.2&&keeperMotion(center46).tilt===0,'vertical jump');
for(const team of [0,1])for(const dir of [-1,1]){
 const k=players[11*team],s=side(team);
 Object.assign(k,{x:-50*s,z:0,cd:0,vx:0,vz:0,diveUntil:0});
 keeperDive(k,dir*2,2.1);simTime+=k.pose.duration*.5;
 const motion=keeperMotion(k);
 check46(motion.hip>.89&&motion.tilt*dir>0,'high lateral dive');
 ball={x:k.x+.6*s,y:1.9,z:dir*1.35,vx:-12*s,vz:0,vy:0,owner:-1,lock:0,last:1-team};
 seed=1;trapBall(k);check46(ball.owner===k.id,'secure save');
 for(const t of [0,.10,.24,.30]){
  simTime=k.pose.start+t;
  Object.assign(ball,keeperGrip(k,k.x+s*.62,0));
  const m=keeperMotion(k),a=keeperHand(k,m,-1),b=keeperHand(k,m,1);
  check46(m.held&&a[0]===ball.x&&a[1]===ball.y&&Math.abs((a[2]+b[2])/2-ball.z)<1e-6,'glove alignment');
 }
 check46(Math.abs(ball.y-1.12)<.01,'chest');
 simTime=k.pose.start+.51;check46(!keeperMotion(k)&&keeperGrip(k,k.x+s*.62,0).y<.23,'release');
}
for(const weather of [0,1,2])for(const sign of [-1,1]){
 settings.weather=weather;settings.gameplay=1;
 const p=players[9],q=players[8];selected=p.id;
 Object.assign(p,{x:0,z:0,fx:1,fz:0,cd:0});Object.assign(q,{x:12,z:0,vx:0,vz:sign*5});
 ball={owner:p.id,x:0,z:0,y:.22,last:0};pass(p,false,false,q.id);
 let miss=Infinity;
 for(let i=1;i<=90;i++){stepFreeBall(ball,1/60);miss=Math.min(miss,Math.hypot(ball.x-12,ball.z-q.vz*i/60))}
 check46(miss<.35,'moving target '+weather+' miss '+miss);
}
const p46=players[9],a46=players[7],b46=players[8];
for(const q of players)Object.assign(q,{x:-20,z:-25,vx:0,vz:0,cd:0});
Object.assign(p46,{x:0,z:0,fx:1,fz:0});Object.assign(a46,{x:14,z:0});Object.assign(b46,{x:14,z:3});
Object.assign(players[13],{x:9,z:0});selected=p46.id;stick={x:1,z:0};
ball={x:0,z:0,y:.22,owner:p46.id};pass(p46);check46(ball.receiver===b46.id,'prefer open lane');
ball={x:0,z:0,y:.22,owner:p46.id};selected=p46.id;pass(p46,false,false,a46.id);
check46(ball.receiver===a46.id,'forced pass');
for(let i=0;i<60&&ball.owner===-1;i++){const old={...ball};stepFreeBall(ball,1/60);acquireBall(old)}
check46(ball.owner===13||ball.last===1,'opponent still intercepts');
`);
console.log('PASS: left/right dives, catch, release, six running passes, lane selection and interception.');
