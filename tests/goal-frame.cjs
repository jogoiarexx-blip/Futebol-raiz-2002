// Run: node tests/goal-frame.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});

const result=vm.runInContext(`(function(){
function check(v,m){if(!v)throw Error(m)}
settings.sound=false;settings.presentation=false;settings.minutes=10;settings.gameplay=1;mode='friendly';
function attempt(x,z,y,vx,vz,vy){startMatch();kickoff=null;for(let p of players){p.x=0;p.z=20;p.cd=1}ball={x,z,y,vx,vz,vy,owner:-1,last:0,lock:0,curve:0};physics(1/60)}
attempt(51.95,3.66,.22,36,0,0);
check(phase==='play'&&ball.vx<0&&ball.x<52.5&&score[0]===0,'post contact before goal line');
attempt(51.95,0,2.44,36,0,0);
check(phase==='play'&&ball.vx<0&&score[0]===0,'crossbar sweep');
attempt(-51.95,-3.66,.22,-36,0,0);
check(phase==='play'&&ball.vx>0&&score[1]===0,'opposite goal post');
attempt(52.3,0,.22,36,0,0);check(score[0]===1&&restart.label==='GOL!','clear goal remains valid');
attempt(52.3,5,.22,36,0,0);check(score[0]===0&&restart.label==='TIRO DE META','wide shot remains goal kick');
startMatch();kickoff=null;ball.owner=players[9].id;check(grantAdvantage(0,10,2),'advantage granted');setupRestart(1,'LATERAL',20,33.6);check(restart.t===0&&restart.label==='FALTA'&&restart.x===10&&restart.z===2,'recall when ball exits against fouled team');
startMatch();kickoff=null;ball.owner=players[9].id;check(grantAdvantage(0,10,2),'advantage granted');setupRestart(0,'ESCANTEIO',52,33);check(restart.label==='ESCANTEIO','beneficial restart retained');
startMatch();let a=players[3],b=players[4];Object.assign(a,{x:51.65,z:0,vx:4,vz:0});Object.assign(b,{x:51.9,z:0,vx:0,vz:0});solveBodyContact(a,b);check(dist(a,b)>=.719&&b.x<=51.9,'contact separates at field boundary');
return true
})()`,context);assert.equal(result,true);console.log('PASS: swept goal frame, clear goals, wide shots and advantage on exits.');
