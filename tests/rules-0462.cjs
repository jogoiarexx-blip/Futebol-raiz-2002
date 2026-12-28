// Run: node tests/experience.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const run=s=>vm.runInContext(s,context);
run(`
settings.sound=false;settings.presentation=false;mode='friendly';startMatch();kickoff=null;
for(const t of [0,1]){
 for(const halfValue of [1,2]){
  half=halfValue;phase='play';let s=side(t),q=players[t*11+8],p=players[(1-t)*11+5];
  Object.assign(q,{x:s*36,z:20.16,stamina:100});Object.assign(p,{yellows:0,sent:false});
  ball.owner=q.id;ball.last=t;advantage=null;
  contactInjury=()=>false;grantAdvantage=()=>true;
  foul(p,q,false,false);
  if(restart.label!=='PÊNALTI'||restart.t!==t||restart.x!==s*41.5)throw Error('penalty area boundary');
 }
}
`);
console.log('PASS: penalty area boundaries and advantage in both halves and directions.');
