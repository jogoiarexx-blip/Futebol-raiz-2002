// Run: node tests/directional-restarts.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const result=vm.runInContext(`(function(){
function check(v,m){if(!v)throw Error(m)}
settings.sound=false;settings.presentation=false;settings.minutes=10;settings.gameplay=1;mode='friendly';
function scenario(t=0){startMatch();kickoff=null;phase='play';let p=players[t*11+9];for(let q of players){q.x=-30;q.z=-25;q.vx=q.vz=0;q.cd=0}p.x=p.z=0;p.fx=1;p.fz=0;let targets=[players[t*11+5],players[t*11+6],players[t*11+7],players[t*11+8]];[[20,0],[0,12],[-13,0],[0,-12]].forEach(([x,z],i)=>Object.assign(targets[i],{x,z}));Object.assign(ball,{x:0,z:0,y:.22,owner:p.id,last:t,lock:0});if(t===0)selected=p.id;else second.id=p.id;return {p,targets}}
let directions=[[1,0],[0,1],[-1,0],[0,-1]];for(let i=0;i<4;i++){let {p,targets}=scenario();stick={x:directions[i][0],z:directions[i][1]};pass(p);check(ball.receiver===targets[i].id,'direction');check(Math.abs(ball.vx*directions[i][1]-ball.vz*directions[i][0])<.5,'aim')}stick={x:0,z:0};let {p,targets}=scenario();pass(p,false,false,targets[2].id);check(ball.receiver===targets[2].id,'explicit target');
for(let z of [-33.6,33.6]){startMatch();kickoff=null;setupRestart(0,'LATERAL',2,z);performRestart();check(deadBall&&ball.y===1.87,'ready');let p=byId(ball.owner);check(Math.abs(p.z)>=34&&p.pose.type==='throwready','position');stick={x:0,z:-Math.sign(z)};action('j');check(!deadBall&&p.pose.type==='throwin'&&ball.vz*Math.sign(z)<0&&ball.directThrow===0,'throw')}
stick={x:0,z:0};for(let cross of [false,true]){startMatch();kickoff=null;setupRestart(0,'ESCANTEIO',51.9,-33.2);performRestart();check(players.filter(q=>q.t!==0&&!q.sent).every(q=>dist(q,deadBall)>=9.149),'corner distance');action(cross?'l':'j');check(!deadBall&&ball.receiver!=null&&(cross?ball.vy>2:ball.vy===0),'corner type')}
startMatch();kickoff=null;setupRestart(0,'TIRO DE META',-46,0);performRestart();check(byId(ball.owner).role==='GOL'&&ball.x<-47,'keeper');action('j');check(!deadBall&&ball.receiver!=null,'goal kick');
mode='local';let q=scenario(1);secondInput(0,1,false);secondAction('j',true);check(ball.receiver===q.targets[1].id,'P2 direction');return true
})()`,context);assert.equal(result,true);console.log('PASS: directional passing, throws, corners, goal kicks and P2.');
