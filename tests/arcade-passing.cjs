// Run: node tests/arcade-passing.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=[...html.matchAll(/<script src="\.\/([^"?]+)(?:\?v=[0-9.]+)?" defer><\/script>/g)].map(m=>m[1]).filter(p=>p!=='src/main.js');
const elements=new Map(),store=new Map(),fake=()=>({dataset:{},getContext:()=>({setTransform(){}}),style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{}},querySelectorAll:()=>[],setAttribute(){},prepend(){}});
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,fake());return elements.get(id)},querySelectorAll:()=>[],body:fake(),createElement:fake},innerWidth:1280,innerHeight:720,devicePixelRatio:1,navigator:{maxTouchPoints:0},matchMedia:()=>({matches:false}),addEventListener(){},performance:{now:()=>10000},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console});
for(let p of paths)vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const result=vm.runInContext(`(function(){
function check(v,m){if(!v)throw Error(m)}
function flight(speed,d){
 let b={x:0,z:0,y:.22,vx:speed,vz:0,vy:0,curve:0},frames=0;
 while(b.x<d&&frames<180){stepFreeBall(b,1/60);frames++}
 return frames;
}
settings.sound=false;settings.presentation=false;settings.minutes=10;settings.gameplay=1;mode='friendly';startMatch();kickoff=null;phase='play';
const normal=flight(assistedGroundSpeed(10),10),quick=flight(assistedGroundSpeed(10,false,true),10);
check(quick<=normal-8,'faster short pass on dry pitch');
check(assistedGroundSpeed(30,false,true)===assistedGroundSpeed(30),'long pass unchanged');
check(assistedGroundSpeed(10,true,true)===assistedGroundSpeed(10,true),'through pass unchanged');
function arrangement(){
 const p=players[9],q=players[8],r=players[7],s=players[6],def=players[19];
 for(const player of players)player.sent=![p,q,r,s].includes(player);
 for(const [a,x,z] of [[p,0,0],[q,10,0],[r,10,9],[s,10,-9],[def,4,0]])Object.assign(a,{x,z,vx:0,vz:0,fx:1,fz:0,cd:0});
 seed=7521;resetClassic();offside=null;penalty=null;deadBall=null;selected=p.id;stick={x:1,z:0};
 ball={x:.55,y:.22,z:0,vx:0,vy:0,vz:0,curve:0,lock:0,owner:p.id,last:0,receiver:null,kicker:null};
 return {p,q,r,s,def};
}
let {p,q,r,s,def}=arrangement();
action('j');check(ball.receiver===q.id&&ball.kicker===p.id,'initial pass selects receiver');
stick={x:0,z:1};action('j');check(classic.buffer[0]?.id===q.id,'queued one-touch');
stick={x:0,z:-1};simTime+=.63;ball.x=q.x-.4;
trapBall(q);
check(ball.owner===-1&&ball.receiver===r.id&&ball.kicker===q.id,'first-time pass uses stored direction after .63 s');
check(!classic.buffer[0]&&!classic.aim[0],'single consumption');
({p,q,r,s,def}=arrangement());
action('j');stick={x:0,z:1};action('j');
def.sent=false;ball.x=def.x;trapBall(def);
check((ball.owner===def.id||ball.owner===-1&&ball.kicker===def.id&&ball.last===def.t)&&!classic.buffer[0],'interception or deflection cancels the old command');
({p,q,r,s,def}=arrangement());
action('j');stick={x:0,z:1};action('j');simTime+=.85;ball.x=q.x-.4;trapBall(q);
check(ball.owner===q.id&&q.cd<.1&&q.pose.type==='receive','expired command becomes a quick normal trap');
({p,q}=arrangement());settings.gameplay=0;action('j');stick={x:0,z:1};action('j');
check(!classic.buffer[0],'simulation does not buffer the arcade pass');
ball.x=q.x-.4;trapBall(q);check(ball.owner===q.id&&q.cd===.12,'simulation normal trap duration');
return {normal,quick};
})()`,context);
assert.ok(result.normal>result.quick);
console.log('PASS: arcade short pass '+result.normal+' → '+result.quick+' frames over 10 m; early pass, direction, interception, expiry and simulation.');
