// Run: node tests/kickoff.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const result=vm.runInContext(`(function(){
function check(v,m){if(!v)throw Error(m)}
settings.sound=false;settings.presentation=false;settings.minutes=10;settings.gameplay=1;mode='friendly';startMatch();seed=7521;
let receiver=byId(kickoff.receiver),start=players.map(p=>[p.x,p.z]);
check(ball.x===0&&ball.z===0&&selected===ball.owner,'center and selection');
check(players.filter(p=>p.t===1).every(p=>Math.hypot(p.x,p.z)>=9.49&&p.x*side(p.t)<=0),'opponents outside');
keys.add('d');for(let i=0;i<120;i++)physics(1/60);keys.clear();
check(kickoff&&elapsed===0&&ball.x===0&&ball.z===0&&JSON.stringify(start)===JSON.stringify(players.map(p=>[p.x,p.z])),'wait');
queued.push('j');physics(1/60);check(!kickoff&&ball.owner===-1&&ball.receiver===receiver.id&&stats.passes[0]===1,'release');
let received=false;for(let i=0;i<90;i++){physics(1/60);if(ball.owner===receiver.id){received=true;break}}check(received,'receipt');
for(let i=0;i<3600;i++)physics(1/60);check(players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)),'60s');
setupRestart(1,'GOL!',0,0);for(let i=0;i<100;i++)physics(1/60);check(kickoff?.t===1,'goal restart');let t0=elapsed;for(let i=0;i<55;i++)physics(1/60);check(!kickoff&&stats.passes[1]>0&&elapsed>t0,'CPU kickoff');
mode='local';startMatch();resetPositions(1);check(second.id===kickoff.id,'P2 kickoff');secondAction('j',true);check(!kickoff&&stats.passes[1]===1,'P2 release');
localPads.coop=true;startMatch();check(second.id===kickoff.receiver&&selected!==second.id,'coop partner');action('j');check(!kickoff&&ball.receiver===second.id,'coop pass');
mode='friendly';startMatch();half=2;resetPositions(1);check(players.filter(p=>p.t===0).every(p=>Math.hypot(p.x,p.z)>=9.49&&p.x*side(p.t)<=0),'second half');
return true
})()`,context);assert.equal(result,true);console.log('PASS: stationary kickoff, short pass, CPU, P2, coop and half.');
