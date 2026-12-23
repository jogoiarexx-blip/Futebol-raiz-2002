// Run: node tests/tactical-ai.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
assert.equal(vm.runInContext(`(function(){
 function check(v,m){if(!v)throw Error(m)}
 settings.sound=false;settings.presentation=false;settings.minutes=10;settings.gameplay=1;mode='friendly';startMatch();kickoff=null;phase='play';
 const make=(id,t,x,z,bx=4,vx=0)=>({id,t,x,z,bx,bz:z,vx,vz:0,stamina:100,role:'MEI'});
 for(const t of [0,1]){
  const s=side(t),p=make(1,t,s*21,0),safe=make(2,t,s*18,10),blocked=make(3,t,s*32,0,6,s*4),off=make(4,t,s*46,-8);
  const marker=make(5,1-t,s*26,0),last=make(6,1-t,s*40,28),keeper={...make(7,1-t,s*51,0),role:'GOL'};
  players=[p,safe,blocked,off,marker,last,keeper];ball={...ball,x:p.x,z:p.z,owner:p.id};
  check(cpuPassOption(p,[marker,last],{vertical:.5},2)?.id===safe.id,'safe outlet over intercepted or offside pass '+t);
  p.x=s*41;ball.x=p.x;
  check(cpuShotQuality(p,[],s)>.55,'open central shot '+t);
  marker.x=s*47;
  check(cpuShotQuality(p,[marker],s)<cpuShotQuality(p,[],s)-.3,'blocked goal mouth '+t);
  p.x=s*24;p.z=26;
  check(cpuShotQuality(p,[],s)===0,'bad angle '+t);
  const carrier=make(8,1-t,s*-12,0),back=make(9,t,s*-15,0,-32),mid=make(10,t,s*-16,1,-12);
  players=[];players[carrier.id]=carrier;players[back.id]=back;players[mid.id]=mid;for(let i=0;i<players.length;i++)if(!players[i])players[i]={sent:true};ball={...ball,x:carrier.x,z:0,owner:carrier.id};
  check(chooseChaser(t)===mid.id,'midfield presses without pulling back line '+t);
  carrier.x=s*-32;back.x=s*-35;mid.x=s*-24;ball.x=carrier.x;
  check(chooseChaser(t)===back.id,'nearest back still presses in deep danger '+t);
 }
 startMatch();kickoff=null;phase='play';const carrier=players.find(p=>p.t===1&&p.role!=='GOL');
 Object.assign(carrier,{x:-29,z:20});ball={...ball,x:carrier.x,z:carrier.z,owner:carrier.id};resetCollective();collectivePlan(0,carrier);
 check([...collective.targets.values()].some(p=>Math.abs(p.x+36)<1e-6&&Math.abs(p.z-9)<1e-6),'spare midfielder screens the middle');
 return true;
})()`,context),true);
console.log('PASS: safe outlets, offside, shot angles, pressing and central cover in both directions.');
