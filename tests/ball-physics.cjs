// Run: node tests/ball-physics.cjs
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
let ds=[];for(let w=0;w<3;w++){settings.weather=w;let b={x:0,z:0,y:.22,vx:15,vz:0,vy:0,curve:0};for(let i=0;i<120;i++)stepFreeBall(b,1/60);ds.push(b.x);ball={x:1,z:2,y:1.1,vx:18,vz:4,vy:3,curve:5};let pred=predictBall(1.2),q={...ball};for(let i=0;i<72;i++)stepFreeBall(q,1/60);check(Math.hypot(q.x-pred.x,q.z-pred.z,q.y-pred.y)<.001,'prediction')}
check(ds[1]>ds[0]&&ds[0]>ds[2],'weather');
for(let d of [12,24,36]){let l=loftedDelivery(d),b={x:0,z:0,y:.22,vx:l.speed,vz:0,vy:l.lift,curve:0};stepFreeBall(b,l.time);check(Math.abs(b.x-d)<.001&&Math.abs(b.y-1.35)<.001,'cross target')}
startMatch();kickoff=null;setupRestart(0,'LATERAL',0,33.6);performRestart();let t=elapsed;for(let i=0;i<90;i++)physics(1/60);check(deadBall&&elapsed===t&&ball.z===33.6,'throw wait');action('j');check(!deadBall&&ball.y===1.87&&ball.vz<0&&ball.directThrow===0,'throw');
for(let t of [0,1]){startMatch();kickoff=null;for(let p of players){p.x=-20;p.z=20;p.cd=1}ball={x:52.6,z:0,y:.22,vx:40,vz:0,vy:0,owner:-1,last:t,lock:0,directThrow:t};physics(1/60);check(score.join()==='0,0'&&restart.label===(t===0?'TIRO DE META':'ESCANTEIO'),'direct throw')}
startMatch();kickoff=null;setupRestart(1,'TIRO DE META',46,0);performRestart();check(byId(ball.owner).role==='GOL'&&deadBall,'goal kick keeper');for(let i=0;i<145;i++)physics(1/60);check(!deadBall,'CPU restart');
startMatch();kickoff=null;let k=players[0];k.x=-50;k.z=0;let parry=false;for(let i=0;i<100;i++){ball={x:-49.8,z:.8,y:1.8,vx:-38,vz:4,vy:0,owner:-1,last:1,lock:0,curve:7};trapBall(k);if(ball.owner===-1){parry=true;check(ball.vx>0&&ball.curve===0&&Math.abs(ball.vz)>=4&&Math.abs(ball.vz)<=10&&ball.kicker===k.id&&ball.lock>0,'parry');break}}check(parry,'parry observed');
return true
})()`,context);assert.equal(result,true);console.log('PASS: ball physics, kickoff, weather, crosses, throw-ins, goal kicks and parries.');
