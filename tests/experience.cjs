// Run: node tests/experience.cjs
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
for(let i=0;i<3600;i++){physics(1/60);check(Number.isFinite(ball.x)&&Number.isFinite(ball.y)&&players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)),'finite')}
sharedZoom=1;check(smoothSharedZoom(undefined,.016)===1,'zoom');sharedZoom=NaN;check(Number.isFinite(smoothSharedZoom(1,.016)),'recover');check(Number.isFinite(sharedFocus().zoom),'camera');
startMatch();kickoff=null;ball.owner=-1;ball.receiver=null;ball.x=ball.z=0;ball.y=.22;ball.vx=ball.vz=ball.vy=0;selected=9;players[9].x=-30;players[9].z=0;players[8].x=players[8].z=0;classic.switchAt[0]=simTime;classicAutoSwitch();check(selected===9,'cooldown');simTime+=2;charge={id:9,start:simTime,key:'k'};classicAutoSwitch();check(selected===9,'charge');charge=null;classicAutoSwitch();check(selected===8,'switch');charge={id:8,start:simTime,key:'k'};selectHuman(players[9]);check(charge===null,'clear');
mode='training';settings.training=1;startMatch();check(deadBall?.label==='FALTA'&&!kickoff,'free kick drill');action('j');check(!deadBall,'release');settings.training=2;startMatch();check(!kickoff&&ball.owner===selected&&players[12].x>=8,'dribble drill');settings.training=3;startMatch();check(byId(selected).x===32,'finishing drill');let speeds=[];for(let d=0;d<3;d++){settings.difficulty=d;speeds.push(cpuLevel(1).speed)}check(speeds[0]<speeds[1]&&speeds[1]<speeds[2],'difficulty');return true
})()`,context);assert.equal(result,true);console.log('PASS: camera, selection, training and CPU profiles.');
