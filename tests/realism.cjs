// Run: node tests/realism.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const els=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],options:[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!els.has(id))els.set(id,fake());return els.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const result=vm.runInContext(`(function(){
function check(x,m){if(!x)throw Error(m)}
settings.sound=false;settings.presentation=false;settings.minutes=10;settings.weather=0;mode='friendly';startMatch();kickoff=null;seed=7521;
let p=players[9],dry=conditionSpeed(p);settings.weather=1;check(weatherPhysics().ground<.8&&conditionSpeed(p)<dry,'wet');settings.weather=2;check(weatherPhysics().ground>.8,'heavy');p.vx=8;p.vz=0;for(let i=0;i<60;i++)tickCondition(1/60);check(p.wear>0,'wear');p.injuryUntil=simTime+18;check(injuryActive(p)&&conditionSpeed(p)<.7,'injury');p.injuryUntil=0;ball.owner=p.id;check(grantAdvantage(0,10,0),'advantage');ball.owner=12;check(tickAdvantage()&&restart.label==='FALTA','recall');
check(shootoutWinner({goals:[3,0],taken:[3,3]})===0,'early win');check(shootoutWinner({goals:[5,5],taken:[5,5]})===-1,'sudden death');check(shootoutWinner({goals:[6,5],taken:[6,5]})===-1,'equal chances');check(shootoutWinner({goals:[6,5],taken:[6,6]})===0,'winner');check(resolvePenalty(0,0,.68,75,75,()=>.2)==='DEFENDEU','save');
mode='cup';settings.home=0;newCup();settings.away=cup.teams[1];startMatch();kickoff=null;score=[1,1];let before=cup.history.length;finish();check(phase==='shootout'&&cup.history.length===before,'no early advance');seed=48571;let n=0;while(shootout.winner<0&&n++<200)takeShootout(n%3,.68);check(shootout.winner>=0,'finish');let win=shootout.winner,pen=[...shootout.goals];finishShootout();let row=cup.history.find(r=>r.a===0||r.b===0);check(row.x===1&&row.y===1&&row.pen.join()===pen.join()&&(row.w===0)===(win===0),'cup result');check(score.join()==='1,1','score preserved');
careerScreen=()=>{};leagueScreen=()=>{};newCareer(103);let ev={teams:[0,103],round:0,history:[],champion:null,key:'state',name:'Teste'};advanceEvent(ev,[0,0],[5,4]);check(ev.champion===103&&ev.history[0].pen.join()==='4,5','away orientation');return true
})()`,context);
assert.equal(result,true);console.log('PASS: climate, wear, injury, advantage, shootout and competition result.');
